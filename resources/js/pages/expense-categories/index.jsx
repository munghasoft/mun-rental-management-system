
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Index({ categories, canManage, canDelete }) {
    return (
        <AppLayout breadcrumbs={[
            { title: 'Expense Categories', href: '/expense-categories' }
        ]}>
            <Head title="Expense Categories" />

            <div className="min-h-screen space-y-6 bg-[#142B3B] p-4 text-[#F8FAFC] sm:p-6">

                {/* Page heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Expense Categories
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Organize and manage the types of expenses incurred by your organization.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href="/expense-categories/create"
                            className="inline-flex items-center justify-center rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D9488]"
                        >
                            <i className="bx bx-plus mr-2 text-xl" />
                            Add Category
                        </Link>
                    )}
                </div>

                {/* Summary */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <p className="text-sm text-[#A8BBC8]">
                        Total categories
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {categories.total}
                    </p>

                    <p className="mt-1 text-xs text-[#A8BBC8]">
                        Expense categories in your organization
                    </p>
                </div>


                {/* Categories Table - Desktop */}
                <div className="hidden overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D] md:block">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-[#29485B] bg-[#142B3B] text-[#A8BBC8]">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">Category</th>
                                    <th className="px-5 py-4 font-semibold">Description</th>
                                    <th className="px-5 py-4 font-semibold">Expenses</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#29485B]">
                                {categories.data.length > 0 ? (
                                    categories.data.map((category) => (
                                        <tr
                                            key={category.id}
                                            className="transition hover:bg-[#234457]"
                                        >
                                            <td className="px-5 py-4 font-medium">
                                                {category.name}
                                            </td>

                                            <td className="px-5 py-4 text-[#A8BBC8]">
                                                {category.description || '—'}
                                            </td>

                                            <td className="px-5 py-4">
                                                {category.expenses_count}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    category.is_active
                                                        ? 'bg-emerald-500/15 text-emerald-400'
                                                        : 'bg-gray-500/15 text-gray-400'
                                                }`}>
                                                    {category.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    {canManage && (
                                                        <Link
                                                            href={`/expense-categories/${category.id}/edit`}
                                                            className="rounded-lg bg-[#29485B] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#365D73]"
                                                        >
                                                            <i className="bx bx-edit-alt mr-1" />
                                                            Edit
                                                        </Link>
                                                    )}

                                                    {canManage && (
                                                        <button
                                                            type="button"
                                                            onClick={() => router.patch(
                                                                `/expense-categories/${category.id}/toggle-status`
                                                            )}
                                                            className="rounded-lg border border-[#29485B] px-3 py-2 text-xs font-semibold text-[#A8BBC8] transition hover:bg-[#29485B]"
                                                        >
                                                            {category.is_active ? 'Deactivate' : 'Activate'}
                                                        </button>
                                                    )}

                                                    {canDelete && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if (window.confirm(`Delete the category "${category.name}"?`)) {
                                                                    router.delete(`/expense-categories/${category.id}`);
                                                                }
                                                            }}
                                                            className="rounded-lg border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
                                                        >
                                                            <i className="bx bx-trash mr-1" />
                                                            Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="px-5 py-10 text-center text-[#A8BBC8]"
                                        >
                                            No expense categories have been created yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Categories - Mobile */}
                <div className="space-y-4 md:hidden">
                    {categories.data.length > 0 ? (
                        categories.data.map((category) => (
                            <div
                                key={category.id}
                                className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h3 className="font-semibold">
                                            {category.name}
                                        </h3>

                                        <p className="mt-1 text-sm text-[#A8BBC8]">
                                            {category.description || 'No description provided'}
                                        </p>
                                    </div>

                                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                        category.is_active
                                            ? 'bg-emerald-500/15 text-emerald-400'
                                            : 'bg-gray-500/15 text-gray-400'
                                    }`}>
                                        {category.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>

                                <div className="mt-4 border-t border-[#29485B] pt-3">
                                    <p className="text-sm text-[#A8BBC8]">
                                        Expenses linked: <span className="font-semibold text-white">{category.expenses_count}</span>
                                    </p>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {canManage && (
                                        <Link
                                            href={`/expense-categories/${category.id}/edit`}
                                            className="rounded-lg bg-[#29485B] px-3 py-2 text-xs font-semibold text-white"
                                        >
                                            <i className="bx bx-edit-alt mr-1" />
                                            Edit
                                        </Link>
                                    )}

                                    {canManage && (
                                        <button
                                            type="button"
                                            onClick={() => router.patch(
                                                `/expense-categories/${category.id}/toggle-status`
                                            )}
                                            className="rounded-lg border border-[#29485B] px-3 py-2 text-xs font-semibold text-[#A8BBC8]"
                                        >
                                            {category.is_active ? 'Deactivate' : 'Activate'}
                                        </button>
                                    )}

                                    {canDelete && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (window.confirm(`Delete the category "${category.name}"?`)) {
                                                    router.delete(`/expense-categories/${category.id}`);
                                                }
                                            }}
                                            className="rounded-lg border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-400"
                                        >
                                            <i className="bx bx-trash mr-1" />
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-8 text-center text-[#A8BBC8]">
                            No expense categories have been created yet.
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {categories.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-4">
                        <p className="text-sm text-[#A8BBC8]">
                            Showing {categories.from} to {categories.to} of {categories.total} categories
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {categories.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    preserveScroll
                                    className={`rounded-lg px-3 py-2 text-sm transition ${
                                        link.active
                                            ? 'bg-[#0F766E] text-white'
                                            : link.url
                                                ? 'bg-[#29485B] text-[#F8FAFC] hover:bg-[#365D73]'
                                                : 'cursor-not-allowed bg-[#142B3B] text-[#64748B]'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </AppLayout>
    );
}
