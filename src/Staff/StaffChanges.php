<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Settings\Settings;
use Sunrice\Admin\Users\Impersonation;
use Sunrice\Saas\Billing\BillingSettings;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceDetails;
use Sunrice\Saas\Billing\InvoiceNumber;
use Sunrice\Saas\Billing\Invoices;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Paper;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Billing\ProofFiles;
use Sunrice\Saas\Billing\Refund;
use Sunrice\Saas\Billing\SettlePayment;
use Sunrice\Saas\Billing\Transfers;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Customer\OwnInvoices;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Excess;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Limits\Override;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Limits\ReconcileOwners;
use Sunrice\Saas\Mail\Emails;
use Sunrice\Saas\Mail\InvoiceMail;
use Sunrice\Saas\Mail\PaymentMail;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\PlanSettings;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;
use Sunrice\Saas\Support\Form;
use Sunrice\Saas\Workspaces\Access;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * Everything staff change for customers (SPEC 9). Whoever calls it, each
 * change asks for its own permission and a reason, refuses to change what
 * the person themselves may have, and is written to the activity log with
 * the old and the new value, or not made at all.
 *
 * What a change takes out of use is confirmed first: `confirmed` in the
 * input says how many of each the person saw. More than that, and nothing
 * is changed.
 *
 * @internal
 */
final class StaffChanges
{
    private const REASON = ['required', 'string', 'max:250', 'regex:/[\pL\pN]/u'];

    public function __construct(private ChangeLog $log, private Impersonation $impersonation) {}

    /**
     * Gives one customer a limit, a feature or days of grace of their own, or takes that away.
     *
     * @param  array<mixed>  $input  key, to (number, unlimited, on, off, default), value, until, reason, confirmed
     */
    public function override(?Authenticatable $staff, Model $customer, array $input): void
    {
        StaffPermission::forOverride($input['key'] ?? null)->require($staff);
        $this->requireOther($staff, $customer->getKey(), __('You can\'t change what you may have yourself. Ask a colleague.'));
        [$reason, [$key, $value, $until]] = $this->withReason($input, fn (): array => $this->wanted($customer, $input));

        DB::transaction(function () use ($staff, $customer, $input, $key, $value, $until, $reason): void {
            $id = $customer->getKey();
            $this->lock([$id, Access::id($staff)])->contains($id) || throw (new ModelNotFoundException)->setModel($customer::class);
            $before = Override::query()->where('user_id', $id)->where('key', $key)->lockForUpdate()->first()?->resume();
            $after = $input['to'] === 'default' ? null : (new Override)->forceFill([
                'user_id' => $id, 'key' => $key, 'value' => $value, 'expires_at' => $until, 'reason' => $reason, 'created_by' => Access::id($staff),
            ]);
            [$from, $to] = [ChangeLog::override($before), ChangeLog::override($after)];
            if ($from === $to) {
                throw ValidationException::withMessages(['to' => __('This is what they have now.')]);
            }
            $had = (new Allowance($id))->amounts();
            $before?->delete();
            $after?->save();

            $isLimit = self::isLimit($key);
            Excess::confirm(($isLimit ? Excess::of($id) : []) + Allowance::less($had, (new Allowance($id))->amounts()), $input);
            $this->log->record('changed the limits of', 'customer', $id, Words::person($customer)['name'], $reason, [$key => [$from, $to]]);
            $isLimit && Reconcile::owner($id);
        }, 3);
    }

    /**
     * What that would take out of use.
     *
     * @param  array<mixed>  $input
     * @return array<string, int> how many, by key
     */
    public function overrideImpact(?Authenticatable $staff, Model $customer, array $input): array
    {
        StaffPermission::forOverride($input['key'] ?? null)->require($staff);
        [$key, $value] = $this->wanted($customer, $input);

        $id = $customer->getKey();

        return self::isLimit($key) ? Excess::of($id, instead: [$key => $value]) : Allowance::less((new Allowance($id))->amounts(), [$key => $value]);
    }

    /**
     * Gives one customer a plan, changes when it ends, or its status.
     *
     * @param  'plan'|'status'|'dates'  $what
     * @param  array<mixed>  $input  version, reason, confirmed, and for a plan: product, interval, forever; a status: to; the dates: until
     */
    public function plan(?Authenticatable $staff, Model $customer, string $what, array $input): void
    {
        StaffPermission::forPlan($what)->require($staff);
        $id = $customer->getKey();
        $this->requireOther($staff, $id, __('You can\'t change what you may have yourself. Ask a colleague.'));

        DB::transaction(function () use ($staff, $customer, $id, $what, $input): void {
            $this->lock([$id, Access::id($staff)])->contains($id) || throw (new ModelNotFoundException)->setModel($customer::class);
            $now = Subscription::of($id);
            // The same choice means something else when the plan isn't what they saw.
            if (($input['version'] ?? null) !== Subscription::version($now)) {
                throw ValidationException::withMessages(['confirmed' => __('This has changed meanwhile. Look at it again, then save.')]);
            }
            app(PlanSettings::class)->plans || throw ValidationException::withMessages(['to' => __('Plans are off, so nobody gets or changes one. Turn them on under Settings → Plan rules.')]);
            [$reason, [, $change]] = $this->withReason($input, fn (): array => $this->wantedPlan($id, $what, $now, $input));
            $had = (new Allowance($id))->amounts();
            $open = Invoices::purchase($id);
            $change(function (Subscription $was, Subscription $plan) use ($customer, $id, $input, $reason, $had, $open): void {
                $changes = ChangeLog::changes(ChangeLog::plan($was), ChangeLog::plan($plan));
                if ($changes === []) {
                    throw ValidationException::withMessages(['to' => __('This is what they have now.')]);
                }
                Excess::confirm(Excess::of($id) + Allowance::less($had, (new Allowance($id))->amounts()), $input);
                $this->log->record('changed the plan of', 'customer', $id, Words::person($customer)['name'], $reason, $changes);
                $open?->refresh()->status === InvoiceStatus::Void && $this->voided($open, $reason);
            });
        }, 3);
    }

    /**
     * What that would take out of use.
     *
     * @param  'plan'|'status'|'dates'  $what
     * @param  array<mixed>  $input
     * @return array<string, int> how many, by key
     */
    public function planImpact(?Authenticatable $staff, Model $customer, string $what, array $input): array
    {
        StaffPermission::forPlan($what)->require($staff);
        $id = $customer->getKey();
        [$includes] = $this->wantedPlan($id, $what, Subscription::of($id), $input);

        return self::lost($id, $includes);
    }

    /**
     * What their plan would include, and what makes the change.
     *
     * @param  'plan'|'status'|'dates'  $what
     * @param  array<mixed>  $input
     * @return array{array<string, int|null>, Closure(Closure(Subscription, Subscription): void): mixed}
     */
    private function wantedPlan(mixed $id, string $what, ?Subscription $now, array $input): array
    {
        if ($what === 'plan') {
            /** @var array{product: int, interval: string, forever: bool} $wanted */
            $wanted = Form::validate($input, [
                'product' => ['required', 'integer:strict'], 'interval' => ['required', 'string', Rule::enum(Interval::class)], 'forever' => ['required', 'boolean:strict'],
            ], [], ['product' => __('plan'), 'interval' => __('period')]);
            $product = Product::query()->whereKey($wanted['product'])->where('active', true)->first() ?? throw ValidationException::withMessages(['product' => __('Choose a plan that is sold.')]);
            $interval = Interval::from($wanted['interval']);
            in_array($interval, $product->intervals(), true) || throw ValidationException::withMessages(['interval' => __('This plan has no price for that period.')]);

            return [$product->includes, fn (Closure $changed) => Subscriptions::start($id, $product, $interval, $wanted['forever'], $changed)];
        }

        if ($now === null || ($what === 'dates' && $now->status === SubscriptionStatus::Ended)) {
            throw ValidationException::withMessages(['to' => __('They have no plan now. Give them one first.')]);
        }

        if ($what === 'dates') {
            $mustEnd = $now->status !== SubscriptionStatus::Active;
            /** @var array{until: string|null} $wanted */
            $wanted = Form::validate($input, ['until' => ['present', $mustEnd ? 'required' : 'nullable', ...self::day()]], self::dayMessages(), ['until' => __('end date')]);

            return [$now->includes, fn (Closure $changed) => Subscriptions::until($id, $wanted['until'] === null ? null : Calendar::endOf($wanted['until']), $changed)];
        }

        /** @var array{to: string} $wanted */
        $wanted = Form::validate($input, ['to' => ['required', 'string', Rule::in(['active', 'ended'])]], [], ['to' => __('choice')]);
        if ($wanted['to'] === $now->status->value) {
            throw ValidationException::withMessages(['to' => __('This is what they have now.')]);
        }
        if ($wanted['to'] === 'ended') {
            return [[], fn (Closure $changed) => Subscriptions::end($id, $changed)];
        }
        $product = Product::query()->findOrFail($now->next_product_id ?? $now->product_id);
        // One that was paid early is as its invoice says.
        $paid = $now->next_invoice_id === null || $now->status === SubscriptionStatus::Trialing ? null : Invoice::query()->findOrFail($now->next_invoice_id);

        return [$paid->product['includes'] ?? $product->includes, fn (Closure $changed) => $now->status === SubscriptionStatus::Trialing
            ? Subscriptions::start($id, $product, $now->next_interval ?? $now->interval, changed: $changed)
            : Subscriptions::renew($id, $changed)];
    }

    /**
     * What this plan would take away: what goes out of use, and what there is less of each month.
     *
     * @param  array<string, int|null>  $includes
     * @return array<string, int> how much, by key
     */
    private static function lost(mixed $id, array $includes): array
    {
        $allowance = new Allowance($id);
        $then = $allowance->with($includes);

        return Excess::of($id, instead: $then) + Allowance::less($allowance->amounts(), $then);
    }

    /** Whether it is about how much they may have in use. */
    private static function isLimit(string $key): bool
    {
        return (new Override)->forceFill(['key' => $key])->isLimit();
    }

    /** @return array<string, string> */
    private static function dayMessages(): array
    {
        return [
            'until.present' => __('Choose until when, or that it has no end.'),
            'until.date_format' => __('Choose a valid date.'),
            'until.after_or_equal' => __('Choose today or a later date.'),
            'until.before' => __('Choose a date before :day.', ['day' => now(Calendar::zone())->addYears(10)->settings(['locale' => app()->getLocale()])->translatedFormat('j M Y')]),
        ];
    }

    /** @return list<string> the rules for the last day of something: it counts in full */
    private static function day(): array
    {
        $today = now(Calendar::zone());

        return ['date_format:Y-m-d', 'after_or_equal:'.$today->toDateString(), 'before:'.$today->addYears(10)->toDateString()];
    }

    /**
     * Takes a workspace or an entity out of use, whatever its owner may have,
     * or undoes that: then it waits for room like any other.
     *
     * @param  array<mixed>  $input  reason
     * @return bool whether it is in use now
     */
    public function switch(?Authenticatable $staff, Model $item, bool $on, array $input): bool
    {
        StaffPermission::SwitchWorkspaces->require($staff);
        $reason = $this->reason($input);

        $type = $item instanceof Workspace ? null : Saas::entityOf($item);
        $in = $type === null ? $item : Workspace::query()->whereKey($item->newQueryWithoutScopes()->whereKey($item->getKey())->toBase()->value('workspace_id'))->firstOrFail();

        return DB::transaction(function () use ($staff, $item, $type, $in, $on, $reason): bool {
            $workspace = $this->lockWorkspace($in);
            $owner = $workspace->owner_id;
            $this->requireOther($staff, $owner, __('You can\'t switch your own workspace, or what is in it, here. Ask a colleague.'));
            $locked = $type === null ? $workspace : $type->existing([$workspace->id])->whereKey($item->getKey())->lockForUpdate()->first();
            $locked ?? throw (new ModelNotFoundException)->setModel($item::class);

            $was = $locked->getAttributes()['inactive_reason'] ?? null;
            if ($on !== ($was === InactiveReason::Staff->value)) {
                throw ValidationException::withMessages(['reason' => $on
                    ? __('Staff did not switch this off, so there is nothing to undo.')
                    : __('Staff switched this off already.')]);
            }

            $now = match (true) {
                ! $on => InactiveReason::Staff,
                $workspace->isActive() || $type === null => InactiveReason::Limit,
                default => InactiveReason::Workspace,
            };
            if ($was === null) {
                Reconcile::set($locked::class, [$locked->getKey()], $now);
            } else {
                $locked->newQueryWithoutScopes()->whereKey($locked->getKey())->toBase()->update(['inactive_reason' => $now->value]);
            }
            if ($on || $type === null) {
                Reconcile::owner($owner, workspaces: $on); // What is in it goes and comes with it.
            }

            $state = $locked->newQueryWithoutScopes()->whereKey($locked->getKey())->toBase()->value('inactive_reason');
            $this->log->record($on ? 'switched on' : 'switched off', $type === null ? 'workspace' : $type->key, $locked->getKey(), Words::title($locked), $reason, ['state' => [Words::state($was), Words::state($state)]]);

            return $state === null;
        }, 3);
    }

    /**
     * Gives a workspace to someone else, who needn't be in it or have room:
     * what doesn't fit becomes inactive. The owner until now stays as a
     * workspace admin.
     *
     * @param  array<mixed>  $input  email, reason, confirmed
     */
    public function transfer(?Authenticatable $staff, Workspace $workspace, array $input): void
    {
        [$reason, $to] = $this->withReason($input, fn (): Model&Authenticatable => $this->heir($staff, $workspace, $input));

        DB::transaction(function () use ($workspace, $to, $input, $reason): void {
            $locked = $this->lockWorkspace($workspace, $to->getKey());
            $from = $locked->owner_id;
            if (Access::customer($to)?->lockForUpdate()->first() === null) {
                throw ValidationException::withMessages(['email' => __('This has just been changed. Please try again.')]);
            }

            $before = Words::person($locked->owner)['name'];
            $locked->handOver($to->getKey());
            Excess::confirm(Excess::of($to->getKey()), $input);
            $this->log->record('transferred', 'workspace', $locked->id, $locked->name, $reason, ['owner' => [$before, Words::person($to)['name']]]);
            Reconcile::owners([$from, $to->getKey()]);
        }, 3);
    }

    /**
     * What that would take out of use for the new owner.
     *
     * @param  array<mixed>  $input
     * @return array<string, int> how many, by key
     */
    public function transferImpact(?Authenticatable $staff, Workspace $workspace, array $input): array
    {
        return Excess::of($this->heir($staff, $workspace, $input)->getKey(), and: [$workspace->id]);
    }

    /**
     * What everyone may have who has nothing of their own. The limits are
     * applied by a job, one owner after the other.
     *
     * @param  array<mixed>  $input  limits, closed, features, version, reason, confirmed
     */
    public function access(?Authenticatable $staff, array $input): void
    {
        StaffPermission::Access->require($staff);
        $limits = $this->saveSettings(AccessSettings::class, 'access', 'Access settings', $input, function (AccessSettings $now) use ($input): array {
            $new = AccessForm::fill($input);
            Excess::confirm(AccessImpact::of($now, $new), $input);

            return [$new, AccessForm::changes($now, $new), AccessImpact::changesLimits($now, $new)];
        });
        if ($limits) {
            ReconcileOwners::dispatch();
        }
    }

    /**
     * The rules about plans for everyone. Nobody loses something by them, so there is nothing to confirm.
     *
     * @param  array<mixed>  $input  plans, trials, graceDays, version, reason
     */
    public function planRules(?Authenticatable $staff, array $input): void
    {
        StaffPermission::PlanRules->require($staff);
        $this->saveSettings(PlanSettings::class, 'plans', 'Plan rules', $input, function (PlanSettings $now) use ($input): array {
            $new = PlanRules::fill($input);

            return [$new, PlanRules::changes($now, $new), null];
        });
    }

    /**
     * Whether invoices are made, and what is on a new one. Those there are stay as they are.
     *
     * @param  array<mixed>  $input  as BillingForm has them, and version, reason
     */
    public function billing(?Authenticatable $staff, array $input): void
    {
        StaffPermission::Billing->require($staff);
        $this->saveSettings(BillingSettings::class, 'billing', 'Billing', $input, function (BillingSettings $now) use ($input): array {
            $new = BillingForm::fill($input);
            InvoiceNumber::prepare();

            return [$new, BillingForm::changes($now, $new), null];
        });
    }

    /**
     * Says whether the money of a payment has come. The customer reads the
     * note. Approved, it is settled, and they have what the invoice is for.
     *
     * @param  array<mixed>  $input  note
     */
    public function payment(?Authenticatable $staff, Payment $seen, bool $approve, array $input): void
    {
        StaffPermission::ReviewPayments->require($staff);
        $customer = $seen->invoice->user_id;
        $this->requireOther($staff, $customer, __('You can\'t decide about your own payment. Ask a colleague.'));
        /** @var array{note?: string|null} $valid */
        $valid = Form::validate($input, ['note' => $approve ? ['nullable', 'string', 'max:500'] : ['required', 'string', 'max:500', 'regex:/[\pL\pN]/u']], [
            'note.required' => __('Say what is wrong. The customer reads it.'), 'note.regex' => __('Say what is wrong. The customer reads it.'),
        ], ['note' => __('note')]);
        $note = trim($valid['note'] ?? '');

        DB::transaction(function () use ($staff, $seen, $customer, $approve, $note): void {
            $this->lock([$customer, Access::id($staff)])->contains($customer) || throw (new ModelNotFoundException)->setModel($seen::class);
            $refuse = fn () => throw ValidationException::withMessages(['note' => __('A colleague decided this meanwhile. Load the page again.')]);
            // Whoever changes one has the person locked first, so this is how it stays.
            Payment::query()->whereKey($seen->id)->value('status') === PaymentStatus::Review || $refuse();
            if ($seen->method === Midtrans::METHOD) {
                // Whether it is there, Midtrans says. Here is decided what it is for.
                $came = Midtrans::came($seen->refresh());
                // Unless it can't say so any more: then they end it.
                $came || (! $approve && Midtrans::isStuck($seen)) || throw ValidationException::withMessages(['note' => Midtrans::isStuck($seen) ? __('Midtrans can\'t say that this was paid, so it can\'t be approved. Reject it.') : __('Midtrans has doubts about this card. Accept or refuse it in Midtrans, and this follows by itself.')]);
                $approve && ! Midtrans::isOwnMode($seen) && throw ValidationException::withMessages(['note' => __('This payment is of the other mode of Midtrans: a test is no real money. It can\'t be approved.')]);
                $approve && Midtrans::wentBack($seen) && throw ValidationException::withMessages(['note' => __('Midtrans says that this money went back, so it can\'t be approved. Record here that it went back.')]);
                $approve || ! $came || throw ValidationException::withMessages(['note' => __('This money is there, so it can\'t be rejected. Give it back in Midtrans, and record that here.')]);
            }
            $decide = fn (Payment $payment): Payment => $payment->forceFill([
                'details' => [...$payment->details, 'message' => $note], 'reviewed_by' => Access::id($staff), 'reviewed_at' => now(),
            ]);
            // Midtrans can say something else meanwhile, and doesn't wait for the lock on the person.
            $if = $seen->method !== Midtrans::METHOD ? null : fn (Payment $now): bool => $now->status === PaymentStatus::Review && $now->details == $seen->details;
            if ($approve) {
                ($if !== null && Midtrans::replaced($seen) !== null ? SettlePayment::replace($seen->id, $decide, $if) : SettlePayment::run($seen->id, $decide, $if)) || throw ValidationException::withMessages(['note' => __('This invoice was paid or replaced meanwhile, or it is for another amount. Give the money back, or reject the payment if it never came.')]);
            } else {
                Invoice::query()->whereKey($seen->invoice_id)->lockForUpdate()->firstOrFail();
                $payment = Payment::query()->whereKey($seen->id)->lockForUpdate()->firstOrFail();
                $if === null || $if($payment) || $refuse();
                $decide($payment);
                $proof = $payment->proof_path;
                $payment->forceFill(['status' => PaymentStatus::Failed, 'proof_path' => null])->save();
                DB::afterCommit(function () use ($proof, $payment, $customer): void {
                    ProofFiles::delete($proof);
                    rescue(fn () => Emails::queue(app(Panel::class)->getUserModel()::query()->findOrFail($customer), new PaymentMail($payment)));
                });
            }
            $this->log->record($approve ? 'approved' : 'rejected', 'payment', $seen->id, $seen->invoice->number, $note === '' ? 'The money is there.' : $note, [ // What they said yes to.
                'status' => ['to review', $approve ? 'paid' : 'rejected'],
            ]);
        }, 3);
    }

    /**
     * Notes that money of a payment went back. The bank does that, and this
     * keeps nobody from having what it paid for, unless they say so.
     *
     * @param  array<mixed>  $input  amount, refunded (what had gone back when they looked), end, reason, confirmed
     */
    public function refund(?Authenticatable $staff, Payment $seen, array $input): void
    {
        StaffPermission::Refund->require($staff);
        $customer = $seen->invoice->user_id;
        $this->requireOther($staff, $customer, __('You can\'t refund your own payment. Ask a colleague.'));
        /** @var array{amount: int, refunded: int} $valid */
        [$reason, $valid] = $this->withReason($input, fn (): array => Form::validate($input, ['amount' => ['required', 'integer:strict', 'min:1'], 'refunded' => ['required', 'integer:strict']], [], ['amount' => __('amount')]));

        DB::transaction(function () use ($staff, $seen, $customer, $valid, $input, $reason): void {
            $people = $this->lock([$customer, Access::id($staff)]);
            $people->contains($customer) || throw (new ModelNotFoundException)->setModel($seen::class);
            // Whoever changes one has the person locked first, so this is how it stays.
            $payment = Payment::query()->with('invoice')->findOrFail($seen->id);
            $left = Refund::left($payment);
            if ($payment->refunded_amount !== $valid['refunded'] || $left === 0) {
                throw ValidationException::withMessages(['amount' => __('Someone else changed this meanwhile. Load the page again.')]);
            }
            if ($valid['amount'] > $left) {
                throw ValidationException::withMessages(['amount' => __('No more than :amount can go back.', ['amount' => Paper::onScreen($left, $payment->currency)])]);
            }
            $was = $payment->status;
            if ($was === PaymentStatus::Review && $valid['amount'] !== $left) {
                throw ValidationException::withMessages(['amount' => __('Nobody approved this payment, so all of it has to go back.')]);
            }

            $has = Refund::has($payment);
            /** @var array{end?: bool} $choice */
            $choice = $has === null ? [] : Form::validate($input, ['end' => ['required', 'boolean:strict']], ['end.required' => __('Choose what happens with the plan.')]);
            if ($choice['end'] ?? false) {
                $had = (new Allowance($customer))->amounts();
                $changed = function (Subscription $before, Subscription $plan) use ($customer, $input, $reason, $had): void {
                    Excess::confirm(Excess::of($customer) + Allowance::less($had, (new Allowance($customer))->amounts()), $input);
                    $this->log->record('changed the plan of', 'customer', $customer, Words::person(app(Panel::class)->getUserModel()::query()->findOrFail($customer))['name'], $reason, ChangeLog::changes(ChangeLog::plan($before), ChangeLog::plan($plan)));
                };
                $has === 'next' ? Subscriptions::forgo($customer, $changed) : Subscriptions::end($customer, $changed);
            }

            $payment = Refund::record($payment, $valid['amount']);
            if ($was === PaymentStatus::Review) {
                $payment->forceFill(['reviewed_by' => Access::id($staff), 'reviewed_at' => now()])->save();
            }
            $said = fn (int $amount): string => "{$payment->currency} {$amount}";
            $this->log->record('refunded', 'payment', $payment->id, $payment->invoice->number, $reason, [
                'given back' => [$said($valid['refunded']), $said($payment->refunded_amount)], 'of' => [$said($payment->received()), $said($payment->received())],
            ]);
            DB::afterCommit(fn () => rescue(fn () => Emails::queue(app(Panel::class)->getUserModel()::query()->findOrFail($customer), new PaymentMail($payment, $valid['amount']))));
        }, 3);
    }

    /**
     * What a refund that ends the plan would take out of use.
     *
     * @param  array<mixed>  $input  end
     * @return array<string, int> how many, by key
     */
    public function refundImpact(?Authenticatable $staff, Payment $payment, array $input): array
    {
        StaffPermission::Refund->require($staff);

        return ($input['end'] ?? false) === true && in_array(Refund::has($payment), ['now', 'credit'], true) ? self::lost($payment->invoice->user_id, []) : [];
    }

    /**
     * An invoice for somebody who didn't make one: for the next period when
     * it is of what they have, else for a plan that starts when it is paid.
     * All amounts are as if they had made it.
     *
     * @param  array<mixed>  $input  product, interval, version, reason, and total with currency: what was on the screen, for who showed it
     */
    public function invoice(?Authenticatable $staff, Model $customer, array $input): Invoice
    {
        StaffPermission::CreateInvoices->require($staff);
        $id = $customer->getKey();
        $this->requireOther($staff, $id, __('You can\'t make an invoice for yourself here. Buy the plan as a customer, or ask a colleague.'));
        $reason = $this->reason($input);

        return DB::transaction(function () use ($staff, $customer, $id, $input, $reason): Invoice {
            $this->lock([$id, Access::id($staff)])->contains($id) || throw (new ModelNotFoundException)->setModel($customer::class);
            $plan = Subscription::of($id);
            if (($input['version'] ?? null) !== Subscription::version($plan) || $plan?->isOver() === true) {
                throw ValidationException::withMessages(['reason' => __('Someone else changed this meanwhile. Load the page again.')]);
            }
            [$product, $interval, $renews] = $this->wantedInvoice($plan, $input);
            $invoice = Invoices::issue($id, $product->id, $interval, InvoiceDetails::of($id), $renews);
            // Now that nobody can change it: what it did meanwhile goes back.
            if (isset($input['currency']) && [$input['total'] ?? null, $input['currency']] !== [$invoice->total, $invoice->currency]) {
                throw ValidationException::withMessages(['total' => __('The price has changed meanwhile. Check the new total, then make the invoice again.')]);
            }
            Transfers::isOn() && Transfers::begin($invoice);
            $this->log->record('made', 'invoice', $invoice->id, $invoice->number, $reason, [
                'plan' => ['none', "{$product->name} (#{$product->id}), by the {$interval->value}"], 'total' => ['none', "{$invoice->currency} {$invoice->total}"],
            ]);
            DB::afterCommit(fn () => rescue(fn () => Emails::queue($customer, new InvoiceMail($invoice, isMade: true))));

            return $invoice;
        }, 3);
    }

    /**
     * What that would say, to read before it is made. Not saved.
     *
     * @param  array<mixed>  $input  product, interval
     */
    public function invoicePreview(?Authenticatable $staff, Model $customer, array $input): Invoice
    {
        StaffPermission::CreateInvoices->require($staff);
        $plan = Subscription::of($customer->getKey());
        [$product, $interval, $renews] = $this->wantedInvoice($plan, $input);

        return Invoices::draft($product, $interval, $plan, $renews !== null);
    }

    /**
     * @param  array<mixed>  $input
     * @return array{Product, Interval, Subscription|null} the last is the plan that it is the next period of
     */
    private function wantedInvoice(?Subscription $plan, array $input): array
    {
        /** @var array{product: int, interval: string} $valid */
        $valid = Form::validate($input, ['product' => ['required', 'integer:strict'], 'interval' => ['required', 'string', Rule::enum(Interval::class)]], [], ['product' => __('plan'), 'interval' => __('period')]);
        OwnInvoices::canPay() || throw ValidationException::withMessages(['product' => __('Customers can\'t pay now, so there are no new invoices. Look at Settings → Billing.')]);
        $interval = Interval::from($valid['interval']);
        $runs = $plan !== null && $plan->status !== SubscriptionStatus::Ended && $plan->ends_at !== null;
        $renews = $runs && [$plan->next_product_id ?? $plan->product_id, $plan->next_interval ?? $plan->interval] === [$valid['product'], $interval] ? $plan : null;
        if ($renews?->next_invoice_id !== null) {
            throw ValidationException::withMessages(['product' => __('They paid for the next period already.')]);
        }
        $product = Product::query()->whereKey($valid['product'])->first();
        // What is no longer sold can still be renewed.
        if ($product === null || (! $product->active && $renews === null) || $product->price($interval) < 1) {
            throw ValidationException::withMessages(['product' => __('Choose a plan that is sold, and has a price for that period.')]);
        }
        OwnInvoices::canPay($product->currency) || throw ValidationException::withMessages(['product' => __('Customers can only pay for plans in rupiah now, through Midtrans.')]);

        return [$product, $interval, $renews];
    }

    /**
     * A transfer staff verified at the bank without a customer proof.
     *
     * @param  array<mixed>  $input  amount, currency, reason
     */
    public function markPaid(?Authenticatable $staff, Invoice $seen, array $input): void
    {
        StaffPermission::MarkPaid->require($staff);
        $this->requireOther($staff, $seen->user_id, __('You can\'t decide about your own payment. Ask a colleague.'));
        [$reason] = $this->withReason($input, fn (): bool => (($input['amount'] ?? null) === $seen->total && ($input['currency'] ?? null) === $seen->currency)
            || throw ValidationException::withMessages(['amount' => __('The transfer must match the invoice total and currency.')]));

        DB::transaction(function () use ($staff, $seen, $reason): void {
            $this->lock([$seen->user_id, Access::id($staff)])->contains($seen->user_id) || throw (new ModelNotFoundException)->setModel($seen::class);
            $invoice = $seen->refresh();
            $invoice->status === InvoiceStatus::Open || throw ValidationException::withMessages(['reason' => __('This invoice was paid or is void already. Load the page again.')]);
            $payment = Transfers::last($invoice);
            if ($payment?->status !== PaymentStatus::Pending) {
                $payment = Payment::for($invoice, Transfers::METHOD, []);
                $payment->save();
            }
            // Check again under the invoice lock. Midtrans can report money without locking the owner.
            SettlePayment::run($payment->id,
                fn (Payment $paid) => $paid->forceFill(['reviewed_by' => Access::id($staff), 'reviewed_at' => now()]),
                fn (Payment $now): bool => $now->status === PaymentStatus::Pending && Payment::query()->where('invoice_id', $invoice->id)->waiting()->lockForUpdate()->doesntExist(),
            ) || throw ValidationException::withMessages(['reason' => __('This payment cannot be recorded. Check the invoice and its payments.')]);
            $this->log->record('approved', 'payment', $payment->id, $invoice->number, $reason, [
                'status' => ['pending', 'paid'], 'amount' => ['none', "{$invoice->currency} {$invoice->total}"],
            ]);
        }, 3);
    }

    /**
     * Nobody has to pay it any more. Not once it is paid: then the money goes back.
     *
     * @param  array<mixed>  $input  reason
     */
    public function voidInvoice(?Authenticatable $staff, Invoice $seen, array $input): void
    {
        StaffPermission::VoidInvoices->require($staff);
        $this->requireOther($staff, $seen->user_id, __('You can\'t make your own invoice void. Ask a colleague.'));
        $reason = $this->reason($input);

        DB::transaction(function () use ($staff, $seen, $reason): void {
            $this->lock([$seen->user_id, Access::id($staff)])->contains($seen->user_id) || throw (new ModelNotFoundException)->setModel($seen::class);
            $invoice = Invoice::query()->whereKey($seen->id)->lockForUpdate()->firstOrFail();
            $invoice->status === InvoiceStatus::Open || throw ValidationException::withMessages(['reason' => __('This invoice was paid or is void already. Load the page again.')]);
            Invoices::void($invoice) || throw ValidationException::withMessages(['reason' => __('A payment for it waits for an answer. Decide about that first.')]);
            $this->voided($invoice, $reason);
        }, 3);
    }

    private function voided(Invoice $invoice, string $reason): void
    {
        $this->log->record('voided', 'invoice', $invoice->id, $invoice->number, $reason, ['status' => ['to be paid', 'void']]);
    }

    /**
     * Saves settings that are for everyone, with a reason, if they are still what this person saw.
     *
     * @template TSettings of Settings
     * @template T
     *
     * @param  class-string<TSettings>  $class
     * @param  array<mixed>  $input  version, reason
     * @param  Closure(TSettings): array{TSettings, array<string, array{string, string}>, T}  $change  from what they are now: the new ones, what is different, and what to give back
     * @return T
     */
    private function saveSettings(string $class, string $page, string $title, array $input, Closure $change): mixed
    {
        // One at a time, and nobody waits: whoever comes second has not seen what the first one saves.
        $saving = Cache::lock("saas.{$page}", 60);
        $saving->get() || throw ValidationException::withMessages(['version' => __('A colleague is saving this right now. Try again in a moment.')]);
        try {
            $now = new $class;
            $version = AccessForm::version($now);
            // Admin reads the settings once for a request: one that began before the last save still has the old ones.
            if (($input['version'] ?? null) !== $version || Cache::get("saas.{$page}.saved", $version) !== $version) {
                throw ValidationException::withMessages(['version' => __('A colleague saved this while you were working on it. What you typed is still here, and not saved.')]);
            }
            [$reason, [$new, $changes, $answer]] = $this->withReason($input, fn (): array => $change($now));
            if ($changes === []) {
                throw ValidationException::withMessages(['reason' => __('Nothing was changed.')]);
            }

            // Not in a transaction: Admin clears its cache of settings when they are saved, and another
            // request would fill it again with the old ones before the commit.
            $this->log->record('updated', 'settings', $page, $title, $reason, $changes);
            $new->save();
            Cache::put("saas.{$page}.saved", AccessForm::version($new), 60); // Longer than a request takes.

            return $answer;
        } finally {
            $saving->release();
        }
    }

    /**
     * How many people that would take something from.
     *
     * @param  array<mixed>  $input
     * @return array<string, int> by key
     */
    public function accessImpact(?Authenticatable $staff, array $input): array
    {
        StaffPermission::Access->require($staff);

        return AccessImpact::of(new AccessSettings, AccessForm::fill($input));
    }

    /**
     * @param  array<mixed>  $input
     * @return array{string, int|null, CarbonImmutable|null} the key, the value (null: unlimited) and until when
     */
    private function wanted(Model $customer, array $input): array
    {
        $isFeature = is_string($input['key'] ?? null) && isset(Saas::features()[$input['key']]);
        $isGrace = ($input['key'] ?? null) === 'grace_days';
        /** @var array{key: string, to: string, value?: int, until?: string|null} $wanted */
        $wanted = Form::validate($input, [
            'key' => ['required', 'string', Rule::in([...Allowance::keys(), 'grace_days'])],
            'to' => ['required', 'string', Rule::in(match (true) {
                $isFeature => ['on', 'off', 'default'],
                $isGrace => ['number', 'default'],
                default => ['number', 'unlimited', 'default'],
            })],
            'value' => ['exclude_unless:to,number', 'required', 'integer:strict', 'min:0', $isGrace ? 'max:365' : 'max:1000000'],
            'until' => ['exclude_if:to,default', 'present', 'nullable', ...self::day()],
        ], self::dayMessages(), ['to' => __('choice'), 'value' => __('number'), 'until' => __('end date')]);

        $value = match ($wanted['to']) {
            'number' => $wanted['value'] ?? 0,
            'unlimited' => null,
            'default' => $isGrace ? 0 : (new Allowance($customer->getKey()))->withoutOverride($wanted['key']),
            default => (int) ($wanted['to'] === 'on'),
        };
        $until = isset($wanted['until']) ? Calendar::endOf($wanted['until']) : null;

        return [$wanted['key'], $value, $until];
    }

    /**
     * Who gets the workspace.
     *
     * @param  array<mixed>  $input
     */
    private function heir(?Authenticatable $staff, Workspace $workspace, array $input): Model&Authenticatable
    {
        StaffPermission::Transfer->require($staff);
        /** @var array{email: string} $wanted */
        $wanted = Form::validate($input, ['email' => ['required', 'string', 'max:255']], [], ['email' => __('email address')]);

        $to = app(Panel::class)->getUserModel()::query()->whereRaw('lower(email) = ?', [Str::lower(trim($wanted['email']))])->first();
        if (! $to instanceof Authenticatable || Access::customer($to)?->exists() !== true) {
            throw ValidationException::withMessages(['email' => __('Nobody with a verified account that isn\'t locked has this address.')]);
        }
        $this->requireOther($staff, $to->getKey(), __('You can\'t give a workspace to yourself. Ask a colleague.'));
        if ($workspace->owner_id === $to->getKey()) {
            throw ValidationException::withMessages(['email' => __('This is the owner now.')]);
        }

        return $to;
    }

    /** @param  array<mixed>  $input */
    private function reason(array $input): string
    {
        /** @var array{reason: string} $valid */
        $valid = Form::validate($input, ['reason' => self::REASON], [
            'reason.required' => __('Say why. It is kept in the activity log.'),
            'reason.regex' => __('Say why. It is kept in the activity log.'),
        ], ['reason' => __('reason')]);

        return trim($valid['reason']);
    }

    /**
     * The reason, and the rest of what somebody filled in. A form hears about both at once, each under its own field.
     *
     * @template T
     *
     * @param  array<mixed>  $input
     * @param  Closure(): T  $rest
     * @return array{string, T}
     */
    private function withReason(array $input, Closure $rest): array
    {
        try {
            $reason = $this->reason($input);
        } catch (ValidationException $missing) {
            try {
                $rest();
            } catch (ValidationException $e) {
                throw ValidationException::withMessages([...$missing->errors(), ...$e->errors()]);
            }
            throw $missing;
        }

        return [$reason, $rest()];
    }

    /** Nobody decides what they may have themselves, also not while they use the panel as someone else. */
    private function requireOther(?Authenticatable $staff, mixed $customer, string $why): void
    {
        $key = is_scalar($customer) ? (string) $customer : '';
        $me = Access::id($staff);
        if ((is_scalar($me) && (string) $me === $key) || ($this->impersonation->impersonator()['id'] ?? null) === $key) {
            throw ValidationException::withMessages(['reason' => $why]);
        }
    }

    /**
     * In the order of SPEC 5.3: people first, by id.
     *
     * @param  list<mixed>  $people
     * @return Collection<int, mixed> the keys of those who are there
     */
    private function lock(array $people): Collection
    {
        $query = app(Panel::class)->getUserModel()::query();

        return $query->whereKey($people)->orderBy($query->getModel()->getKeyName())->lockForUpdate()->get()->map(fn (Model $user): mixed => $user->getKey())->toBase();
    }

    /**
     * The workspace as it is now, with its owner locked. It goes by the
     * owner who was read before the transaction: a read in it, before the
     * locks, would fix what MySQL shows to a moment that is over by then.
     *
     * @param  mixed  $other  the key of someone else it is about
     */
    private function lockWorkspace(Workspace $seen, mixed $other = null): Workspace
    {
        $this->lock([$seen->owner_id, $other]);
        $workspace = Workspace::query()->whereKey($seen->id)->lockForUpdate()->first() ?? throw (new ModelNotFoundException)->setModel(Workspace::class);
        if ($workspace->owner_id !== $seen->owner_id) {
            throw ValidationException::withMessages(['reason' => __('This has just been changed. Please try again.')]);
        }

        return $workspace;
    }
}
