<?php

namespace Database\Seeders;

use App\Models\SubscriptionPlan;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SubscriptionPlanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        //

        $plans = [
            [
                'name' => 'Starter',
                'slug' => 'starter',
                'description' => 'Essential rent management for small landlords.',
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
            ],

            [
                'name' => 'Growth',
                'slug' => 'growth',
                'description' => 'Advanced rent and utility management for growing portfolios.',
                'min_units' => 11,
                'max_units' => 30,
                'max_users' => 3,
                'monthly_price' => 120000,
                'yearly_price' => 1200000,
                'setup_fee' => 100000,
                'free_sms_per_month' => 90,

                'features' => [
                    'rent_ledger',
                    'partial_payments',
                    'receipts',
                    'utility_submeter_billing',
                ],

                'is_active' => true,
                'sort_order' => 2,
            ],

            [
                'name' => 'Scale',
                'slug' => 'scale',
                'description' => 'Comprehensive management for larger property portfolios.',
                'min_units' => 31,
                'max_units' => 50,
                'max_users' => 6,
                'monthly_price' => 250000,
                'yearly_price' => 2500000,
                'setup_fee' => 200000,
                'free_sms_per_month' => 200,

                'features' => [
                    'rent_ledger',
                    'partial_payments',
                    'receipts',
                    'utility_submeter_billing',
                    'document_storage',
                    'nin_storage',
                    'ura_rental_tax_reports',
                ],

                'is_active' => true,
                'sort_order' => 3,
            ],

            [
                'name' => 'Enterprise',
                'slug' => 'enterprise',
                'description' => 'Complete property management for larger property portfolios and agencies.',
                'min_units' => 51,
                'max_units' => 99,
                'max_users' => 10,
                'monthly_price' => 350000,
                'yearly_price' => 3500000,
                'setup_fee' => 250000,
                'free_sms_per_month' => 300,

                'features' => [
                    'rent_ledger',
                    'partial_payments',
                    'receipts',
                    'utility_submeter_billing',
                    'document_storage',
                    'nin_storage',
                    'ura_rental_tax_reports',
                    'multi_owner_payout_statements',
                ],

                'is_active' => true,
                'sort_order' => 4,
            ],

            [
                'name' => 'Corporate',
                'slug' => 'corporate',
                'description' => 'Premium property management for large organizations, starting at UGX 600,000 per month. Larger portfolios receive custom quotations.',
                'min_units' => 100,
                'max_units' => null,
                'max_users' => null,
                'monthly_price' => 600000,
                'yearly_price' => 6000000,
                'setup_fee' => 500000,
                'free_sms_per_month' => 600,

                'features' => [
                    'rent_ledger',
                    'partial_payments',
                    'receipts',
                    'utility_submeter_billing',
                    'document_storage',
                    'nin_storage',
                    'ura_rental_tax_reports',
                    'multi_owner_payout_statements',
                    'multi_organization_management',
                    'consolidated_portfolio_reports',
                    'api_integrations',
                    'property_support',
                ],

                'is_active' => true,
                'sort_order' => 5,
            ],
        ];

        foreach ($plans as $plan) {
            SubscriptionPlan::updateOrCreate(
                ['slug' => $plan['slug']], $plan
            );
        }
    }
}
