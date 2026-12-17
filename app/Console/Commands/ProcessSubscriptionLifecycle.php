<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\OrganizationSubscription;
use Illuminate\Support\Facades\DB;

class ProcessSubscriptionLifecycle extends Command
{
    protected $signature = 'app:process-subscription-lifecycle';

    protected $description = 'Process subscription trials, payment periods, and grace periods.';

    public function handle()
    {
        // OPERATION 1: Expire completed free trials.

        $expiredTrials = 0;

        OrganizationSubscription::query()
            ->where('status', 'trialing')
            ->whereNotNull('trial_ends_at')
            ->where('trial_ends_at', '<=', now())
            ->chunkById(100, function ($subscriptions) use (&$expiredTrials) {

                foreach ($subscriptions as $subscription) {

                    DB::transaction(function () use ($subscription, &$expiredTrials) {

                        $lockedSubscription = OrganizationSubscription::query()
                            ->whereKey($subscription->id)
                            ->lockForUpdate()
                            ->first();

                        if (
                            $lockedSubscription &&
                            $lockedSubscription->status === 'trialing' &&
                            $lockedSubscription->trial_ends_at &&
                            $lockedSubscription->trial_ends_at->lte(now())
                        ) {
                            $lockedSubscription->update([
                                'status' => 'expired',
                            ]);

                            $expiredTrials++;
                        }
                    });
                }
            });

        $this->info("Expired {$expiredTrials} free trial(s).");


        // OPERATION 2: Move expired paid subscriptions into grace periods.

        $pastDueSubscriptions = 0;

        OrganizationSubscription::query()
            ->where('status', 'active')
            ->whereNotNull('current_period_ends_at')
            ->where('current_period_ends_at', '<=', now())
            ->chunkById(100, function ($subscriptions) use (&$pastDueSubscriptions) {

                foreach ($subscriptions as $subscription) {

                    DB::transaction(function () use ($subscription, &$pastDueSubscriptions) {

                        $lockedSubscription = OrganizationSubscription::query()
                            ->whereKey($subscription->id)
                            ->lockForUpdate()
                            ->first();

                        if (
                            $lockedSubscription &&
                            $lockedSubscription->status === 'active' &&
                            $lockedSubscription->current_period_ends_at &&
                            $lockedSubscription->current_period_ends_at->lte(now())
                        ) {
                            $graceEndsAt = $lockedSubscription->current_period_ends_at
                                ->copy()
                                ->addDays((int) config('subscriptions.grace_days', 7));

                            $lockedSubscription->update([
                                'status' => 'past_due',
                                'grace_ends_at' => $graceEndsAt,
                            ]);

                            $pastDueSubscriptions++;
                        }
                    });
                }
            });

        $this->info("Moved {$pastDueSubscriptions} subscription(s) to past due.");


        // OPERATION 3: Expire subscriptions whose grace periods have ended.

        $expiredSubscriptions = 0;

        OrganizationSubscription::query()
            ->where('status', 'past_due')
            ->whereNotNull('grace_ends_at')
            ->where('grace_ends_at', '<=', now())
            ->chunkById(100, function ($subscriptions) use (&$expiredSubscriptions) {

                foreach ($subscriptions as $subscription) {

                    DB::transaction(function () use ($subscription, &$expiredSubscriptions) {

                        $lockedSubscription = OrganizationSubscription::query()
                            ->whereKey($subscription->id)
                            ->lockForUpdate()
                            ->first();

                        if (
                            $lockedSubscription &&
                            $lockedSubscription->status === 'past_due' &&
                            $lockedSubscription->grace_ends_at &&
                            $lockedSubscription->grace_ends_at->lte(now())
                        ) {
                            $lockedSubscription->update([
                                'status' => 'expired',
                            ]);

                            $expiredSubscriptions++;
                        }
                    });
                }
            });

        $this->info("Expired {$expiredSubscriptions} subscription(s).");

        return self::SUCCESS;
    }
}