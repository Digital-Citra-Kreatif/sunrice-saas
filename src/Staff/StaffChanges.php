<?php

declare(strict_types=1);

namespace Sunrice\Saas\Staff;

use Carbon\CarbonImmutable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Sunrice\Admin\Activity\ActivityLog;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Users\Impersonation;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Facades\Saas;
use Sunrice\Saas\Limits\AccessSettings;
use Sunrice\Saas\Limits\Allowance;
use Sunrice\Saas\Limits\Excess;
use Sunrice\Saas\Limits\InactiveReason;
use Sunrice\Saas\Limits\Override;
use Sunrice\Saas\Limits\Reconcile;
use Sunrice\Saas\Limits\ReconcileOwners;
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

    public function __construct(private ActivityLog $log, private Impersonation $impersonation) {}

    /**
     * Gives one customer a limit or feature of their own, or takes that away.
     *
     * @param  array<mixed>  $input  key, to (number, unlimited, on, off, default), value, until, reason, confirmed
     */
    public function override(?Authenticatable $staff, Model $customer, array $input): void
    {
        StaffPermission::Override->require($staff);
        $this->requireOther($staff, $customer->getKey(), __('You can\'t change your own limits and features. Ask a colleague.'));
        [$key, $value, $until] = $this->wanted($customer, $input);
        $reason = $this->reason($input);

        DB::transaction(function () use ($staff, $customer, $input, $key, $value, $until, $reason): void {
            $id = $customer->getKey();
            $this->lock([$id, Access::id($staff)])->contains($id) || throw (new ModelNotFoundException)->setModel($customer::class);
            $before = Override::query()->where('user_id', $id)->where('key', $key)->lockForUpdate()->first();
            $after = $input['to'] === 'default' ? null : (new Override)->forceFill([
                'user_id' => $id, 'key' => $key, 'value' => $value, 'expires_at' => $until, 'reason' => $reason, 'created_by' => Access::id($staff),
            ]);
            [$from, $to] = [self::said($key, $before), self::said($key, $after)];
            if ($from === $to) {
                throw ValidationException::withMessages(['to' => __('This is what they have now.')]);
            }
            $before?->delete();
            $after?->save();

            $isLimit = ! isset(Saas::features()[$key]);
            $isLimit && $this->confirm(Excess::of($id), $input);
            $this->record('changed the limits of', 'customer', $id, Words::person($customer)['name'], $reason, [$key => [$from, $to]]);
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
        StaffPermission::Override->require($staff);
        [$key, $value] = $this->wanted($customer, $input);

        return isset(Saas::features()[$key]) ? [] : Excess::of($customer->getKey(), instead: [$key => $value]);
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
            $this->record($on ? 'switched on' : 'switched off', $type === null ? 'workspace' : $type->key, $locked->getKey(), Words::title($locked), $reason, ['state' => [Words::state($was), Words::state($state)]]);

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
        $to = $this->heir($staff, $workspace, $input);
        $reason = $this->reason($input);

        DB::transaction(function () use ($workspace, $to, $input, $reason): void {
            $locked = $this->lockWorkspace($workspace, $to->getKey());
            $from = $locked->owner_id;
            if (Access::customer($to)?->lockForUpdate()->first() === null) {
                throw ValidationException::withMessages(['email' => __('This has just been changed. Please try again.')]);
            }

            $before = Words::person($locked->owner)['name'];
            $locked->handOver($to->getKey());
            $this->confirm(Excess::of($to->getKey()), $input);
            $this->record('transferred', 'workspace', $locked->id, $locked->name, $reason, ['owner' => [$before, Words::person($to)['name']]]);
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
        $reason = $this->reason($input);

        // One at a time, and nobody waits: whoever comes second has not seen what the first one saves.
        $saving = Cache::lock('saas.access', 60);
        $saving->get() || throw self::unseen();
        try {
            $limits = $this->saveAccess($input, $reason);
        } finally {
            $saving->release();
        }
        if ($limits) {
            ReconcileOwners::dispatch();
        }
    }

    /**
     * @param  array<mixed>  $input
     * @return bool whether limits changed
     */
    private function saveAccess(array $input, string $reason): bool
    {
        $now = new AccessSettings;
        $version = AccessForm::version($now);
        // Admin reads the settings once for a request: one that began before the last save still has the old ones.
        if (($input['version'] ?? null) !== $version || Cache::get('saas.access.saved', $version) !== $version) {
            throw self::unseen();
        }
        $new = AccessForm::fill($input);
        $changes = AccessForm::changes($now, $new);
        if ($changes === []) {
            throw ValidationException::withMessages(['reason' => __('Nothing was changed.')]);
        }
        $this->confirm(AccessImpact::of($now, $new), $input);

        // Not in a transaction: Admin clears its cache of settings when they are saved, and another
        // request would fill it again with the old ones before the commit.
        $this->record('updated', 'settings', 'access', 'Access settings', $reason, $changes);
        $new->save();
        Cache::put('saas.access.saved', AccessForm::version($new), 60); // Longer than a request takes.

        return AccessImpact::changesLimits($now, $new);
    }

    private static function unseen(): ValidationException
    {
        return ValidationException::withMessages(['version' => __('Someone else changed this meanwhile. Load the page again.')]);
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
        $zone = Calendar::zone();
        /** @var array{key: string, to: string, value?: int, until?: string|null} $wanted */
        $wanted = Validator::validate($input, [
            'key' => ['required', 'string', Rule::in(['workspaces', ...array_keys(Saas::entities()), ...array_keys(Saas::features())])],
            'to' => ['required', 'string', Rule::in($isFeature ? ['on', 'off', 'default'] : ['number', 'unlimited', 'default'])],
            'value' => ['exclude_unless:to,number', 'required', 'integer:strict', 'min:0', 'max:1000000'],
            'until' => ['exclude_if:to,default', 'present', 'nullable', 'date_format:Y-m-d', 'after_or_equal:'.now($zone)->toDateString(), 'before:'.now($zone)->addYears(10)->toDateString()],
        ], ['until.present' => __('Choose until when, or that it has no end.')], ['to' => __('choice'), 'value' => __('number'), 'until' => __('end date')]);

        $value = match ($wanted['to']) {
            'number' => $wanted['value'] ?? 0,
            'unlimited' => null,
            'default' => (new Allowance($customer->getKey()))->withoutOverride($wanted['key']),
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
        $wanted = Validator::validate($input, ['email' => ['required', 'string', 'max:255']], [], ['email' => __('email address')]);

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
        $valid = Validator::validate($input, ['reason' => self::REASON], [
            'reason.required' => __('Say why. It is kept in the activity log.'),
            'reason.regex' => __('Say why. It is kept in the activity log.'),
        ], ['reason' => __('reason')]);

        return trim($valid['reason']);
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
     * Refuses to take more out of use than the person saw.
     *
     * @param  array<string, int>  $impact
     * @param  array<mixed>  $input
     */
    private function confirm(array $impact, array $input): void
    {
        $confirmed = is_array($input['confirmed'] ?? null) ? $input['confirmed'] : [];
        foreach ($impact as $key => $count) {
            $seen = filter_var($confirmed[$key] ?? 0, FILTER_VALIDATE_INT);
            if ($count > (int) $seen) {
                throw ValidationException::withMessages(['confirmed' => __('This takes away more than was shown: it has changed meanwhile. Look at it again, then save.')]);
            }
        }
    }

    /**
     * One line, or no change: the exception undoes it.
     *
     * @param  array<string, array{string, string}>  $changes  from and to, by name
     */
    private function record(string $action, string $type, mixed $id, string $label, string $reason, array $changes): void
    {
        $line = $this->log->record($action, $type, is_int($id) || is_string($id) ? $id : null, $label, [
            'changed' => array_keys($changes),
            'values' => array_map(fn (array $change): array => ['from' => $change[0], 'to' => $change[1]], $changes),
            'note' => $reason,
        ]);
        if ($line === null && $this->log->enabled()) {
            throw new RuntimeException('Nothing was changed: the activity log could not be written.');
        }
    }

    /** What an override gives, for the log. */
    private static function said(string $key, ?Override $override): string
    {
        return $override === null ? 'the default' : (match (true) {
            isset(Saas::features()[$key]) => $override->value === 1 ? 'on' : 'off',
            default => $override->value ?? 'unlimited',
        }).' '.($override->expires_at === null ? 'without an end' : 'until '.Calendar::day($override->expires_at));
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
