<?php

namespace App\Http\Controllers\subscription;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SubscriptionPlan;
use Inertia\Inertia;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubscriptionPlanController extends Controller
{
    // it will display the subscription plans to the user

    public function index()
    {
        // fetch all active subscription plans from the database, ordered by sort_order.

        $plans = SubscriptionPlan::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        // return the plans to the Inertia view for rendering.

        return Inertia::render('subscription/plans', [
            'plans' => $plans,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        // 1. Validate the information submitted by React.

        $validated = $request->validate([
            'subscription_plan_id' => [
                'required',
                'integer',
                'exists:subscription_plans,id',
            ],

            'billing_cycle' => [
                'required',
                'in:monthly,yearly',
            ],
        ]);

        // 2. Get the organization resolved by our middleware.

        $organization = $request->attributes->get('currentOrganization');

        // 3. Start a database transaction.

        DB::transaction(function () use ($validated, $organization) {

            // 4. Lock the organization to prevent simultaneous trial creation.

            $lockedOrganization = $organization->newQuery()
                ->whereKey($organization->id)
                ->lockForUpdate()
                ->firstOrFail();

            // 5. Check if the organization already has an active subscription or running trial.

            $existingSubscription = $lockedOrganization->subscriptions()
                ->where(function ($query) {

                    // An active subscription already exists.

                    $query->where('status', 'active')

                        // Or the organization has a running free trial.

                        ->orWhere(function ($trialQuery) {
                            $trialQuery->where('status', 'trialing')
                                ->where('trial_ends_at', '>', now());
                        })

                        // Or the organization is still within its payment grace period.

                        ->orWhere(function ($graceQuery) {
                            $graceQuery->where('status', 'past_due')
                                ->where('grace_ends_at', '>', now());
                        });
                })->exists();

            if ($existingSubscription) {
                throw ValidationException::withMessages([
                    'subscription_plan_id' =>
                    'Your organization already has an active subscription or running trial.',
                ]);
            }

            // 6. Retrieve the selected active plan from the database.
            $plan = SubscriptionPlan::query()
                ->whereKey($validated['subscription_plan_id'])
                ->where('is_active', true)
                ->first();

            if (!$plan) {
                throw ValidationException::withMessages([
                    'subscription_plan_id' =>
                    'The selected subscription plan is unavailable.',
                ]);
            }

            // 7. Determine the correct subscription price.
            $subscriptionAmount = $validated['billing_cycle'] === 'monthly'
                ? $plan->monthly_price
                : $plan->yearly_price;

            // 8. Record the trial start and expiry dates.
            $trialStartedAt = now();

            $trialEndsAt = $trialStartedAt->copy()->addDays(
                (int) config('subscriptions.trial_days', 14)
            );

            // 9. Create the organization's trial subscription.
            $lockedOrganization->subscriptions()->create([
                'subscription_plan_id' => $plan->id,
                'billing_cycle' => $validated['billing_cycle'],
                'status' => 'trialing',
                'currency' => 'UGX',
                'subscription_amount' => $subscriptionAmount,
                'setup_fee_amount' => $plan->setup_fee,
                'trial_started_at' => $trialStartedAt,
                'trial_ends_at' => $trialEndsAt,
                'auto_renew' => false,
            ]);
        });

        // 10. Redirect the user after successful trial creation.
        return to_route('dashboard')
            ->with('success', 'Your free trial has started successfully.');
    }
}
