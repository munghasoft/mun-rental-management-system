import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';

export default function Show({ unit, canManage, canDelete }) {
    const formatMoney = (amount) => {
        return new Intl.NumberFormat('en-UG', {
            style: 'currency',
            currency: 'UGX',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const statusStyles = {
        occupied: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
        vacant: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        maintenance: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    };

    const handleDelete = () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete Unit ${unit.unit_number}? This action cannot be undone.`,
        );

        if (confirmed) {
            router.delete(`/units/${unit.id}`);
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Units', href: '/units' },
                { title: `Unit ${unit.unit_number}`, href: `/units/${unit.id}` },
            ]}
        >
            <Head title={`Unit ${unit.unit_number}`} />

            <div className="min-h-screen space-y-6 bg-[#142B3B] p-4 text-[#F8FAFC] sm:p-6">

                {/* Page heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            href="/units"
                            className="mb-3 inline-flex items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                        >
                            <i className="bx bx-arrow-back text-lg" />
                            Back to Units
                        </Link>

                        <h1 className="text-2xl font-semibold">
                            Unit {unit.unit_number}
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            View the details and records associated with this unit.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {canManage && (
                            <Link
                                href={`/units/${unit.id}/edit`}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
                            >
                                <i className="bx bx-edit text-lg" />
                                Edit Unit
                            </Link>
                        )}

                        {canDelete && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                            >
                                <i className="bx bx-trash text-lg" />
                                Delete Unit
                            </button>
                        )}
                    </div>
                </div>

                {/* Unit overview */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#A8BBC8]">
                                Monthly Rent
                            </p>

                            <i className="bx bx-money text-2xl text-teal-400" />
                        </div>

                        <p className="mt-3 text-xl font-semibold">
                            {formatMoney(unit.monthly_rent)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#A8BBC8]">
                                Tenancies
                            </p>

                            <i className="bx bx-user text-2xl text-blue-400" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold">
                            {unit.tenancies_count}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#A8BBC8]">
                                Meters
                            </p>

                            <i className="bx bx-tachometer text-2xl text-amber-400" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold">
                            {unit.meters_count}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#A8BBC8]">
                                Inspections
                            </p>

                            <i className="bx bx-clipboard text-2xl text-purple-400" />
                        </div>

                        <p className="mt-3 text-2xl font-semibold">
                            {unit.inspections_count}
                        </p>
                    </div>
                </div>

                {/* Unit information */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4 sm:px-6">
                        <h2 className="font-semibold">
                            Unit Information
                        </h2>

                        <p className="mt-1 text-xs text-[#A8BBC8]">
                            Basic information about this rental unit.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2 sm:p-6">

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Unit Number
                            </p>

                            <p className="mt-2 font-medium">
                                {unit.unit_number}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Property
                            </p>

                            <p className="mt-2 font-medium">
                                {unit.property?.name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Monthly Rent
                            </p>

                            <p className="mt-2 font-medium">
                                {formatMoney(unit.monthly_rent)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Current Status
                            </p>

                            <div className="mt-2">
                                <span
                                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                                        statusStyles[unit.status] ??
                                        'border-[#29485B] text-[#A8BBC8]'
                                    }`}
                                >
                                    {unit.status}
                                </span>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Date Registered
                            </p>

                            <p className="mt-2 font-medium">
                                {new Date(unit.created_at).toLocaleDateString(
                                    'en-UG',
                                    {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    },
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Last Updated
                            </p>

                            <p className="mt-2 font-medium">
                                {new Date(unit.updated_at).toLocaleDateString(
                                    'en-UG',
                                    {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    },
                                )}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Related records information */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:p-6">
                    <h2 className="font-semibold">
                        Related Records
                    </h2>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        These records will be managed through their respective sections.
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4">
                            <i className="bx bx-user text-2xl text-blue-400" />

                            <p className="mt-2 font-medium">
                                Tenancy Records
                            </p>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                {unit.tenancies_count} recorded
                            </p>
                        </div>

                        <div className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4">
                            <i className="bx bx-tachometer text-2xl text-amber-400" />

                            <p className="mt-2 font-medium">
                                Meter Records
                            </p>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                {unit.meters_count} registered
                            </p>
                        </div>

                        <div className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4">
                            <i className="bx bx-clipboard text-2xl text-purple-400" />

                            <p className="mt-2 font-medium">
                                Inspection Records
                            </p>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                {unit.inspections_count} recorded
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}