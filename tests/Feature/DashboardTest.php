<?php

use App\Models\User;
use App\Models\Organization;
use App\Models\OrganizationSubscription;
use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

test('guests are redirected to the login page', function () {

    get('/dashboard')
    ->assertRedirect('/login');
});


test('authenticated users with an active organization and valid trial can visit the dashboard', function () {

    // Create the user who will sign in.
    $user = User::factory()->create();

    // Create an organization for this user.
    $organization = Organization::factory()->create();

    // Give the user active membership in the organization.
    $user->organizations()->attach($organization->id, [
        'role' => 'organization_owner',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    // Create a valid trial subscription for the organization.
    OrganizationSubscription::factory()->create([
        'organization_id' => $organization->id,
        'status' => 'trialing',
        'trial_started_at' => now()->subDays(3),
        'trial_ends_at' => now()->addDays(11),
        'current_period_ends_at' => null,
    ]);

    // Sign in and visit the dashboard.
    actingAs($user)
        ->get('/dashboard')
        ->assertOk();
});