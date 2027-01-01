import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';

// Main Meter Reading Details Page
export default function Show({ reading }) {

    // Format numbers for display
    const formatNumber = (value) => {
        return Number(value ?? 0).toLocaleString();
    };

    // Format dates safely
    const formatDate = (value) => {
        if (!value) return '—';

        return String(value).slice(0, 10);
    };

    return (
        <AppLayout>
            <Head title="Meter Reading Details" />

            <div className="space-y-6">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-white">
                            Meter Reading Details
                        </h1>

                        <p className="mt-1 text-sm text-gray-400">
                            View the recorded meter reading and its consumption details.
                        </p>
                    </div>

                    {/* Meter reading actions */}
                    <div className="flex flex-wrap gap-3">

                        {/* Allocate consumption to units for property-level meters */}
                        {reading.meter?.meter_scope === 'property' &&
                            reading.allocations?.length === 0 &&
                            reading.property_utility_bill_readings?.length === 0 && (
                                <Link
                                    href={route('meter-readings.allocations.create', reading.id)}
                                    className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                                >
                                    <i className="bx bx-transfer-alt mr-2"></i>
                                    Allocate Units
                                </Link>
                            )}
                        <Link
                            href={route('meter-readings.edit', reading.id)}
                            className="inline-flex items-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                        >
                            <i className="bx bx-edit mr-2"></i>
                            Edit Reading
                        </Link>

                        <button
                            type="button"
                            onClick={() => {
                                if (confirm('Are you sure you want to delete this meter reading? This action cannot be undone.')) {
                                    router.delete(route('meter-readings.destroy', reading.id));
                                }
                            }}
                            className="inline-flex items-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            <i className="bx bx-trash mr-2"></i>
                            Delete Reading
                        </button>
                    </div>

                    <Link
                        href={route('meter-readings.index')}
                        className="inline-flex items-center justify-center rounded-lg border border-[#29485B] px-4 py-2 text-sm text-gray-300 hover:bg-[#29485B]"
                    >
                        <i className="bx bx-arrow-back mr-2"></i>
                        Back to Readings
                    </Link>
                </div>

                {/* Meter Information */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <h2 className="mb-4 text-base font-semibold text-white">
                        Meter Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                        <div>
                            <p className="text-sm text-gray-400">Meter Number</p>
                            <p className="mt-1 font-medium text-white">
                                {reading.meter?.meter_number ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Utility Type</p>
                            <p className="mt-1 font-medium capitalize text-white">
                                {reading.meter?.meter_type ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Property</p>
                            <p className="mt-1 font-medium text-white">
                                {reading.meter?.property?.name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Meter Scope</p>
                            <p className="mt-1 font-medium capitalize text-white">
                                {reading.meter?.meter_scope ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Unit</p>
                            <p className="mt-1 font-medium text-white">
                                {reading.meter?.unit?.unit_number ?? 'Property-wide'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Reading Date</p>
                            <p className="mt-1 font-medium text-white">
                                {formatDate(reading.reading_date)}
                            </p>
                        </div>

                    </div>
                </div>

                {/* Reading and Consumption Summary */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <h2 className="mb-4 text-base font-semibold text-white">
                        Consumption Details
                    </h2>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                        <div>
                            <p className="text-sm text-gray-400">Previous Reading</p>
                            <p className="mt-1 text-lg font-semibold text-white">
                                {formatNumber(reading.previous_reading)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Current Reading</p>
                            <p className="mt-1 text-lg font-semibold text-white">
                                {formatNumber(reading.current_reading)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Units Consumed</p>
                            <p className="mt-1 text-lg font-semibold text-white">
                                {formatNumber(reading.units_consumed)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Rate Per Unit</p>
                            <p className="mt-1 font-medium text-white">
                                UGX {formatNumber(reading.rate_per_unit)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Total Charge</p>
                            <p className="mt-1 text-lg font-semibold text-teal-400">
                                UGX {formatNumber(reading.total_charge)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Billing Period</p>
                            <p className="mt-1 font-medium text-white">
                                {String(reading.billing_month).padStart(2, '0')}/{reading.billing_year}
                            </p>
                        </div>

                    </div>
                </div>

                {/* Unit Allocation Details */}
                {reading.allocations?.length > 0 && (
                    <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                        {/* Section Heading */}
                        <div className="border-b border-[#29485B] p-5">
                            <h2 className="text-base font-semibold text-white">
                                Unit Allocation Details
                            </h2>

                            <p className="mt-1 text-sm text-gray-400">
                                How the total meter consumption and charges were distributed among units.
                            </p>
                        </div>

                        {/* Allocation Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">

                                <thead className="bg-[#142B3B] text-gray-300">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Unit</th>
                                        <th className="px-5 py-3 font-medium">Allocation Method</th>
                                        <th className="px-5 py-3 text-right font-medium">Allocated Units</th>
                                        <th className="px-5 py-3 text-right font-medium">Allocated Charge</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#29485B]">

                                    {reading.allocations.map((allocation) => (
                                        <tr key={allocation.id} className="text-gray-300">

                                            <td className="px-5 py-4 font-medium text-white">
                                                {allocation.unit?.unit_number ?? '—'}
                                            </td>

                                            <td className="px-5 py-4 capitalize">
                                                {allocation.allocation_method}
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                {formatNumber(allocation.allocated_units)}
                                            </td>

                                            <td className="px-5 py-4 text-right font-medium text-teal-400">
                                                UGX {formatNumber(allocation.allocated_charge)}
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>

                            </table>
                        </div>

                        {/* Allocation Totals */}
                        <div className="grid grid-cols-1 gap-4 border-t border-[#29485B] p-5 sm:grid-cols-2">

                            <div>
                                <p className="text-sm text-gray-400">
                                    Total Allocated Units
                                </p>

                                <p className="mt-1 text-lg font-semibold text-white">
                                    {formatNumber(
                                        reading.allocations.reduce(
                                            (total, allocation) =>
                                                total + Number(allocation.allocated_units ?? 0),
                                            0
                                        )
                                    )}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-400">
                                    Total Allocated Charge
                                </p>

                                <p className="mt-1 text-lg font-semibold text-teal-400">
                                    UGX {formatNumber(
                                        reading.allocations.reduce(
                                            (total, allocation) =>
                                                total + Number(allocation.allocated_charge ?? 0),
                                            0
                                        )
                                    )}
                                </p>
                            </div>

                        </div>

                    </div>
                )}

                {/* Additional Notes */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <h2 className="mb-3 text-base font-semibold text-white">
                        Additional Information
                    </h2>

                    <div>
                        <p className="text-sm text-gray-400">Recorded By</p>
                        <p className="mt-1 text-white">
                            {reading.recorder?.name ?? '—'}
                        </p>
                    </div>

                    <div className="mt-4">
                        <p className="text-sm text-gray-400">Notes</p>
                        <p className="mt-1 whitespace-pre-wrap text-white">
                            {reading.notes || 'No notes provided.'}
                        </p>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}