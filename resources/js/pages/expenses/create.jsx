import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Create({ properties, categories }) {
    const { data, setData, post, processing, errors } = useForm({
        expense_category_id: '',
        property_id: '',
        description: '',
        vendor_name: '',
        amount: '',
        expense_date: new Date().toISOString().split('T')[0],
        receipt_reference: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post('/expenses');
    };

    return (
        <AppLayout>
            <Head title="Record Expense" />

            <div className="space-y-6 p-4 sm:p-6">

                {/* Page Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Record Expense
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Enter the details of a new organizational expense.
                        </p>
                    </div>

                    <Link
                        href="/expenses"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#29485B] bg-[#1D3A4D] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#29485B]"
                    >
                        <i className="bx bx-arrow-back text-lg"></i>
                        Back to Expenses
                    </Link>
                </div>

                <form id="expense-form" onSubmit={submit}>

                    {/* Expense Classification */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="mb-5">
                            <h2 className="font-semibold text-white">
                                <i className="bx bx-category mr-2 text-teal-400"></i>
                                Expense Classification
                            </h2>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Select the category and property associated with this expense.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {/* Expense Category */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Expense Category <span className="text-rose-400">*</span>
                                </label>

                                <select
                                    value={data.expense_category_id}
                                    onChange={(e) => setData('expense_category_id', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-sm text-white outline-none focus:border-teal-500"
                                >
                                    <option value="">Select expense category</option>

                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                {errors.expense_category_id && (
                                    <p className="mt-1 text-xs text-rose-400">
                                        {errors.expense_category_id}
                                    </p>
                                )}
                            </div>

                            {/* Property */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Property
                                </label>

                                <select
                                    value={data.property_id}
                                    onChange={(e) => setData('property_id', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-sm text-white outline-none focus:border-teal-500"
                                >
                                    <option value="">Organization-wide expense</option>

                                    {properties.map((property) => (
                                        <option key={property.id} value={property.id}>
                                            {property.name}
                                        </option>
                                    ))}
                                </select>

                                {errors.property_id && (
                                    <p className="mt-1 text-xs text-rose-400">
                                        {errors.property_id}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Leave blank if this expense is not associated with one property.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Expense Details */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="mb-5">
                            <h2 className="font-semibold text-white">
                                <i className="bx bx-receipt mr-2 text-teal-400"></i>
                                Expense Details
                            </h2>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Provide the description and financial details of the expense.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                            {/* Description */}
                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Expense Description <span className="text-rose-400">*</span>
                                </label>

                                <textarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows="3"
                                    placeholder="Describe what the organization spent money on..."
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-sm text-white placeholder-[#78909F] outline-none focus:border-teal-500"
                                />

                                {errors.description && (
                                    <p className="mt-1 text-xs text-rose-400">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            {/* Vendor */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Vendor / Service Provider
                                </label>

                                <input
                                    type="text"
                                    value={data.vendor_name}
                                    onChange={(e) => setData('vendor_name', e.target.value)}
                                    placeholder="Enter vendor or service provider"
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-sm text-white placeholder-[#78909F] outline-none focus:border-teal-500"
                                />

                                {errors.vendor_name && (
                                    <p className="mt-1 text-xs text-rose-400">
                                        {errors.vendor_name}
                                    </p>
                                )}
                            </div>

                            {/* Amount */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Expense Amount (UGX) <span className="text-rose-400">*</span>
                                </label>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    placeholder="Enter expense amount"
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-sm text-white placeholder-[#78909F] outline-none focus:border-teal-500"
                                />

                                {errors.amount && (
                                    <p className="mt-1 text-xs text-rose-400">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>

                            {/* Expense Date */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Expense Date <span className="text-rose-400">*</span>
                                </label>

                                <input
                                    type="date"
                                    value={data.expense_date}
                                    onChange={(e) => setData('expense_date', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-sm text-white outline-none focus:border-teal-500"
                                />

                                {errors.expense_date && (
                                    <p className="mt-1 text-xs text-rose-400">
                                        {errors.expense_date}
                                    </p>
                                )}
                            </div>

                            {/* Receipt Reference */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Receipt Reference
                                </label>

                                <input
                                    type="text"
                                    value={data.receipt_reference}
                                    onChange={(e) => setData('receipt_reference', e.target.value)}
                                    placeholder="Enter receipt or reference number"
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-sm text-white placeholder-[#78909F] outline-none focus:border-teal-500"
                                />

                                {errors.receipt_reference && (
                                    <p className="mt-1 text-xs text-rose-400">
                                        {errors.receipt_reference}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </form>

                {/* Form Actions */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#29485B] pt-5 sm:flex-row sm:justify-end">

                    <Link
                        href="/expenses"
                        className="inline-flex items-center justify-center rounded-lg border border-[#29485B] bg-[#1D3A4D] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#29485B]"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        form="expense-form"
                        disabled={processing}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <i className="bx bx-save text-lg"></i>

                        {processing ? 'Saving Expense...' : 'Save Expense'}
                    </button>

                </div>

            </div>
        </AppLayout>
    );
}