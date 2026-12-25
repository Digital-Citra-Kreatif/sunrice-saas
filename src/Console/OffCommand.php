<?php

declare(strict_types=1);

namespace Sunrice\Saas\Console;

use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Sunrice\Admin\Panel;
use Sunrice\Saas\Billing\Invoice;
use Sunrice\Saas\Billing\InvoiceStatus;
use Sunrice\Saas\Billing\Midtrans;
use Sunrice\Saas\Billing\Payment;
use Sunrice\Saas\Billing\PaymentStatus;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Plans\Pause;
use Sunrice\Saas\Plans\Product;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Readiness;
use Sunrice\Saas\Staff\Words;
use Sunrice\Saas\Workspaces\Member;
use Sunrice\Saas\Workspaces\Workspace;

/**
 * Run before multi-tenant is turned off, to see what that means, and after,
 * to pause what has an end date and tell the app what is in use again (SPEC
 * 2.3). It deletes nothing: everything is there when it is turned on again.
 * With customers who pay it asks how many that are, so that whoever turns it
 * off has seen them.
 *
 * @internal
 */
final class OffCommand extends Command
{
    /** People listed by name; the rest is a number, unless with -v. */
    private const LISTED = 20;

    protected $signature = 'saas:off
        {--paying= : How many paying customers there are, to show that you have seen them}
        {--since= : The day it was turned off, such as 2027-01-31, when that was earlier than this says}
        {--dry-run : Only show what would happen}';

    protected $description = 'Show what turning multi-tenant off means, and finish after it is turned off';

    public function handle(): int
    {
        if (Readiness::missing() !== []) {
            $this->components->info('There is nothing of multi-tenant here.');

            return self::SUCCESS;
        }

        $on = Saas::multiTenant();
        $counted = is_string($this->option('paying')) ? $this->option('paying') : null;
        $said = $this->option('since');
        $since = is_string($said) ? self::day($said) : Pause::guess();
        if ($since === null || $since->isFuture()) {
            $this->components->error('"'.(is_string($said) ? $said : '').'" is no day in the past, such as 2027-01-31. Nothing was changed.');

            return self::FAILURE;
        }
        $owners = Workspace::query()->distinct()->count('owner_id');
        $members = Member::query()->whereNotNull('user_id')->whereNotIn('user_id', Workspace::query()->select('owner_id'))->distinct()->count('user_id');
        $this->components->twoColumnDetail($on ? 'People who lose the customer area' : 'People without the customer area', "Owners: {$owners}, members: {$members}");
        $this->components->twoColumnDetail('Kept for when it is turned on again', Workspace::query()->count().' workspaces');
        foreach (Saas::entities() as $entity) {
            $inactive = fn (array $reasons): int => (new $entity->model)->newQueryWithoutScopes()->whereIn('inactive_reason', $reasons)->count();
            $this->components->twoColumnDetail("{$entity->label} ".($on ? 'that limits switched off, in use again' : 'in use again'), (string) $inactive(InactiveReason::automatic()));
            $this->components->twoColumnDetail("{$entity->label} switched off by hand, stay off", (string) $inactive([InactiveReason::Choice->value, InactiveReason::Staff->value]));
        }
        [$paying, $waiting] = $this->money($on);
        $running = Pause::begin($since, earlier: is_string($said), dry: true);
        $this->components->twoColumnDetail('Plans and limits with an end date, and invoices to pay, '.($on ? 'that wait until it is on again' : 'to pause now'), "Plans: {$running['plans']}, limits: {$running['limits']}, invoices: {$running['invoices']}");
        foreach (Pause::waiting() as $day => $count) {
            $this->components->twoColumnDetail("Paused already, since {$day}", "Plans: {$count['plans']}, limits: {$count['limits']}, invoices: {$count['invoices']}");
        }
        if (! $on && array_sum($running) > 0) {
            $this->components->twoColumnDetail('The day it was turned off, as far as is known', Calendar::day($since));
            is_string($said) || $this->components->warn('Was that another day? Say so with --since=2027-01-31. They get back the days from then on.');
        }

        if ($on) {
            $why = match (true) {
                $waiting > 0 => "Payments wait for an answer: {$waiting}. When it is off nobody can give one, so decide about them first, under Payments.",
                $counted !== null && $counted !== (string) $paying => "There are {$paying} paying customers, and not {$counted}. Look at the list.",
                $paying > 0 && $counted === null => "Paying customers lose their access: {$paying}. If that is what you want, say so with --paying={$paying}.",
                default => null,
            };
            if ($why !== null) {
                $this->option('dry-run') ? $this->components->warn($why) : $this->components->error($why.' Don\'t turn it off yet. Nothing was changed.');

                return $this->option('dry-run') ? self::SUCCESS : self::FAILURE;
            }
            $this->components->info('Nothing was changed. This app is still multi-tenant.');
            $this->components->bulletList([
                'On every server: set SUNRICE_MULTI_TENANT=false, run "php artisan optimize" if you cache the config or the routes, restart the queue workers.',
                'Then run "php artisan saas:off" again, on the same day: it pauses the plans, and tells the app what is in use again.',
            ]);
        } elseif ($this->option('dry-run')) {
            $this->components->info('A dry run: nothing was changed, and the app was told nothing.');
        } else {
            Pause::begin($since, earlier: is_string($said));
            Reconcile::announce();
            $this->components->info('This app is single tenant. It was told what is in use again.');
        }

        return self::SUCCESS;
    }

    /**
     * Who paid for what they have, and what is still under way.
     *
     * @return array{int, int} how many people that are, and how many payments wait for an answer
     */
    private function money(bool $on): array
    {
        if (! Readiness::hasInvoices()) {
            return [0, 0];
        }
        $paying = Subscription::query()->running()->where(fn (Builder $any) => $any->whereNotNull('invoice_id')->orWhereNotNull('next_invoice_id'));
        $count = $paying->count();
        $this->components->twoColumnDetail('Paying customers', (string) $count);
        $plans = $paying->orderBy('user_id')->when(! $this->output->isVerbose(), fn (Builder $query) => $query->limit(self::LISTED))->get();
        $people = app(Panel::class)->getUserModel()::query()->whereKey($plans->pluck('user_id')->all())->get();
        $products = Product::query()->get();
        foreach ($plans as $plan) {
            $person = $people->find($plan->user_id);
            $name = $person === null ? '?' : implode(' ', [Words::person($person)['name'], '<'.Words::person($person)['email'].'>']);
            $what = $products->find($plan->product_id)->name ?? '?';
            $until = $plan->resume()->nextEnd() ?? $plan->end();
            $this->components->twoColumnDetail("  {$name}", $what.($until === null ? ', without an end' : ', until '.Calendar::day($until)));
        }
        $count > count($plans) && $this->components->twoColumnDetail('  And more, shown with -v', (string) ($count - count($plans)));

        $open = Invoice::query()->where('status', InvoiceStatus::Open);
        $waiting = Payment::query()->waiting()->count();
        $this->components->twoColumnDetail('Invoices still to be paid, '.($on ? 'which nobody can until it is on again' : 'which nobody can now'), (string) $open->count());
        $this->components->twoColumnDetail('Payments that wait for an answer', (string) $waiting);
        $on || $waiting === 0 || $this->components->warn('They paid, and staff can\'t answer them while it is off. Find them by hand, or turn it on again for that.');
        $this->midtrans($on);

        return [$count, $waiting];
    }

    /** What can still come through Midtrans, and what came and waits. There it is found by its order. */
    private function midtrans(bool $on): void
    {
        $payments = Payment::query()->where('method', Midtrans::METHOD)->whereIn('status', [PaymentStatus::Pending, PaymentStatus::Review])->with('invoice')->orderBy('id')->get();
        $this->payments('Payments under way at Midtrans, '.($on ? 'recorded if they come' : 'recorded if they come, with a mail to the seller'), $payments->where('status', PaymentStatus::Pending));
        $this->payments('Money that came through Midtrans, and nobody decided about', $payments->where('status', PaymentStatus::Review)->filter(Midtrans::came(...)));
        $this->payments('Payments of which Midtrans can\'t say yet whether they were paid', $payments->where('status', PaymentStatus::Review)->reject(Midtrans::came(...)));
        $this->payments('Money that went back at Midtrans, and nobody recorded', Payment::query()->unrecorded()->with('invoice')->orderBy('id')->get());
    }

    /** @param  Collection<int, Payment>  $payments */
    private function payments(string $title, Collection $payments): void
    {
        $payments->isEmpty() || $this->components->twoColumnDetail($title, (string) $payments->count());
        foreach ($this->output->isVerbose() ? $payments : $payments->take(self::LISTED) as $payment) {
            $this->components->twoColumnDetail("  {$payment->invoice->number}, {$payment->currency} {$payment->received()}", Midtrans::order($payment));
        }
    }

    private static function day(string $said): ?CarbonImmutable
    {
        return CarbonImmutable::hasFormat($said, 'Y-m-d') ? CarbonImmutable::parse($said, Calendar::zone())->startOfDay()->setTimezone(now()->getTimezone()) : null;
    }
}
