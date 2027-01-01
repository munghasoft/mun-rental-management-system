import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';

function formatMoney(amount) {
    return Number(amount || 0).toLocaleString('en-UG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function formatDate(date) {
    if (!date) return '—';

    const value = String(date).slice(0, 10);
    const parsedDate = new Date(`${value}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return '—';

    return parsedDate.toLocaleDateString('en-GB');
}

function paymentMethodLabel(method) {
    const labels = {
        cash: 'Cash',
        mobile_money: 'Mobile Money',
        bank_transfer: 'Bank Transfer',
        cheque: 'Cheque',
        other: 'Other',
    };

    return labels[method] || method;
}

function statusStyle(status) {
    if (status === 'completed') {
        return 'bg-emerald-500/10 text-emerald-400';
    }

    return 'bg-red-500/10 text-red-400';
}
export default function Index({ payments, properties, filters, canManage }) {

    // Store the currently selected payment filters.

    const [search, setSearch] = useState(filters.search || '');
    const [propertyId, setPropertyId] = useState(filters.property_id || '');
    const [paymentMethod, setPaymentMethod] = useState(filters.payment_method || '');
    const [status, setStatus] = useState(filters.status || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    // Send the selected filters to Laravel.

    function applyFilters(event) {
        event.preventDefault();

        router.get(
            route('payments.index'),
            {
                search,
                property_id: propertyId,
                payment_method: paymentMethod,
                status,
                date_from: dateFrom,
                date_to: dateTo,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    }

    // Clear all selected filters.

    function clearFilters() {
        setSearch('');
        setPropertyId('');
        setPaymentMethod('');
        setStatus('');
        setDateFrom('');
        setDateTo('');

        router.get(
            route('payments.index'),
            {},
            {
                preserveState: false,
                preserveScroll: true,
            }
        );
    }

    return (
        <AppLayout>
            <Head title="Payments" />

            <div className="space-y-6 p-4 text-white sm:p-6 lg:p-8">

                {/* Page heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold">Payments</h1>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            View and manage tenant payments.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">

                        <div className="flex items-center gap-2 rounded-lg bg-[#1D3A4D] px-4 py-3">
                            <i className="bx bx-wallet text-xl text-teal-400"></i>
                            <span className="text-sm text-[#A8BBC8]">
                                Total records: {payments.total}
                            </span>
                        </div>

                        {canManage && (
                            <Link
                                href={route('payments.create')}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                            >
                                <i className="bx bx-plus text-xl"></i>
                                Record Payment
                            </Link>
                        )}

                    </div>
                </div>

                {/* Payment filters */}

                <form
                    onSubmit={applyFilters}
                    className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">

                    <div className="mb-4">
                        <h2 className="font-semibold">Filter Payments</h2>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Search and narrow down payment records.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                        {/* Search */}
                        <div>
                            <label className="mb-2 block text-sm text-[#A8BBC8]">
                                Search
                            </label>

                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Receipt number, tenant name or phone"
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white placeholder:text-[#78909F] focus:border-teal-500 focus:outline-none"
                            />
                        </div>

                        {/* Property */}
                        <div>
                            <label className="mb-2 block text-sm text-[#A8BBC8]">
                                Property
                            </label>

                            <select
                                value={propertyId}
                                onChange={(event) => setPropertyId(event.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white focus:border-teal-500 focus:outline-none"
                            >
                                <option value="">All Properties</option>

                                {properties.map((property) => (
                                    <option key={property.id} value={property.id}>
                                        {property.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Payment method */}
                        <div>
                            <label className="mb-2 block text-sm text-[#A8BBC8]">
                                Payment Method
                            </label>

                            <select
                                value={paymentMethod}
                                onChange={(event) => setPaymentMethod(event.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white focus:border-teal-500 focus:outline-none"
                            >
                                <option value="">All Methods</option>
                                <option value="cash">Cash</option>
                                <option value="mobile_money">Mobile Money</option>
                                <option value="bank_transfer">Bank Transfer</option>
                                <option value="cheque">Cheque</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        {/* Payment status */}
                        <div>
                            <label className="mb-2 block text-sm text-[#A8BBC8]">
                                Payment Status
                            </label>

                            <select
                                value={status}
                                onChange={(event) => setStatus(event.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white focus:border-teal-500 focus:outline-none"
                            >
                                <option value="">All Statuses</option>
                                <option value="completed">Completed</option>
                                <option value="reversed">Reversed</option>
                            </select>
                        </div>

                        {/* Start date */}
                        <div>
                            <label className="mb-2 block text-sm text-[#A8BBC8]">
                                Date From
                            </label>

                            <input
                                type="date"
                                value={dateFrom}
                                onChange={(event) => setDateFrom(event.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white focus:border-teal-500 focus:outline-none"
                            />
                        </div>

                        {/* End date */}
                        <div>
                            <label className="mb-2 block text-sm text-[#A8BBC8]">
                                Date To
                            </label>

                            <input
                                type="date"
                                value={dateTo}
                                min={dateFrom || undefined}
                                onChange={(event) => setDateTo(event.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white focus:border-teal-500 focus:outline-none"
                            />
                        </div>

                    </div>

                    {/* Filter buttons */}
                    <div className="mt-5 flex flex-wrap gap-3">

                        <button
                            type="submit"
                            className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700"
                        >
                            <i className="bx bx-filter-alt mr-2"></i>
                            Apply Filters
                        </button>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="rounded-lg border border-[#29485B] bg-[#142B3B] px-5 py-2.5 text-sm text-[#A8BBC8] transition hover:bg-[#29485B] hover:text-white"
                        >
                            <i className="bx bx-reset mr-2"></i>
                            Clear Filters
                        </button>

                    </div>
                </form>

                {/* Payments table */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] p-5">
                        <h2 className="font-semibold">Payment History</h2>
                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            A record of payments received from tenants.
                        </p>
                    </div>

                    {payments.data.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <i className="bx bx-wallet text-5xl text-[#A8BBC8]"></i>

                            <h3 className="mt-4 text-lg font-medium">
                                No payments recorded yet
                            </h3>

                            <p className="mt-2 text-sm text-[#A8BBC8]">
                                Payments recorded for your organization will appear here.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                        <tr>
                                            <th className="px-5 py-4 font-medium">Receipt Number</th>
                                            <th className="px-5 py-4 font-medium">Tenant</th>
                                            <th className="px-5 py-4 font-medium">Amount</th>
                                            <th className="px-5 py-4 font-medium">Payment Method</th>
                                            <th className="px-5 py-4 font-medium">Payment Date</th>
                                            <th className="px-5 py-4 font-medium">Status</th>
                                            <th className="px-5 py-4 font-medium text-right">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#29485B]">
                                        {payments.data.map((payment) => (
                                            <tr key={payment.id} className="transition hover:bg-[#142B3B]/50">
                                                <td className="px-5 py-4 font-medium">
                                                    <Link
                                                        href={route('payments.show', payment.id)}
                                                        className="font-semibold text-teal-400 hover:text-teal-300 hover:underline"
                                                    >
                                                        {payment.receipt_number}
                                                    </Link>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div>{payment.tenant?.full_name || '—'}</div>
                                                    <div className="mt-1 text-xs text-[#A8BBC8]">
                                                        {payment.tenant?.phone || ''}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 font-medium">
                                                    UGX {formatMoney(payment.amount)}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {paymentMethodLabel(payment.payment_method)}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {formatDate(payment.paid_at)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(payment.status)}`}>
                                                        {payment.status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <Link
                                                        href={route('payments.show', payment.id)}
                                                        className="inline-flex items-center gap-2 rounded-lg border border-[#29485B] px-3 py-2 text-xs font-semibold text-teal-400 transition hover:bg-[#142B3B] hover:text-teal-300"
                                                    >
                                                        <i className="bx bx-show text-base"></i>
                                                        View
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile cards */}
                            <div className="space-y-3 p-4 md:hidden">
                                {payments.data.map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-medium">
                                                    {payment.tenant?.full_name || '—'}
                                                </p>
                                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                                    <Link
                                                        href={route('payments.show', payment.id)}
                                                        className="font-semibold text-teal-400 hover:text-teal-300 hover:underline"
                                                    >
                                                        {payment.receipt_number}
                                                    </Link>
                                                </p>
                                            </div>

                                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </div>

                                        <div className="mt-4 text-lg font-semibold">
                                            UGX {formatMoney(payment.amount)}
                                        </div>

                                        <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                                            <div>
                                                <p className="text-[#A8BBC8]">Method</p>
                                                <p className="mt-1">
                                                    {paymentMethodLabel(payment.payment_method)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-[#A8BBC8]">Payment Date</p>
                                                <p className="mt-1">
                                                    {formatDate(payment.paid_at)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 border-t border-[#29485B] pt-3">
                                            <Link
                                                href={route('payments.show', payment.id)}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-600"
                                            >
                                                <i className="bx bx-show text-lg"></i>
                                                View Payment
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {payments.links.length > 3 && (
                        <div className="flex flex-wrap gap-2 border-t border-[#29485B] p-4">
                            {payments.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    preserveScroll
                                    className={`rounded-lg px-3 py-2 text-sm ${
                                        link.active
                                            ? 'bg-teal-600 text-white'
                                            : link.url
                                                ? 'bg-[#142B3B] text-[#A8BBC8] hover:bg-[#29485B]'
                                                : 'cursor-not-allowed bg-[#142B3B]/50 text-[#617887]'
                                    }`}
                                    aria-disabled={!link.url}
                                >
                                    <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
