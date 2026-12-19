
import AppLayout from '@/layouts/app-layout';
import { Head, router, Link, useForm } from '@inertiajs/react';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        maximumFractionDigits: 2,
    }).format(Number(amount || 0));
};

const formatDate = (date) => {
    if (!date) return 'Not specified';

    return new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString(
        'en-UG',
        {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        },
    );
};

const inputClass =
    'w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white outline-none transition focus:border-teal-500';

function OwnershipCard({ ownership, propertyId, canManageOwners }) {
    const form = useForm({
        ownership_percentage: ownership.ownership_percentage ?? '',
        ownership_start_date: ownership.ownership_start_date
            ? String(ownership.ownership_start_date).slice(0, 10)
            : '',
        ownership_end_date: ownership.ownership_end_date
            ? String(ownership.ownership_end_date).slice(0, 10)
            : '',
        is_primary_contact: Boolean(ownership.is_primary_contact),
        notes: ownership.notes ?? '',
    });

    const owner = ownership.owner;

    const updateOwnership = (event) => {
        event.preventDefault();

        form.put(
            `/properties/${propertyId}/owners/${ownership.id}`,
        );
    };

    const removeOwnership = () => {
        const ownerName = owner?.full_name ?? ownership.owner_name;

        if (
            window.confirm(
                `Remove ${ownerName} from this property? The owner record itself will not be deleted.`,
            )
        ) {
            router.delete(
                `/properties/${propertyId}/owners/${ownership.id}`,
            );
        }
    };

    return (
        <div className="rounded-xl border border-[#29485B] bg-[#142B3B] p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-white">
                            {owner?.full_name ?? ownership.owner_name}
                        </h3>

                        {ownership.is_primary_contact && (
                            <span className="rounded-full bg-teal-500/10 px-2.5 py-1 text-xs font-medium text-teal-400">
                                Primary Contact
                            </span>
                        )}
                    </div>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        {owner?.phone ?? ownership.phone}
                    </p>

                    {(owner?.email || ownership.email) && (
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            {owner?.email || ownership.email}
                        </p>
                    )}
                </div>

                <div className="rounded-lg bg-[#1D3A4D] px-4 py-2">
                    <p className="text-xs text-[#A8BBC8]">
                        Ownership Share
                    </p>
                    <p className="text-xl font-bold text-white">
                        {Number(ownership.ownership_percentage).toFixed(2)}%
                    </p>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#29485B] pt-4 sm:grid-cols-2">
                <div>
                    <p className="text-xs text-[#A8BBC8]">
                        Ownership Start Date
                    </p>
                    <p className="mt-1 text-sm text-white">
                        {formatDate(ownership.ownership_start_date)}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-[#A8BBC8]">
                        Ownership End Date
                    </p>
                    <p className="mt-1 text-sm text-white">
                        {formatDate(ownership.ownership_end_date)}
                    </p>
                </div>
            </div>

            {canManageOwners && (
                <form onSubmit={updateOwnership} className="mt-5 space-y-4 border-t border-[#29485B] pt-5">
                    <h4 className="text-sm font-semibold text-white">
                        Update Ownership Details
                    </h4>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Ownership Percentage (%)
                            </label>
                            <input
                                type="number"
                                min="0.01"
                                max="100"
                                step="0.01"
                                value={form.data.ownership_percentage}
                                onChange={(e) =>
                                    form.setData('ownership_percentage', e.target.value)
                                }
                                className={inputClass}
                                required
                            />
                            {form.errors.ownership_percentage && (
                                <p className="mt-1 text-xs text-red-400">
                                    {form.errors.ownership_percentage}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Ownership Start Date
                            </label>
                            <input
                                type="date"
                                value={form.data.ownership_start_date}
                                onChange={(e) =>
                                    form.setData('ownership_start_date', e.target.value)
                                }
                                className={inputClass}
                            />
                            {form.errors.ownership_start_date && (
                                <p className="mt-1 text-xs text-red-400">
                                    {form.errors.ownership_start_date}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Ownership End Date
                            </label>
                            <input
                                type="date"
                                value={form.data.ownership_end_date}
                                onChange={(e) =>
                                    form.setData('ownership_end_date', e.target.value)
                                }
                                className={inputClass}
                            />
                            {form.errors.ownership_end_date && (
                                <p className="mt-1 text-xs text-red-400">
                                    {form.errors.ownership_end_date}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Additional Notes
                            </label>
                            <textarea
                                rows="2"
                                value={form.data.notes}
                                onChange={(e) =>
                                    form.setData('notes', e.target.value)
                                }
                                className={inputClass}
                                placeholder="Optional ownership notes"
                            />
                            {form.errors.notes && (
                                <p className="mt-1 text-xs text-red-400">
                                    {form.errors.notes}
                                </p>
                            )}
                        </div>
                    </div>

                    <label className="flex items-center gap-2 text-sm text-[#A8BBC8]">
                        <input
                            type="checkbox"
                            checked={form.data.is_primary_contact}
                            onChange={(e) =>
                                form.setData('is_primary_contact', e.target.checked)
                            }
                            className="size-4 rounded border-[#29485B] bg-[#142B3B] text-teal-600 focus:ring-teal-500"
                        />
                        Set as primary contact
                    </label>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <i className="bx bx-save text-lg" />
                            {form.processing ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                            type="button"
                            onClick={removeOwnership}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
                        >
                            <i className="bx bx-unlink text-lg" />
                            Remove Owner
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

export default function ShowProperty({
    property,
    canDelete,
    canManageOwners,
    availableOwners = [],
}) {
    const ownerForm = useForm({
        owner_id: '',
        ownership_percentage: '100',
        ownership_start_date: '',
        ownership_end_date: '',
        is_primary_contact: false,
        notes: '',
    });

    const breadcrumbs = [
        {
            title: 'Properties',
            href: '/properties',
        },
        {
            title: property.name,
            href: `/properties/${property.id}`,
        },
    ];

    const assignOwner = (event) => {
        event.preventDefault();

        ownerForm.post(`/properties/${property.id}/owners`, {
            onSuccess: () => ownerForm.reset(),
        });
    };

    const ownerships = property.owners ?? [];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={property.name} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">

                {/* Back navigation */}
                <Link
                    href="/properties"
                    className="inline-flex w-fit items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                >
                    <i className="bx bx-arrow-back text-lg" />
                    Back to Properties
                </Link>

                {/* Property heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-4">
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                            <i className="bx bx-buildings text-3xl" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-white">
                                {property.name}
                            </h1>

                            <p className="mt-1 flex items-center gap-1 text-sm text-[#A8BBC8]">
                                <i className="bx bx-map" />
                                {property.location}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={`/properties/${property.id}/edit`}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                        >
                            <i className="bx bx-edit text-lg" />
                            Edit Property
                        </Link>

                        {canDelete && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            `Are you sure you want to delete "${property.name}"? This action cannot be undone.`,
                                        )
                                    ) {
                                        router.delete(`/properties/${property.id}`);
                                    }
                                }}
                                className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
                            >
                                <i className="bx bx-trash text-lg" />
                                Delete Property
                            </button>
                        )}
                    </div>
                </div>

                {/* Property overview */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Total Units
                                </p>

                                <h2 className="mt-2 text-3xl font-bold text-white">
                                    {property.units_count}
                                </h2>

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Units registered under this property
                                </p>
                            </div>

                            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                                <i className="bx bx-door-open text-2xl" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Property Created
                                </p>

                                <h2 className="mt-2 text-xl font-bold text-white">
                                    {new Date(property.created_at).toLocaleDateString(
                                        'en-UG',
                                        {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                        },
                                    )}
                                </h2>

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Registration date
                                </p>
                            </div>

                            <div className="flex size-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                                <i className="bx bx-calendar text-2xl" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Property information */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Property Information
                        </h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Basic information registered for this property.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2">
                        <div>
                            <p className="text-xs text-[#A8BBC8]">
                                Property Name
                            </p>

                            <p className="mt-2 font-medium text-white">
                                {property.name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">
                                Property Location
                            </p>

                            <p className="mt-2 font-medium text-white">
                                {property.location}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Property ownership */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="flex flex-col justify-between gap-3 border-b border-[#29485B] px-5 py-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-semibold text-white">
                                Property Ownership
                            </h2>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Owners and their registered ownership shares.
                            </p>
                        </div>

                        <span className="w-fit rounded-full bg-[#142B3B] px-3 py-1 text-xs text-[#A8BBC8]">
                            {ownerships.length} {ownerships.length === 1 ? 'Owner' : 'Owners'}
                        </span>
                    </div>

                    <div className="space-y-4 p-5">
                        {ownerships.length > 0 ? (
                            ownerships.map((ownership) => (
                                <OwnershipCard
                                    key={ownership.id}
                                    ownership={ownership}
                                    propertyId={property.id}
                                    canManageOwners={canManageOwners}
                                />
                            ))
                        ) : (
                            <div className="rounded-lg border border-dashed border-[#3A586B] px-4 py-8 text-center">
                                <i className="bx bx-user-circle text-3xl text-[#A8BBC8]" />
                                <p className="mt-2 font-medium text-white">
                                    No owners assigned yet
                                </p>
                                <p className="mt-1 text-sm text-[#A8BBC8]">
                                    Property ownership records will appear here once owners are assigned.
                                </p>
                            </div>
                        )}
                    </div>

                    {canManageOwners && (
                        <div className="border-t border-[#29485B] p-5">
                            <h3 className="font-semibold text-white">
                                Assign an Owner
                            </h3>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Select an existing owner from your organization and register their ownership details.
                            </p>

                            {availableOwners.length > 0 ? (
                                <form onSubmit={assignOwner} className="mt-5 space-y-4">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                                Select Owner
                                            </label>

                                            <select
                                                value={ownerForm.data.owner_id}
                                                onChange={(e) =>
                                                    ownerForm.setData('owner_id', e.target.value)
                                                }
                                                className={inputClass}
                                                required
                                            >
                                                <option value="">
                                                    Choose an owner
                                                </option>

                                                {availableOwners.map((owner) => (
                                                    <option
                                                        key={owner.id}
                                                        value={owner.id}
                                                        className="bg-[#142B3B]"
                                                    >
                                                        {owner.full_name} — {owner.phone}
                                                    </option>
                                                ))}
                                            </select>

                                            {ownerForm.errors.owner_id && (
                                                <p className="mt-1 text-xs text-red-400">
                                                    {ownerForm.errors.owner_id}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                                Ownership Percentage (%)
                                            </label>

                                            <input
                                                type="number"
                                                min="0.01"
                                                max="100"
                                                step="0.01"
                                                value={ownerForm.data.ownership_percentage}
                                                onChange={(e) =>
                                                    ownerForm.setData('ownership_percentage', e.target.value)
                                                }
                                                className={inputClass}
                                                required
                                            />

                                            {ownerForm.errors.ownership_percentage && (
                                                <p className="mt-1 text-xs text-red-400">
                                                    {ownerForm.errors.ownership_percentage}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                                Ownership Start Date
                                            </label>

                                            <input
                                                type="date"
                                                value={ownerForm.data.ownership_start_date}
                                                onChange={(e) =>
                                                    ownerForm.setData('ownership_start_date', e.target.value)
                                                }
                                                className={inputClass}
                                            />

                                            {ownerForm.errors.ownership_start_date && (
                                                <p className="mt-1 text-xs text-red-400">
                                                    {ownerForm.errors.ownership_start_date}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                                Ownership End Date
                                            </label>

                                            <input
                                                type="date"
                                                value={ownerForm.data.ownership_end_date}
                                                onChange={(e) =>
                                                    ownerForm.setData('ownership_end_date', e.target.value)
                                                }
                                                className={inputClass}
                                            />

                                            {ownerForm.errors.ownership_end_date && (
                                                <p className="mt-1 text-xs text-red-400">
                                                    {ownerForm.errors.ownership_end_date}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                                Additional Notes
                                            </label>

                                            <textarea
                                                rows="2"
                                                value={ownerForm.data.notes}
                                                onChange={(e) =>
                                                    ownerForm.setData('notes', e.target.value)
                                                }
                                                className={inputClass}
                                                placeholder="Optional ownership notes"
                                            />

                                            {ownerForm.errors.notes && (
                                                <p className="mt-1 text-xs text-red-400">
                                                    {ownerForm.errors.notes}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <label className="flex items-center gap-2 text-sm text-[#A8BBC8]">
                                        <input
                                            type="checkbox"
                                            checked={ownerForm.data.is_primary_contact}
                                            onChange={(e) =>
                                                ownerForm.setData('is_primary_contact', e.target.checked)
                                            }
                                            className="size-4 rounded border-[#29485B] bg-[#142B3B] text-teal-600 focus:ring-teal-500"
                                        />
                                        Set as primary contact
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={ownerForm.processing}
                                        className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <i className="bx bx-user-plus text-lg" />
                                        {ownerForm.processing ? 'Assigning...' : 'Assign Owner'}
                                    </button>
                                </form>
                            ) : (
                                <div className="mt-4 rounded-lg border border-dashed border-[#3A586B] p-4">
                                    <p className="text-sm text-[#A8BBC8]">
                                        There are no unassigned owners available. Create an owner in the Owners section first.
                                    </p>

                                    <Link
                                        href="/owners/create"
                                        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-teal-400 hover:text-teal-300"
                                    >
                                        <i className="bx bx-user-plus text-lg" />
                                        Create Owner
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Default charges */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Default Property Charges
                        </h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Default charges configured for this property.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
                        <div className="rounded-lg bg-[#142B3B] p-4">
                            <div className="flex items-center gap-2 text-[#A8BBC8]">
                                <i className="bx bx-trash text-xl" />
                                <span className="text-sm">Garbage Fee</span>
                            </div>

                            <p className="mt-3 text-xl font-bold text-white">
                                {formatCurrency(property.default_garbage_fee)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#142B3B] p-4">
                            <div className="flex items-center gap-2 text-[#A8BBC8]">
                                <i className="bx bx-shield text-xl" />
                                <span className="text-sm">Security Fee</span>
                            </div>

                            <p className="mt-3 text-xl font-bold text-white">
                                {formatCurrency(property.default_security_fee)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#142B3B] p-4">
                            <div className="flex items-center gap-2 text-[#A8BBC8]">
                                <i className="bx bx-water text-xl" />
                                <span className="text-sm">Water Rate Per Unit</span>
                            </div>

                            <p className="mt-3 text-xl font-bold text-white">
                                {formatCurrency(property.water_unit_rate)}
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}
