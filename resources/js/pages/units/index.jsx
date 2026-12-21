import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Index({ units, canManage, canDelete }) {

    // Format rent amounts using Uganda Shillings.

    const formatMoney = (amount) => {
        return new Intl.NumberFormat('en-UG', {
            style: 'currency',
            currency: 'UGX',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Give each unit status an appropriate visual appearance.

    const statusStyles = {
        occupied: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
        vacant: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        maintenance: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Units', 
                    href: '/units' },
            ]}>
                
            <Head title="Units" />

            <div className="min-h-screen space-y-6 bg-[#142B3B] p-4 text-[#F8FAFC] sm:p-6">

                {/* Page heading */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Units
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Manage rental units across your properties.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href="/units/create"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
                        >
                            <i className="bx bx-plus text-xl" />
                            Add Unit
                        </Link>
                    )}
                </div>

                {/* Summary */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#A8BBC8]">
                                Total Units
                            </p>

                            <i className="bx bx-building text-2xl text-teal-400" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold">
                            {units.total}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#A8BBC8]">
                                Current Page
                            </p>

                            <i className="bx bx-list-ol text-2xl text-blue-400" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold">
                            {units.current_page} of {units.last_page}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#A8BBC8]">
                                Showing
                            </p>

                            <i className="bx bx-show text-2xl text-amber-400" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold">
                            {units.data.length} units
                        </p>
                    </div>
                </div>

                {/* Desktop table */}

                <div className="hidden overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D] md:block">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">
                            All Units
                        </h2>

                        <p className="mt-1 text-xs text-[#A8BBC8]">
                            View and manage registered rental units.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#142B3B] text-xs uppercase text-[#A8BBC8]">
                                <tr>
                                    <th className="px-5 py-4">Unit</th>
                                    <th className="px-5 py-4">Property</th>
                                    <th className="px-5 py-4">Monthly Rent</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Tenancies</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#29485B]">
                                {units.data.map((unit) => (
                                    <tr
                                        key={unit.id}
                                        className="transition hover:bg-[#29485B]/30"
                                    >
                                        <td className="px-5 py-4 font-medium">
                                            {unit.unit_number}
                                        </td>

                                        <td className="px-5 py-4 text-[#A8BBC8]">
                                            {unit.property?.name ?? '—'}
                                        </td>

                                        <td className="px-5 py-4">
                                            {formatMoney(unit.monthly_rent)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                                                    statusStyles[unit.status] ??
                                                    'border-[#29485B] text-[#A8BBC8]'
                                                }`}
                                            >
                                                {unit.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-[#A8BBC8]">
                                            {unit.tenancies_count}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-3">
                                                <Link
                                                    href={`/units/${unit.id}`}
                                                    className="text-teal-400 transition hover:text-teal-300"
                                                    title="View unit"
                                                >
                                                    <i className="bx bx-show text-xl" />
                                                </Link>

                                                {canManage && (
                                                    <Link
                                                        href={`/units/${unit.id}/edit`}
                                                        className="text-blue-400 transition hover:text-blue-300"
                                                        title="Edit unit"
                                                    >
                                                        <i className="bx bx-edit text-xl" />
                                                    </Link>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {units.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="px-5 py-12 text-center text-[#A8BBC8]"
                                        >
                                            <i className="bx bx-building text-4xl" />

                                            <p className="mt-2">
                                                No units have been registered yet.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Mobile unit cards */}
                
                <div className="space-y-4 md:hidden">
                    <h2 className="font-semibold">
                        All Units
                    </h2>

                    {units.data.length > 0 ? (
                        units.data.map((unit) => (
                            <div
                                key={unit.id}
                                className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3 className="font-semibold">
                                            Unit {unit.unit_number}
                                        </h3>

                                        <p className="mt-1 text-sm text-[#A8BBC8]">
                                            {unit.property?.name ?? '—'}
                                        </p>
                                    </div>

                                    <span
                                        className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                                            statusStyles[unit.status] ??
                                            'border-[#29485B] text-[#A8BBC8]'
                                        }`}
                                    >
                                        {unit.status}
                                    </span>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#29485B] pt-4">
                                    <div>
                                        <p className="text-xs text-[#A8BBC8]">
                                            Monthly Rent
                                        </p>

                                        <p className="mt-1 text-sm font-medium">
                                            {formatMoney(unit.monthly_rent)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#A8BBC8]">
                                            Tenancies
                                        </p>

                                        <p className="mt-1 text-sm font-medium">
                                            {unit.tenancies_count}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 flex gap-4 border-t border-[#29485B] pt-3">
                                    <Link
                                        href={`/units/${unit.id}`}
                                        className="inline-flex items-center gap-1 text-sm text-teal-400"
                                    >
                                        <i className="bx bx-show text-lg" />
                                        View
                                    </Link>

                                    {canManage && (
                                        <Link
                                            href={`/units/${unit.id}/edit`}
                                            className="inline-flex items-center gap-1 text-sm text-blue-400"
                                        >
                                            <i className="bx bx-edit text-lg" />
                                            Edit
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] px-4 py-10 text-center text-[#A8BBC8]">
                            <i className="bx bx-building text-4xl" />

                            <p className="mt-2">
                                No units have been registered yet.
                            </p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {units.last_page > 1 && (
                    <div className="flex items-center justify-between gap-4">
                        <p className="text-sm text-[#A8BBC8]">
                            Page {units.current_page} of {units.last_page}
                        </p>

                        <div className="flex gap-2">
                            {units.prev_page_url && (
                                <Link
                                    href={units.prev_page_url}
                                    className="rounded-lg border border-[#29485B] px-4 py-2 text-sm transition hover:bg-[#1D3A4D]"
                                >
                                    Previous
                                </Link>
                            )}

                            {units.next_page_url && (
                                <Link
                                    href={units.next_page_url}
                                    className="rounded-lg border border-[#29485B] px-4 py-2 text-sm transition hover:bg-[#1D3A4D]"
                                >
                                    Next
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </div>

        </AppLayout>
    );
}