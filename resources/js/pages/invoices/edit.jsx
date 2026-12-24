import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

function formatMoney(amount) {
    return Number(amount || 0).toLocaleString('en-UG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function Edit({ invoice }) {
    const { data, setData, put, processing, errors } = useForm({
        due_date: String(invoice.due_date).slice(0, 10),

        items: invoice.items.map((item) => ({
            id: item.id,
            description: item.description,
            item_type: item.item_type,
            quantity: item.quantity,
            unit_price: item.unit_price,
        })),
    });

    // Update one field belonging to a particular invoice item.
    function updateItem(index, field, value) {
        const updatedItems = [...data.items];

        updatedItems[index] = {
            ...updatedItems[index],
            [field]: value,
        };

        setData('items', updatedItems);
    }

    // Add another line item.
    function addItem() {
        setData('items', [
            ...data.items,
            {
                description: '',
                item_type: 'other',
                quantity: '1',
                unit_price: '0',
            },
        ]);
    }

    // Remove a line item.
    function removeItem(index) {
        setData(
            'items',
            data.items.filter((_, itemIndex) => itemIndex !== index)
        );
    }

    // Calculate a preview of the invoice total.
    const totalAmount = data.items.reduce((total, item) => {
        return total +
            Number(item.quantity || 0) *
            Number(item.unit_price || 0);
    }, 0);

    // Submit the updated invoice to Laravel.
    function submit(e) {
        e.preventDefault();

        put(route('invoices.update', invoice.id));
    }

    return (
        <AppLayout>
            <Head title={`Edit Invoice ${invoice.invoice_number}`} />

            <div className="min-h-screen bg-[#142B3B] px-4 py-6 text-white sm:px-6 lg:px-8">

                {/* Page heading */}
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Edit Invoice
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Update invoice details and line items.
                        </p>
                    </div>

                    <Link
                        href={route('invoices.show', invoice.id)}
                        className="rounded-lg border border-[#29485B] px-4 py-2 text-sm text-[#A8BBC8] transition hover:bg-[#1D3A4D]"
                    >
                        Back to Invoice
                    </Link>
                </div>

                <form onSubmit={submit} className="space-y-6">

                    {/* Invoice information */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <h2 className="mb-4 text-lg font-semibold">
                            Invoice Information
                        </h2>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm text-[#A8BBC8]">
                                    Invoice Number
                                </label>

                                <input
                                    type="text"
                                    value={invoice.invoice_number}
                                    disabled
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2 text-sm text-[#A8BBC8]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-[#A8BBC8]">
                                    Tenant
                                </label>

                                <input
                                    type="text"
                                    value={invoice.tenant?.full_name || ''}
                                    disabled
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2 text-sm text-[#A8BBC8]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-[#A8BBC8]">
                                    Property / Unit
                                </label>

                                <input
                                    type="text"
                                    value={`${invoice.unit?.property?.name || ''} / ${invoice.unit?.unit_number || ''}`}
                                    disabled
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2 text-sm text-[#A8BBC8]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-[#A8BBC8]">
                                    Due Date
                                </label>

                                <input
                                    type="date"
                                    value={data.due_date}
                                    onChange={(e) =>
                                        setData('due_date', e.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2 text-sm text-white"
                                />

                                {errors.due_date && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.due_date}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Invoice line items */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    Invoice Items
                                </h2>

                                <p className="mt-1 text-sm text-[#A8BBC8]">
                                    Add, update or remove invoice charges.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addItem}
                                className="rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-700"
                            >
                                + Add Item
                            </button>
                        </div>

                        {data.items.map((item, index) => (
                            <div
                                key={item.id ?? `new-${index}`}
                                className="mb-4 rounded-lg border border-[#29485B] bg-[#142B3B] p-4"
                            >
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="font-medium">
                                        Item {index + 1}
                                    </h3>

                                    <button
                                        type="button"
                                        onClick={() => removeItem(index)}
                                        className="text-sm text-red-400 hover:text-red-300"
                                    >
                                        Remove
                                    </button>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                                    <div className="lg:col-span-2">
                                        <label className="mb-2 block text-sm text-[#A8BBC8]">
                                            Description
                                        </label>

                                        <input
                                            type="text"
                                            value={item.description}
                                            onChange={(e) =>
                                                updateItem(index, 'description', e.target.value)
                                            }
                                            required
                                            maxLength={150}
                                            className="w-full rounded-lg border border-[#29485B] bg-[#1D3A4D] px-3 py-2 text-sm text-white"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm text-[#A8BBC8]">
                                            Item Type
                                        </label>

                                        <select
                                            value={item.item_type}
                                            onChange={(e) =>
                                                updateItem(index, 'item_type', e.target.value)
                                            }
                                            className="w-full rounded-lg border border-[#29485B] bg-[#1D3A4D] px-3 py-2 text-sm text-white"
                                        >
                                            <option value="rent">Rent</option>
                                            <option value="water">Water</option>
                                            <option value="electricity">Electricity</option>
                                            <option value="garbage">Garbage</option>
                                            <option value="security">Security</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm text-[#A8BBC8]">
                                            Quantity
                                        </label>

                                        <input
                                            type="number"
                                            min="0.001"
                                            step="0.001"
                                            value={item.quantity}
                                            onChange={(e) =>
                                                updateItem(index, 'quantity', e.target.value)
                                            }
                                            required
                                            className="w-full rounded-lg border border-[#29485B] bg-[#1D3A4D] px-3 py-2 text-sm text-white"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm text-[#A8BBC8]">
                                            Unit Price (UGX)
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={item.unit_price}
                                            onChange={(e) =>
                                                updateItem(index, 'unit_price', e.target.value)
                                            }
                                            required
                                            className="w-full rounded-lg border border-[#29485B] bg-[#1D3A4D] px-3 py-2 text-sm text-white"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm text-[#A8BBC8]">
                                            Item Total
                                        </label>

                                        <div className="rounded-lg border border-[#29485B] bg-[#1D3A4D] px-3 py-2 text-sm font-medium text-white">
                                            UGX {formatMoney(
                                                Number(item.quantity || 0) *
                                                Number(item.unit_price || 0)
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {errors.items && (
                            <p className="text-sm text-red-400">
                                {errors.items}
                            </p>
                        )}

                        {Object.entries(errors)
                            .filter(([key]) => key.startsWith('items.'))
                            .map(([key, message]) => (
                                <p key={key} className="text-sm text-red-400">
                                    {message}
                                </p>
                            ))}
                    </div>

                    {/* Invoice total */}
                    <div className="flex flex-col items-end gap-3 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">
                            New Invoice Total
                        </p>

                        <p className="text-2xl font-bold text-white">
                            UGX {formatMoney(totalAmount)}
                        </p>

                        <button
                            type="submit"
                            disabled={processing || data.items.length === 0}
                            className="rounded-lg bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Save Invoice Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}