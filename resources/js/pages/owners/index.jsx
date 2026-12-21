import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Index({ owners, canManage, canDelete }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Owners', href: '/owners' }]}>
            <Head title="Owners" />

            <div className="min-h-screen space-y-6 bg-[#142B3B] p-4 text-[#F8FAFC] sm:p-6">
                {/* Page heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Property Owners</h1>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Manage property owners and their ownership records.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href="/owners/create"
                            className="inline-flex items-center justify-center rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D9488]"
                        >
                            <i className="bx bx-plus mr-2 text-xl" />
                            Add Owner
                        </Link>
                    )}
                </div>

                {/* Summary */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <p className="text-sm text-[#A8BBC8]">Total owners</p>
                    <p className="mt-2 text-3xl font-bold">
                        {owners.total}
                    </p>
                    <p className="mt-1 text-xs text-[#A8BBC8]">
                        Owners in your organization
                    </p>
                </div>

                {/* Desktop table */}
                <div className="hidden overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D] md:block">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-[#29485B] bg-[#183447] text-[#A8BBC8]">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">Owner</th>
                                    <th className="px-5 py-4 font-semibold">Phone</th>
                                    <th className="px-5 py-4 font-semibold">Email</th>
                                    <th className="px-5 py-4 font-semibold">Properties</th>
                                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#29485B]">
                                {owners.data.length > 0 ? (
                                    owners.data.map((owner) => (
                                        <tr
                                            key={owner.id}
                                            className="transition hover:bg-[#234457]"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="font-semibold text-white">
                                                    {owner.full_name}
                                                </div>
                                                <div className="mt-1 text-xs text-[#A8BBC8]">
                                                    Owner #{owner.id}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-[#D5E1E8]">
                                                {owner.phone}
                                            </td>

                                            <td className="px-5 py-4 text-[#D5E1E8]">
                                                {owner.email || '—'}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-[#29485B] px-3 py-1 text-xs font-medium text-[#D5E1E8]">
                                                    {owner.properties_count} properties
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/owners/${owner.id}`}
                                                        className="rounded-lg border border-[#426176] px-3 py-2 text-xs font-medium text-[#D5E1E8] transition hover:bg-[#29485B]"
                                                    >
                                                        View
                                                    </Link>

                                                    {canManage && (
                                                        <Link
                                                            href={`/owners/${owner.id}/edit`}
                                                            className="rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#0D9488]"
                                                        >
                                                            Edit
                                                        </Link>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="px-5 py-12 text-center text-[#A8BBC8]"
                                        >
                                            <i className="bx bx-user text-4xl" />
                                            <p className="mt-2 font-medium text-white">
                                                No owners found
                                            </p>
                                            <p className="mt-1 text-sm">
                                                Add your first property owner to get started.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Mobile cards */}
                <div className="space-y-3 md:hidden">
                    {owners.data.length > 0 ? (
                        owners.data.map((owner) => (
                            <div
                                key={owner.id}
                                className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h2 className="truncate font-semibold text-white">
                                            {owner.full_name}
                                        </h2>
                                        <p className="mt-1 text-sm text-[#A8BBC8]">
                                            {owner.phone}
                                        </p>
                                    </div>

                                    <span className="shrink-0 rounded-full bg-[#29485B] px-3 py-1 text-xs text-[#D5E1E8]">
                                        {owner.properties_count} properties
                                    </span>
                                </div>

                                <p className="mt-3 break-all text-sm text-[#A8BBC8]">
                                    {owner.email || 'No email provided'}
                                </p>

                                <div className="mt-4 flex gap-2 border-t border-[#29485B] pt-3">
                                    <Link
                                        href={`/owners/${owner.id}`}
                                        className="flex-1 rounded-lg border border-[#426176] px-3 py-2 text-center text-sm font-medium text-[#D5E1E8] transition hover:bg-[#29485B]"
                                    >
                                        View
                                    </Link>

                                    {canManage && (
                                        <Link
                                            href={`/owners/${owner.id}/edit`}
                                            className="flex-1 rounded-lg bg-[#0F766E] px-3 py-2 text-center text-sm font-medium text-white transition hover:bg-[#0D9488]"
                                        >
                                            Edit
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] px-4 py-12 text-center">
                            <i className="bx bx-user text-4xl text-[#A8BBC8]" />
                            <p className="mt-2 font-semibold text-white">
                                No owners found
                            </p>
                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Add your first property owner to get started.
                            </p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {owners.last_page > 1 && (
                    <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-4 sm:flex-row">
                        <p className="text-sm text-[#A8BBC8]">
                            Page {owners.current_page} of {owners.last_page}
                            {' · '}
                            {owners.total} owners
                        </p>

                        <div className="flex gap-2">
                            {owners.prev_page_url ? (
                                <Link
                                    href={owners.prev_page_url}
                                    className="rounded-lg border border-[#426176] px-4 py-2 text-sm text-[#D5E1E8] transition hover:bg-[#29485B]"
                                >
                                    Previous
                                </Link>
                            ) : (
                                <span className="cursor-not-allowed rounded-lg border border-[#29485B] px-4 py-2 text-sm text-[#718797]">
                                    Previous
                                </span>
                            )}

                            {owners.next_page_url ? (
                                <Link
                                    href={owners.next_page_url}
                                    className="rounded-lg border border-[#426176] px-4 py-2 text-sm text-[#D5E1E8] transition hover:bg-[#29485B]"
                                >
                                    Next
                                </Link>
                            ) : (
                                <span className="cursor-not-allowed rounded-lg border border-[#29485B] px-4 py-2 text-sm text-[#718797]">
                                    Next
                                </span>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
