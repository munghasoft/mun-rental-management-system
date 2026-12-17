import { Head,router, usePage } from '@inertiajs/react';
import { useState } from 'react';

// Convert database feature identifiers into readable descriptions.
// The database identifiers remain unchanged.
const featureLabels = {
    rent_ledger: 'Rent ledger and payment tracking',
    partial_payments: 'Partial rent payments',
    receipts: 'Payment receipts',
    utility_submeter_billing: 'Water and utility sub-meter billing',
    document_storage: 'Document storage',
    nin_storage: 'NIN document storage',
    ura_rental_tax_reports: 'URA rental tax reports',
    multi_owner_payout_statements: 'Multi-owner payout statements',
    multi_organization_management: 'Multi-organization management',
    consolidated_portfolio_reports: 'Consolidated portfolio reports',
    api_integrations: 'API integrations',
    property_support: 'Property support',
};

// Convert a feature into a readable label.
function formatFeature(feature) {
    // Database features are currently stored as strings.
    if (typeof feature === 'string') {
        // Use our readable label when one exists.
        if (featureLabels[feature]) {
            return featureLabels[feature];
        }

        // Make unknown feature identifiers readable too.
        return feature
            .replaceAll('_', ' ')
            .replace(/^./, (character) => character.toUpperCase());
    }

    // Also support features stored as objects.
    return feature?.name || feature?.label || null;
}

// Format prices using Ugandan Shillings.
function formatPrice(price) {
    if (price === null || price === undefined) {
        return 'Contact us';
    }

    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        maximumFractionDigits: 0,
    }).format(price);
}

function Plans({ plans = [] }) {
    
    // Get the current organization from the page props.

    const {currentOrganization, errors = {},} = usePage().props;

    // Stores the selected billing option.
    const [billingCycle, setBillingCycle] = useState('monthly');

    // Stores the plan the user has selected on this page.
    const [selectedPlanId, setSelectedPlanId] = useState(null);

    // Tracks whether Laravel is processing the selected plan.

    const [processing, setProcessing] = useState(false);

    // Protect the page if the plans prop is not an array.
    const availablePlans = Array.isArray(plans) ? plans : [];

    // Find the complete plan object selected by the user.
    const selectedPlan = availablePlans.find(
        (plan) => String(plan.id) === String(selectedPlanId)
    );

    // Get the selected plan's price for the current billing option.
    const selectedPlanPrice = selectedPlan
        ? billingCycle === 'monthly'
            ? selectedPlan.monthly_price
            : selectedPlan.yearly_price
        : null;


    // Submit the selected subscription plan to Laravel.

    function handlePlanSubmission() {

        // Do not submit if the user has not selected a plan.

        if (!selectedPlanId) {
            return;
        }

        // Send the selected plan and billing cycle to Laravel.

        router.post(
            route('subscription.plans.store'),
            {
                subscription_plan_id: selectedPlanId,
                billing_cycle: billingCycle,
            },
            {
                onStart: () => setProcessing(true),

                onFinish: () => setProcessing(false),
            }
        );
    }

    return (
        <>
            <Head title="Choose a Subscription Plan" />

            <div className="min-h-screen bg-[#142B3B] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

                <div className="mx-auto max-w-7xl">

                    {/* Page heading */}

                    <div className="mb-8 text-center sm:mb-10">

                        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-teal-400">
                            Rental Management
                        </p>

                        <h1 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
                            Choose Your Subscription Plan
                        </h1>

                        {/* Display the current organization name if available */}

                        {currentOrganization && (
                            <h3 className="mt-3 text-lg font-semibold text-teal-400">
                                For: {currentOrganization.name}
                            </h3>
                        )}

                        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                            Choose a subscription plan that matches your
                            property management business. Every plan starts
                            with a 14-day free trial.
                        </p>

                    </div>

                    {/* Billing cycle selection */}

                    <div className="mb-8 flex flex-col items-center gap-3">

                        <p className="text-sm font-medium text-slate-300">
                            Choose your billing preference
                        </p>

                        <div
                            className="inline-flex rounded-xl border border-[#29485B] bg-[#1D3A4D] p-1"
                            aria-label="Billing cycle"
                        >

                            <button
                                type="button"
                                onClick={() => setBillingCycle('monthly')}
                                aria-pressed={billingCycle === 'monthly'}
                                className={`rounded-lg px-5 py-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400 ${
                                    billingCycle === 'monthly'
                                        ? 'bg-[#0F766E] text-white'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                Monthly
                            </button>

                            <button
                                type="button"
                                onClick={() => setBillingCycle('yearly')}
                                aria-pressed={billingCycle === 'yearly'}
                                className={`rounded-lg px-5 py-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400 ${
                                    billingCycle === 'yearly'
                                        ? 'bg-[#0F766E] text-white'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                Yearly
                            </button>

                        </div>

                    </div>

                    {/* Subscription plan cards */}

                    {availablePlans.length > 0 ? (

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                            {availablePlans.map((plan) => {

                                // Get the price for the currently selected billing cycle.
                                const price = billingCycle === 'monthly'
                                    ? plan.monthly_price
                                    : plan.yearly_price;

                                // Check whether this card represents the selected plan.
                                const isSelected =
                                    selectedPlanId !== null &&
                                    String(selectedPlanId) === String(plan.id);

                                // Only work with features stored as an array.
                                const features = Array.isArray(plan.features)
                                    ? plan.features
                                    : [];

                                // Corporate prices are starting prices.
                                const isCorporate = plan.slug === 'corporate';

                                return (

                                    <div
                                        key={plan.id}
                                        className={`flex flex-col rounded-2xl border p-5 transition-all sm:p-6 ${
                                            isSelected
                                                ? 'border-teal-400 bg-[#1D3A4D] ring-2 ring-teal-500/30'
                                                : 'border-[#29485B] bg-[#1D3A4D] hover:border-[#3B6175]'
                                        }`}
                                    >

                                        {/* Plan name and description */}

                                        <div className="mb-5">

                                            <h2
                                                id={`plan-${plan.id}`}
                                                className="text-xl font-bold text-white"
                                            >
                                                {plan.name}
                                            </h2>

                                            <p className="mt-2 min-h-10 text-sm leading-5 text-slate-400">
                                                {plan.description ||
                                                    'A subscription package for your property management business.'}
                                            </p>

                                        </div>

                                        {/* Plan price */}

                                        <div className="mb-5">

                                            <p className="text-2xl font-bold text-white sm:text-3xl">
                                                {formatPrice(price)}
                                            </p>

                                            <p className="mt-1 text-sm text-slate-400">
                                                {price !== null && price !== undefined
                                                    ? isCorporate
                                                        ? billingCycle === 'monthly'
                                                            ? 'Starting from per month'
                                                            : 'Starting from per year'
                                                        : billingCycle === 'monthly'
                                                            ? 'Per month'
                                                            : 'Per year'
                                                    : 'Pricing not available'}
                                            </p>

                                            {Number(plan.setup_fee) > 0 && (

                                                <p className="mt-2 text-xs text-slate-400">
                                                    One-time setup fee: {formatPrice(plan.setup_fee)}
                                                </p>

                                            )}

                                        </div>

                                        <div className="mb-5 border-t border-[#29485B]" />

                                        {/* Plan limits */}

                                        <div className="mb-5 space-y-3">

                                            {/* Unit limit */}

                                            <div className="flex justify-between gap-3 text-sm">

                                                <span className="text-slate-400">
                                                    Units
                                                </span>

                                                <span className="text-right font-medium text-white">
                                                    {plan.min_units}
                                                    {plan.max_units !== null &&
                                                    plan.max_units !== undefined
                                                        ? ` - ${plan.max_units}`
                                                        : '+'}
                                                </span>

                                            </div>

                                            {/* User limit */}

                                            <div className="flex justify-between gap-3 text-sm">

                                                <span className="text-slate-400">
                                                    Users
                                                </span>

                                                <span className="text-right font-medium text-white">
                                                    {plan.max_users ?? 'Custom'}
                                                </span>

                                            </div>

                                            {/* Monthly SMS allowance */}

                                            <div className="flex justify-between gap-3 text-sm">

                                                <span className="text-slate-400">
                                                    Free SMS/month
                                                </span>

                                                <span className="text-right font-medium text-white">
                                                    {plan.free_sms_per_month}
                                                </span>

                                            </div>

                                        </div>

                                        <div className="mb-5 border-t border-[#29485B]" />

                                        {/* Plan features */}

                                        <div className="mb-6 flex-1">

                                            <h3 className="mb-3 text-sm font-semibold text-white">
                                                Included features
                                            </h3>

                                            {features.length > 0 ? (

                                                <ul className="space-y-3">

                                                    {features.map((feature, index) => {

                                                        const featureText = formatFeature(feature);

                                                        return featureText ? (

                                                            <li
                                                                key={`${plan.id}-${index}`}
                                                                className="flex items-start gap-2 text-sm text-slate-300"
                                                            >

                                                                <span
                                                                    className="mt-0.5 text-teal-400"
                                                                    aria-hidden="true"
                                                                >
                                                                    ✓
                                                                </span>

                                                                <span>
                                                                    {featureText}
                                                                </span>

                                                            </li>

                                                        ) : null;

                                                    })}

                                                </ul>

                                            ) : (

                                                <p className="text-sm text-slate-400">
                                                    Plan features will be displayed here.
                                                </p>

                                            )}

                                        </div>

                                        {/* Select plan button */}

                                        <button
                                            type="button"
                                            onClick={() => setSelectedPlanId(plan.id)}
                                            aria-pressed={isSelected}
                                            aria-labelledby={`plan-${plan.id}`}
                                            className={`min-h-12 w-full rounded-lg px-5 py-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-[#1D3A4D] ${
                                                isSelected
                                                    ? 'bg-teal-700 text-white'
                                                    : 'bg-[#0F766E] text-white hover:bg-teal-700'
                                            }`}
                                        >
                                            {isSelected ? 'Selected' : 'Select This Plan'}
                                        </button>

                                    </div>

                                );

                            })}

                        </div>

                    ) : (

                        

                        <div  className="rounded-2xl border border-[#29485B] bg-[#1D3A4D] px-5 py-12 text-center">

                            {/* Empty state when there are no active plans */}

                            <h2 className="text-lg font-semibold text-white">
                                No subscription plans available
                            </h2>

                            <p className="mt-2 text-sm text-slate-400">
                                Please check again later or contact support
                                for assistance.
                            </p>

                        </div>

                    )}

                    {/* Selected plan summary */}

                    {selectedPlan && (

                        <div
                            className="mt-8 rounded-xl border border-teal-500/40 bg-[#1D3A4D] p-5"
                            aria-live="polite"
                        >

                            <h2 className="text-lg font-semibold text-white">
                                Your selected plan
                            </h2>

                            <p className="mt-2 text-sm text-slate-300">
                                You selected the {selectedPlan.name} plan
                                with {billingCycle} billing.
                            </p>

                            <p className="mt-2 text-sm font-medium text-white">
                                {formatPrice(selectedPlanPrice)}
                                {selectedPlanPrice !== null &&
                                selectedPlanPrice !== undefined
                                    ? billingCycle === 'monthly'
                                        ? ' per month'
                                        : ' per year'
                                    : ''}
                            </p>

                            {Number(selectedPlan.setup_fee) > 0 && (

                                <p className="mt-1 text-xs text-slate-400">
                                    One-time setup fee: {formatPrice(selectedPlan.setup_fee)}
                                </p>

                            )}

                            <p className="mt-3 text-xs text-slate-400">
                                Your selection is not yet activated. Continue
                                through the subscription process to start your trial.
                            </p>


                            {/* Display Laravel validation errors */}

                            {errors.subscription_plan_id && (
                                <p className="mt-3 text-sm text-red-400">
                                    {errors.subscription_plan_id}
                                </p>
                            )}

                            {errors.billing_cycle && (
                                <p className="mt-2 text-sm text-red-400">
                                    {errors.billing_cycle}
                                </p>
                            )}

                            {/* Continue to start the free trial */}
                            <button
                                type="button"
                                onClick={handlePlanSubmission}
                                disabled={processing}
                                className="mt-5 min-h-12 w-full rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Starting your free trial...' : 'Continue and Start Free Trial'}
                            </button>

                        </div>

                    )}

                    {/* Free trial information */}

                    <div className="mt-8 rounded-2xl border border-teal-700/50 bg-[#0D1F2D] p-5 sm:p-6">

                        <h2 className="text-lg font-bold text-white">
                            Enjoy your 14-day free trial
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-300">
                            No payment is required to start your trial.
                            You will receive full access to the features
                            included in your selected plan, subject to its
                            unit, user and SMS limits.
                        </p>

                    </div>

                </div>

            </div>
        </>
    );
}

export default Plans;