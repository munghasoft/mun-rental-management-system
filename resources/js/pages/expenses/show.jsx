import React from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Show({ expense, canManage, canDelete }) {

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({
        amount: '',
        payment_method: 'cash',
        transaction_reference: '',
        paid_at: new Date().toISOString().split('T')[0],
        notes: '',
    });

    const [showPaymentForm, setShowPaymentForm] = React.useState(false);

    const deleteExpense = () => {
        if (window.confirm(
            'Are you sure you want to delete this expense? This action cannot be undone.'
        )) {
            router.delete(`/expenses/${expense.id}`, {
                preserveScroll: true,
            });
        }
    };

    const submitPayment = (e) => {
        e.preventDefault();

        post(`/expenses/${expense.id}/payments`, {
            preserveScroll: true,
            onSuccess: () => reset(
                'amount',
                'transaction_reference',
                'notes'
            ),
        });
    };

    const formatMoney = (amount) => {
        return `UGX ${Number(amount || 0).toLocaleString('en-UG', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    const formatDate = (date) => {
        if (!date) return '—';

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

    const amount = Number(expense.amount || 0);
    const paid = Number(expense.payments_sum_amount || 0);
    const balance = Math.max(amount - paid, 0);

    return (
        <AppLayout>
            <Head title={`Expense ${expense.expense_number}`} />

            <div className="space-y-6 p-4 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Expense Details
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            {expense.expense_number}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">

                    {canManage && (
                        <Link
                            href={`/expenses/${expense.id}/edit`}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600"
                        >
                            <i className="bx bx-edit text-lg"></i>
                            Edit Expense
                        </Link>
                    )}

                    {canDelete && (!expense.payments || expense.payments.length === 0) && (
                        <button
                            type="button"
                            onClick={deleteExpense}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                        >
                            <i className="bx bx-trash mr-2"></i>
                            Delete Expense
                        </button>
                    )}

                    <Link
                        href="/expenses"
                        className="inline-flex items-center justify-center rounded-lg border border-[#29485B] px-4 py-2 text-sm font-medium text-white hover:bg-[#29485B]"
                    >
                        <i className="bx bx-arrow-back mr-2 text-lg"></i>
                        Back to Expenses
                    </Link>

                </div>
                </div>

                {/* Expense Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    {/* Total Expense */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Total Expense</p>

                        <h2 className="mt-2 text-xl font-bold text-white">
                            {formatMoney(amount)}
                        </h2>
                    </div>

                    {/* Amount Paid */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Amount Paid</p>

                        <h2 className="mt-2 text-xl font-bold text-emerald-400">
                            {formatMoney(paid)}
                        </h2>
                    </div>

                    {/* Outstanding Balance */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Outstanding Balance</p>

                        <h2 className="mt-2 text-xl font-bold text-amber-400">
                            {formatMoney(balance)}
                        </h2>
                    </div>

                </div>

                {/* Expense Information */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <h2 className="mb-5 text-lg font-semibold text-white">
                        Expense Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Expense Number</p>
                            <p className="mt-1 font-medium text-white">
                                {expense.expense_number}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Expense Category</p>
                            <p className="mt-1 font-medium text-white">
                                {expense.expense_category?.name || expense.category || '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Property</p>
                            <p className="mt-1 font-medium text-white">
                                {expense.property?.name || 'Organization-wide'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Vendor Name</p>
                            <p className="mt-1 font-medium text-white">
                                {expense.vendor_name || '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Expense Date</p>
                            <p className="mt-1 font-medium text-white">
                                {formatDate(expense.expense_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Payment Status</p>
                            <p className="mt-1 font-medium capitalize text-white">
                                {expense.payment_status?.replaceAll('_', ' ') || '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Receipt Reference</p>
                            <p className="mt-1 font-medium text-white">
                                {expense.receipt_reference || '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-[#A8BBC8]">Recorded By</p>
                            <p className="mt-1 font-medium text-white">
                                {expense.recorder?.name || '—'}
                            </p>
                        </div>

                    </div>

                    <div className="mt-5 border-t border-[#29485B] pt-5">
                        <p className="text-sm text-[#A8BBC8]">Description</p>

                        <p className="mt-2 whitespace-pre-wrap text-white">
                            {expense.description || 'No description provided.'}
                        </p>
                    </div>
                </div>

                {/* Payment History */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-white">
                            Payment History
                        </h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            All payments recorded against this expense.
                        </p>
                    </div>

                    {expense.payments?.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-sm">
                                <thead>
                                    <tr className="border-b border-[#29485B] text-[#A8BBC8]">
                                        <th className="px-4 py-3 font-medium">Date</th>
                                        <th className="px-4 py-3 font-medium">Amount</th>
                                        <th className="px-4 py-3 font-medium">Payment Method</th>
                                        <th className="px-4 py-3 font-medium">Reference</th>
                                        <th className="px-4 py-3 font-medium">Recorded By</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {expense.payments.map((payment) => (
                                        <tr
                                            key={payment.id}
                                            className="border-b border-[#29485B] last:border-0"
                                        >
                                            <td className="px-4 py-3 text-white">
                                                {formatDate(payment.paid_at)}
                                            </td>

                                            <td className="px-4 py-3 font-medium text-emerald-400">
                                                {formatMoney(payment.amount)}
                                            </td>

                                            <td className="px-4 py-3 capitalize text-white">
                                                {payment.payment_method?.replaceAll('_', ' ') || '—'}
                                            </td>

                                            <td className="px-4 py-3 text-white">
                                                {payment.transaction_reference || '—'}
                                            </td>

                                            <td className="px-4 py-3 text-white">
                                                {payment.recorder?.name || '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="rounded-lg border border-dashed border-[#29485B] px-4 py-8 text-center">
                            <i className="bx bx-receipt text-3xl text-[#A8BBC8]"></i>

                            <p className="mt-2 font-medium text-white">
                                No payments recorded
                            </p>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Payments made towards this expense will appear here.
                            </p>
                        </div>
                    )}
                </div>

                {/* Record Expense Payment */}
                {canManage && balance > 0 && (

                    <div className="space-y-4">

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => setShowPaymentForm(!showPaymentForm)}
                                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-600"
                            >
                                <i className={`bx ${showPaymentForm ? 'bx-x' : 'bx-money'} text-lg`}></i>

                                {showPaymentForm ? 'Close Payment Form' : 'Record Payment'}
                            </button>
                        </div>

                        {showPaymentForm && (
                            <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                                <div className="mb-5">
                                    <h2 className="text-lg font-semibold text-white">
                                        Record Expense Payment
                                    </h2>

                                    <p className="mt-1 text-sm text-[#A8BBC8]">
                                        Record a full or partial payment towards this expense.
                                    </p>
                                </div>

                                <form onSubmit={submitPayment} className="space-y-5">

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                        {/* Payment Amount */}
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-white">
                                                Payment Amount (UGX)
                                            </label>

                                            <input
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                max={balance}
                                                value={data.amount}
                                                onChange={(e) => setData('amount', e.target.value)}
                                                placeholder="Enter payment amount"
                                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                                                required
                                            />

                                            {errors.amount && (
                                                <p className="mt-1 text-sm text-red-400">
                                                    {errors.amount}
                                                </p>
                                            )}

                                            <p className="mt-1 text-xs text-[#A8BBC8]">
                                                Outstanding: {formatMoney(balance)}
                                            </p>
                                        </div>

                                        {/* Payment Method */}
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-white">
                                                Payment Method
                                            </label>

                                            <select
                                                value={data.payment_method}
                                                onChange={(e) => setData('payment_method', e.target.value)}
                                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                                                required
                                            >
                                                <option value="cash">Cash</option>
                                                <option value="mobile_money">Mobile Money</option>
                                                <option value="bank_transfer">Bank Transfer</option>
                                                <option value="cheque">Cheque</option>
                                                <option value="other">Other</option>
                                            </select>

                                            {errors.payment_method && (
                                                <p className="mt-1 text-sm text-red-400">
                                                    {errors.payment_method}
                                                </p>
                                            )}
                                        </div>

                                        {/* Payment Date */}
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-white">
                                                Payment Date
                                            </label>

                                            <input
                                                type="date"
                                                value={data.paid_at}
                                                onChange={(e) => setData('paid_at', e.target.value)}
                                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                                                required
                                            />

                                            {errors.paid_at && (
                                                <p className="mt-1 text-sm text-red-400">
                                                    {errors.paid_at}
                                                </p>
                                            )}
                                        </div>

                                        {/* Transaction Reference */}
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-white">
                                                Transaction Reference
                                            </label>

                                            <input
                                                type="text"
                                                value={data.transaction_reference}
                                                onChange={(e) => setData('transaction_reference', e.target.value)}
                                                placeholder="Optional reference"
                                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                                            />

                                            {errors.transaction_reference && (
                                                <p className="mt-1 text-sm text-red-400">
                                                    {errors.transaction_reference}
                                                </p>
                                            )}
                                        </div>

                                    </div>

                                    {/* Payment Notes */}
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-white">
                                            Notes
                                        </label>

                                        <textarea
                                            value={data.notes}
                                            onChange={(e) => setData('notes', e.target.value)}
                                            rows="3"
                                            placeholder="Optional payment notes..."
                                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                                        />

                                        {errors.notes && (
                                            <p className="mt-1 text-sm text-red-400">
                                                {errors.notes}
                                            </p>
                                        )}
                                    </div>

                                    {/* Submit Button */}
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <i className="bx bx-money text-lg"></i>

                                            {processing ? 'Recording...' : 'Record Payment'}
                                        </button>
                                    </div>

                                </form>
                            </div>
                        )}

                    </div>
                )}
            </div>
        </AppLayout>
    );
}