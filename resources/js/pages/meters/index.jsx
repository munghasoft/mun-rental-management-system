
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ meters }) {
    const meterList = meters.data || [];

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
            <Head title="Meters" />

            <div className="space-y-6 p-4 sm:p-6">
                {/* Page heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Meter Management
                        </h1>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Manage property and unit utility meters.
                        </p>
                    </div>

                    <Link
                        href={route('meters.create')}
                        className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                    >
                        <i className="bx bx-plus mr-2 text-lg"></i>
                        Register Meter
                    </Link>
                </div>

                {/* Meter listing */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Registered Meters
                        </h2>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Total records: {meters.total}
                        </p>
                    </div>

                    {meterList.length === 0 ? (
                        <div className="px-5 py-12 text-center">
                            <i className="bx bx-tachometer text-4xl text-[#A8BBC8]"></i>
                            <h3 className="mt-3 font-semibold text-white">
                                No meters registered
                            </h3>
                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Register your first meter to get started.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Meter Number</th>
                                            <th className="px-5 py-3 font-medium">Type</th>
                                            <th className="px-5 py-3 font-medium">Property</th>
                                            <th className="px-5 py-3 font-medium">Assignment</th>
                                            <th className="px-5 py-3 font-medium">Status</th>
                                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#29485B]">
                                        {meterList.map((meter) => (
                                            <tr key={meter.id} className="text-white transition hover:bg-[#25465A]">
                                                <td className="px-5 py-4 font-medium">
                                                    {meter.meter_number}
                                                </td>

                                                <td className="px-5 py-4 capitalize">
                                                    {meter.meter_type}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {meter.property?.name || '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {meter.meter_scope === 'property'
                                                        ? 'Entire property'
                                                        : meter.unit?.unit_number || 'Unit'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(meter.status)}`}>
                                                        {meter.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <div className="flex justify-end gap-3">
                                                        <Link
                                                            href={route('meters.show', meter.id)}
                                                            className="text-teal-400 transition hover:text-teal-300"
                                                        >
                                                            View
                                                        </Link>

                                                        <Link
                                                            href={route('meters.edit', meter.id)}
                                                            className="text-blue-400 transition hover:text-blue-300"
                                                        >
                                                            Edit
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile cards */}
                            <div className="space-y-3 p-4 md:hidden">
                                {meterList.map((meter) => (
                                    <div
                                        key={meter.id}
                                        className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold text-white">
                                                    {meter.meter_number}
                                                </h3>
                                                <p className="mt-1 text-sm capitalize text-[#A8BBC8]">
                                                    {meter.meter_type}
                                                </p>
                                            </div>

                                            <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(meter.status)}`}>
                                                {meter.status}
                                            </span>
                                        </div>

                                        <div className="mt-4 space-y-2 text-sm">
                                            <p className="text-[#A8BBC8]">
                                                Property:
                                                <span className="ml-2 text-white">
                                                    {meter.property?.name || '—'}
                                                </span>
                                            </p>

                                            <p className="text-[#A8BBC8]">
                                                Assignment:
                                                <span className="ml-2 text-white">
                                                    {meter.meter_scope === 'property'
                                                        ? 'Entire property'
                                                        : meter.unit?.unit_number || 'Unit'}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="mt-4 flex gap-4 border-t border-[#29485B] pt-3">
                                            <Link
                                                href={route('meters.show', meter.id)}
                                                className="text-sm font-medium text-teal-400"
                                            >
                                                View Meter
                                            </Link>

                                            <Link
                                                href={route('meters.edit', meter.id)}
                                                className="text-sm font-medium text-blue-400"
                                            >
                                                Edit Meter
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {meters.links && meters.links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[#29485B] px-4 py-4">
                            {meters.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    preserveScroll
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`rounded-lg px-3 py-2 text-sm ${
                                        link.active
                                            ? 'bg-teal-600 text-white'
                                            : link.url
                                                ? 'bg-[#142B3B] text-[#A8BBC8] hover:bg-[#25465A]'
                                                : 'cursor-not-allowed bg-[#142B3B] text-gray-500'
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
