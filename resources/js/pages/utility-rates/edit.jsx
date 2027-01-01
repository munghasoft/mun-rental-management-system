import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

// Main Edit Utility Rate Page
export default function Edit({ utilityRate, properties }) {

    // Prepare the form using the existing utility rate information
    const { data, setData, put, processing, errors } = useForm({
        property_id: utilityRate.property_id ?? '',
        utility_type: utilityRate.utility_type ?? 'water',
        rate: utilityRate.rate ?? '',
        charging_method: utilityRate.charging_method ?? 'per_unit',
        effective_from: utilityRate.effective_from
            ? String(utilityRate.effective_from).slice(0, 10)
            : '',
        effective_until: utilityRate.effective_until
            ? String(utilityRate.effective_until).slice(0, 10)
            : '',
        is_active: Boolean(utilityRate.is_active),
        notes: utilityRate.notes ?? '',
    });

    // Submit updated utility rate information
    const handleSubmit = (e) => {
        e.preventDefault();

        put(route('utility-rates.update', utilityRate.id));
    };

    return (
        <AppLayout>
            <Head title="Edit Utility Rate" />

            {/* Main Page Container */}
            <div className="p-4 sm:p-6 space-y-6">

                {/* Page Heading */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold text-white">
                            Edit Utility Rate
                        </h1>

                        <p className="text-sm text-[#A8BBC8] mt-1">
                            Update the utility pricing information.
                        </p>
                    </div>

                    <Link
                        href={route('utility-rates.index')}
                        className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-[#29485B] text-[#A8BBC8] hover:bg-[#29485B] hover:text-white transition"
                    >
                        <i className="bx bx-arrow-back mr-2"></i>
                        Back to Utility Rates
                    </Link>
                </div>

                {/* Utility Rate Form */}
                <form
                    onSubmit={handleSubmit}
                    className="bg-[#1D3A4D] border border-[#29485B] rounded-xl p-4 sm:p-6 space-y-6"
                >

                    {/* Property and Utility Information */}
                    <div>
                        <h2 className="text-base font-semibold text-white mb-4">
                            Utility Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {/* Property */}
                            <div>
                                <label className="block text-sm text-[#A8BBC8] mb-2">
                                    Property
                                </label>

                                <select
                                    value={data.property_id}
                                    onChange={(e) => setData('property_id', e.target.value)}
                                    className="w-full rounded-lg bg-[#142B3B] border border-[#29485B] text-white focus:ring-teal-600 focus:border-teal-600"
                                >
                                    <option value="">Select Property</option>

                                    {properties.map((property) => (
                                        <option key={property.id} value={property.id}>
                                            {property.name}
                                        </option>
                                    ))}
                                </select>

                                {errors.property_id && (
                                    <p className="text-red-400 text-sm mt-1">
                                        {errors.property_id}
                                    </p>
                                )}
                            </div>

                            {/* Utility Type */}
                            <div>
                                <label className="block text-sm text-[#A8BBC8] mb-2">
                                    Utility Type
                                </label>

                                <select
                                    value={data.utility_type}
                                    onChange={(e) => setData('utility_type', e.target.value)}
                                    className="w-full rounded-lg bg-[#142B3B] border border-[#29485B] text-white focus:ring-teal-600 focus:border-teal-600"
                                >
                                    <option value="water">Water</option>
                                    <option value="electricity">Electricity</option>
                                    <option value="garbage">Garbage</option>
                                    <option value="security">Security</option>
                                </select>

                                {errors.utility_type && (
                                    <p className="text-red-400 text-sm mt-1">
                                        {errors.utility_type}
                                    </p>
                                )}
                            </div>

                        </div>
                    </div>

                    {/* Pricing Information */}
                    <div className="border-t border-[#29485B] pt-5">
                        <h2 className="text-base font-semibold text-white mb-4">
                            Pricing Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {/* Rate */}
                            <div>
                                <label className="block text-sm text-[#A8BBC8] mb-2">
                                    Rate (UGX)
                                </label>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={data.rate}
                                    onChange={(e) => setData('rate', e.target.value)}
                                    className="w-full rounded-lg bg-[#142B3B] border border-[#29485B] text-white focus:ring-teal-600 focus:border-teal-600"
                                />

                                {errors.rate && (
                                    <p className="text-red-400 text-sm mt-1">
                                        {errors.rate}
                                    </p>
                                )}
                            </div>

                            {/* Charging Method */}
                            <div>
                                <label className="block text-sm text-[#A8BBC8] mb-2">
                                    Charging Method
                                </label>

                                <select
                                    value={data.charging_method}
                                    onChange={(e) => setData('charging_method', e.target.value)}
                                    className="w-full rounded-lg bg-[#142B3B] border border-[#29485B] text-white focus:ring-teal-600 focus:border-teal-600"
                                >
                                    <option value="per_unit">Per Unit</option>
                                    <option value="fixed_monthly">Fixed Monthly</option>
                                </select>

                                {errors.charging_method && (
                                    <p className="text-red-400 text-sm mt-1">
                                        {errors.charging_method}
                                    </p>
                                )}
                            </div>

                        </div>
                    </div>

                    {/* Effective Period */}
                    <div className="border-t border-[#29485B] pt-5">
                        <h2 className="text-base font-semibold text-white mb-4">
                            Effective Period
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {/* Effective From */}
                            <div>
                                <label className="block text-sm text-[#A8BBC8] mb-2">
                                    Effective From
                                </label>

                                <input
                                    type="date"
                                    value={data.effective_from}
                                    onChange={(e) => setData('effective_from', e.target.value)}
                                    className="w-full rounded-lg bg-[#142B3B] border border-[#29485B] text-white focus:ring-teal-600 focus:border-teal-600"
                                />

                                {errors.effective_from && (
                                    <p className="text-red-400 text-sm mt-1">
                                        {errors.effective_from}
                                    </p>
                                )}
                            </div>

                            {/* Effective Until */}
                            <div>
                                <label className="block text-sm text-[#A8BBC8] mb-2">
                                    Effective Until
                                </label>

                                <input
                                    type="date"
                                    value={data.effective_until}
                                    onChange={(e) => setData('effective_until', e.target.value)}
                                    className="w-full rounded-lg bg-[#142B3B] border border-[#29485B] text-white focus:ring-teal-600 focus:border-teal-600"
                                />

                                {errors.effective_until && (
                                    <p className="text-red-400 text-sm mt-1">
                                        {errors.effective_until}
                                    </p>
                                )}

                                <p className="text-xs text-[#A8BBC8] mt-1">
                                    Leave empty if this rate has no planned end date.
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* Status and Additional Notes */}
                    <div className="border-t border-[#29485B] pt-5 space-y-5">

                        {/* Active Status */}
                        <div>
                            <label className="flex items-center gap-3 text-sm text-white">
                                <input
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="rounded border-[#29485B] bg-[#142B3B] text-teal-600 focus:ring-teal-600"
                                />

                                Active utility rate
                            </label>

                            {errors.is_active && (
                                <p className="text-red-400 text-sm mt-1">
                                    {errors.is_active}
                                </p>
                            )}
                        </div>

                        {/* Notes */}
                        <div>
                            <label className="block text-sm text-[#A8BBC8] mb-2">
                                Additional Notes
                            </label>

                            <textarea
                                rows="3"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                className="w-full rounded-lg bg-[#142B3B] border border-[#29485B] text-white focus:ring-teal-600 focus:border-teal-600"
                                placeholder="Enter any additional information..."
                            />

                            {errors.notes && (
                                <p className="text-red-400 text-sm mt-1">
                                    {errors.notes}
                                </p>
                            )}
                        </div>

                    </div>

                    {/* Form Actions */}
                    <div className="border-t border-[#29485B] pt-5 flex flex-col sm:flex-row justify-end gap-3">

                        <Link
                            href={route('utility-rates.index')}
                            className="px-5 py-2.5 rounded-lg border border-[#29485B] text-[#A8BBC8] text-center hover:bg-[#29485B] transition"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="px-5 py-2.5 rounded-lg bg-teal-700 text-white hover:bg-teal-600 disabled:opacity-50 transition"
                        >
                            {processing ? 'Updating...' : 'Update Utility Rate'}
                        </button>

                    </div>

                </form>
            </div>
        </AppLayout>
    );
}