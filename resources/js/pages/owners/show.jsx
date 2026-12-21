
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Show({ owner, canManage, canDelete }) {
    const handleDelete = () => {
        if (window.confirm(`Are you sure you want to delete ${owner.full_name}?`)) {
            router.delete(`/owners/${owner.id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={[
            { title: 'Owners', href: '/owners' },
            { title: owner.full_name, href: `/owners/${owner.id}` },
        ]}>
            <Head title={`Owner - ${owner.full_name}`} />

            <div className="min-h-screen space-y-6 bg-[#142B3B] p-4 text-[#F8FAFC] sm:p-6">

                {/* Page heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            href="/owners"
                            className="mb-3 inline-flex items-center text-sm text-[#A8BBC8] hover:text-white"
                        >
                            <i className="bx bx-arrow-back mr-2 text-lg" />
                            Back to Owners
                        </Link>

                        <h1 className="text-2xl font-bold">{owner.full_name}</h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Property owner profile and ownership information.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {canManage && (
                            <Link
                                href={`/owners/${owner.id}/edit`}
                                className="inline-flex items-center justify-center rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D9488]"
                            >
                                <i className="bx bx-edit mr-2 text-lg" />
                                Edit Owner
                            </Link>
                        )}

                        {canDelete && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="inline-flex items-center justify-center rounded-lg border border-red-500/40 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                            >
                                <i className="bx bx-trash mr-2 text-lg" />
                                Delete Owner
                            </button>
                        )}
                    </div>
                </div>

                {/* Owner summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0F766E]/20 text-[#5EEAD4]">
                                <i className="bx bx-user text-2xl" />
                            </div>
                            <div>
                                <p className="text-sm text-[#A8BBC8]">Owner ID</p>
                                <p className="font-semibold">#{owner.id}</p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/20 text-blue-300">
                                <i className="bx bx-building-house text-2xl" />
                            </div>
                            <div>
                                <p className="text-sm text-[#A8BBC8]">Linked Properties</p>
                                <p className="font-semibold">{owner.property_owners.length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:col-span-2 xl:col-span-1">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                                <i className="bx bx-calendar text-2xl" />
                            </div>
                            <div>
                                <p className="text-sm text-[#A8BBC8]">Registered On</p>
                                <p className="font-semibold">
                                    {new Date(owner.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Personal information */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:p-6">
                    <div className="mb-5 border-b border-[#29485B] pb-4">
                        <h2 className="font-semibold">Owner Information</h2>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Personal and contact information.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                            <p className="text-sm text-[#A8BBC8]">Full Name</p>
                            <p className="mt-1 font-medium">{owner.full_name}</p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Phone Number</p>
                            <p className="mt-1 font-medium">{owner.phone}</p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Email Address</p>
                            <p className="mt-1 break-all font-medium">
                                {owner.email || 'Not provided'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">National Identification Number</p>
                            <p className="mt-1 font-medium">
                                {owner.nin_number || 'Not provided'}
                            </p>
                        </div>

                        <div className="sm:col-span-2">
                            <p className="text-sm text-[#A8BBC8]">Address</p>
                            <p className="mt-1 font-medium">
                                {owner.address || 'Not provided'}
                            </p>
                        </div>

                        <div className="sm:col-span-2">
                            <p className="text-sm text-[#A8BBC8]">Additional Notes</p>
                            <p className="mt-1 whitespace-pre-wrap font-medium">
                                {owner.notes || 'No additional notes'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Property ownership */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] p-5">
                        <h2 className="font-semibold">Property Ownership</h2>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Properties associated with this owner.
                        </p>
                    </div>

                    {owner.property_owners.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#183447] text-[#A8BBC8]">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">Property</th>
                                        <th className="px-5 py-4 font-semibold">Ownership</th>
                                        <th className="px-5 py-4 font-semibold">Start Date</th>
                                        <th className="px-5 py-4 font-semibold">End Date</th>
                                        <th className="px-5 py-4 font-semibold">Primary Contact</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#29485B]">
                                    {owner.property_owners.map((record) => (
                                        <tr key={record.id} className="hover:bg-[#234457]">
                                            <td className="px-5 py-4">
                                                <p className="font-medium text-white">
                                                    {record.property?.name || 'Property unavailable'}
                                                </p>
                                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                                    {record.property?.location || ''}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                {record.ownership_percentage}%
                                            </td>

                                            <td className="px-5 py-4 text-[#D5E1E8]">
                                                {record.ownership_start_date || '—'}
                                            </td>

                                            <td className="px-5 py-4 text-[#D5E1E8]">
                                                {record.ownership_end_date || 'Ongoing'}
                                            </td>

                                            <td className="px-5 py-4">
                                                {record.is_primary_contact ? (
                                                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                                                        Yes
                                                    </span>
                                                ) : (
                                                    <span className="text-[#A8BBC8]">No</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-5 py-12 text-center">
                            <i className="bx bx-building-house text-4xl text-[#A8BBC8]" />
                            <p className="mt-3 font-semibold text-white">
                                No properties linked
                            </p>
                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                This owner has not yet been linked to any properties.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
