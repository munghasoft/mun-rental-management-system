import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

// Register a new utility rate
export default function Create({ properties }) {

    // Utility rate form data
    const { data, setData, post, processing, errors } = useForm({
        property_id: '',
        utility_type: 'water',
        rate: '',
        charging_method: 'per_unit',
        effective_from: '',
        effective_until: '',
        is_active: true,
        notes: '',
    });

    // Submit the new utility rate
    const handleSubmit = (event) => {
        event.preventDefault();

        post(route('utility-rates.store'));
    };

    return (
        <AppLayout>
            <Head title="Register Utility Rate" />

            <div className="mx-auto max-w-4xl space-y-6">

                {/* Page Header */}
                <div>
                    <Link
                        href={route('utility-rates.index')}
                        className="mb-3 inline-flex items-center text-sm text-gray-400 hover:text-white"
                    >
                        <i className="bx bx-arrow-back mr-2"></i>
                        Back to Utility Rates
                    </Link>

                    <h1 className="text-xl font-semibold text-white">
                        Register Utility Rate
                    </h1>

                    <p className="mt-1 text-sm text-gray-400">
                        Set the utility pricing applicable to a property.
                    </p>
                </div>

                {/* Registration Form */}
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:p-6"
                >

                    {/* Property and Utility Information */}
                    <div>
                        <h2 className="mb-4 text-base font-semibold text-white">
                            Property and Utility Information
                        </h2>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            {/* Property */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Property <span className="text-red-400">*</span>
                                </label>

                                <select
                                    value={data.property_id}
                                    onChange={(e) => setData('property_id', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                    required
                                >
                                    <option value="">Select Property</option>

                                    {properties.map((property) => (
                                        <option key={property.id} value={property.id}>
                                            {property.name}
                                        </option>
                                    ))}
                                </select>

                                {errors.property_id && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.property_id}
                                    </p>
                                )}
                            </div>

                            {/* Utility Type */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Utility Type <span className="text-red-400">*</span>
                                </label>

                                <select
                                    value={data.utility_type}
                                    onChange={(e) => setData('utility_type', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                    required
                                >
                                    <option value="water">Water</option>
                                    <option value="electricity">Electricity</option>
                                    <option value="garbage">Garbage</option>
                                    <option value="security">Security</option>
                                </select>

                                {errors.utility_type && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.utility_type}
                                    </p>
                                )}
                            </div>

                        </div>
                    </div>

                    {/* Pricing Information */}
                    <div className="border-t border-[#29485B] pt-6">
                        <h2 className="mb-4 text-base font-semibold text-white">
                            Pricing Information
                        </h2>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            {/* Rate */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Rate (UGX) <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={data.rate}
                                    onChange={(e) => setData('rate', e.target.value)}
                                    placeholder="Enter rate"
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                    required
                                />

                                {errors.rate && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.rate}
                                    </p>
                                )}
                            </div>

                            {/* Charging Method */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Charging Method <span className="text-red-400">*</span>
                                </label>

                                <select
                                    value={data.charging_method}
                                    onChange={(e) => setData('charging_method', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                    required
                                >
                                    <option value="per_unit">Per Unit</option>
                                    <option value="fixed_monthly">Fixed Monthly</option>
                                </select>

                                {errors.charging_method && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.charging_method}
                                    </p>
                                )}
                            </div>

                        </div>

                        <p className="mt-3 text-xs text-gray-400">
                            Per Unit: the rate is multiplied by measured consumption.
                            Fixed Monthly: a fixed charge applies for the billing period.
                        </p>
                    </div>

                    {/* Effective Dates */}
                    <div className="border-t border-[#29485B] pt-6">
                        <h2 className="mb-4 text-base font-semibold text-white">
                            Effective Period
                        </h2>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            {/* Start Date */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Effective From <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="date"
                                    value={data.effective_from}
                                    onChange={(e) => setData('effective_from', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                    required
                                />

                                {errors.effective_from && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.effective_from}
                                    </p>
                                )}
                            </div>

                            {/* End Date */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                    Effective Until
                                </label>

                                <input
                                    type="date"
                                    min={data.effective_from || undefined}
                                    value={data.effective_until}
                                    onChange={(e) => setData('effective_until', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                />

                                {errors.effective_until && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.effective_until}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-gray-400">
                                    Leave blank if the rate has no planned end date.
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* Status and Notes */}
                    <div className="border-t border-[#29485B] pt-6">
                        <h2 className="mb-4 text-base font-semibold text-white">
                            Additional Information
                        </h2>

                        {/* Active Status */}
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="is_active"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="h-4 w-4 rounded border-[#29485B] bg-[#142B3B] text-teal-600"
                            />

                            <label htmlFor="is_active" className="text-sm text-gray-300">
                                Activate this utility rate immediately
                            </label>
                        </div>

                        {errors.is_active && (
                            <p className="mt-1 text-sm text-red-400">
                                {errors.is_active}
                            </p>
                        )}

                        {/* Notes */}
                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-gray-300">
                                Notes
                            </label>

                            <textarea
                                rows="4"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="Additional information about this utility rate..."
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                            />

                            {errors.notes && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.notes}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex flex-col-reverse gap-3 border-t border-[#29485B] pt-6 sm:flex-row sm:justify-end">

                        <Link
                            href={route('utility-rates.index')}
                            className="rounded-lg border border-[#29485B] px-5 py-2.5 text-center text-sm text-gray-300 hover:bg-[#29485B]"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <i className="bx bx-save mr-2"></i>
                            {processing ? 'Saving...' : 'Register Utility Rate'}
                        </button>

                    </div>

                </form>
            </div>
        </AppLayout>
    );
}
