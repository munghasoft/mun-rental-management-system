import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Create({ properties }) {

    const { data, setData, post, processing, errors } = useForm({
        property_id: '',
        unit_number: '',
        monthly_rent: '',
    });

    const handleSubmit = (event) => {
        event.preventDefault();

        post('/units');
    };

    return (

        <AppLayout
            breadcrumbs={[
                { title: 'Units', href: '/units' },
                { title: 'Add Unit', href: '/units/create' },
            ]}>
            <Head title="Add Unit" />

            <div className="min-h-screen space-y-6 bg-[#142B3B] p-4 text-[#F8FAFC] sm:p-6">

                {/* Page heading */}
                <div>
                    <Link
                        href="/units"
                        className="mb-3 inline-flex items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                    >
                        <i className="bx bx-arrow-back text-lg" />
                        Back to Units
                    </Link>

                    <h1 className="text-2xl font-semibold">
                        Add New Unit
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Register a rental unit under one of your properties.
                    </p>
                </div>

                {/* Form */}
                <div className="max-w-3xl rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                    <div className="border-b border-[#29485B] px-5 py-4 sm:px-6">
                        <h2 className="font-semibold">
                            Unit Information
                        </h2>

                        <p className="mt-1 text-xs text-[#A8BBC8]">
                            Enter the details of the rental unit below.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">

                        {/* Property */}
                        <div>
                            <label
                                htmlFor="property_id"
                                className="mb-2 block text-sm font-medium"
                            >
                                Property <span className="text-red-400">*</span>
                            </label>

                            <select
                                id="property_id"
                                value={data.property_id}
                                onChange={(event) =>
                                    setData('property_id', event.target.value)
                                }
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition focus:border-teal-500"
                            >
                                <option value="">Select a property</option>

                                {properties.map((property) => (
                                    <option
                                        key={property.id}
                                        value={property.id}
                                    >
                                        {property.name}
                                    </option>
                                ))}
                            </select>

                            {errors.property_id && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.property_id}
                                </p>
                            )}

                            {properties.length === 0 && (
                                <p className="mt-2 text-sm text-amber-400">
                                    You need to register a property before adding units.
                                </p>
                            )}
                        </div>

                        {/* Unit number */}
                        <div>
                            <label
                                htmlFor="unit_number"
                                className="mb-2 block text-sm font-medium"
                            >
                                Unit Number <span className="text-red-400">*</span>
                            </label>

                            <input
                                id="unit_number"
                                type="text"
                                value={data.unit_number}
                                onChange={(event) =>
                                    setData('unit_number', event.target.value)
                                }
                                placeholder="e.g. A01, B02, Shop 05"
                                maxLength={50}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#7890A0] focus:border-teal-500"
                            />

                            {errors.unit_number && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.unit_number}
                                </p>
                            )}
                        </div>

                        {/* Monthly rent */}
                        <div>
                            <label
                                htmlFor="monthly_rent"
                                className="mb-2 block text-sm font-medium"
                            >
                                Monthly Rent (UGX) <span className="text-red-400">*</span>
                            </label>

                            <div className="relative">
                                <span className="absolute top-1/2 left-4 -translate-y-1/2 text-sm text-[#A8BBC8]">
                                    UGX
                                </span>

                                <input
                                    id="monthly_rent"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.monthly_rent}
                                    onChange={(event) =>
                                        setData('monthly_rent', event.target.value)
                                    }
                                    placeholder="e.g. 350000"
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] py-3 pr-4 pl-16 text-sm text-white outline-none transition placeholder:text-[#7890A0] focus:border-teal-500"
                                />
                            </div>

                            {errors.monthly_rent && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.monthly_rent}
                                </p>
                            )}
                        </div>

                        {/* Initial status information */}
                        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
                            <div className="flex items-start gap-3">
                                <i className="bx bx-info-circle mt-0.5 text-xl text-emerald-400" />

                                <div>
                                    <p className="text-sm font-medium text-emerald-300">
                                        Initial Unit Status: Vacant
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-[#A8BBC8]">
                                        Newly registered units start as vacant.
                                        Occupancy will be managed through the tenancy process.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col-reverse gap-3 border-t border-[#29485B] pt-5 sm:flex-row sm:justify-end">
                            <Link
                                href="/units"
                                className="rounded-lg border border-[#29485B] px-5 py-2.5 text-center text-sm font-medium text-[#A8BBC8] transition hover:bg-[#29485B]"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={processing || properties.length === 0}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <i className="bx bx-loader-alt animate-spin text-lg" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <i className="bx bx-save text-lg" />
                                        Save Unit
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}