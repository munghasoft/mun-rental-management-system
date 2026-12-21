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

    // Convert the date to a string and extract its date portion.
    const dateOnly = String(date).slice(0, 10);

    // Create a valid JavaScript date without changing the calendar day.
    const parsedDate = new Date(`${dateOnly}T00:00:00`);

    // Protect the page against invalid date values.
    if (Number.isNaN(parsedDate.getTime())) {
        return '—';
    }

    return parsedDate.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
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

export default function Show({ invoice }) {
    const payments = (invoice.allocations || []).filter(
        (allocation) => allocation.payment?.status === 'completed'
    );

    return (
        <AppLayout>
            <Head title={`Invoice ${invoice.invoice_number}`} />

            <div className="space-y-6 p-4 sm:p-6">

                {/* Page heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            href={route('invoices.index')}
                            className="text-sm text-teal-400 hover:text-teal-300"
                        >
                            ← Back to Invoices
                        </Link>

                        <h1 className="mt-3 text-2xl font-bold text-white">
                            Invoice Details
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            {invoice.invoice_number}
                        </p>
                    </div>

                    <span className={`w-fit rounded-full px-4 py-2 text-sm font-medium capitalize ${getStatusStyle(invoice.status)}`}>
                        {invoice.status.replace('_', ' ')}
                    </span>
                </div>

                {/* Invoice summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Total Invoice Amount
                        </p>

                        <p className="mt-2 text-xl font-bold text-white">
                            UGX {formatMoney(invoice.total_amount)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Amount Paid
                        </p>

                        <p className="mt-2 text-xl font-bold text-emerald-400">
                            UGX {formatMoney(invoice.amount_paid)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Outstanding Balance
                        </p>

                        <p className="mt-2 text-xl font-bold text-amber-400">
                            UGX {formatMoney(invoice.balance_due)}
                        </p>
                    </div>

                </div>

                {/* Tenant and property information */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h2 className="font-semibold text-white">
                            Tenant Information
                        </h2>

                        <div className="mt-4 space-y-3 text-sm">
                            <div>
                                <p className="text-[#A8BBC8]">Tenant Name</p>
                                <p className="mt-1 font-medium text-white">
                                    {invoice.tenant?.full_name || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-[#A8BBC8]">Phone Number</p>
                                <p className="mt-1 text-white">
                                    {invoice.tenant?.phone || '—'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h2 className="font-semibold text-white">
                            Property Information
                        </h2>

                        <div className="mt-4 space-y-3 text-sm">
                            <div>
                                <p className="text-[#A8BBC8]">Property</p>
                                <p className="mt-1 font-medium text-white">
                                    {invoice.unit?.property?.name || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-[#A8BBC8]">Unit Number</p>
                                <p className="mt-1 text-white">
                                    {invoice.unit?.unit_number || '—'}
                                </p>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Billing period */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <h2 className="font-semibold text-white">
                        Rent Billing Period
                    </h2>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Period Start
                            </p>

                            <p className="mt-1 font-medium text-white">
                                {formatDate(invoice.billing_period_start)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Period End
                            </p>

                            <p className="mt-1 font-medium text-white">
                                {formatDate(invoice.billing_period_end)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">
                                Payment Due Date
                            </p>

                            <p className="mt-1 font-medium text-white">
                                {formatDate(invoice.due_date)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Invoice items */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Invoice Items
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                <tr>
                                    <th className="px-5 py-3">Description</th>
                                    <th className="px-5 py-3">Quantity</th>
                                    <th className="px-5 py-3">Unit Price</th>
                                    <th className="px-5 py-3">Amount</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#29485B]">
                                {(invoice.items || []).map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-5 py-4 text-white">
                                            {item.description}
                                        </td>

                                        <td className="px-5 py-4 text-[#A8BBC8]">
                                            {item.quantity}
                                        </td>

                                        <td className="px-5 py-4 text-[#A8BBC8]">
                                            UGX {formatMoney(item.unit_price)}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-white">
                                            UGX {formatMoney(item.amount)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-[#29485B] p-5">
                        <div className="ml-auto max-w-sm space-y-3 text-sm">
                            <div className="flex justify-between text-[#A8BBC8]">
                                <span>Rent</span>
                                <span>UGX {formatMoney(invoice.rent_amount)}</span>
                            </div>

                            <div className="flex justify-between text-[#A8BBC8]">
                                <span>Water</span>
                                <span>UGX {formatMoney(invoice.water_amount)}</span>
                            </div>

                            <div className="flex justify-between text-[#A8BBC8]">
                                <span>Garbage</span>
                                <span>UGX {formatMoney(invoice.garbage_fee)}</span>
                            </div>

                            <div className="flex justify-between text-[#A8BBC8]">
                                <span>Security</span>
                                <span>UGX {formatMoney(invoice.security_fee)}</span>
                            </div>

                            <div className="flex justify-between text-[#A8BBC8]">
                                <span>Other Charges</span>
                                <span>UGX {formatMoney(invoice.other_charges)}</span>
                            </div>

                            <div className="flex justify-between border-t border-[#29485B] pt-3 font-bold text-white">
                                <span>Total</span>
                                <span>UGX {formatMoney(invoice.total_amount)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Payment history */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Payment History
                        </h2>
                    </div>

                    {payments.length === 0 ? (
                        <div className="px-5 py-10 text-center">
                            <p className="font-medium text-white">
                                No payments recorded
                            </p>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Payments allocated to this invoice will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                    <tr>
                                        <th className="px-5 py-3">Receipt Number</th>
                                        <th className="px-5 py-3">Payment Date</th>
                                        <th className="px-5 py-3">Method</th>
                                        <th className="px-5 py-3">Recorded By</th>
                                        <th className="px-5 py-3">Allocated Amount</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#29485B]">
                                    {payments.map((allocation) => (
                                        <tr key={allocation.id}>
                                            <td className="px-5 py-4 text-white">
                                                {allocation.payment.receipt_number}
                                            </td>

                                            <td className="px-5 py-4 text-[#A8BBC8]">
                                                {formatDate(
                                                    allocation.payment.paid_at?.slice(0, 10)
                                                )}
                                            </td>

                                            <td className="px-5 py-4 text-[#A8BBC8] capitalize">
                                                {allocation.payment.payment_method?.replace('_', ' ')}
                                            </td>

                                            <td className="px-5 py-4 text-[#A8BBC8]">
                                                {allocation.payment.recorder?.name || '—'}
                                            </td>

                                            <td className="px-5 py-4 font-medium text-white">
                                                UGX {formatMoney(allocation.allocated_amount)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </div>
        </AppLayout>
    );
}