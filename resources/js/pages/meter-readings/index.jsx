
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ readings, filters = {}, properties = [] }) {
    // Section 1: Prepare reading records and filter state.
    const records = readings.data || [];

    const [search, setSearch] = useState(filters.search || '');
    const [meterType, setMeterType] = useState(filters.meter_type || '');
    const [propertyId, setPropertyId] = useState(filters.property_id || '');
    const [billingMonth, setBillingMonth] = useState(filters.billing_month || '');
    const [billingYear, setBillingYear] = useState(filters.billing_year || '');

    // Section 2: Format displayed values.
    const formatAmount = (amount) =>
        `UGX ${Number(amount || 0).toLocaleString()}`;

    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleDateString('en-GB');
    };

    // Section 3: Apply selected filters.
    const applyFilters = (e) => {
        e.preventDefault();

        router.get(
            route('meter-readings.index'),
            {
                search,
                meter_type: meterType,
                property_id: propertyId,
                billing_month: billingMonth,
                billing_year: billingYear,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    // Section 4: Clear all filters.
    const clearFilters = () => {
        setSearch('');
        setMeterType('');
        setPropertyId('');
        setBillingMonth('');
        setBillingYear('');

        router.get(
            route('meter-readings.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    // Section 5: Render the reading history page.
    return (
        <AppLayout>
            <Head title="Meter Readings" />

            <div className="space-y-6 p-4 sm:p-6">

                {/* Page Heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Meter Readings
                        </h1>

                        <p className="mt-1 text-sm text-gray-400">
                            Record and monitor water and electricity consumption.
                        </p>
                    </div>

                    <Link
                        href={route('meter-readings.create')}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-600"
                    >
                        <i className="bx bx-plus text-lg"></i>
                        Record Reading
                    </Link>
                </div>

                {/* Reading Filters */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-4 sm:p-5">
                    <h2 className="mb-4 font-semibold text-white">
                        Filter Reading Records
                    </h2>

                    <form onSubmit={applyFilters} className="space-y-4">

                        {/* Search Field */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Search
                            </label>

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search meter number or property..."
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white placeholder-gray-500 focus:border-teal-500 focus:outline-none"
                            />
                        </div>

                        {/* Filter Dropdowns */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Utility Type
                                </label>

                                <select
                                    value={meterType}
                                    onChange={(e) => setMeterType(e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:outline-none"
                                >
                                    <option value="">All types</option>
                                    <option value="water">Water</option>
                                    <option value="electricity">Electricity</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Property
                                </label>

                                <select
                                    value={propertyId}
                                    onChange={(e) => setPropertyId(e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:outline-none"
                                >
                                    <option value="">All properties</option>

                                    {properties.map((property) => (
                                        <option key={property.id} value={property.id}>
                                            {property.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Billing Month
                                </label>

                                <select
                                    value={billingMonth}
                                    onChange={(e) => setBillingMonth(e.target.value)}
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:outline-none"
                                >
                                    <option value="">All months</option>

                                    {[
                                        'January', 'February', 'March', 'April',
                                        'May', 'June', 'July', 'August',
                                        'September', 'October', 'November', 'December',
                                    ].map((month, index) => (
                                        <option key={index + 1} value={index + 1}>
                                            {month}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Billing Year
                                </label>

                                <input
                                    type="number"
                                    min="2000"
                                    max="2100"
                                    value={billingYear}
                                    onChange={(e) => setBillingYear(e.target.value)}
                                    placeholder="e.g. 2026"
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white placeholder-gray-500 focus:border-teal-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Filter Actions */}
                        <div className="flex flex-col gap-3 border-t border-[#29485B] pt-4 sm:flex-row">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-600"
                            >
                                <i className="bx bx-filter-alt"></i>
                                Apply Filters
                            </button>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="rounded-lg border border-[#29485B] px-5 py-2.5 text-sm font-medium text-gray-300 hover:bg-[#142B3B]"
                            >
                                Clear Filters
                            </button>
                        </div>
                    </form>
                </div>

                {/* Reading Records */}
                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] p-4">
                        <h2 className="font-semibold text-white">
                            Reading Records
                        </h2>

                        <p className="mt-1 text-sm text-gray-400">
                            Total records: {readings.total}
                        </p>
                    </div>

                    {records.length === 0 ? (
                        <div className="p-10 text-center">
                            <i className="bx bx-line-chart text-4xl text-gray-400"></i>

                            <p className="mt-3 font-medium text-white">
                                No meter readings found.
                            </p>

                            <p className="mt-1 text-sm text-gray-400">
                                Try adjusting your filters or record a new meter reading.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop Reading Table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#142B3B] text-gray-300">
                                        <tr>
                                            <th className="px-4 py-3">Date</th>
                                            <th className="px-4 py-3">Meter</th>
                                            <th className="px-4 py-3">Property</th>
                                            <th className="px-4 py-3">Type</th>
                                            <th className="px-4 py-3">Consumption</th>
                                            <th className="px-4 py-3">Total Charge</th>
                                            <th className="px-4 py-3 text-right">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#29485B] text-gray-200">
                                        {records.map((reading) => (
                                            <tr key={reading.id}>
                                                <td className="px-4 py-3">
                                                    {formatDate(reading.reading_date)}
                                                </td>

                                                <td className="px-4 py-3 font-medium text-white">
                                                    {reading.meter?.meter_number || '-'}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {reading.meter?.property?.name || '-'}
                                                </td>

                                                <td className="px-4 py-3 capitalize">
                                                    {reading.meter?.meter_type || '-'}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {Number(reading.units_consumed).toLocaleString()}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {formatAmount(reading.total_charge)}
                                                </td>

                                                <td className="px-4 py-3 text-right">
                                                   {/* Reading actions */}
                                                    <div className="flex items-center gap-3">
                                                        <Link
                                                            href={route('meter-readings.show', reading.id)}
                                                            className="text-teal-400 hover:text-teal-300"
                                                        >
                                                            View
                                                        </Link>

                                                        <Link
                                                            href={route('meter-readings.edit', reading.id)}
                                                            className="text-blue-400 hover:text-blue-300"
                                                        >
                                                            Edit
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if (confirm('Are you sure you want to delete this meter reading?')) {
                                                                    router.delete(route('meter-readings.destroy', reading.id));
                                                                }
                                                            }}
                                                            className="text-red-400 hover:text-red-300"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Reading Cards */}
                            <div className="divide-y divide-[#29485B] md:hidden">
                                {records.map((reading) => (
                                    <div key={reading.id} className="space-y-3 p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-white">
                                                {reading.meter?.meter_number || '-'}
                                            </span>

                                            <span className="text-xs capitalize text-gray-400">
                                                {reading.meter?.meter_type || '-'}
                                            </span>
                                        </div>

                                        <p className="text-sm text-gray-400">
                                            {reading.meter?.property?.name || '-'}
                                        </p>

                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <p className="text-gray-400">Reading date</p>
                                                <p className="text-white">
                                                    {formatDate(reading.reading_date)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-400">Consumption</p>
                                                <p className="text-white">
                                                    {Number(reading.units_consumed).toLocaleString()}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-gray-400">Total charge</p>
                                                <p className="text-white">
                                                    {formatAmount(reading.total_charge)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Mobile reading actions */}
                                        <div className="mt-4 flex flex-wrap gap-3 border-t border-[#29485B] pt-3">
                                            <Link
                                                href={route('meter-readings.show', reading.id)}
                                                className="text-sm font-medium text-teal-400 hover:text-teal-300"
                                            >
                                                View
                                            </Link>

                                            <Link
                                                href={route('meter-readings.edit', reading.id)}
                                                className="text-sm font-medium text-blue-400 hover:text-blue-300"
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm('Are you sure you want to delete this meter reading?')) {
                                                        router.delete(route('meter-readings.destroy', reading.id));
                                                    }
                                                }}
                                                className="text-sm font-medium text-red-400 hover:text-red-300"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                        
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {readings.links && readings.links.length > 3 && (
                        <div className="flex flex-wrap gap-2 border-t border-[#29485B] p-4">
                            {readings.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    preserveScroll
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`rounded-lg px-3 py-2 text-sm ${
                                        link.active
                                            ? 'bg-teal-700 text-white'
                                            : 'bg-[#142B3B] text-gray-300'
                                    } ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
