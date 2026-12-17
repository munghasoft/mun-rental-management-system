
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function EditProperty({ property }) {
    const { data, setData, put, processing, errors } = useForm({
        name: property.name || '',
        location: property.location || '',
        default_garbage_fee: property.default_garbage_fee || '0',
        default_security_fee: property.default_security_fee || '0',
        water_unit_rate: property.water_unit_rate || '0',
    });

    const breadcrumbs = [
        {
            title: 'Properties',
            href: '/properties',
        },
        {
            title: property.name,
            href: `/properties/${property.id}`,
        },
        {
            title: 'Edit Property',
            href: `/properties/${property.id}/edit`,
        },
    ];

    const handleSubmit = (event) => {
        event.preventDefault();

        put(`/properties/${property.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${property.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">

                {/* Page heading */}
                <div>
                    <Link
                        href={`/properties/${property.id}`}
                        className="mb-3 inline-flex items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                    >
                        <i className="bx bx-arrow-back text-lg" />
                        Back to Property Details
                    </Link>

                    <h1 className="text-2xl font-bold text-white">
                        Edit Property
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Update the information and default charges for {property.name}.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="max-w-4xl"
                >
                    {/* Property information */}
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                        <div className="border-b border-[#29485B] px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex size-10 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400">
                                    <i className="bx bx-buildings text-2xl" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-white">
                                        Property Information
                                    </h2>

                                    <p className="text-xs text-[#A8BBC8]">
                                        Update the basic property details.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">

                            {/* Property name */}
                            <div className="md:col-span-2">
                                <label
                                    htmlFor="name"
                                    className="mb-2 block text-sm font-medium text-white"
                                >
                                    Property Name
                                    <span className="ml-1 text-red-400">*</span>
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(event) =>
                                        setData('name', event.target.value)
                                    }
                                    maxLength={150}
                                    required
                                    className="w-full rounded-lg border border-[#3A586B] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718797] focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />

                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            {/* Property location */}
                            <div className="md:col-span-2">
                                <label
                                    htmlFor="location"
                                    className="mb-2 block text-sm font-medium text-white"
                                >
                                    Property Location
                                    <span className="ml-1 text-red-400">*</span>
                                </label>

                                <textarea
                                    id="location"
                                    value={data.location}
                                    onChange={(event) =>
                                        setData('location', event.target.value)
                                    }
                                    rows={3}
                                    required
                                    className="w-full resize-y rounded-lg border border-[#3A586B] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718797] focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />

                                {errors.location && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.location}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Default charges */}
                    <div className="mt-5 rounded-xl border border-[#29485B] bg-[#1D3A4D]">

                        <div className="border-b border-[#29485B] px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex size-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                                    <i className="bx bx-money text-2xl" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-white">
                                        Default Property Charges
                                    </h2>

                                    <p className="text-xs text-[#A8BBC8]">
                                        Update the default service and utility rates.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">

                            {/* Garbage fee */}
                            <div>
                                <label
                                    htmlFor="default_garbage_fee"
                                    className="mb-2 block text-sm font-medium text-white"
                                >
                                    Default Garbage Fee (UGX)
                                </label>

                                <input
                                    id="default_garbage_fee"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.default_garbage_fee}
                                    onChange={(event) =>
                                        setData('default_garbage_fee', event.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#3A586B] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />

                                {errors.default_garbage_fee && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.default_garbage_fee}
                                    </p>
                                )}
                            </div>

                            {/* Security fee */}
                            <div>
                                <label
                                    htmlFor="default_security_fee"
                                    className="mb-2 block text-sm font-medium text-white"
                                >
                                    Default Security Fee (UGX)
                                </label>

                                <input
                                    id="default_security_fee"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.default_security_fee}
                                    onChange={(event) =>
                                        setData('default_security_fee', event.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#3A586B] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />

                                {errors.default_security_fee && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.default_security_fee}
                                    </p>
                                )}
                            </div>

                            {/* Water rate */}
                            <div className="md:col-span-2">
                                <label
                                    htmlFor="water_unit_rate"
                                    className="mb-2 block text-sm font-medium text-white"
                                >
                                    Water Rate Per Unit (UGX)
                                </label>

                                <input
                                    id="water_unit_rate"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.water_unit_rate}
                                    onChange={(event) =>
                                        setData('water_unit_rate', event.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#3A586B] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />

                                {errors.water_unit_rate && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.water_unit_rate}
                                    </p>
                                )}

                                <p className="mt-2 text-xs text-[#A8BBC8]">
                                    This is the default rate used when calculating
                                    water charges for units in this property.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Form actions */}
                    <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <Link
                            href={`/properties/${property.id}`}
                            className="inline-flex items-center justify-center rounded-lg border border-[#3A586B] px-5 py-3 text-sm font-medium text-[#D5E1E8] transition hover:bg-[#1D3A4D]"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? (
                                <>
                                    <i className="bx bx-loader-alt animate-spin text-lg" />
                                    Updating Property...
                                </>
                            ) : (
                                <>
                                    <i className="bx bx-save text-lg" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
