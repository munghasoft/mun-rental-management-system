import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';



function formatMoney(amount) {
    return Number(amount || 0).toLocaleString('en-UG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function Create({ tenants }) {

    const { post, processing, errors, transform,} = useForm({});

    // Store the selected tenant.
    const [selectedTenant, setSelectedTenant] = useState('');

    // Store outstanding invoices returned by Laravel.
    const [invoices, setInvoices] = useState([]);

    // Track whether invoices are currently loading.
    const [loadingInvoices, setLoadingInvoices] = useState(false);

    // Store any error returned while retrieving invoices.
    const [invoiceError, setInvoiceError] = useState('');

    // Store the amount allocated to each invoice.
    const [allocations, setAllocations] = useState({});

    const [paymentMethod, setPaymentMethod] = useState('cash');

    const [paidAt, setPaidAt] = useState(
        new Date().toISOString().slice(0, 16)
    );
    const [transactionReference, setTransactionReference] = useState('');
    const [notes, setNotes] = useState('');


    async function handleTenantChange(event) {

        const tenantId = event.target.value;

        setSelectedTenant(tenantId);
        setInvoices([]);
        setAllocations({});
        setInvoiceError('');

        if (!tenantId) {
            return;
        }

        setLoadingInvoices(true);

        try {
            const response = await fetch(
                route('payments.outstanding-invoices', tenantId),
                {
                    headers: {
                        Accept: 'application/json',
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Unable to retrieve outstanding invoices.');
            }

            const data = await response.json();

            setInvoices(data);

        } catch (error) {
            setInvoiceError(error.message);
        } finally {
            setLoadingInvoices(false);
        }
    }


    // Update the allocated amount for an invoice.

    function handleAllocationChange(invoiceId, amount) {
        setAllocations((previousAllocations) => ({
            ...previousAllocations,
            [invoiceId]: amount,
        }));
    }

    // Calculate the total amount allocated across all invoices.
    const totalAllocated = Object.values(allocations).reduce(
        (total, amount) => total + Number(amount || 0),
        0
    );

    
    // Calculate the total amount allocated across all selected invoices.
    const selectedInvoiceCount = Object.values(allocations).filter(
        (amount) => Number(amount || 0) > 0
    ).length;

    // Prepare payment information for Laravel.
    
    function handleSubmit(event) {
        event.preventDefault();

        // Convert the allocation object into an array.
        const allocationData = Object.entries(allocations)
            .filter(([, amount]) => Number(amount) > 0)
            .map(([invoiceId, amount]) => ({
                invoice_id: Number(invoiceId),
                amount: Number(amount),
            }));

        // Prepare the data for submission.
        transform(() => ({
            tenant_id: Number(selectedTenant),
            payment_method: paymentMethod,
            paid_at: paidAt,
            transaction_reference: transactionReference || null,
            notes: notes || null,
            allocations: allocationData,
        }));

        // Send the payment to Laravel.
        post(route('payments.store'));
    }

    return (
        <AppLayout>
            <Head title="Record Payment" />

            <div className="space-y-6 p-4 text-white sm:p-6 lg:p-8">

                <div>
                    <h1 className="text-2xl font-semibold">
                        Record Payment
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Record a payment received from a tenant.
                    </p>
                </div>

                
                <form
                    onSubmit={handleSubmit}
                    className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5"
                >

                    {/* Laravel validation errors */}

                    {Object.keys(errors).length > 0 && (
                        <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                            <h3 className="font-semibold text-red-400">
                                Please correct the following errors:
                            </h3>

                            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-red-300">
                                {Object.values(errors).map((error, index) => (
                                    <li key={index}>{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <h2 className="font-semibold">
                        Payment Information
                    </h2>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Select a tenant to begin recording their payment.
                    </p>

                    <div className="mt-5">
                        <label className="mb-2 block text-sm text-[#A8BBC8]">
                            Tenant
                        </label>

                        <select
                            value={selectedTenant}
                            onChange={handleTenantChange}
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                            >
                            <option value="">Select a tenant</option>

                            {tenants.map((tenant) => (
                                <option key={tenant.id} value={tenant.id}>
                                    {tenant.full_name} - {tenant.phone}
                                </option>
                            ))}
                        </select>
                    </div>


                    {/* Outstanding invoices */}

                    <div className="mt-6 border-t border-[#29485B] pt-5">

                        <h3 className="font-semibold">
                            Outstanding Invoices
                        </h3>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Outstanding invoices for the selected tenant.
                        </p>

                        {loadingInvoices && (
                            <p className="mt-4 text-sm text-teal-400">
                                Loading outstanding invoices...
                            </p>
                        )}

                        {invoiceError && (
                            <p className="mt-4 text-sm text-red-400">
                                {invoiceError}
                            </p>
                        )}

                        {!loadingInvoices && selectedTenant && invoices.length === 0 && !invoiceError && (
                            <p className="mt-4 rounded-lg bg-[#142B3B] p-4 text-sm text-[#A8BBC8]">
                                This tenant has no outstanding invoices.
                            </p>
                        )}

                        {!selectedTenant && (
                            <p className="mt-4 rounded-lg bg-[#142B3B] p-4 text-sm text-[#A8BBC8]">
                                Select a tenant to view their outstanding invoices.
                            </p>
                        )}

                        {invoices.length > 0 && (
                            <div className="mt-4 space-y-3">

                                {invoices.map((invoice) => (
                                    <div
                                        key={invoice.id}
                                        className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4"
                                    >
                                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                                            <div>
                                                <p className="font-medium">
                                                    {invoice.invoice_number}
                                                </p>

                                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                                    Due: {invoice.due_date}
                                                </p>
                                            </div>

                                            <div className="sm:text-right">
                                                <p className="text-sm text-[#A8BBC8]">
                                                    Outstanding Balance
                                                </p>

                                                <p className="mt-1 font-semibold text-teal-400">
                                                    UGX {formatMoney(invoice.balance_due)}
                                                </p>
                                            </div>

                                        </div>

                                        <div className="mt-3">
                                            <span className="rounded-full bg-[#1D3A4D] px-3 py-1 text-xs text-[#A8BBC8]">
                                                {invoice.status.replace('_', ' ')}
                                            </span>
                                        </div>

                                        {/* Amount allocated to this invoice */}

                                        <div className="mt-4">
                                            <label className="mb-2 block text-sm text-[#A8BBC8]">
                                                Amount to Allocate (UGX)
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                max={invoice.balance_due}
                                                step="0.01"
                                                value={allocations[invoice.id] || ''}
                                                onChange={(event) =>
                                                    handleAllocationChange(invoice.id, event.target.value)
                                                }
                                                placeholder="Enter amount"
                                                className="w-full rounded-lg border border-[#29485B] bg-[#1D3A4D] px-3 py-2.5 text-sm text-white placeholder:text-[#78909F] focus:border-teal-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                ))}

                            </div>
                        )}

                    </div>

                    {/*Allocation Summary */}

                    <div className="mt-6 rounded-lg border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h3 className="text-lg font-semibold text-white">
                            Payment Summary
                        </h3>

                        <div className="mt-4 flex items-center justify-between">
                            <span className="text-sm text-[#A8BBC8]">
                                Invoices receiving payment
                            </span>

                            <span className="font-semibold text-white">
                                {selectedInvoiceCount}
                            </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                            <span className="text-sm text-[#A8BBC8]">
                                Total payment amount
                            </span>

                            <span className="text-xl font-bold text-white">
                                UGX {formatMoney(totalAllocated)}
                            </span>
                        </div>
                    </div>

                    {/* Payment Method */}

                    <div className="mt-6">
                        <label className="mb-2 block text-sm font-medium text-white">
                            Payment Method
                        </label>

                        <select
                            value={paymentMethod}
                            onChange={(event) => setPaymentMethod(event.target.value)}
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                        >
                            <option value="cash">Cash</option>
                            <option value="mobile_money">Mobile Money</option>
                            <option value="bank_transfer">Bank Transfer</option>
                            <option value="cheque">Cheque</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    
                    {/* Payment date and time */}
                    <div className="mt-6">
                        <label className="mb-2 block text-sm font-medium text-white">
                            Payment Date and Time
                        </label>

                        <input
                            type="datetime-local"
                            value={paidAt}
                            onChange={(event) => setPaidAt(event.target.value)}
                            required
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                        />
                    </div>
                    
                    {/*payment reference */}

                    <div className="mt-6">
                        <label className="mb-2 block text-sm font-medium text-white">
                            Transaction Reference
                        </label>

                        <input
                            type="text"
                            value={transactionReference}
                            onChange={(event) => setTransactionReference(event.target.value)}
                            maxLength={100}
                            placeholder="e.g. Mobile money transaction ID"
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white placeholder-[#A8BBC8] focus:border-teal-500 focus:outline-none"
                        />

                        <p className="mt-2 text-xs text-[#A8BBC8]">
                            Optional. Enter the transaction ID for mobile money, bank transfers or cheques.
                        </p>
                    </div>

                    {/* Payment notes */}

                    <div className="mt-6">
                        <label className="mb-2 block text-sm font-medium text-white">
                            Payment Notes
                        </label>

                        <textarea
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            rows={3}
                            maxLength={1000}
                            placeholder="Additional information about this payment..."
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white placeholder-[#A8BBC8] focus:border-teal-500 focus:outline-none"
                        />

                        <p className="mt-2 text-xs text-[#A8BBC8]">
                            Optional. Add any details that may be useful for future reference.
                        </p>
                    </div>

                    {/* Submit Payment */}

                    <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#29485B] pt-6 sm:flex-row sm:justify-end">

                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="rounded-lg border border-[#29485B] px-5 py-3 text-sm font-medium text-[#A8BBC8] hover:bg-[#142B3B]"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={processing || !selectedTenant || selectedInvoiceCount === 0 || totalAllocated <= 0}
                            className="rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Recording Payment...' : 'Record Payment'}
                        </button>

                    </div>

                </form>

            </div>
        </AppLayout>
    );
}