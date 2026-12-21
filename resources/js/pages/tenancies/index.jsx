import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        maximumFractionDigits: 0,
    }).format(Number(amount ?? 0));
}

function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function StatusBadge({ status }) {
    const styles = {
        active: 'bg-emerald-500/10 text-emerald-400',
        ended: 'bg-slate-500/10 text-slate-400',
        terminated: 'bg-red-500/10 text-red-400',
    };

    return (
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
            styles[status] ?? styles.ended
        }`}>
            {status}
        </span>
    );
}

export default function Index({ tenancies, canManage }) {
    return (
        <AppLayout>
            <Head title="Tenancies" />

            <div className="space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">
                {/* Page heading */}
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Tenancies
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Manage rental agreements, occupancy periods and tenancy history.
                    </p>
                </div>

                {/* Summary */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-700/20 text-teal-400">
                                <i className="bx bx-file text-2xl" />
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Total tenancy records
                                </p>

                                <p className="text-2xl font-semibold">
                                    {tenancies.total}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                                <i className="bx bx-check-circle text-2xl" />
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Active on this page
                                </p>

                                <p className="text-2xl font-semibold">
                                    {tenancies.data.filter(
                                        (tenancy) => tenancy.status === 'active'
                                    ).length}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                                <i className="bx bx-history text-2xl" />
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Historical records on this page
                                </p>

                                <p className="text-2xl font-semibold">
                                    {tenancies.data.filter(
                                        (tenancy) => tenancy.status !== 'active'
                                    ).length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Directory */}
                <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">Tenancy Directory</h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            All tenancy records registered under your organization.
                        </p>
                    </div>

                    {tenancies.data.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <i className="bx bx-file-blank text-5xl text-[#A8BBC8]" />

                            <h3 className="mt-3 font-medium">
                                No tenancy records found
                            </h3>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Tenancy records will appear here when tenants are registered.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#142B3B] text-xs uppercase tracking-wider text-[#A8BBC8]">
                                        <tr>
                                            <th className="px-5 py-4">Tenant</th>
                                            <th className="px-5 py-4">Property / Unit</th>
                                            <th className="px-5 py-4">Monthly Rent</th>
                                            <th className="px-5 py-4">Move-in Date</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4 text-right">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#29485B]">
                                        {tenancies.data.map((tenancy) => (
                                            <tr
                                                key={tenancy.id}
                                                className="transition hover:bg-[#142B3B]/50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-white">
                                                        {tenancy.tenant?.full_name ?? '—'}
                                                    </p>

                                                    <p className="mt-1 text-xs text-[#A8BBC8]">
                                                        {tenancy.tenant?.phone ?? '—'}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-medium">
                                                        {tenancy.unit?.property?.name ?? '—'}
                                                    </p>

                                                    <p className="mt-1 text-xs text-[#A8BBC8]">
                                                        Unit {tenancy.unit?.unit_number ?? '—'}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 font-medium">
                                                    {formatCurrency(tenancy.monthly_rent)}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {formatDate(tenancy.move_in_date)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <StatusBadge status={tenancy.status} />
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <Link
                                                        href={route('tenancies.show', tenancy.id)}
                                                        className="font-medium text-teal-400 hover:text-teal-300"
                                                    >
                                                        View Details
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile cards */}
                            <div className="divide-y divide-[#29485B] md:hidden">
                                {tenancies.data.map((tenancy) => (
                                    <div key={tenancy.id} className="space-y-4 p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-medium">
                                                    {tenancy.tenant?.full_name ?? '—'}
                                                </h3>

                                                <p className="mt-1 text-sm text-[#A8BBC8]">
                                                    {tenancy.tenant?.phone ?? '—'}
                                                </p>
                                            </div>

                                            <StatusBadge status={tenancy.status} />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Property
                                                </p>
                                                <p className="mt-1 font-medium">
                                                    {tenancy.unit?.property?.name ?? '—'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Unit
                                                </p>
                                                <p className="mt-1 font-medium">
                                                    {tenancy.unit?.unit_number ?? '—'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Monthly Rent
                                                </p>
                                                <p className="mt-1 font-medium">
                                                    {formatCurrency(tenancy.monthly_rent)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Move-in
                                                </p>
                                                <p className="mt-1 font-medium">
                                                    {formatDate(tenancy.move_in_date)}
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            href={route('tenancies.show', tenancy.id)}
                                            className="inline-flex items-center gap-2 border-t border-[#29485B] pt-3 text-sm font-medium text-teal-400"
                                        >
                                            View Details
                                            <i className="bx bx-right-arrow-alt" />
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {tenancies.links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#29485B] px-5 py-4">
                            <p className="text-xs text-[#A8BBC8]">
                                Showing {tenancies.from ?? 0} to {tenancies.to ?? 0}
                                {' '}of {tenancies.total} records
                            </p>

                            <div className="flex flex-wrap gap-1">
                                {tenancies.links.map((link, index) => (
                                    <Link
                                        key={index}
                                        href={link.url ?? '#'}
                                        preserveScroll
                                        onClick={(event) => {
                                            if (!link.url) {
                                                event.preventDefault();
                                            }
                                        }}
                                        className={`rounded-md px-3 py-2 text-xs ${
                                            link.active
                                                ? 'bg-teal-700 text-white'
                                                : link.url
                                                  ? 'bg-[#142B3B] text-[#A8BBC8] hover:bg-[#29485B] hover:text-white'
                                                  : 'cursor-not-allowed bg-[#142B3B]/50 text-slate-600'
                                        }`}
                                    >
                                        {link.label
                                            .replace('&laquo;', '«')
                                            .replace('&raquo;', '»')}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}