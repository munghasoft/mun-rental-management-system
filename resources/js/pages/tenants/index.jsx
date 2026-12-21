import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function StatusBadge({ isActive }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                isActive
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-slate-500/10 text-slate-400'
            }`}
        >
            <span
                className={`mr-2 h-1.5 w-1.5 rounded-full ${
                    isActive ? 'bg-emerald-400' : 'bg-slate-400'
                }`}
            />
            {isActive ? 'Active' : 'Inactive'}
        </span>
    );
}

export default function Index({ tenants, canManage }) {

    const tenantList = tenants.data;

    return (
        <AppLayout>
            <Head title="Tenants" />

            <div className="space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">

                {/* Page heading */}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Tenants
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Manage tenant records and view their tenancy
                            information.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href={route('tenants.create')}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-600"
                        >
                            <i className="bx bx-plus text-xl" />
                            Add Tenant
                        </Link>
                    )}
                </div>

                {/* Tenant summary */}
                
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-700/20 text-teal-400">
                            <i className="bx bx-user text-2xl" />
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Total tenant records
                            </p>

                            <p className="text-2xl font-semibold">
                                {tenants.total}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tenant list */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">Tenant directory</h2>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Tenant records registered under your organization.
                        </p>
                    </div>

                    {tenantList.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <i className="bx bx-user-x text-5xl text-[#A8BBC8]" />

                            <h3 className="mt-3 font-medium">
                                No tenants found
                            </h3>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Tenant records will appear here when they are
                                registered.
                            </p>

                            {canManage && (
                                <Link
                                    href={route('tenants.create')}
                                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600"
                                >
                                    <i className="bx bx-plus text-lg" />
                                    Register first tenant
                                </Link>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#142B3B] text-xs uppercase tracking-wider text-[#A8BBC8]">
                                        <tr>
                                            <th className="px-5 py-4 font-medium">
                                                Tenant
                                            </th>
                                            <th className="px-5 py-4 font-medium">
                                                Property / Unit
                                            </th>
                                            <th className="px-5 py-4 font-medium">
                                                Tenancies
                                            </th>
                                            <th className="px-5 py-4 font-medium">
                                                Registered
                                            </th>
                                            <th className="px-5 py-4 font-medium">
                                                Status
                                            </th>
                                            <th className="px-5 py-4 text-right font-medium">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#29485B]">
                                        {tenantList.map((tenant) => (
                                            <tr
                                                key={tenant.id}
                                                className="transition hover:bg-[#142B3B]/50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-white">
                                                        {tenant.full_name}
                                                    </p>

                                                    <p className="mt-1 text-xs text-[#A8BBC8]">
                                                        {tenant.phone}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-medium">
                                                        {tenant.unit?.property?.name ?? '—'}
                                                    </p>

                                                    <p className="mt-1 text-xs text-[#A8BBC8]">
                                                        Unit {tenant.unit?.unit_number ?? '—'}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {tenant.tenancies_count}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {formatDate(tenant.created_at)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <StatusBadge
                                                        isActive={tenant.is_active}
                                                    />
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-3">
                                                        <Link
                                                            href={route('tenants.show', tenant.id)}
                                                            className="text-teal-400 transition hover:text-teal-300"
                                                        >
                                                            View
                                                        </Link>

                                                        {canManage && (
                                                            <Link
                                                                href={route('tenants.edit', tenant.id)}
                                                                className="text-[#A8BBC8] transition hover:text-white"
                                                            >
                                                                Edit
                                                            </Link>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile cards */}
                            <div className="divide-y divide-[#29485B] md:hidden">
                                {tenantList.map((tenant) => (
                                    <div key={tenant.id} className="space-y-4 p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="truncate font-medium text-white">
                                                    {tenant.full_name}
                                                </h3>

                                                <p className="mt-1 text-sm text-[#A8BBC8]">
                                                    {tenant.phone}
                                                </p>
                                            </div>

                                            <StatusBadge isActive={tenant.is_active} />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Property
                                                </p>

                                                <p className="mt-1 font-medium">
                                                    {tenant.unit?.property?.name ?? '—'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Unit
                                                </p>

                                                <p className="mt-1 font-medium">
                                                    {tenant.unit?.unit_number ?? '—'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Tenancies
                                                </p>

                                                <p className="mt-1 font-medium">
                                                    {tenant.tenancies_count}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Registered
                                                </p>

                                                <p className="mt-1 font-medium">
                                                    {formatDate(tenant.created_at)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-4 border-t border-[#29485B] pt-3 text-sm">
                                            <Link
                                                href={route('tenants.show', tenant.id)}
                                                className="font-medium text-teal-400"
                                            >
                                                View details
                                            </Link>

                                            {canManage && (
                                                <Link
                                                    href={route('tenants.edit', tenant.id)}
                                                    className="font-medium text-[#A8BBC8]"
                                                >
                                                    Edit tenant
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {tenants.links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#29485B] px-5 py-4">
                            <p className="text-xs text-[#A8BBC8]">
                                Showing {tenants.from ?? 0} to {tenants.to ?? 0}
                                {' '}of {tenants.total} tenants
                            </p>

                            <div className="flex flex-wrap gap-1">
                                {tenants.links.map((link, index) => (
                                    <Link
                                        key={index}
                                        href={link.url ?? '#'}
                                        preserveScroll
                                        className={`rounded-md px-3 py-2 text-xs ${
                                            link.active
                                                ? 'bg-teal-700 text-white'
                                                : link.url
                                                  ? 'bg-[#142B3B] text-[#A8BBC8] hover:bg-[#29485B] hover:text-white'
                                                  : 'cursor-not-allowed bg-[#142B3B]/50 text-slate-600'
                                        }`}
                                        onClick={(event) => {
                                            if (!link.url) {
                                                event.preventDefault();
                                            }
                                        }}
                                    >
                                        {link.label
                                            .replace('&laquo;', '«')
                                            .replace('&raquo;', '»')}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}