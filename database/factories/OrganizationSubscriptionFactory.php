<?php

namespace Database\Factories;

use App\Models\OrganizationSubscription;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrganizationSubscription>
 */
class OrganizationSubscriptionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => \App\Models\Organization::factory(),
            'subscription_plan_id' => \App\Models\SubscriptionPlan::factory(),

            'billing_cycle' => 'monthly',
            'status' => 'trialing',

            'currency' => 'UGX',
            'subscription_amount' => 50000,
            'setup_fee_amount' => 50000,

            'trial_started_at' => now(),
            'trial_ends_at' => now()->addDays(14),

            'current_period_starts_at' => null,
            'current_period_ends_at' => null,

            'grace_ends_at' => null,
            'cancelled_at' => null,

            'auto_renew' => false,
            'notes' => 'Automated subscription lifecycle test.',
        ];
    }
}
