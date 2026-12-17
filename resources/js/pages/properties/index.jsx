
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));
};

export default function PropertiesIndex({ properties }) {

    const propertyList = properties.data || [];

    const breadcrumbs = [
        {
            title: 'Properties',
            href: '/properties',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Properties" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">

                {/* Page heading */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            Properties
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Manage your organization's properties and their details.
                        </p>
                    </div>

                    <Link
                        href="/properties/create"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                    >
                        <i className="bx bx-plus text-xl" />
                        Add Property
                    </Link>
                </div>

                {/* Properties summary */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Total Properties
                                </p>

                                <h2 className="mt-2 text-3xl font-bold text-white">
                                    {properties.total}
                                </h2>
                            </div>

                            <div className="flex size-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                                <i className="bx bx-buildings text-2xl" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Units Across Listed Properties
                                </p>

                                <h2 className="mt-2 text-3xl font-bold text-white">
                                    {propertyList.reduce(
                                        (total, property) =>
                                            total + property.units_count,
                                        0
                                    )}
                                </h2>
                            </div>

                            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                                <i className="bx bx-door-open text-2xl" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Properties list */}

                <div className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Property Directory
                        </h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            All properties registered under your organization.
                        </p>
                    </div>

                    {propertyList.length > 0 ? (
                        <>
                            {/* Desktop table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#142B3B] text-[#A8BBC8]">
                                        <tr>
                                            <th className="px-5 py-4 font-medium">
                                                Property
                                            </th>

                                            <th className="px-5 py-4 font-medium">
                                                Location
                                            </th>

                                            <th className="px-5 py-4 font-medium">
                                                Units
                                            </th>

                                            <th className="px-5 py-4 font-medium">
                                                Garbage Fee
                                            </th>

                                            <th className="px-5 py-4 font-medium">
                                                Security Fee
                                            </th>

                                            <th className="px-5 py-4 font-medium">
                                                Water Rate
                                            </th>

                                            <th className="px-5 py-4 text-right font-medium">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#29485B]">
                                        {propertyList.map((property) => (
                                            <tr
                                                key={property.id}
                                                className="transition hover:bg-[#29485B]/30"
                                            >
                                                <td className="px-5 py-4 font-medium text-white">
                                                    {property.name}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {property.location}
                                                </td>

                                                <td className="px-5 py-4 text-white">
                                                    {property.units_count}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {formatCurrency(property.default_garbage_fee)}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {formatCurrency(property.default_security_fee)}
                                                </td>

                                                <td className="px-5 py-4 text-[#A8BBC8]">
                                                    {formatCurrency(property.water_unit_rate)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <Link
                                                            href={`/properties/${property.id}`}
                                                            title="View property"
                                                            className="flex size-9 items-center justify-center rounded-lg text-blue-400 transition hover:bg-blue-500/10"
                                                        >
                                                            <i className="bx bx-show text-xl" />
                                                        </Link>

                                                        <Link
                                                            href={`/properties/${property.id}/edit`}
                                                            title="Edit property"
                                                            className="flex size-9 items-center justify-center rounded-lg text-teal-400 transition hover:bg-teal-500/10"
                                                        >
                                                            <i className="bx bx-edit text-xl" />
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile property cards */}

                            <div className="grid gap-3 p-4 md:hidden">
                                {propertyList.map((property) => (
                                    <div
                                        key={property.id}
                                        className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold text-white">
                                                    {property.name}
                                                </h3>

                                                <p className="mt-1 text-sm text-[#A8BBC8]">
                                                    <i className="bx bx-map mr-1" />
                                                    {property.location}
                                                </p>
                                            </div>

                                            <span className="rounded-lg bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-400">
                                                {property.units_count} Units
                                            </span>
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#29485B] pt-3 text-sm">
                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Garbage Fee
                                                </p>
                                                <p className="mt-1 text-white">
                                                    {formatCurrency(property.default_garbage_fee)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Security Fee
                                                </p>
                                                <p className="mt-1 text-white">
                                                    {formatCurrency(property.default_security_fee)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Water Rate
                                                </p>
                                                <p className="mt-1 text-white">
                                                    {formatCurrency(property.water_unit_rate)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex gap-3 border-t border-[#29485B] pt-3">
                                            <Link
                                                href={`/properties/${property.id}`}
                                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#29485B] py-2 text-sm text-white"
                                            >
                                                <i className="bx bx-show" />
                                                View
                                            </Link>

                                            <Link
                                                href={`/properties/${property.id}/edit`}
                                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-teal-500/10 py-2 text-sm text-teal-400"
                                            >
                                                <i className="bx bx-edit" />
                                                Edit
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center px-5 py-16 text-center">
                            <div className="flex size-16 items-center justify-center rounded-full bg-[#29485B] text-[#A8BBC8]">
                                <i className="bx bx-buildings text-3xl" />
                            </div>

                            <h3 className="mt-4 font-semibold text-white">
                                No properties yet
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-[#A8BBC8]">
                                Start by adding your first property. You can
                                manage its units, owners and financial details
                                after creating it.
                            </p>

                            <Link
                                href="/properties/create"
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                            >
                                <i className="bx bx-plus text-xl" />
                                Add Your First Property
                            </Link>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                
                {properties.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-[#A8BBC8]">
                            Showing {properties.from} to {properties.to} of{' '}
                            {properties.total} properties
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {properties.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    preserveScroll
                                    className={`rounded-lg px-3 py-2 text-sm ${
                                        link.active
                                            ? 'bg-[#0F766E] text-white'
                                            : link.url
                                              ? 'bg-[#1D3A4D] text-[#A8BBC8] hover:bg-[#29485B]'
                                              : 'cursor-not-allowed bg-[#1D3A4D] text-[#607887]'
                                    }`}
                                    onClick={(event) => {
                                        if (!link.url) {
                                            event.preventDefault();
                                        }
                                    }}
                                >
                                    {link.label
                                        .replace('&laquo;', '')
                                        .replace('&raquo;', '')
                                        .trim()}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
