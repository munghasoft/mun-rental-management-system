import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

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
        cancelled: 'bg-red-500/10 text-red-400',
    };

    return styles[status] || 'bg-[#29485B] text-[#A8BBC8]';
}

export default function Show({ invoice, canEdit, canCancel }) {

    const payments = (invoice.allocations || []).filter(
        (allocation) => allocation.payment?.status === 'completed'
    );

    const [showCancelForm, setShowCancelForm] = useState(false);

    const cancellationForm = useForm({
        cancellation_reason: '',
    });

    function cancelInvoice(event) {
        event.preventDefault();

        cancellationForm.post(route('invoices.cancel', invoice.id), {
            onSuccess: () => {
                setShowCancelForm(false);
            },
        });
    }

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

                    <div className="flex flex-wrap items-center gap-3">

                        <span className={`w-fit rounded-full px-4 py-2 text-sm font-medium capitalize ${getStatusStyle(invoice.status)}`}>
                            {invoice.status.replace('_', ' ')}
                        </span>

                        {canEdit && (
                            <Link
                                href={route('invoices.edit', invoice.id)}
                                className="rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-700"
                            >
                                <i className="bx bx-edit-alt mr-2"></i>
                                Edit Invoice
                            </Link>
                        )}

                        {/* Download invoice */}

                        <a
                            href={route('invoices.pdf', invoice.id)}
                            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-500"
                        >
                            <i className="bx bx-download text-lg"></i>
                            Download PDF
                        </a>

                        {/* Print invoice */}
                        
                        <a
                            href={route('invoices.print', invoice.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg border border-[#29485B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1D3A4D]">

                            <i className="bx bx-printer text-lg"></i>
                            Print Invoice
                        </a>

                        {canCancel && (
                            <button
                                type="button"
                                onClick={() => setShowCancelForm(!showCancelForm)}
                                className="rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
                            >
                                <i className="bx bx-x-circle mr-2"></i>
                                Cancel Invoice
                            </button>
                        )}

                        
                    </div>
                </div>

                {/* cancel invoice form */}
                
                {showCancelForm && canCancel && (

                    <form
                        onSubmit={cancelInvoice}
                        className="rounded-xl border border-red-500/30 bg-[#1D3A4D] p-5"
                    >
                        <h2 className="text-lg font-semibold text-red-400">
                            Confirm Invoice Cancellation
                        </h2>

                        <p className="mt-2 text-sm text-[#A8BBC8]">
                            You are about to cancel invoice {invoice.invoice_number}.
                            This action will preserve the invoice record but mark it as cancelled.
                        </p>

                        <div className="mt-4">
                            <label
                                htmlFor="cancellation_reason"
                                className="mb-2 block text-sm font-medium text-white"
                            >
                                Reason for cancellation
                            </label>

                            <textarea
                                id="cancellation_reason"
                                value={cancellationForm.data.cancellation_reason}
                                onChange={(event) =>
                                    cancellationForm.setData(
                                        'cancellation_reason',
                                        event.target.value
                                    )
                                }
                                rows="3"
                                maxLength="500"
                                required
                                placeholder="Explain why this invoice is being cancelled..."
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] p-3 text-sm text-white outline-none focus:border-teal-500"
                            />

                            {cancellationForm.errors.cancellation_reason && (
                                <p className="mt-2 text-sm text-red-400">
                                    {cancellationForm.errors.cancellation_reason}
                                </p>
                            )}

                            {cancellationForm.errors.invoice && (
                                <p className="mt-2 text-sm text-red-400">
                                    {cancellationForm.errors.invoice}
                                </p>
                            )}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={cancellationForm.processing}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {cancellationForm.processing
                                    ? 'Cancelling...'
                                    : 'Confirm Cancellation'}
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowCancelForm(false)}
                                className="rounded-lg border border-[#29485B] px-4 py-2 text-sm font-medium text-[#A8BBC8] hover:bg-[#29485B]"
                            >
                                Keep Invoice
                            </button>
                        </div>
                    </form>
                )}


                {invoice.status === 'cancelled' && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-5">
                        <div className="flex items-center gap-2">
                            <i className="bx bx-info-circle text-xl text-red-400"></i>

                            <h2 className="text-lg font-semibold text-red-400">
                                Invoice Cancelled
                            </h2>
                        </div>

                        <div className="mt-4 space-y-3">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Cancellation Date
                                </p>
                                <p className="mt-1 font-medium text-white">
                                    {formatDate(invoice.cancelled_at)}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Cancellation Reason
                                </p>
                                <p className="mt-1 text-white">
                                    {invoice.cancellation_reason || 'No reason provided'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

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