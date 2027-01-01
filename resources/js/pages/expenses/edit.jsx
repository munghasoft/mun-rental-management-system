import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Edit({ expense, properties, categories, canUpdateAmount }) {
    const { data, setData, put, processing, errors } = useForm({
        expense_category_id: expense.expense_category_id || '',
        property_id: expense.property_id || '',
        description: expense.description || '',
        vendor_name: expense.vendor_name || '',
        amount: expense.amount || '',
        expense_date: expense.expense_date
            ? String(expense.expense_date).slice(0, 10)
            : '',
        receipt_reference: expense.receipt_reference || '',
    });

    const submit = (e) => {
        e.preventDefault();

        put(`/expenses/${expense.id}`);
    };

    return (
        <AppLayout>
            <Head title="Edit Expense" />

            <div className="space-y-6 p-4 sm:p-6">

                {/* Page Heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Edit Expense
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            {expense.expense_number}
                        </p>
                    </div>

                    <Link
                        href={`/expenses/${expense.id}`}
                        className="inline-flex items-center justify-center rounded-lg border border-[#29485B] px-4 py-2 text-sm font-medium text-white hover:bg-[#29485B]"
                    >
                        <i className="bx bx-arrow-back mr-2 text-lg"></i>
                        Back to Expense
                    </Link>
                </div>

                {/* Expense Edit Form */}

                <form onSubmit={submit} className="space-y-6">

                    {/* Financial Protection Notice */}
                    
                    {!canUpdateAmount && (
                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                            <div className="flex items-start gap-3">
                                <i className="bx bx-info-circle mt-0.5 text-xl text-amber-400"></i>

                                <div>
                                    <h3 className="font-semibold text-amber-400">
                                        Expense Amount Locked
                                    </h3>

                                    <p className="mt-1 text-sm text-[#A8BBC8]">
                                        Payments have already been recorded against this expense.
                                        The original amount cannot be changed, but other expense
                                        details can still be updated.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Expense Classification */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h2 className="mb-5 text-lg font-semibold text-white">
                            Expense Classification
                        </h2>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            {/* Category */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Expense Category
                                </label>

                                <select
                                    value={data.expense_category_id}
                                    onChange={(e) => setData('expense_category_id', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                    required
                                >
                                    <option value="">Select category</option>

                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                {errors.expense_category_id && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.expense_category_id}
                                    </p>
                                )}
                            </div>

                            {/* Property */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Property
                                </label>

                                <select
                                    value={data.property_id}
                                    onChange={(e) => setData('property_id', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                >
                                    <option value="">Organization-wide Expense</option>

                                    {properties.map((property) => (
                                        <option key={property.id} value={property.id}>
                                            {property.name}
                                        </option>
                                    ))}
                                </select>

                                {errors.property_id && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.property_id}
                                    </p>
                                )}
                            </div>

                        </div>
                    </div>

                    {/* Expense Details */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h2 className="mb-5 text-lg font-semibold text-white">
                            Expense Details
                        </h2>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                            {/* Amount */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Expense Amount (UGX)
                                </label>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    disabled={!canUpdateAmount}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white disabled:cursor-not-allowed disabled:opacity-50"
                                    required
                                />

                                {errors.amount && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>

                            {/* Expense Date */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Expense Date
                                </label>

                                <input
                                    type="date"
                                    value={data.expense_date}
                                    onChange={(e) => setData('expense_date', e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                    required
                                />

                                {errors.expense_date && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.expense_date}
                                    </p>
                                )}
                            </div>

                            {/* Vendor */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Vendor Name
                                </label>

                                <input
                                    type="text"
                                    value={data.vendor_name}
                                    onChange={(e) => setData('vendor_name', e.target.value)}
                                    placeholder="Enter vendor name"
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                />

                                {errors.vendor_name && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.vendor_name}
                                    </p>
                                )}
                            </div>

                            {/* Receipt Reference */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Receipt Reference
                                </label>

                                <input
                                    type="text"
                                    value={data.receipt_reference}
                                    onChange={(e) => setData('receipt_reference', e.target.value)}
                                    placeholder="Optional receipt reference"
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                />

                                {errors.receipt_reference && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.receipt_reference}
                                    </p>
                                )}
                            </div>

                        </div>

                        {/* Description */}
                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-white">
                                Description
                            </label>

                            <textarea
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                rows="4"
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                required
                            />

                            {errors.description && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.description}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <Link
                            href={`/expenses/${expense.id}`}
                            className="rounded-lg border border-[#29485B] px-5 py-3 text-center text-sm font-medium text-white hover:bg-[#29485B]"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-600 disabled:opacity-50"
                        >
                            {processing ? 'Updating...' : 'Update Expense'}
                        </button>
                    </div>

                </form>

            </div>
        </AppLayout>
    );
}