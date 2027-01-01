import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

// Main Utility Rates Listing Page
export default function Index({ rates, properties, filters }) {

    // Filter form state
    const [filterData, setFilterData] = useState({
        property_id: filters.property_id ?? '',
        utility_type: filters.utility_type ?? '',
        charging_method: filters.charging_method ?? '',
        is_active: filters.is_active === null || filters.is_active === undefined
            ? ''
            : String(filters.is_active),
    });

    // Format currency and numbers
    const formatNumber = (value) => {
        return Number(value ?? 0).toLocaleString();
    };

    // Format dates safely
    const formatDate = (value) => {
        if (!value) return '—';
        return String(value).slice(0, 10);
    };

    // Apply selected filters
    const applyFilters = (event) => {
        event.preventDefault();

        router.get(route('utility-rates.index'), filterData, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    // Clear all filters
    const clearFilters = () => {
        const cleared = {
            property_id: '',
            utility_type: '',
            charging_method: '',
            is_active: '',
        };

        setFilterData(cleared);

        router.get(route('utility-rates.index'), {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Activate or deactivate a utility rate
    const toggleStatus = (rate) => {
        const action = rate.is_active ? 'deactivate' : 'activate';

        if (confirm(`Are you sure you want to ${action} this utility rate?`)) {
            router.patch(
                route('utility-rates.toggle-status', rate.id),
                {},
                { preserveScroll: true }
            );
        }
    };

    return (
        <AppLayout>
            <Head title="Utility Rates" />

            <div className="space-y-6">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-white">
                            Utility Rates
                        </h1>

                        <p className="mt-1 text-sm text-gray-400">
                            Manage utility charges and pricing periods for your properties.
                        </p>
                    </div>

                    <Link
                        href={route('utility-rates.create')}
                        className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                    >
                        <i className="bx bx-plus mr-2 text-lg"></i>
                        Register Utility Rate
                    </Link>
                </div>

                {/* Utility Rate Filters */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <h2 className="mb-4 text-base font-semibold text-white">
                        Filter Utility Rates
                    </h2>

                    <form onSubmit={applyFilters}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                            {/* Property Filter */}
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Property
                                </label>

                                <select
                                    value={filterData.property_id}
                                    onChange={(e) => setFilterData({
                                        ...filterData,
                                        property_id: e.target.value,
                                    })}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                >
                                    <option value="">All Properties</option>

                                    {properties.map((property) => (
                                        <option key={property.id} value={property.id}>
                                            {property.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Utility Type Filter */}
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Utility Type
                                </label>

                                <select
                                    value={filterData.utility_type}
                                    onChange={(e) => setFilterData({
                                        ...filterData,
                                        utility_type: e.target.value,
                                    })}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                >
                                    <option value="">All Utilities</option>
                                    <option value="water">Water</option>
                                    <option value="electricity">Electricity</option>
                                    <option value="garbage">Garbage</option>
                                    <option value="security">Security</option>
                                </select>
                            </div>

                            {/* Charging Method Filter */}
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Charging Method
                                </label>

                                <select
                                    value={filterData.charging_method}
                                    onChange={(e) => setFilterData({
                                        ...filterData,
                                        charging_method: e.target.value,
                                    })}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                >
                                    <option value="">All Methods</option>
                                    <option value="per_unit">Per Unit</option>
                                    <option value="fixed_monthly">Fixed Monthly</option>
                                </select>
                            </div>

                            {/* Status Filter */}
                            <div>
                                <label className="mb-2 block text-sm text-gray-300">
                                    Status
                                </label>

                                <select
                                    value={filterData.is_active}
                                    onChange={(e) => setFilterData({
                                        ...filterData,
                                        is_active: e.target.value,
                                    })}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-sm text-white"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="1">Active</option>
                                    <option value="0">Inactive</option>
                                </select>
                            </div>

                        </div>

                        {/* Filter Actions */}
                        <div className="mt-4 flex flex-wrap gap-3">
                            <button
                                type="submit"
                                className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                            >
                                <i className="bx bx-filter-alt mr-2"></i>
                                Apply Filters
                            </button>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="rounded-lg border border-[#29485B] px-5 py-2.5 text-sm text-gray-300 hover:bg-[#29485B]"
                            >
                                Clear Filters
                            </button>
                        </div>
                    </form>
                </div>

                {/* Utility Rates Table */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] p-5">
                        <h2 className="font-semibold text-white">
                            Registered Utility Rates
                        </h2>

                        <p className="mt-1 text-sm text-gray-400">
                            Total records: {rates.total}
                        </p>
                    </div>

                    {rates.data.length > 0 ? (
                        <>
                            {/* Desktop Table */}
                            <div className="hidden overflow-x-auto lg:block">
                                <table className="w-full text-left text-sm">

                                    <thead className="bg-[#142B3B] text-gray-300">
                                        <tr>
                                            <th className="px-5 py-4">Property</th>
                                            <th className="px-5 py-4">Utility</th>
                                            <th className="px-5 py-4">Rate</th>
                                            <th className="px-5 py-4">Method</th>
                                            <th className="px-5 py-4">Effective Period</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#29485B]">

                                        {rates.data.map((rate) => (
                                            <tr key={rate.id} className="text-gray-300">

                                                <td className="px-5 py-4 font-medium text-white">
                                                    {rate.property?.name ?? '—'}
                                                </td>

                                                <td className="px-5 py-4 capitalize">
                                                    {rate.utility_type}
                                                </td>

                                                <td className="px-5 py-4 font-medium text-white">
                                                    UGX {formatNumber(rate.rate)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {rate.charging_method === 'per_unit'
                                                        ? 'Per Unit'
                                                        : 'Fixed Monthly'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {formatDate(rate.effective_from)}
                                                    <span className="mx-1">to</span>
                                                    {formatDate(rate.effective_until)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                        rate.is_active
                                                            ? 'bg-teal-900 text-teal-300'
                                                            : 'bg-gray-700 text-gray-300'
                                                    }`}>
                                                        {rate.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">

                                                        <Link
                                                            href={route('utility-rates.edit', rate.id)}
                                                            className="text-blue-400 hover:text-blue-300"
                                                        >
                                                            Edit
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            onClick={() => toggleStatus(rate)}
                                                            className="text-amber-400 hover:text-amber-300"
                                                        >
                                                            {rate.is_active ? 'Deactivate' : 'Activate'}
                                                        </button>

                                                    </div>
                                                </td>

                                            </tr>
                                        ))}

                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile and Tablet Cards */}
                            <div className="space-y-4 p-4 lg:hidden">

                                {rates.data.map((rate) => (
                                    <div
                                        key={rate.id}
                                        className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold text-white">
                                                    {rate.property?.name ?? '—'}
                                                </h3>

                                                <p className="mt-1 text-sm capitalize text-gray-400">
                                                    {rate.utility_type}
                                                </p>
                                            </div>

                                            <span className={`rounded-full px-3 py-1 text-xs ${
                                                rate.is_active
                                                    ? 'bg-teal-900 text-teal-300'
                                                    : 'bg-gray-700 text-gray-300'
                                            }`}>
                                                {rate.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">

                                            <div>
                                                <p className="text-gray-400">Rate</p>
                                                <p className="mt-1 font-medium text-white">
                                                    UGX {formatNumber(rate.rate)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-400">Method</p>
                                                <p className="mt-1 text-white">
                                                    {rate.charging_method === 'per_unit'
                                                        ? 'Per Unit'
                                                        : 'Fixed Monthly'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-400">Effective From</p>
                                                <p className="mt-1 text-white">
                                                    {formatDate(rate.effective_from)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-400">Effective Until</p>
                                                <p className="mt-1 text-white">
                                                    {formatDate(rate.effective_until)}
                                                </p>
                                            </div>

                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-4 border-t border-[#29485B] pt-4">

                                            <Link
                                                href={route('utility-rates.edit', rate.id)}
                                                className="text-sm font-medium text-blue-400"
                                            >
                                                <i className="bx bx-edit mr-1"></i>
                                                Edit
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => toggleStatus(rate)}
                                                className="text-sm font-medium text-amber-400"
                                            >
                                                <i className="bx bx-power-off mr-1"></i>
                                                {rate.is_active ? 'Deactivate' : 'Activate'}
                                            </button>

                                        </div>
                                    </div>
                                ))}

                            </div>
                        </>
                    ) : (
                        // Empty State
                        <div className="px-5 py-12 text-center">
                            <i className="bx bx-money text-4xl text-gray-500"></i>

                            <h3 className="mt-3 font-semibold text-white">
                                No Utility Rates Found
                            </h3>

                            <p className="mt-1 text-sm text-gray-400">
                                Register a utility rate to start managing property utility charges.
                            </p>
                        </div>
                    )}

                    {/* Pagination */}
                    {rates.links && rates.links.length > 3 && (
                        <div className="flex flex-wrap gap-2 border-t border-[#29485B] p-5">

                            {rates.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url ?? '#'}
                                    preserveScroll
                                    onClick={(event) => {
                                        if (!link.url) event.preventDefault();
                                    }}
                                    className={`rounded-lg px-3 py-2 text-sm ${
                                        link.active
                                            ? 'bg-teal-600 text-white'
                                            : link.url
                                                ? 'border border-[#29485B] text-gray-300 hover:bg-[#29485B]'
                                                : 'cursor-not-allowed text-gray-600'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}

                        </div>
                    )}

                </div>

            </div>
        </AppLayout>
    );
}
