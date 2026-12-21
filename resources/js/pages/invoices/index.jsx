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

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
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

export default function Index({ invoices }) {
    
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