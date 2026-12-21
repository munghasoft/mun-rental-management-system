import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';

function formatDate(date) {
    if (!date) return '—';

    const value = String(date).split('T')[0];
    const [year, month, day] = value.split('-');

    if (!year || !month || !day) return '—';

    return new Date(Number(year), Number(month) - 1, Number(day))
        .toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        maximumFractionDigits: 0,
    }).format(Number(amount ?? 0));
}

function StatusBadge({ status }) {
    const styles = {
        active: 'bg-emerald-500/10 text-emerald-400',
        ended: 'bg-slate-500/10 text-slate-400',
        terminated: 'bg-red-500/10 text-red-400',
    };

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                styles[status] ?? styles.ended
            }`}
        >
            {status
                ? status.charAt(0).toUpperCase() + status.slice(1)
                : 'Unknown'}
        </span>
    );
}

function DetailItem({ label, value }) {
    return (
        <div>
            <p className="text-xs text-[#A8BBC8]">{label}</p>
            <p className="mt-1 break-words text-sm font-medium text-white">
                {value || '—'}
            </p>
        </div>
    );
}

export default function ShowTenant({
    tenant,
    canManage,
    canDelete,
}) {
    const hasActiveTenancy = tenant.tenancies?.some(
        (tenancy) => tenancy.status === 'active',
    );

    function deactivateTenant() {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${tenant.full_name}?`,
        );

        if (!confirmed) return;

        router.delete(route('tenants.destroy', tenant.id));
    }

    return (
        <AppLayout>
            <Head title={`Tenant - ${tenant.full_name}`} />

            <div className="mx-auto max-w-6xl space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">
                {/* Back navigation */}
                <Link
                    href={route('tenants.index')}
                    className="inline-flex items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                >
                    <i className="bx bx-arrow-back text-lg" />
                    Back to tenants
                </Link>

                {/* Tenant heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-teal-700/20 text-teal-400">
                            <i className="bx bx-user text-3xl" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {tenant.full_name}
                            </h1>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Tenant record #{tenant.id}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {canManage && (
                            <Link
                                href={route('tenants.edit', tenant.id)}
                                className="inline-flex items-center gap-2 rounded-lg border border-[#29485B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#29485B]"
                            >
                                <i className="bx bx-edit-alt text-lg" />
                                Edit Tenant
                            </Link>
                        )}

                        {canDelete && tenant.is_active && !hasActiveTenancy && (
                            <button
                                type="button"
                                onClick={deactivateTenant}
                                className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                            >
                                <i className="bx bx-user-x text-lg" />
                                Deactivate
                            </button>
                        )}
                    </div>
                </div>

                {/* Status and summary */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Tenant Status
                        </p>

                        <div className="mt-3">
                            <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                    tenant.is_active
                                        ? 'bg-emerald-500/10 text-emerald-400'
                                        : 'bg-slate-500/10 text-slate-400'
                                }`}
                            >
                                {tenant.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Current Unit
                        </p>

                        <p className="mt-2 text-xl font-semibold">
                            {tenant.unit?.unit_number ?? '—'}
                        </p>

                        <p className="mt-1 text-xs text-[#A8BBC8]">
                            {tenant.unit?.property?.name ?? 'Property unavailable'}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Security Deposit
                        </p>

                        <p className="mt-2 text-xl font-semibold">
                            {formatCurrency(tenant.security_deposit)}
                        </p>
                    </div>
                </div>

                {/* Personal information */}
                <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">
                            Personal Information
                        </h2>

                        <p className="mt-1 text-xs text-[#A8BBC8]">
                            Registered tenant contact and identification details.
                        </p>
                    </div>

                    <div className="grid gap-6 p-5 sm:grid-cols-2 lg:grid-cols-3">
                        <DetailItem
                            label="Full Name"
                            value={tenant.full_name}
                        />

                        <DetailItem
                            label="Phone Number"
                            value={tenant.phone}
                        />

                        <DetailItem
                            label="National Identification Number"
                            value={tenant.nin_number}
                        />

                        <DetailItem
                            label="Next of Kin"
                            value={tenant.next_of_kin_name}
                        />

                        <DetailItem
                            label="Next of Kin Phone"
                            value={tenant.next_of_kin_phone}
                        />

                        <DetailItem
                            label="Date Registered"
                            value={formatDate(tenant.created_at)}
                        />
                    </div>
                </section>

                {/* Current tenancy information */}
                <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">
                            Current Tenancy Information
                        </h2>

                        <p className="mt-1 text-xs text-[#A8BBC8]">
                            Information about the tenant's assigned unit.
                        </p>
                    </div>

                    <div className="grid gap-6 p-5 sm:grid-cols-2 lg:grid-cols-3">
                        <DetailItem
                            label="Property"
                            value={tenant.unit?.property?.name}
                        />

                        <DetailItem
                            label="Unit Number"
                            value={tenant.unit?.unit_number}
                        />

                        <DetailItem
                            label="Monthly Rent"
                            value={formatCurrency(tenant.tenancies?.find(
                                (tenancy) => tenancy.status === 'active',
                            )?.monthly_rent)}
                        />

                        <DetailItem
                            label="Move-in Date"
                            value={formatDate(
                                tenant.tenancies?.find(
                                    (tenancy) => tenancy.status === 'active',
                                )?.move_in_date ?? tenant.move_in_date,
                            )}
                        />

                        <DetailItem
                            label="Security Deposit"
                            value={formatCurrency(tenant.security_deposit)}
                        />

                        <DetailItem
                            label="Credit Balance"
                            value={formatCurrency(tenant.credit_balance)}
                        />
                    </div>
                </section>

                {/* Tenancy history */}
                <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">
                            Tenancy History
                        </h2>

                        <p className="mt-1 text-xs text-[#A8BBC8]">
                            All tenancy records associated with this tenant.
                        </p>
                    </div>

                    {!tenant.tenancies || tenant.tenancies.length === 0 ? (
                        <div className="px-5 py-10 text-center">
                            <i className="bx bx-calendar-x text-4xl text-[#A8BBC8]" />

                            <p className="mt-2 text-sm text-[#A8BBC8]">
                                No tenancy history available.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#142B3B] text-xs uppercase tracking-wider text-[#A8BBC8]">
                                    <tr>
                                        <th className="px-5 py-4 font-medium">
                                            Property
                                        </th>

                                        <th className="px-5 py-4 font-medium">
                                            Unit
                                        </th>

                                        <th className="px-5 py-4 font-medium">
                                            Move-in
                                        </th>

                                        <th className="px-5 py-4 font-medium">
                                            Move-out
                                        </th>

                                        <th className="px-5 py-4 font-medium">
                                            Monthly Rent
                                        </th>

                                        <th className="px-5 py-4 font-medium">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#29485B]">
                                    {tenant.tenancies.map((tenancy) => (
                                        <tr key={tenancy.id}>
                                            <td className="px-5 py-4 font-medium">
                                                {tenancy.unit?.property?.name ?? '—'}
                                            </td>

                                            <td className="px-5 py-4 text-[#A8BBC8]">
                                                {tenancy.unit?.unit_number ?? '—'}
                                            </td>

                                            <td className="px-5 py-4 text-[#A8BBC8]">
                                                {formatDate(tenancy.move_in_date)}
                                            </td>

                                            <td className="px-5 py-4 text-[#A8BBC8]">
                                                {formatDate(tenancy.move_out_date)}
                                            </td>

                                            <td className="px-5 py-4 text-[#A8BBC8]">
                                                {formatCurrency(tenancy.monthly_rent)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge status={tenancy.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}