<?php

use App\Models\OrganizationSubscription;
use Illuminate\Support\Facades\Artisan;

test('expired free trials are automatically marked as expired', function () {

    // Create a subscription whose trial ended yesterday.

    $subscription = OrganizationSubscription::factory()->create([
        'status' => 'trialing',
        'trial_started_at' => now()->subDays(15),
        'trial_ends_at' => now()->subDay(),
    ]);

    // Run the subscription lifecycle command.

    Artisan::call('app:process-subscription-lifecycle');

    // Refresh the subscription from the database.

    $subscription->refresh();

    // Confirm that its status is now expired.

    expect($subscription->status)->toBe('expired');
});


test('expired paid subscriptions move into the grace period', function () {

    $subscription = OrganizationSubscription::factory()->create([
        'status' => 'active',
        'trial_started_at' => null,
        'trial_ends_at' => null,
        'current_period_starts_at' => now()->subMonth(),
        'current_period_ends_at' => now()->subDay(),
        'grace_ends_at' => null,
    ]);

    Artisan::call('app:process-subscription-lifecycle');

    $subscription->refresh();

    expect($subscription->status)->toBe('past_due');

    expect($subscription->grace_ends_at->toDateString())
        ->toBe(now()->subDay()->addDays(7)->toDateString());
});


test('subscriptions expire when their grace period ends', function () {

    $subscription = OrganizationSubscription::factory()->create([
        'status' => 'past_due',
        'trial_started_at' => null,
        'trial_ends_at' => null,
        'current_period_ends_at' => now()->subDays(8),
        'grace_ends_at' => now()->subDay(),
    ]);

    Artisan::call('app:process-subscription-lifecycle');

    $subscription->refresh();

    expect($subscription->status)->toBe('expired');
});

test('valid subscriptions remain unchanged', function () {

    $subscription = OrganizationSubscription::factory()->create([
        'status' => 'trialing',
        'trial_started_at' => now()->subDays(3),
        'trial_ends_at' => now()->addDays(11),
        'current_period_ends_at' => null,
        'grace_ends_at' => null,
    ]);

    Artisan::call('app:process-subscription-lifecycle');

    $subscription->refresh();

    expect($subscription->status)->toBe('trialing');
});