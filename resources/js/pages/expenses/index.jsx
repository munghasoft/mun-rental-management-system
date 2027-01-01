import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useState } from 'react';

export default function Index({
    expenses,
    properties,
    categories,
    filters,
    canManage,
    canDelete,
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [propertyId, setPropertyId] = useState(filters.property_id || '');
    const [categoryId, setCategoryId] = useState(filters.expense_category_id || '');
    const [paymentStatus, setPaymentStatus] = useState(filters.payment_status || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    const applyFilters = () => {
        router.get(
            '/expenses',
            {
                search,
                property_id: propertyId,
                expense_category_id: categoryId,
                payment_status: paymentStatus,
                date_from: dateFrom,
                date_to: dateTo,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setPropertyId('');
        setCategoryId('');
        setPaymentStatus('');
        setDateFrom('');
        setDateTo('');

        router.get('/expenses', {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const formatMoney = (amount) =>
        `UGX ${Number(amount || 0).toLocaleString('en-UG', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        })}`;

    const formatDate = (date) => {
        if (!date) return '—';

        // Extract the date portion, whether Laravel sends a date
        // or a full timestamp.
        const dateOnly = String(date).slice(0, 10);

        const parsedDate = new Date(`${dateOnly}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) {
            return '—';
        }

        return parsedDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'paid':
                return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
            case 'partially_paid':
                return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
            default:
                return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
        }
    };

    const formatStatus = (status) =>
        status.replace('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase());

    return (
        <AppLayout>
            <Head title="Expenses" />

            <div className="space-y-6 p-4 sm:p-6">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Expense Management
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Track, manage, and monitor your organization's expenses.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href="/expenses/create"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-600"
                        >
                            <i className="bx bx-plus text-xl"></i>
                            Record Expense
                        </Link>
                    )}
                </div>

                {/* Expense Filters */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-4">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-semibold text-white">
                            <i className="bx bx-filter-alt mr-2 text-teal-400"></i>
                            Filter Expenses
                        </h2>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-sm text-teal-400 transition hover:text-teal-300"
                        >
                            Clear filters
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {/* Search */}
                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Search
                            </label>

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') applyFilters();
                                }}
                                placeholder="Expense number, description, vendor..."
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white placeholder-[#78909F] outline-none focus:border-teal-500"
                            />
                        </div>

                        {/* Property */}
                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Property
                            </label>

                            <select
                                value={propertyId}
                                onChange={(e) => setPropertyId(e.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-500"
                            >
                                <option value="">All properties</option>

                                {properties.map((property) => (
                                    <option key={property.id} value={property.id}>
                                        {property.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Expense Category */}
                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Expense Category
                            </label>

                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-500"
                            >
                                <option value="">All categories</option>

                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Payment Status */}
                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Payment Status
                            </label>

                            <select
                                value={paymentStatus}
                                onChange={(e) => setPaymentStatus(e.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-500"
                            >
                                <option value="">All statuses</option>
                                <option value="unpaid">Unpaid</option>
                                <option value="partially_paid">Partially Paid</option>
                                <option value="paid">Paid</option>
                            </select>
                        </div>

                        {/* Date From */}
                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Date From
                            </label>

                            <input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-500"
                            />
                        </div>

                        {/* Date To */}
                        <div>
                            <label className="mb-1.5 block text-sm text-[#A8BBC8]">
                                Date To
                            </label>

                            <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-500"
                            />
                        </div>
                    </div>

                    <div className="mt-4 flex justify-end">
                        <button
                            type="button"
                            onClick={applyFilters}
                            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-600"
                        >
                            <i className="bx bx-search"></i>
                            Apply Filters
                        </button>
                    </div>
                </div>


                {/* Expense Records */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    {/* Section Heading */}
                    <div className="flex flex-col gap-2 border-b border-[#29485B] p-4 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="font-semibold text-white">
                            Expense Records
                        </h2>

                        <p className="text-sm text-[#A8BBC8]">
                            Total records: {expenses.total}
                        </p>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden overflow-x-auto lg:block">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Expense</th>
                                    <th className="px-4 py-3 font-medium">Property</th>
                                    <th className="px-4 py-3 font-medium">Category</th>
                                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                                    <th className="px-4 py-3 text-right font-medium">Paid</th>
                                    <th className="px-4 py-3 text-right font-medium">Balance</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Date</th>
                                    <th className="px-4 py-3 text-left">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#29485B]">
                                {expenses.data.map((expense) => {
                                    const paid = Number(expense.payments_sum_amount || 0);
                                    const amount = Number(expense.amount || 0);
                                    const balance = Math.max(amount - paid, 0);

                                    return (
                                        <tr key={expense.id} className="transition hover:bg-[#29485B]/40">
                                            <td className="px-4 py-4">
                                                <p className="font-semibold text-white">
                                                    {expense.expense_number}
                                                </p>
                                                <p className="mt-1 max-w-xs truncate text-xs text-[#A8BBC8]">
                                                    {expense.description}
                                                </p>
                                            </td>

                                            <td className="px-4 py-4 text-[#D5E1E8]">
                                                {expense.property?.name || 'Organization-wide'}
                                            </td>

                                            <td className="px-4 py-4 text-[#D5E1E8]">
                                                {expense.expenseCategory?.name || expense.category}
                                            </td>

                                            <td className="px-4 py-4 text-right font-medium text-white">
                                                {formatMoney(amount)}
                                            </td>

                                            <td className="px-4 py-4 text-right text-emerald-400">
                                                {formatMoney(paid)}
                                            </td>

                                            <td className="px-4 py-4 text-right text-amber-400">
                                                {formatMoney(balance)}
                                            </td>

                                            <td className="px-4 py-4">
                                                <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(expense.payment_status)}`}>
                                                    {formatStatus(expense.payment_status)}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4 whitespace-nowrap text-[#A8BBC8]">
                                                {formatDate(expense.expense_date)}
                                            </td>

                                            <td className="px-4 py-3">
                                                <Link
                                                    href={`/expenses/${expense.id}`}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-[#29485B] px-3 py-2 text-sm font-medium text-white hover:bg-[#29485B]"
                                                >
                                                    <i className="bx bx-show"></i>
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}

                                {expenses.data.length === 0 && (
                                    <tr>
                                        <td colSpan="8" className="px-4 py-12 text-center">
                                            <i className="bx bx-receipt text-4xl text-[#78909F]"></i>
                                            <p className="mt-2 font-medium text-white">
                                                No expenses found
                                            </p>
                                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                                Record an expense or adjust your filters.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile and Tablet Cards */}
                    <div className="space-y-3 p-4 lg:hidden">
                        {expenses.data.map((expense) => {
                            const paid = Number(expense.payments_sum_amount || 0);
                            const amount = Number(expense.amount || 0);
                            const balance = Math.max(amount - paid, 0);

                            return (
                                <div
                                    key={expense.id}
                                    className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-white">
                                                {expense.expense_number}
                                            </p>
                                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                                {expense.description}
                                            </p>
                                        </div>

                                        <span className={`shrink-0 rounded-full border px-2 py-1 text-xs font-medium ${getStatusStyle(expense.payment_status)}`}>
                                            {formatStatus(expense.payment_status)}
                                        </span>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">Property</p>
                                            <p className="mt-1 text-[#D5E1E8]">
                                                {expense.property?.name || 'Organization-wide'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">Category</p>
                                            <p className="mt-1 text-[#D5E1E8]">
                                                {expense.expenseCategory?.name || expense.category}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">Expense Amount</p>
                                            <p className="mt-1 font-semibold text-white">
                                                {formatMoney(amount)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">Amount Paid</p>
                                            <p className="mt-1 font-semibold text-emerald-400">
                                                {formatMoney(paid)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">Outstanding</p>
                                            <p className="mt-1 font-semibold text-amber-400">
                                                {formatMoney(balance)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">Expense Date</p>
                                            <p className="mt-1 text-[#D5E1E8]">
                                                {formatDate(expense.expense_date)}
                                            </p>
                                        </div>

                                        <Link
                                            href={`/expenses/${expense.id}`}
                                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[#29485B] px-4 py-2 text-sm font-medium text-white hover:bg-[#29485B]"
                                        >
                                            <i className="bx bx-show text-lg"></i>
                                            View Expense
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}

                        {expenses.data.length === 0 && (
                            <div className="py-10 text-center">
                                <i className="bx bx-receipt text-4xl text-[#78909F]"></i>
                                <p className="mt-2 font-medium text-white">
                                    No expenses found
                                </p>
                                <p className="mt-1 text-sm text-[#A8BBC8]">
                                    Record an expense or adjust your filters.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {expenses.links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-[#29485B] p-4">
                            {expenses.links.map((link, index) => (
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        preserveScroll
                                        className={`rounded-lg border px-3 py-2 text-sm ${
                                            link.active
                                                ? 'border-teal-500 bg-teal-700 text-white'
                                                : 'border-[#29485B] text-[#A8BBC8] hover:bg-[#29485B]'
                                        }`}
                                    >
                                        {link.label.replace(/&laquo;|&raquo;/g, '').trim() || '...'}
                                    </Link>
                                ) : (
                                    <span
                                        key={index}
                                        className="rounded-lg border border-[#29485B] px-3 py-2 text-sm text-[#78909F]"
                                    >
                                        {link.label.replace(/&laquo;|&raquo;/g, '').trim() || '...'}
                                    </span>
                                )
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}