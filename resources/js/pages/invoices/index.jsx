import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

function formatMoney(amount) {
    return Number(amount || 0).toLocaleString('en-UG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function formatDate(date) {
    if (!date) return '—';

    // Extract the date portion from the value returned by Laravel.
    const dateOnly = String(date).slice(0, 10);

    // Convert it into a JavaScript date.
    const parsedDate = new Date(`${dateOnly}T00:00:00`);

    // Return a dash if the date is invalid.
    if (Number.isNaN(parsedDate.getTime())) {
        return '—';
    }

    return parsedDate.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function getStatusStyle(status) {
    const styles = {
        paid: 'bg-emerald-500/10 text-emerald-400',
        partially_paid: 'bg-amber-500/10 text-amber-400',
        overdue: 'bg-red-500/10 text-red-400',
        unpaid: 'bg-[#29485B] text-[#A8BBC8]',
    };

    return styles[status] || 'bg-[#29485B] text-[#A8BBC8]';
}

export default function Index({invoices, properties = [], filters = {},}) {
    
    const invoiceList = invoices.data || [];

    return (
        <AppLayout>
            <Head title="Invoices" />

            <div className="space-y-6 p-4 sm:p-6">

                {/* Page heading */}
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Invoices
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        View rent invoices and outstanding tenant balances.
                    </p>
                </div>


                {/* Invoice search and filters */}

                <div className="mb-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">

                    <form
                        method="GET"
                        action={route('invoices.index')}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    >

                        {/* Search */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-[#A8BBC8]">
                                Search invoices
                            </label>

                            <input
                                type="text"
                                name="search"
                                defaultValue={filters.search || ''}
                                placeholder="Invoice number, tenant name or phone"
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-2.5 text-sm text-white placeholder:text-[#A8BBC8] focus:border-teal-600 focus:outline-none"
                            />
                        </div>

                        {/* Property filter */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-[#A8BBC8]">
                                Property
                            </label>

                            <select
                                name="property_id"
                                defaultValue={filters.property_id || ''}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-2.5 text-sm text-white focus:border-teal-600 focus:outline-none"
                            >
                                <option value="">All properties</option>

                                {properties.map((property) => (
                                    <option key={property.id} value={property.id}>
                                        {property.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Invoice status */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-[#A8BBC8]">
                                Payment status
                            </label>

                            <select
                                name="status"
                                defaultValue={filters.status || ''}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-2.5 text-sm text-white focus:border-teal-600 focus:outline-none"
                            >
                                <option value="">All statuses</option>
                                <option value="unpaid">Unpaid</option>
                                <option value="partially_paid">Partially paid</option>
                                <option value="paid">Paid</option>
                                <option value="overdue">Overdue</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        {/* Billing month */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-[#A8BBC8]">
                                Billing month
                            </label>

                            <select
                                name="billing_month"
                                defaultValue={filters.billing_month || ''}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-2.5 text-sm text-white focus:border-teal-600 focus:outline-none"
                            >
                                <option value="">All months</option>

                                {Array.from({ length: 12 }, (_, index) => (
                                    <option key={index + 1} value={index + 1}>
                                        {new Date(2000, index).toLocaleString('en', {
                                            month: 'long',
                                        })}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Billing year */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-[#A8BBC8]">
                                Billing year
                            </label>

                            <input
                                type="number"
                                name="billing_year"
                                min="2000"
                                max="2100"
                                defaultValue={filters.billing_year || ''}
                                placeholder="e.g. 2026"
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-2.5 text-sm text-white placeholder:text-[#A8BBC8] focus:border-teal-600 focus:outline-none"
                            />
                        </div>

                        {/* Filter actions */}
                        <div className="flex items-end gap-3">

                            <button
                                type="submit"
                                className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-600"
                            >
                                Apply filters
                            </button>

                            <Link
                                href={route('invoices.index')}
                                className="rounded-lg border border-[#29485B] px-5 py-2.5 text-sm font-medium text-[#A8BBC8] transition hover:bg-[#142B3B] hover:text-white"
                            >
                                Clear
                            </Link>

                        </div>

                    </form>
                </div>

                {/* Invoice table */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            All Invoices
                        </h2>
                    </div>

                    {invoiceList.length === 0 ? (
                        <div className="px-5 py-12 text-center">
                            <p className="font-medium text-white">
                                No invoices found
                            </p>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Rent invoices will appear here when they are generated.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                        <tr>
                                            <th className="px-5 py-3">Invoice</th>
                                            <th className="px-5 py-3">Tenant</th>
                                            <th className="px-5 py-3">Property / Unit</th>
                                            <th className="px-5 py-3">Billing Period</th>
                                            <th className="px-5 py-3">Total</th>
                                            <th className="px-5 py-3">Balance</th>
                                            <th className="px-5 py-3">Status</th>
                                            <th className="px-5 py-3">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#29485B]">
                                        {invoiceList.map((invoice) => (
                                            <tr key={invoice.id}>
                                                <td className="px-5 py-4 font-medium text-white">
                                                    {invoice.invoice_number}
                                                </td>

                                                <td className="px-5 py-4 text-white">
                                                    {invoice.tenant?.full_name || '—'}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {invoice.unit?.property?.name || '—'}
                                                    <div className="text-xs">
                                                        Unit {invoice.unit?.unit_number || '—'}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {formatDate(invoice.billing_period_start)}
                                                    <div className="text-xs">
                                                        to {formatDate(invoice.billing_period_end)}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-white">
                                                    UGX {formatMoney(invoice.total_amount)}
                                                </td>

                                                <td className="px-5 py-4 font-medium text-white">
                                                    UGX {formatMoney(invoice.balance_due)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(invoice.status)}`}>
                                                        {invoice.status.replace('_', ' ')}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <Link
                                                        href={route('invoices.show', invoice.id)}
                                                        className="font-medium text-teal-400 hover:text-teal-300"
                                                    >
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
                                {invoiceList.map((invoice) => (
                                    <div
                                        key={invoice.id}
                                        className="space-y-3 rounded-lg border border-[#29485B] p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-medium text-white">
                                                    {invoice.tenant?.full_name || '—'}
                                                </p>

                                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                                    {invoice.invoice_number}
                                                </p>
                                            </div>

                                            <span className={`rounded-full px-3 py-1 text-xs capitalize ${getStatusStyle(invoice.status)}`}>
                                                {invoice.status.replace('_', ' ')}
                                            </span>
                                        </div>

                                        <div className="text-sm text-[#A8BBC8]">
                                            {invoice.unit?.property?.name || '—'}
                                            {' · '}
                                            Unit {invoice.unit?.unit_number || '—'}
                                        </div>

                                        <div className="text-sm text-[#A8BBC8]">
                                            {formatDate(invoice.billing_period_start)}
                                            {' – '}
                                            {formatDate(invoice.billing_period_end)}
                                        </div>

                                        <div className="flex justify-between border-t border-[#29485B] pt-3">
                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Balance Due
                                                </p>

                                                <p className="mt-1 font-semibold text-white">
                                                    UGX {formatMoney(invoice.balance_due)}
                                                </p>
                                            </div>

                                            <Link
                                                href={route('invoices.show', invoice.id)}
                                                className="self-center font-medium text-teal-400"
                                            >
                                                View Invoice
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {invoices.links && invoices.links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#29485B] px-5 py-4">
                            <p className="text-xs text-[#A8BBC8]">
                                Showing {invoices.from || 0} to {invoices.to || 0}
                                {' '}of {invoices.total} invoices
                            </p>

                            <div className="flex flex-wrap gap-2">
                                {invoices.links.map((link, index) => (
                                    <Link
                                        key={index}
                                        href={link.url || '#'}
                                        preserveScroll
                                        className={`rounded-lg border px-3 py-2 text-xs ${
                                            link.active
                                                ? 'border-teal-600 bg-teal-700 text-white'
                                                : 'border-[#29485B] text-[#A8BBC8]'
                                        } ${!link.url ? 'pointer-events-none opacity-40' : 'hover:bg-[#29485B]'}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}