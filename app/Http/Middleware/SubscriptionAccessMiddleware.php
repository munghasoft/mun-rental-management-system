<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SubscriptionAccessMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        // Get the organization selected for the current request.
        
        $organization = $request->attributes->get('currentOrganization');

        // Block access if no organization was resolved.

        abort_unless($organization, 403);

        // Check whether the organization has an active subscription.

       $hasActiveSubscription = $organization->subscriptions()
            ->where('status', 'active')
            ->whereNotNull('current_period_ends_at')
            ->where('current_period_ends_at', '>', now())
            ->exists();

        // Check whether the organization has an unexpired free trial.

        $hasValidTrial = $organization->subscriptions()
            ->where('status', 'trialing')
            ->where('trial_ends_at', '>', now())
            ->exists();

        // Check whether the organization is still within its payment grace period.

        $hasValidGracePeriod = $organization->subscriptions()
            ->where('status', 'past_due')
            ->where('grace_ends_at', '>', now())
            ->exists();

        // Allow access if any of the three conditions is satisfied.

        if (
            $hasActiveSubscription ||
            $hasValidTrial ||
            $hasValidGracePeriod
        ) {
            return $next($request);
        }

        // Otherwise, redirect the organization to subscription plan selection.

        return redirect()
            ->route('subscription.plans.index')
            ->with(
                'error',
                'Your subscription is inactive or your trial or payment grace period has expired. Please select a subscription plan to continue.'
            );
    }
}