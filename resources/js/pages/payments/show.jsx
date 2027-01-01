import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

export default function Show({ payment }) {
    const formatMoney = (amount) => {
        return new Intl.NumberFormat('en-UG', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));
    };

    const formatDate = (date) => {
        if (!date) return '—';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return '—';

        return parsedDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatDateTime = (date) => {
        if (!date) return '—';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return '—';

        return parsedDate.toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const paymentMethodLabel = (method) => {
        const methods = {
            cash: 'Cash',
            mobile_money: 'Mobile Money',
            bank_transfer: 'Bank Transfer',
            cheque: 'Cheque',
            other: 'Other',
        };

        return methods[method] || method;
    };

    const isReversed = payment.status === 'reversed';

    return (
        <AppLayout>
            <Head title={`Payment ${payment.receipt_number}`} />

            <div className="min-h-screen bg-[#142B3B] px-4 py-6 text-white sm:px-6 lg:px-8">

                
                {/* Page heading */}
                
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <Link
                            href={route('payments.index')}
                            className="mb-2 inline-flex items-center gap-2 text-sm text-[#A8BBC8] hover:text-white"
                        >
                            <i className="bx bx-arrow-back"></i>
                            Back to Payments
                        </Link>

                        <h1 className="text-2xl font-bold">
                            Payment Details
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Receipt: {payment.receipt_number}
                        </p>
                    </div>

                    {/* Receipt actions */}
                    <div className="flex flex-wrap gap-3">
                        <a
                            href={route('payments.receipt.download', payment.id)}
                            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-600"
                        >
                            <i className="bx bx-download text-lg"></i>
                            Download Receipt
                        </a>

                        <a
                            href={route('payments.receipt.print', payment.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg border border-[#29485B] bg-[#1D3A4D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#29485B]"
                        >
                            <i className="bx bx-printer text-lg"></i>
                            Print Receipt
                        </a>
                    </div>
                </div>


                {/* Payment summary */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Amount Received
                        </p>

                        <h2 className="mt-2 text-2xl font-bold text-white">
                            UGX {formatMoney(payment.amount)}
                        </h2>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Payment Method
                        </p>

                        <h2 className="mt-2 text-xl font-semibold">
                            {paymentMethodLabel(payment.payment_method)}
                        </h2>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            Payment Status
                        </p>

                        <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                            isReversed
                                ? 'bg-red-500/15 text-red-400'
                                : 'bg-emerald-500/15 text-emerald-400'
                        }`}>
                            {payment.status === 'completed' ? 'Completed' : 'Reversed'}
                        </span>
                    </div>
                </div>

                {/* Payment information */}
                <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h2 className="mb-5 text-lg font-semibold">
                            Payment Information
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Receipt Number
                                </p>
                                <p className="mt-1 font-medium">
                                    {payment.receipt_number}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Payment Date
                                </p>
                                <p className="mt-1 font-medium">
                                    {formatDateTime(payment.paid_at)}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Transaction Reference
                                </p>
                                <p className="mt-1 font-medium">
                                    {payment.transaction_reference || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Recorded By
                                </p>
                                <p className="mt-1 font-medium">
                                    {payment.recorder?.name || 'System'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Recorded On
                                </p>
                                <p className="mt-1 font-medium">
                                    {formatDate(payment.created_at)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Tenant information */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h2 className="mb-5 text-lg font-semibold">
                            Tenant Information
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Tenant Name
                                </p>
                                <p className="mt-1 font-medium">
                                    {payment.tenant?.full_name || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Phone Number
                                </p>
                                <p className="mt-1 font-medium">
                                    {payment.tenant?.phone || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Email Address
                                </p>
                                <p className="mt-1 font-medium">
                                    {payment.tenant?.email || '—'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Allocated invoices */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] p-5">
                        <h2 className="text-lg font-semibold">
                            Invoice Allocations
                        </h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Invoices covered by this payment.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left text-sm">
                            <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                <tr>
                                    <th className="px-5 py-4">Invoice</th>
                                    <th className="px-5 py-4">Property</th>
                                    <th className="px-5 py-4">Unit</th>
                                    <th className="px-5 py-4 text-right">
                                        Invoice Total
                                    </th>
                                    <th className="px-5 py-4 text-right">
                                        Amount Allocated
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#29485B]">
                                {payment.allocations?.length > 0 ? (
                                    payment.allocations.map((allocation) => {
                                        const invoice = allocation.invoice;

                                        return (
                                            <tr key={allocation.id}>
                                                <td className="px-5 py-4 font-medium">
                                                    {invoice?.invoice_number || '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {invoice?.unit?.property?.name || '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {invoice?.unit?.unit_number || '—'}
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    UGX {formatMoney(invoice?.total_amount)}
                                                </td>

                                                <td className="px-5 py-4 text-right font-semibold text-emerald-400">
                                                    UGX {formatMoney(allocation.allocated_amount)}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="px-5 py-8 text-center text-[#A8BBC8]"
                                        >
                                            No invoice allocations found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-[#29485B] p-5 sm:flex-row sm:items-center sm:justify-between">
                        <span className="font-semibold text-[#A8BBC8]">
                            Total Allocated
                        </span>

                        <span className="text-xl font-bold text-emerald-400">
                            UGX {formatMoney(
                                payment.allocations?.reduce(
                                    (total, allocation) =>
                                        total + Number(allocation.allocated_amount || 0),
                                    0
                                ) || 0
                            )}
                        </span>
                    </div>
                </div>

                {/* Notes */}
                {payment.notes && (
                    <div className="mt-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h2 className="mb-2 font-semibold">
                            Payment Notes
                        </h2>

                        <p className="text-sm leading-6 text-[#A8BBC8]">
                            {payment.notes}
                        </p>
                    </div>
                )}

            </div>
        </AppLayout>
    );
}
