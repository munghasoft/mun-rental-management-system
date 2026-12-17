<?php

use App\Models\User;
use App\Models\Organization;
use App\Models\OrganizationSubscription;

use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;

function createOrganizationWithOwner(): array
{
    $user = User::factory()->create();

    $organization = Organization::factory()->create();

    $user->organizations()->attach($organization->id, [
        'role' => 'organization_owner',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    return [$user, $organization];
}

test('organization with a valid active subscription can access dashboard', function () {

    // Create an authenticated user and their organization.

    [$user, $organization] = createOrganizationWithOwner();

    // Create an active subscription whose paid period has not ended.

    OrganizationSubscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => 'active',
        'current_period_starts_at' => now()->subDays(10),
        'current_period_ends_at' => now()->addDays(20),
    ]);

    // Authenticate the user and visit the dashboard.

    actingAs($user)
        ->get(route('dashboard'))

        // Confirm the dashboard is displayed successfully.

        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
        );
});


test('organization with an expired active subscription cannot access dashboard', function () {

    // Create an authenticated user and their organization.

    [$user, $organization] = createOrganizationWithOwner();

    // Create an active subscription whose paid period ended yesterday.

    OrganizationSubscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => 'active',
        'current_period_starts_at' => now()->subDays(40),
        'current_period_ends_at' => now()->subDay(),
    ]);

    // Authenticate the user and visit the dashboard.

    actingAs($user)
        ->get(route('dashboard'))

        // Confirm access is denied and the user is redirected.

        ->assertRedirect(route('subscription.plans.index'));
});

test('organization with an active subscription missing period end date cannot access dashboard', function () {

    // Create an authenticated user and their organization.

    [$user, $organization] = createOrganizationWithOwner();

    // Create an active subscription without a paid period end date.

    OrganizationSubscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => 'active',
        'current_period_starts_at' => now()->subDays(10),
        'current_period_ends_at' => null,
    ]);

    // Authenticate the user and visit the dashboard.

    actingAs($user)
        ->get(route('dashboard'))

        // Confirm access is denied.

        ->assertRedirect(route('subscription.plans.index'));
});


test('organization with a valid free trial can access dashboard', function () {

    // Create an authenticated user and their organization.

    [$user, $organization] = createOrganizationWithOwner();

    // Create a trial subscription that has not expired.

    OrganizationSubscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => 'trialing',
        'trial_started_at' => now()->subDays(3),
        'trial_ends_at' => now()->addDays(11),
        'current_period_ends_at' => null,
    ]);

    // Authenticate the user and visit the dashboard.

    actingAs($user)
        ->get(route('dashboard'))

        // Confirm the dashboard is accessible.

        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
        );
});