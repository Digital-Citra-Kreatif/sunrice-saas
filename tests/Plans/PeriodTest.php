<?php

declare(strict_types=1);

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Sunrice\Saas\Calendar;
use Sunrice\Saas\Plans\Interval;
use Sunrice\Saas\Plans\Subscription;
use Sunrice\Saas\Plans\Subscriptions;
use Sunrice\Saas\Plans\SubscriptionStatus;

beforeEach(function () {
    config(['sunrice-admin.timezone' => 'Asia/Jakarta']); // seven hours before UTC
    $this->olga = user('Olga');
    $this->at = fn (string $moment) => $this->travelTo(CarbonImmutable::parse($moment, 'Asia/Jakarta'));
    $this->start = fn (Interval $interval = Interval::Month) => Subscriptions::start($this->olga->id, product(['sites' => 2]), $interval);
    /** The days on which each period ends, renewed so many times. */
    $this->ends = function (int $times): array {
        return array_map(function (): string {
            $this->travelTo(Subscription::query()->sole()->ends_at->addMinute());

            return Calendar::day(Subscriptions::renew($this->olga->id)->ends_at);
        }, range(1, $times));
    };
});

it('ends at the last second of the day where the business is, and is stored in UTC', function () {
    ($this->at)('2027-01-15 10:00');
    $plan = ($this->start)();

    expect($plan->fresh()->ends_at->toIso8601String())->toBe('2027-02-15T16:59:59+00:00')
        ->and((array) DB::table('saas_subscriptions')->first(['starts_at', 'ends_at']))->toBe(['starts_at' => '2027-01-15 03:00:00', 'ends_at' => '2027-02-15 16:59:59']);
});

it('is stored in UTC and read as the same moment when the app has another time zone', function () {
    ($this->at)('2027-01-15 10:00');
    date_default_timezone_set('America/New_York');
    try {
        ($this->start)();
        expect(DB::table('saas_subscriptions')->value('ends_at'))->toBe('2027-02-15 16:59:59')
            ->and(Subscription::query()->sole()->ends_at->toIso8601String())->toBe('2027-02-15T11:59:59-05:00');
    } finally {
        date_default_timezone_set('UTC');
    }
    expect(Subscription::query()->sole()->ends_at->toIso8601String())->toBe('2027-02-15T16:59:59+00:00');
});

it('goes by the day it is there, not in UTC', function (string $start, string $end) {
    ($this->at)($start);
    expect(Calendar::day(($this->start)()->ends_at))->toBe($end);
})->with([
    'the last minute of January' => ['2027-01-31 23:59', '2027-02-28'],
    'the first of February, when it is still January in UTC' => ['2027-02-01 00:00', '2027-03-01'],
]);

it('counts months from the day it began on', function (string $start, Interval $interval, array $ends) {
    ($this->at)($start);
    $first = Calendar::day(($this->start)($interval)->ends_at);

    expect([$first, ...($this->ends)(count($ends) - 1)])->toBe($ends);
})->with([
    'a day that every month has' => ['2027-01-28 09:00', Interval::Month, ['2027-02-28', '2027-03-28', '2027-04-28']],
    'the 31st' => ['2027-01-31 09:00', Interval::Month, ['2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31']],
    'the 30th' => ['2027-12-30 09:00', Interval::Month, ['2028-01-30', '2028-02-29', '2028-03-30', '2028-04-30', '2028-05-30']],
    '29 February' => ['2028-02-29 09:00', Interval::Year, ['2029-02-28', '2030-02-28', '2031-02-28', '2032-02-29']],
    'a year' => ['2027-06-10 09:00', Interval::Year, ['2028-06-10', '2029-06-10']],
]);

it('ends at the end of the day also when the clock changes', function () {
    config(['sunrice-admin.timezone' => 'Europe/Amsterdam']);
    $this->travelTo(CarbonImmutable::parse('2027-02-28 12:00', 'Europe/Amsterdam'));
    expect(($this->start)()->ends_at->setTimezone('Europe/Amsterdam')->toDateTimeString())->toBe('2027-03-28 23:59:59');
});

describe('the next period', function () {
    beforeEach(function () {
        ($this->at)('2027-01-10 09:00');
        $this->plan = ($this->start)(); // until 10 February
        $this->renew = fn () => Subscriptions::renew($this->olga->id)->fresh();
    });

    it('follows on the last, also when it is paid in grace', function () {
        ($this->at)('2027-02-14 09:00');
        $this->plan->forceFill(['status' => SubscriptionStatus::Grace, 'grace_ends_at' => now()->addDays(3)])->save();
        $plan = ($this->renew)();

        expect([Calendar::day($plan->ends_at), $plan->status, $plan->grace_ends_at])->toBe(['2027-03-10', SubscriptionStatus::Active, null]);
    });

    it('starts now when all of it has passed, or the plan had ended', function (string $status) {
        ($this->at)($status === 'ended' ? '2027-02-20 09:00' : '2027-03-20 09:00');
        $this->plan->forceFill(['status' => $status])->save();
        $plan = ($this->renew)();

        expect([Calendar::day($plan->starts_at), $plan->status])->toBe([Calendar::day(now()), SubscriptionStatus::Active])
            ->and(Calendar::day($plan->ends_at))->toBe($status === 'ended' ? '2027-03-20' : '2027-04-20');
    })->with(['active', 'grace', 'ended']);

    it('counts from the end of a trial, and keeps that they had one', function () {
        $this->plan->forceFill(['status' => SubscriptionStatus::Trialing, 'trialed_at' => now(), 'ends_at' => Calendar::endOf('2027-02-28'), 'starts_at' => Calendar::endOf('2027-01-31')])->save();
        ($this->at)('2027-03-01 09:00');
        $plan = ($this->renew)();

        expect([Calendar::day($plan->ends_at), $plan->trialed_at === null])->toBe(['2027-03-28', false]);
    });

    it('is of what they chose for it, and that is asked once', function () {
        $this->plan->forceFill(['next_product_id' => product(['sites' => 1])->id, 'next_interval' => Interval::Year, 'cancelled_at' => now()])->save();
        ($this->at)('2027-02-11 00:00');
        $plan = ($this->renew)();

        expect([$plan->includes, Calendar::day($plan->ends_at), $plan->interval, $plan->next_product_id, $plan->next_interval, $plan->cancelled_at])
            ->toBe([['sites' => 1], '2028-02-10', Interval::Year, null, null, null]);
    });

    it('does not come before this one is over, nor after one without an end', function () {
        ($this->at)('2027-02-10 23:59:59');
        expect($this->renew)->toThrow(LogicException::class);
        ($this->at)('2027-02-11 00:00:00');
        expect(Calendar::day(($this->renew)()->ends_at))->toBe('2027-03-10');

        $forever = Subscriptions::start($this->olga->id, product(), Interval::Month, forever: true);
        $this->travel(9)->years();
        expect($forever->fresh()->ends_at)->toBeNull()->and($this->renew)->toThrow(LogicException::class)
            ->and(fn () => Subscriptions::renew(user('Mira')->id))->toThrow(LogicException::class);
    });
});

it('has one row for each person, whatever they had', function () {
    ($this->start)();
    Subscriptions::end($this->olga->id);
    ($this->start)(Interval::Year);

    expect(Subscription::query()->sole()->interval)->toBe(Interval::Year);
});
