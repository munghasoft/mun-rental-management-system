import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

// Meter Reading Allocation Registration Page
export default function Create({ reading, units }) {

    // Section 1: Set up the allocation form.
    const { data, setData, post, processing, errors } = useForm({
        allocation_method: 'equal',
        allocations: units.map((unit) => ({
            unit_id: unit.id,
            value: '1',
        })),
    });

    // Section 2: Format numbers for display.
    const formatNumber = (value) => {
        return Number(value ?? 0).toLocaleString(undefined, {
            maximumFractionDigits: 3,
        });
    };

    // Section 3: Calculate the allocation preview.
    const getAllocatedUnits = (index) => {
        const totalUnits = Number(reading.units_consumed ?? 0);
        const allocationCount = data.allocations.length;

        if (allocationCount === 0) return 0;

        // Equal allocation divides consumption evenly.
        if (data.allocation_method === 'equal') {
            return totalUnits / allocationCount;
        }

        // Proportional allocation uses the entered weights.
        if (data.allocation_method === 'proportional') {
            const totalWeight = data.allocations.reduce(
                (sum, allocation) => sum + Number(allocation.value || 0),
                0
            );

            if (totalWeight <= 0) return 0;

            return totalUnits *
                Number(data.allocations[index].value || 0) /
                totalWeight;
        }

        // Manual and submeter allocation use entered consumption.
        return Number(data.allocations[index].value || 0);
    };

    // Section 4: Update an allocation value.
    const updateAllocation = (index, value) => {
        const updatedAllocations = [...data.allocations];

        updatedAllocations[index] = {
            ...updatedAllocations[index],
            value,
        };

        setData('allocations', updatedAllocations);
    };

    // Section 5: Submit allocations to the backend.
    const submit = (event) => {
        event.preventDefault();

        post(route('meter-readings.allocations.store', reading.id));
    };

    return (
        <AppLayout>
            <Head title="Allocate Meter Reading" />

            <div className="space-y-6">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-white">
                            Allocate Meter Reading
                        </h1>

                        <p className="mt-1 text-sm text-gray-400">
                            Distribute property utility consumption among units.
                        </p>
                    </div>

                    <Link
                        href={route('meter-readings.show', reading.id)}
                        className="inline-flex items-center justify-center rounded-lg border border-[#29485B] px-4 py-2.5 text-sm text-gray-300 hover:bg-[#29485B]"
                    >
                        <i className="bx bx-arrow-back mr-2"></i>
                        Back to Reading
                    </Link>
                </div>

                {/* Meter Reading Summary */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <h2 className="mb-4 text-base font-semibold text-white">
                        Reading Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                        <div>
                            <p className="text-sm text-gray-400">Property</p>
                            <p className="mt-1 font-medium text-white">
                                {reading.meter?.property?.name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Meter Number</p>
                            <p className="mt-1 font-medium text-white">
                                {reading.meter?.meter_number ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Utility Type</p>
                            <p className="mt-1 font-medium capitalize text-white">
                                {reading.meter?.meter_type ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Total Units Consumed</p>
                            <p className="mt-1 text-lg font-semibold text-teal-400">
                                {formatNumber(reading.units_consumed)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Rate Per Unit</p>
                            <p className="mt-1 font-medium text-white">
                                UGX {formatNumber(reading.rate_per_unit)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-400">Total Charge</p>
                            <p className="mt-1 font-semibold text-white">
                                UGX {formatNumber(reading.total_charge)}
                            </p>
                        </div>

                    </div>
                </div>

                {/* Allocation Form */}
                <form onSubmit={submit} className="space-y-6">

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">

                        <h2 className="mb-4 text-base font-semibold text-white">
                            Allocation Method
                        </h2>

                        <label className="mb-2 block text-sm text-gray-300">
                            Choose how consumption should be distributed
                        </label>

                        <select
                            value={data.allocation_method}
                            onChange={(event) =>
                                setData('allocation_method', event.target.value)
                            }
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-white focus:border-teal-500 focus:outline-none"
                        >
                            <option value="equal">Equal Allocation</option>
                            <option value="proportional">Proportional Allocation</option>
                            <option value="manual">Manual Allocation</option>
                            <option value="submeter">Submeter Allocation</option>
                        </select>

                        {errors.allocation_method && (
                            <p className="mt-2 text-sm text-red-400">
                                {errors.allocation_method}
                            </p>
                        )}

                        <p className="mt-3 text-sm text-gray-400">
                            {data.allocation_method === 'equal' &&
                                'The total consumption will be divided equally among all listed units.'}

                            {data.allocation_method === 'proportional' &&
                                'Enter a weighting for each unit. Units with higher weights receive a larger share.'}

                            {data.allocation_method === 'manual' &&
                                'Enter the actual consumption to allocate to each unit.'}

                            {data.allocation_method === 'submeter' &&
                                'Enter the consumption recorded by each unit submeter.'}
                        </p>
                    </div>

                    {/* Unit Allocation Table */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">

                        <h2 className="mb-4 text-base font-semibold text-white">
                            Unit Allocations
                        </h2>

                        {units.length === 0 ? (
                            <p className="text-sm text-gray-400">
                                No units were found under this property.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[600px] text-left text-sm">

                                    <thead>
                                        <tr className="border-b border-[#29485B] text-gray-400">
                                            <th className="px-3 py-3">Unit</th>
                                            <th className="px-3 py-3">Status</th>
                                            <th className="px-3 py-3">
                                                {data.allocation_method === 'proportional'
                                                    ? 'Weight'
                                                    : data.allocation_method === 'manual'
                                                        ? 'Allocated Units'
                                                        : data.allocation_method === 'submeter'
                                                            ? 'Submeter Units'
                                                            : 'Allocation'}
                                            </th>
                                            <th className="px-3 py-3">Calculated Units</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {units.map((unit, index) => (
                                            <tr
                                                key={unit.id}
                                                className="border-b border-[#29485B] text-white"
                                            >
                                                <td className="px-3 py-4 font-medium">
                                                    {unit.unit_number}
                                                </td>

                                                <td className="px-3 py-4 capitalize text-gray-300">
                                                    {unit.status}
                                                </td>

                                                <td className="px-3 py-4">
                                                    {data.allocation_method === 'equal' ? (
                                                        <span className="text-gray-400">
                                                            Equal share
                                                        </span>
                                                    ) : (
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.001"
                                                            value={data.allocations[index]?.value ?? ''}
                                                            onChange={(event) =>
                                                                updateAllocation(index, event.target.value)
                                                            }
                                                            required
                                                            className="w-32 rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                                                        />
                                                    )}
                                                </td>

                                                <td className="px-3 py-4 font-semibold text-teal-400">
                                                    {formatNumber(getAllocatedUnits(index))}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>

                                </table>
                            </div>
                        )}

                        {errors.allocations && (
                            <p className="mt-3 text-sm text-red-400">
                                {errors.allocations}
                            </p>
                        )}
                    </div>

                    {/* Submit Actions */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                        <Link
                            href={route('meter-readings.show', reading.id)}
                            className="rounded-lg border border-[#29485B] px-5 py-3 text-center text-sm font-semibold text-gray-300 hover:bg-[#29485B]"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing || units.length === 0}
                            className="rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Saving Allocations...' : 'Save Allocations'}
                        </button>

                    </div>

                </form>

            </div>
        </AppLayout>
    );
}
