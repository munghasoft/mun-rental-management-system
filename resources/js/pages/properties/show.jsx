import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        maximumFractionDigits: 2,
    }).format(Number(amount || 0));
};

export default function ShowProperty({ property }) {
    const breadcrumbs = [
        {
            title: 'Properties',
            href: '/properties',
        },
        {
            title: property.name,
            href: `/properties/${property.id}`,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={property.name} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">

                {/* Back navigation */}
                <Link
                    href="/properties"
                    className="inline-flex w-fit items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                >
                    <i className="bx bx-arrow-back text-lg" />
                    Back to Properties
                </Link>

                {/* Property heading */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-4">
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                            <i className="bx bx-buildings text-3xl" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-white">
                                {property.name}
                            </h1>

                            <p className="mt-1 flex items-center gap-1 text-sm text-[#A8BBC8]">
                                <i className="bx bx-map" />
                                {property.location}
                            </p>
                        </div>
                    </div>

                    <Link
                        href={`/properties/${property.id}/edit`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                    >
                        <i className="bx bx-edit text-lg" />
                        Edit Property
                    </Link>
                </div>

                {/* Property overview */}
                
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Total Units
                                </p>

                                <h2 className="mt-2 text-3xl font-bold text-white">
                                    {property.units_count}
                                </h2>

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Units registered under this property
                                </p>
                            </div>

                            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                                <i className="bx bx-door-open text-2xl" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Property Created
                                </p>

                                <h2 className="mt-2 text-xl font-bold text-white">
                                    {new Date(property.created_at).toLocaleDateString(
                                        'en-UG',
                                        {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                        }
                                    )}
                                </h2>

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Registration date
                                </p>
                            </div>

                            <div className="flex size-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                                <i className="bx bx-calendar text-2xl" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Property information */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Property Information
                        </h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Basic information registered for this property.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2">
                        <div>
                            <p className="text-xs text-[#A8BBC8]">
                                Property Name
                            </p>

                            <p className="mt-2 font-medium text-white">
                                {property.name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">
                                Property Location
                            </p>

                            <p className="mt-2 font-medium text-white">
                                {property.location}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Default charges */}
                <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold text-white">
                            Default Property Charges
                        </h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Default charges configured for this property.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">

                        <div className="rounded-lg bg-[#142B3B] p-4">
                            <div className="flex items-center gap-2 text-[#A8BBC8]">
                                <i className="bx bx-trash text-xl" />
                                <span className="text-sm">Garbage Fee</span>
                            </div>

                            <p className="mt-3 text-xl font-bold text-white">
                                {formatCurrency(property.default_garbage_fee)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#142B3B] p-4">
                            <div className="flex items-center gap-2 text-[#A8BBC8]">
                                <i className="bx bx-shield text-xl" />
                                <span className="text-sm">Security Fee</span>
                            </div>

                            <p className="mt-3 text-xl font-bold text-white">
                                {formatCurrency(property.default_security_fee)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#142B3B] p-4">
                            <div className="flex items-center gap-2 text-[#A8BBC8]">
                                <i className="bx bx-water text-xl" />
                                <span className="text-sm">Water Rate Per Unit</span>
                            </div>

                            <p className="mt-3 text-xl font-bold text-white">
                                {formatCurrency(property.water_unit_rate)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Future property management area */}
                <div className="rounded-xl border border-dashed border-[#3A586B] bg-[#1D3A4D]/50 p-5">
                    <div className="flex items-start gap-3">
                        <i className="bx bx-info-circle mt-0.5 text-xl text-teal-400" />

                        <div>
                            <h3 className="font-medium text-white">
                                Property Management
                            </h3>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Units, owners, inspections, utility records and
                                assigned staff will be managed through their
                                respective sections.
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}