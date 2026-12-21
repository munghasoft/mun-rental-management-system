import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

// Shared styling for form fields and labels.
const inputClass =
    'w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-2.5 text-sm text-white outline-none transition focus:border-teal-500 focus:ring-1 focus:ring-teal-500';

const labelClass = 'mb-2 block text-sm font-medium text-[#A8BBC8]';

// Convert a database date into the format required by HTML date inputs.
function dateInputValue(value) {
    if (!value) return '';

    return String(value).substring(0, 10);
}

// Add months while keeping the original day where possible.
// For example, January 31 + 1 month becomes February 28 (or 29).
function addMonthsNoOverflow(dateString, months) {
    if (!dateString || !months) return null;

    const [year, month, day] = dateString.split('-').map(Number);

    if (!year || !month || !day) return null;

    const targetMonth = month - 1 + Number(months);
    const targetYear = year + Math.floor(targetMonth / 12);
    const normalizedMonth = targetMonth % 12;

    const lastDay = new Date(
        targetYear,
        normalizedMonth + 1,
        0,
    ).getDate();

    return new Date(
        targetYear,
        normalizedMonth,
        Math.min(day, lastDay),
    );
}

// Format a JavaScript date for display.
function formatDate(date) {
    if (!date) return '—';

    return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

// Format rent amounts in Ugandan Shillings.
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        maximumFractionDigits: 2,
    }).format(Number(amount || 0));
}

export default function Edit({ tenant, activeTenancy }) {

    // Prepare the information that will be submitted to Laravel.

    const { data, setData, put, processing, errors } = useForm({

        // Tenant personal information.

        full_name: tenant.full_name ?? '',
        phone: tenant.phone ?? '',
        nin_number: tenant.nin_number ?? '',
        next_of_kin_name: tenant.next_of_kin_name ?? '',
        next_of_kin_phone: tenant.next_of_kin_phone ?? '',

        // Tenant and tenancy dates.

        move_in_date: dateInputValue(tenant.move_in_date),
        rent_start_date: dateInputValue(activeTenancy?.rent_start_date),

        // Financial tenancy information.

        rent_months: activeTenancy?.rent_months ?? 1,
        monthly_rent: activeTenancy?.monthly_rent ?? tenant.unit?.monthly_rent ?? '',
        security_deposit:
            activeTenancy?.security_deposit ?? tenant.security_deposit ?? 0,
    });

    // Calculate the expected rent for the selected number of months.

    const expectedRent =
        Number(data.monthly_rent || 0) * Number(data.rent_months || 0);

    // Calculate the date when the selected rent coverage ends.
    
    const coverageEndDate = addMonthsNoOverflow(
        data.rent_start_date,
        data.rent_months,
    );

    // The next rent payment becomes due on the day after the coverage ends.

    const nextRentDueDate = coverageEndDate;

    // Submit the changes to the Laravel update method.

    function submit(event) {
        event.preventDefault();

        put(route('tenants.update', tenant.id));
    }

    return (
        <AppLayout>
            <Head title={`Edit ${tenant.full_name}`} />

            <div className="mx-auto max-w-4xl space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">

                {/* Page heading */}
                <div>
                    <Link
                        href={route('tenants.show', tenant.id)}
                        className="inline-flex items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                    >
                        <i className="bx bx-arrow-back text-lg" />
                        Back to tenant details
                    </Link>

                    <h1 className="mt-5 text-2xl font-semibold tracking-tight">
                        Edit Tenant
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Update the tenant's personal information and current
                        tenancy arrangement.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-6">

                    {/* PERSONAL INFORMATION */}
                    <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                        <div className="border-b border-[#29485B] px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700/20 text-teal-400">
                                    <i className="bx bx-user text-xl" />
                                </div>

                                <div>
                                    <h2 className="font-semibold">
                                        Personal Information
                                    </h2>

                                    <p className="text-xs text-[#A8BBC8]">
                                        Tenant identification and contact details.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-5 p-5 sm:grid-cols-2">

                            {/* Full name */}
                            <div className="sm:col-span-2">
                                <label className={labelClass}>
                                    Full Name *
                                </label>

                                <input
                                    type="text"
                                    value={data.full_name}
                                    onChange={(e) =>
                                        setData('full_name', e.target.value)
                                    }
                                    className={inputClass}
                                    required
                                />

                                {errors.full_name && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.full_name}
                                    </p>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label className={labelClass}>
                                    Phone Number *
                                </label>

                                <input
                                    type="tel"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    className={inputClass}
                                    required
                                />

                                {errors.phone && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>

                            {/* NIN */}
                            <div>
                                <label className={labelClass}>
                                    National Identification Number
                                </label>

                                <input
                                    type="text"
                                    value={data.nin_number}
                                    onChange={(e) =>
                                        setData('nin_number', e.target.value)
                                    }
                                    className={inputClass}
                                />

                                {errors.nin_number && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.nin_number}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* NEXT OF KIN */}
                    <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                        <div className="border-b border-[#29485B] px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700/20 text-teal-400">
                                    <i className="bx bx-group text-xl" />
                                </div>

                                <div>
                                    <h2 className="font-semibold">
                                        Next of Kin
                                    </h2>

                                    <p className="text-xs text-[#A8BBC8]">
                                        Emergency contact information.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-5 p-5 sm:grid-cols-2">

                            {/* Next of kin name */}
                            <div>
                                <label className={labelClass}>
                                    Next of Kin Name
                                </label>

                                <input
                                    type="text"
                                    value={data.next_of_kin_name}
                                    onChange={(e) =>
                                        setData('next_of_kin_name', e.target.value)
                                    }
                                    className={inputClass}
                                />

                                {errors.next_of_kin_name && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.next_of_kin_name}
                                    </p>
                                )}
                            </div>

                            {/* Next of kin phone */}
                            <div>
                                <label className={labelClass}>
                                    Next of Kin Phone
                                </label>

                                <input
                                    type="tel"
                                    value={data.next_of_kin_phone}
                                    onChange={(e) =>
                                        setData('next_of_kin_phone', e.target.value)
                                    }
                                    className={inputClass}
                                />

                                {errors.next_of_kin_phone && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.next_of_kin_phone}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* TENANCY INFORMATION */}
                    <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                        <div className="border-b border-[#29485B] px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700/20 text-teal-400">
                                    <i className="bx bx-building-house text-xl" />
                                </div>

                                <div>
                                    <h2 className="font-semibold">
                                        Tenancy Information
                                    </h2>

                                    <p className="text-xs text-[#A8BBC8]">
                                        Update the current tenancy arrangement.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-5 p-5">

                            {/* Property and unit - read only */}
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Property
                                    </label>

                                    <input
                                        type="text"
                                        value={
                                            activeTenancy?.unit?.property?.name ??
                                            tenant.unit?.property?.name ??
                                            '—'
                                        }
                                        className={`${inputClass} cursor-not-allowed opacity-70`}
                                        disabled
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Unit
                                    </label>

                                    <input
                                        type="text"
                                        value={
                                            activeTenancy?.unit?.unit_number ??
                                            tenant.unit?.unit_number ??
                                            '—'
                                        }
                                        className={`${inputClass} cursor-not-allowed opacity-70`}
                                        disabled
                                    />
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">

                                {/* Move-in date */}
                                <div>
                                    <label className={labelClass}>
                                        Move-in Date *
                                    </label>

                                    <input
                                        type="date"
                                        value={data.move_in_date}
                                        onChange={(e) =>
                                            setData('move_in_date', e.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    />

                                    {errors.move_in_date && (
                                        <p className="mt-1 text-xs text-red-400">
                                            {errors.move_in_date}
                                        </p>
                                    )}
                                </div>

                                {/* Rent start date */}
                                <div>
                                    <label className={labelClass}>
                                        Rent Period Start Date *
                                    </label>

                                    <input
                                        type="date"
                                        value={data.rent_start_date}
                                        onChange={(e) =>
                                            setData('rent_start_date', e.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    />

                                    {errors.rent_start_date && (
                                        <p className="mt-1 text-xs text-red-400">
                                            {errors.rent_start_date}
                                        </p>
                                    )}

                                    <p className="mt-1 text-xs text-[#A8BBC8]">
                                        This date determines the rent anniversary
                                        and is separate from the move-in date.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">

                                {/* Monthly rent */}
                                <div>
                                    <label className={labelClass}>
                                        Monthly Rent (UGX) *
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={data.monthly_rent}
                                        onChange={(e) =>
                                            setData('monthly_rent', e.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    />

                                    {errors.monthly_rent && (
                                        <p className="mt-1 text-xs text-red-400">
                                            {errors.monthly_rent}
                                        </p>
                                    )}
                                </div>

                                {/* Rent duration */}
                                <div>
                                    <label className={labelClass}>
                                        Number of Rent Months *
                                    </label>

                                    <input
                                        type="number"
                                        min="1"
                                        max="120"
                                        step="1"
                                        value={data.rent_months}
                                        onChange={(e) =>
                                            setData('rent_months', e.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    />

                                    {errors.rent_months && (
                                        <p className="mt-1 text-xs text-red-400">
                                            {errors.rent_months}
                                        </p>
                                    )}

                                    <p className="mt-1 text-xs text-[#A8BBC8]">
                                        Enter the number of months covered by the
                                        rent arrangement.
                                    </p>
                                </div>
                            </div>

                            {/* Security deposit */}
                            <div className="sm:max-w-[calc(50%-0.625rem)]">
                                <label className={labelClass}>
                                    Security Deposit (UGX)
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.security_deposit}
                                    onChange={(e) =>
                                        setData('security_deposit', e.target.value)
                                    }
                                    className={inputClass}
                                />

                                {errors.security_deposit && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.security_deposit}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* RENT CALCULATION PREVIEW */}
                    <section className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700/20 text-teal-400">
                                <i className="bx bx-calculator text-xl" />
                            </div>

                            <div>
                                <h2 className="font-semibold">
                                    Rent Calculation
                                </h2>

                                <p className="text-xs text-[#A8BBC8]">
                                    Automatically calculated from the rent
                                    arrangement above.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">

                            <div className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4">
                                <p className="text-xs text-[#A8BBC8]">
                                    Expected Rent
                                </p>

                                <p className="mt-2 text-xl font-semibold text-white">
                                    {formatCurrency(expectedRent)}
                                </p>

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Monthly rent × number of months
                                </p>
                            </div>

                            <div className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4">
                                <p className="text-xs text-[#A8BBC8]">
                                    Rent Coverage Ends
                                </p>

                                <p className="mt-2 text-xl font-semibold text-white">
                                    {coverageEndDate
                                        ? formatDate(
                                              new Date(
                                                  coverageEndDate.getFullYear(),
                                                  coverageEndDate.getMonth(),
                                                  coverageEndDate.getDate() - 1,
                                              ),
                                          )
                                        : '—'}
                                </p>

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Last day covered by this rent period
                                </p>
                            </div>

                            <div className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4 sm:col-span-2">
                                <p className="text-xs text-[#A8BBC8]">
                                    Next Rent Due Date
                                </p>

                                <p className="mt-2 text-xl font-semibold text-teal-400">
                                    {nextRentDueDate
                                        ? formatDate(nextRentDueDate)
                                        : '—'}
                                </p>

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    The next rent period begins on this date.
                                </p>
                            </div>
                        </div>

                        <p className="mt-4 text-xs leading-5 text-[#A8BBC8]">
                            This is an expected rent calculation. It does not
                            record a payment or mean that the tenant has paid.
                            Actual payments must be recorded separately.
                        </p>
                    </section>

                    {/* FORM ACTIONS */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Link
                            href={route('tenants.show', tenant.id)}
                            className="rounded-lg border border-[#29485B] px-5 py-2.5 text-center text-sm font-medium text-[#A8BBC8] transition hover:bg-[#1D3A4D] hover:text-white"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <i className="bx bx-loader-alt animate-spin text-lg" />
                                    Saving Changes...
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