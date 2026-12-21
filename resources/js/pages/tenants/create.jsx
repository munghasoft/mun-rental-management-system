import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

const inputClass =
    'w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-2.5 text-sm text-white outline-none transition focus:border-teal-500 focus:ring-1 focus:ring-teal-500';

const labelClass = 'mb-2 block text-sm font-medium text-[#A8BBC8]';


// Add a number of calendar months while preserving the original day
// where possible. If that day doesn't exist, use the month's last day.
function addMonths(dateString, months) {
    if (!dateString || !months) {
        return null;
    }

    const [year, month, day] = dateString.split('-').map(Number);

    const targetMonth = month - 1 + months;
    const targetYear = year + Math.floor(targetMonth / 12);
    const normalizedMonth = targetMonth % 12;

    const lastDay = new Date(
        targetYear,
        normalizedMonth + 1,
        0
    ).getDate();

    const resultDay = Math.min(day, lastDay);

    return new Date(
        targetYear,
        normalizedMonth,
        resultDay
    );
}

// Format a JavaScript date as YYYY-MM-DD.

function formatDate(date) {
    if (!date) {
        return '';
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Display dates in a readable format.

function displayDate(dateString) {
    if (!dateString) {
        return 'Not available';
    }

    const [year, month, day] = dateString.split('-').map(Number);

    return new Date(year, month - 1, day).toLocaleDateString(
        'en-GB',
        {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }
    );
}

export default function Create({ availableUnits }) {
    
    const { data, setData, post, processing, errors } = useForm({
        unit_id: '',
        full_name: '',
        phone: '',
        nin_number: '',
        next_of_kin_name: '',
        next_of_kin_phone: '',
        move_in_date: getTodayDate(),
        rent_start_date: getTodayDate(),
        rent_months: '1',
        security_deposit: '0',
    });


    // Find the unit selected in the registration form.

    const selectedUnit = availableUnits.find(
        (unit) => String(unit.id) === String(data.unit_id)
    );

    // Get the selected monthly rent.

    const monthlyRent = Number(selectedUnit?.monthly_rent || 0);

    // Get the selected number of rent months.

    const rentMonths = Math.max(1, Number(data.rent_months) || 1);

    // Calculate the total rent for the selected duration.

    const totalRent = monthlyRent * rentMonths;

    // Calculate the date immediately after the agreed rent period.

    const nextRentDate = addMonths(data.rent_start_date, rentMonths);

    // The last covered day is one day before the next rent date.

    const coverageEndDate = nextRentDate
        ? new Date(
            nextRentDate.getFullYear(),
            nextRentDate.getMonth(),
            nextRentDate.getDate() - 1
        )
        : null;

    // Format the calculated dates for display.

    const rentCoverageEnd = coverageEndDate
        ? formatDate(coverageEndDate)
        : '';

    const nextRentDue = nextRentDate
        ? formatDate(nextRentDate)
        : '';

    function submit(event) {
        event.preventDefault();

        post(route('tenants.store'));
    }

    return (
        <AppLayout>
            <Head title="Register Tenant" />

            <div className="mx-auto max-w-5xl space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">
                {/* Page heading */}
                <div>
                    <Link
                        href={route('tenants.index')}
                        className="mb-4 inline-flex items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                    >
                        <i className="bx bx-arrow-back text-lg" />
                        Back to tenants
                    </Link>

                    <h1 className="text-2xl font-semibold tracking-tight">
                        Register Tenant
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Register a tenant and assign them to a vacant unit.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    {/* Tenant information */}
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
                                        Basic information about the tenant.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-5 p-5 sm:grid-cols-2">
                            {/* Full name */}
                            <div className="sm:col-span-2">
                                <label className={labelClass}>
                                    Full Name <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="text"
                                    value={data.full_name}
                                    onChange={(e) =>
                                        setData('full_name', e.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Enter tenant's full name"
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
                                    Phone Number <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="tel"
                                    value={data.phone}
                                    onChange={(e) =>
                                        setData('phone', e.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="e.g. 0701234567"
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
                                    placeholder="Enter NIN (optional)"
                                />

                                {errors.nin_number && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.nin_number}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Next of kin */}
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
                                        Optional emergency contact information.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-5 p-5 sm:grid-cols-2">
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
                                    placeholder="Enter contact person's name"
                                />

                                {errors.next_of_kin_name && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.next_of_kin_name}
                                    </p>
                                )}
                            </div>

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
                                    placeholder="Enter contact phone number"
                                />

                                {errors.next_of_kin_phone && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.next_of_kin_phone}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Unit and tenancy information */}
                    <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                        <div className="border-b border-[#29485B] px-5 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700/20 text-teal-400">
                                    <i className="bx bx-building-house text-xl" />
                                </div>

                                <div>
                                    <h2 className="font-semibold">
                                        Unit and Tenancy Information
                                    </h2>

                                    <p className="text-xs text-[#A8BBC8]">
                                        Select the unit and record the initial
                                        tenancy details.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-5 p-5 sm:grid-cols-2">
                            {/* Unit selection */}
                            <div className="sm:col-span-2">
                                <label className={labelClass}>
                                    Select Vacant Unit <span className="text-red-400">*</span>
                                </label>

                                <select
                                    value={data.unit_id}
                                    onChange={(e) =>
                                        setData('unit_id', e.target.value)
                                    }
                                    className={inputClass}
                                    required
                                >
                                    <option value="">
                                        Select a vacant unit
                                    </option>

                                    {availableUnits.map((unit) => (
                                        <option key={unit.id} value={unit.id}>
                                            {unit.property?.name ?? 'Property'} —
                                            {' '}Unit {unit.unit_number} —
                                            {' '}UGX {Number(unit.monthly_rent).toLocaleString('en-UG')}
                                            {' '}per month
                                        </option>
                                    ))}
                                </select>

                                {errors.unit_id && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.unit_id}
                                    </p>
                                )}

                                {availableUnits.length === 0 && (
                                    <p className="mt-2 text-sm text-amber-400">
                                        There are currently no vacant units
                                        available for registration.
                                    </p>
                                )}
                            </div>

                            {/* Move-in date */}
                            <div>
                                <label className={labelClass}>
                                    Move-in Date <span className="text-red-400">*</span>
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
                                <label htmlFor="rent_start_date" className={labelClass}>
                                    Agreed Rent Start Date
                                </label>

                                <input
                                    id="rent_start_date"
                                    type="date"
                                    value={data.rent_start_date}
                                    onChange={(e) => setData('rent_start_date', e.target.value)}
                                    className={inputClass}
                                    required
                                />

                                {errors.rent_start_date && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.rent_start_date}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    The date agreed with the landlord when rent coverage begins.
                                </p>
                            </div>

                            {/* Rent duration */}
                            <div>
                                <label htmlFor="rent_months" className={labelClass}>
                                    Rent Duration (Months)
                                </label>

                                <input
                                    id="rent_months"
                                    type="number"
                                    min="1"
                                    max="120"
                                    step="1"
                                    value={data.rent_months}
                                    onChange={(e) => setData('rent_months', e.target.value)}
                                    className={inputClass}
                                    required
                                />

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Enter 1, 2, 3, 6, 12 or any other agreed number of months.
                                </p>

                                {errors.rent_months && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.rent_months}
                                    </p>
                                )}
                            </div>


                            {/* Rent calculation preview */}

                            <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 space-y-4">

                                <h3 className="text-sm font-semibold text-white">
                                    Rent Calculation Summary
                                </h3>

                                {!selectedUnit ? (
                                    <p className="text-sm text-[#A8BBC8]">
                                        Select a unit to see the rent calculation.
                                    </p>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Monthly Rent
                                                </p>

                                                <p className="mt-1 font-semibold text-white">
                                                    UGX {monthlyRent.toLocaleString('en-UG')}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Rent Duration
                                                </p>

                                                <p className="mt-1 font-semibold text-white">
                                                    {rentMonths} {rentMonths === 1 ? 'Month' : 'Months'}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Rent Coverage Starts
                                                </p>

                                                <p className="mt-1 font-semibold text-white">
                                                    {displayDate(data.rent_start_date)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Rent Coverage Ends
                                                </p>

                                                <p className="mt-1 font-semibold text-white">
                                                    {displayDate(rentCoverageEnd)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-xs text-[#A8BBC8]">
                                                    Next Rent Due Date
                                                </p>

                                                <p className="mt-1 font-semibold text-white">
                                                    {displayDate(nextRentDue)}
                                                </p>
                                            </div>

                                        </div>

                                        <div className="border-t border-[#29485B] pt-4">
                                            <p className="text-xs text-[#A8BBC8]">
                                                Total Rent for Selected Period
                                            </p>

                                            <p className="mt-1 text-2xl font-bold text-teal-400">
                                                UGX {totalRent.toLocaleString('en-UG')}
                                            </p>
                                        </div>

                                        <p className="text-xs text-[#A8BBC8]">
                                            This is the calculated rent charge, not confirmation
                                            that payment has been received.
                                        </p>
                                    </>
                                )}
                            </div>

                            {/* Security deposit */}
                            <div>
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
                                    placeholder="0"
                                />

                                {errors.security_deposit && (
                                    <p className="mt-1 text-xs text-red-400">
                                        {errors.security_deposit}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Form actions */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Link
                            href={route('tenants.index')}
                            className="rounded-lg border border-[#29485B] px-5 py-2.5 text-center text-sm font-medium text-[#A8BBC8] transition hover:bg-[#1D3A4D] hover:text-white"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing || availableUnits.length === 0}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <i className="bx bx-loader-alt animate-spin text-lg" />
                                    Registering...
                                </>
                            ) : (
                                <>
                                    <i className="bx bx-check text-lg" />
                                    Register Tenant
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}