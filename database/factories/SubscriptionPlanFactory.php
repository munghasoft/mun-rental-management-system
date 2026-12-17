<?php

namespace Database\Factories;

use App\Models\SubscriptionPlan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SubscriptionPlan>
 */
class SubscriptionPlanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => 'Starter',
            'slug' => 'starter',
            'description' => 'Starter subscription plan for testing.',
            'min_units' => 1,
            'max_units' => 10,
            'max_users' => 2,
            'monthly_price' => 50000,
            'yearly_price' => 500000,
            'setup_fee' => 50000,
            'free_sms_per_month' => 40,
            'features' => [
                'rent_ledger',
                'partial_payments',
                'receipts',
            ],
            'is_active' => true,
            'sort_order' => 1,
        ];
    }
}
