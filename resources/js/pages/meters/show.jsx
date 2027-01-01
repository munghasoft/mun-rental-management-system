import AppLayout from '@/layouts/app-layout';
import { Head, router, Link } from '@inertiajs/react';

export default function Show({ meter }) {
    const readings = meter.readings || [];

    const formatDate = (date) => {
        if (!date) return '—';

        const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) return '—';

        return parsedDate.toLocaleDateString();
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString('en-UG', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'active':
                return 'bg-green-500/10 text-green-400';
            case 'inactive':
                return 'bg-yellow-500/10 text-yellow-400';
            case 'replaced':
                return 'bg-red-500/10 text-red-400';
            default:
                return 'bg-gray-500/10 text-gray-400';
        }
    };

    return (
        <AppLayout>
            <Head title={`Meter ${meter.meter_number}`} />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <Link
                            href={route('meters.index')}
                            className="mb-3 inline-flex items-center text-sm text-teal-400 hover:text-teal-300"
                        >
                            <i className="bx bx-arrow-back mr-2"></i>
                            Back to Meters
                        </Link>

                        <h1 className="text-2xl font-bold text-white">
                            Meter Details
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            {meter.meter_number}
                        </p>
                    </div>

                    <Link
                        href={route('meters.edit', meter.id)}
                        className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                    >
                        <i className="bx bx-edit mr-2"></i>
                        Edit Meter
                    </Link>

                    <button
                        type="button"
                        onClick={() => {
                            if (confirm('Are you sure you want to delete this meter?')) {
                                router.delete(route('meters.destroy', meter.id));
                            }
                        }}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        <i className="bx bx-trash mr-1"></i>
                        Delete Meter
                    </button>
                </div>

                {/* Meter summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Meter Number</p>
                        <h2 className="mt-2 text-lg font-semibold text-white">
                            {meter.meter_number}
                        </h2>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Meter Type</p>
                        <h2 className="mt-2 text-lg font-semibold capitalize text-white">
                            {meter.meter_type}
                        </h2>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Assignment</p>
                        <h2 className="mt-2 text-lg font-semibold text-white">
                            {meter.meter_scope === 'property'
                                ? 'Entire Property'
                                : 'Individual Unit'}
                        </h2>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Status</p>
                        <div className="mt-2">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(meter.status)}`}>
                                {meter.status}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Meter information */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Meter Information
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
                        <div>
                            <p className="text-sm text-[#A8BBC8]">Property</p>
                            <p className="mt-1 font-medium text-white">
                                {meter.property?.name || '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Assigned Unit</p>
                            <p className="mt-1 font-medium text-white">
                                {meter.unit?.unit_number || 'Not assigned'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Installation Date</p>
                            <p className="mt-1 font-medium text-white">
                                {formatDate(meter.installation_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Registered On</p>
                            <p className="mt-1 font-medium text-white">
                                {formatDate(meter.created_at)}
                            </p>
                        </div>

                        <div className="sm:col-span-2">
                            <p className="text-sm text-[#A8BBC8]">Notes</p>
                            <p className="mt-1 whitespace-pre-wrap text-white">
                                {meter.notes || 'No additional notes.'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Reading history */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Recent Meter Readings
                        </h2>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Latest recorded readings for this meter.
                        </p>
                    </div>

                    {readings.length === 0 ? (
                        <div className="px-5 py-10 text-center">
                            <i className="bx bx-line-chart text-4xl text-[#A8BBC8]"></i>
                            <p className="mt-3 font-medium text-white">
                                No readings recorded yet.
                            </p>
                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Record a reading to start building this meter's history.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Reading Date</th>
                                        <th className="px-5 py-3 font-medium">Previous</th>
                                        <th className="px-5 py-3 font-medium">Current</th>
                                        <th className="px-5 py-3 font-medium">Consumed</th>
                                        <th className="px-5 py-3 font-medium">Rate</th>
                                        <th className="px-5 py-3 font-medium">Total Charge</th>
                                        <th className="px-5 py-3 font-medium">Recorded By</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#29485B]">
                                    {readings.map((reading) => (
                                        <tr key={reading.id} className="text-white">
                                            <td className="px-5 py-4">
                                                {formatDate(reading.reading_date)}
                                            </td>
                                            <td className="px-5 py-4">
                                                {formatAmount(reading.previous_reading)}
                                            </td>
                                            <td className="px-5 py-4">
                                                {formatAmount(reading.current_reading)}
                                            </td>
                                            <td className="px-5 py-4">
                                                {formatAmount(reading.units_consumed)}
                                            </td>
                                            <td className="px-5 py-4">
                                                UGX {formatAmount(reading.rate_per_unit)}
                                            </td>
                                            <td className="px-5 py-4 font-medium">
                                                UGX {formatAmount(reading.total_charge)}
                                            </td>
                                            <td className="px-5 py-4">
                                                {reading.recorder?.name || '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
