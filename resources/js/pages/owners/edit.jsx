
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Edit({ owner }) {
    const { data, setData, put, processing, errors } = useForm({
        full_name: owner.full_name || '',
        phone: owner.phone || '',
        email: owner.email || '',
        address: owner.address || '',
        nin_number: owner.nin_number || '',
        notes: owner.notes || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/owners/${owner.id}`);
    };

    return (
        <AppLayout breadcrumbs={[
            { title: 'Owners', href: '/owners' },
            { title: owner.full_name, href: `/owners/${owner.id}` },
            { title: 'Edit Owner', href: `/owners/${owner.id}/edit` },
        ]}>
            <Head title={`Edit ${owner.full_name}`} />

            <div className="min-h-screen space-y-6 bg-[#142B3B] p-4 text-[#F8FAFC] sm:p-6">

                {/* Page heading */}
                <div>
                    <Link
                        href={`/owners/${owner.id}`}
                        className="mb-3 inline-flex items-center text-sm text-[#A8BBC8] transition hover:text-white"
                    >
                        <i className="bx bx-arrow-back mr-2 text-lg" />
                        Back to Owner Details
                    </Link>

                    <h1 className="text-2xl font-bold">Edit Owner</h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Update the information for {owner.full_name}.
                    </p>
                </div>

                {/* Owner form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:p-6">
                        <div className="mb-6 border-b border-[#29485B] pb-4">
                            <h2 className="font-semibold text-white">
                                Owner Information
                            </h2>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Update personal, contact and identification details.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                            {/* Full name */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Full Name <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="text"
                                    value={data.full_name}
                                    onChange={(e) => setData('full_name', e.target.value)}
                                    placeholder="Enter full name"
                                    className="w-full rounded-lg border border-[#426176] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718797] focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                                />

                                {errors.full_name && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.full_name}
                                    </p>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Phone Number <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="tel"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="+256 7XX XXX XXX"
                                    className="w-full rounded-lg border border-[#426176] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718797] focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                                />

                                {errors.phone && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="owner@example.com"
                                    className="w-full rounded-lg border border-[#426176] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718797] focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                                />

                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {/* NIN */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    National Identification Number (NIN)
                                </label>

                                <input
                                    type="text"
                                    value={data.nin_number}
                                    onChange={(e) => setData('nin_number', e.target.value)}
                                    placeholder="Enter NIN"
                                    className="w-full rounded-lg border border-[#426176] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718797] focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                                />

                                {errors.nin_number && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.nin_number}
                                    </p>
                                )}
                            </div>

                            {/* Address */}
                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Address
                                </label>

                                <input
                                    type="text"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    placeholder="Enter physical or business address"
                                    className="w-full rounded-lg border border-[#426176] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718797] focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                                />

                                {errors.address && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.address}
                                    </p>
                                )}
                            </div>

                            {/* Notes */}
                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-[#D5E1E8]">
                                    Additional Notes
                                </label>

                                <textarea
                                    rows="4"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Enter any additional information about this owner..."
                                    className="w-full rounded-lg border border-[#426176] bg-[#142B3B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#718797] focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                                />

                                {errors.notes && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.notes}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Form actions */}
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <Link
                            href={`/owners/${owner.id}`}
                            className="rounded-lg border border-[#426176] px-5 py-3 text-center text-sm font-medium text-[#D5E1E8] transition hover:bg-[#1D3A4D]"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0D9488] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Updating Owner...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
