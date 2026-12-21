import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        maximumFractionDigits: 0,
    }).format(Number(amount ?? 0));
}

function formatDate(date) {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function StatusBadge({ status }) {
    const styles = {
        active: 'bg-emerald-500/10 text-emerald-400',
        ended: 'bg-slate-500/10 text-slate-400',
        terminated: 'bg-red-500/10 text-red-400',
    };

    return (
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
            styles[status] ?? styles.ended
        }`}>
            {status}
        </span>
    );
}

export default function Show({tenancy, canManage, availableUnits = [], tenancyHistory = [],
}) {

    // Get today's date in YYYY-MM-DD format for the move-out date input

    const today = new Date();
    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    // Initialize the form state for ending the tenancy

    const { data, setData, post, processing, errors } = useForm({
        move_out_date: todayString,
    });

    const {
        data: transferData,
        setData: setTransferData,
        post: postTransfer,
        processing: transferProcessing,
        errors: transferErrors,
    } = useForm({
        unit_id: '',
        move_out_date: todayString,
        move_in_date: todayString,
    });


    const handleTransfer = (event) => {
        event.preventDefault();

        if (!window.confirm('Are you sure you want to transfer this tenant?')) {
            return;
        }

        postTransfer(route('tenancies.transfer', tenancy.id));
    };

    return (
        <AppLayout>
            <Head title={`Tenancy #${tenancy.id}`} />

            <div className="space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">
                {/* Heading */}
                <div>
                    <Link
                        href={route('tenancies.index')}
                        className="inline-flex items-center gap-2 text-sm text-[#A8BBC8] transition hover:text-white"
                    >
                        <i className="bx bx-arrow-back" />
                        Back to tenancies
                    </Link>

                    <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-3">
                                <h1 className="text-2xl font-semibold tracking-tight">
                                    Tenancy #{tenancy.id}
                                </h1>

                                <StatusBadge status={tenancy.status} />
                            </div>

                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                Rental agreement and occupancy record.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Summary cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Monthly Rent</p>

                        <p className="mt-2 text-xl font-semibold">
                            {formatCurrency(tenancy.monthly_rent)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Security Deposit</p>

                        <p className="mt-2 text-xl font-semibold">
                            {formatCurrency(tenancy.security_deposit)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                        <p className="text-sm text-[#A8BBC8]">Move-in Date</p>

                        <p className="mt-2 text-xl font-semibold">
                            {formatDate(tenancy.move_in_date)}
                        </p>
                    </div>
                </div>

                {/* Tenant information */}

                <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">Tenant Information</h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Person associated with this tenancy.
                        </p>
                    </div>

                    <div className="grid gap-6 p-5 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <p className="text-xs text-[#A8BBC8]">Full Name</p>

                            <p className="mt-1 font-medium">
                                {tenancy.tenant?.full_name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Phone Number</p>

                            <p className="mt-1 font-medium">
                                {tenancy.tenant?.phone ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">NIN</p>

                            <p className="mt-1 font-medium">
                                {tenancy.tenant?.nin_number ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Next of Kin</p>

                            <p className="mt-1 font-medium">
                                {tenancy.tenant?.next_of_kin_name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Next of Kin Phone</p>

                            <p className="mt-1 font-medium">
                                {tenancy.tenant?.next_of_kin_phone ?? '—'}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Property and unit information */}

                <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">Property and Unit</h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Location associated with this rental agreement.
                        </p>
                    </div>

                    <div className="grid gap-6 p-5 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <p className="text-xs text-[#A8BBC8]">Property Name</p>

                            <p className="mt-1 font-medium">
                                {tenancy.unit?.property?.name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Property Location</p>

                            <p className="mt-1 font-medium">
                                {tenancy.unit?.property?.location ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Unit Number</p>

                            <p className="mt-1 font-medium">
                                {tenancy.unit?.unit_number ?? '—'}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Tenancy information */}

                <section className="overflow-hidden rounded-xl border border-[#29485B] bg-[#1D3A4D]">
                    <div className="border-b border-[#29485B] px-5 py-4">
                        <h2 className="font-semibold">Tenancy Information</h2>
                    </div>

                    <div className="grid gap-6 p-5 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <p className="text-xs text-[#A8BBC8]">Move-in Date</p>

                            <p className="mt-1 font-medium">
                                {formatDate(tenancy.move_in_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Move-out Date</p>

                            <p className="mt-1 font-medium">
                                {formatDate(tenancy.move_out_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Status</p>

                            <div className="mt-2">
                                <StatusBadge status={tenancy.status} />
                            </div>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Monthly Rent</p>

                            <p className="mt-1 font-medium">
                                {formatCurrency(tenancy.monthly_rent)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Security Deposit</p>

                            <p className="mt-1 font-medium">
                                {formatCurrency(tenancy.security_deposit)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-[#A8BBC8]">Record Created</p>

                            <p className="mt-1 font-medium">
                                {formatDate(tenancy.created_at)}
                            </p>
                        </div>
                    </div>

                    {tenancy.notes && (
                        <div className="border-t border-[#29485B] p-5">
                            <p className="text-xs text-[#A8BBC8]">Notes</p>

                            <p className="mt-2 whitespace-pre-wrap text-sm">
                                {tenancy.notes}
                            </p>
                        </div>
                    )}
                </section>

                {/* Tenancy history */}
                {/* Tenancy History */}
                <div className="mt-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-6">

                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-white">
                            Tenancy History
                        </h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Previous and current units occupied by this tenant.
                        </p>
                    </div>

                    {tenancyHistory.length > 0 ? (
                        <div className="space-y-4">

                            {tenancyHistory.map((record) => (
                                <div
                                    key={record.id}
                                    className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4"
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                                        <div>
                                            <h3 className="font-semibold text-white">
                                                {record.unit?.property?.name ?? 'Property unavailable'}
                                            </h3>

                                            <p className="mt-1 text-sm text-[#A8BBC8]">
                                                Unit {record.unit?.unit_number ?? 'N/A'}
                                            </p>
                                        </div>

                                        <span
                                            className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                                                record.status === 'active'
                                                    ? 'bg-green-500/15 text-green-400'
                                                    : record.status === 'ended'
                                                    ? 'bg-slate-500/15 text-slate-300'
                                                    : 'bg-red-500/15 text-red-400'
                                            }`}
                                        >
                                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                        </span>

                                        <Link
                                            href={route('tenancies.show', record.id)}
                                            className="mt-4 inline-flex text-sm font-medium text-teal-400 hover:text-teal-300"
                                        >
                                            {record.id === tenancy.id
                                                ? 'Viewing this tenancy'
                                                : 'View tenancy details'}
                                        </Link>

                                    </div>

                                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">

                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">
                                                Move-in Date
                                            </p>

                                            <p className="mt-1 text-sm text-white">
                                                {formatDate(record.move_in_date)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">
                                                Move-out Date
                                            </p>

                                            <p className="mt-1 text-sm text-white">
                                                {record.move_out_date
                                                    ? formatDate(record.move_out_date)
                                                    : 'Currently occupying'}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-[#A8BBC8]">
                                                Monthly Rent
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-white">
                                                UGX {Number(record.monthly_rent).toLocaleString()}
                                            </p>
                                        </div>

                                    </div>
                                </div>
                            ))}

                        </div>
                    ) : (
                        <p className="text-sm text-[#A8BBC8]">
                            No tenancy history is available.
                        </p>
                    )}

                </div>

                {/* Transfer tenancy form */}

                {canManage && tenancy.status === 'active' && (
                    <div className="mt-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-6">
                        <h2 className="text-lg font-semibold text-white">
                            Transfer Tenant
                        </h2>

                        <p className="mt-2 text-sm text-[#A8BBC8]">
                            Move this tenant into another vacant unit. The current
                            tenancy will be preserved in the tenancy history.
                        </p>

                        {availableUnits.length > 0 ? (
                            <form
                                onSubmit={handleTransfer}
                                className="mt-5 max-w-md space-y-4"
                            >
                                <div>
                                    <label
                                        htmlFor="transfer_unit_id"
                                        className="mb-2 block text-sm font-medium text-white"
                                    >
                                        Select New Unit
                                    </label>

                                    <select
                                        id="transfer_unit_id"
                                        value={transferData.unit_id}
                                        onChange={(event) =>
                                            setTransferData('unit_id', event.target.value)
                                        }
                                        required
                                        className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                    >
                                        <option value="">Choose a vacant unit</option>

                                        {availableUnits.map((unit) => (
                                            <option key={unit.id} value={unit.id}>
                                                {unit.property?.name} - Unit {unit.unit_number}
                                                {' - UGX '}
                                                {Number(unit.monthly_rent).toLocaleString()}
                                                {' / month'}
                                            </option>
                                        ))}
                                    </select>

                                    {transferErrors.unit_id && (
                                        <p className="mt-1 text-sm text-red-400">
                                            {transferErrors.unit_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="transfer_move_out_date"
                                        className="mb-2 block text-sm font-medium text-white"
                                    >
                                        Move-out Date (Old Unit)
                                    </label>

                                    <input
                                        id="transfer_move_out_date"
                                        type="date"
                                        value={transferData.move_out_date}
                                        min={tenancy.move_in_date}
                                        max={todayString}
                                        onChange={(event) =>
                                            setTransferData('move_out_date', event.target.value)
                                        }
                                        required
                                        className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                    />

                                    {transferErrors.move_out_date && (
                                        <p className="mt-1 text-sm text-red-400">
                                            {transferErrors.move_out_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="transfer_move_in_date"
                                        className="mb-2 block text-sm font-medium text-white"
                                    >
                                        Move-in Date (New Unit)
                                    </label>

                                    <input
                                        id="transfer_move_in_date"
                                        type="date"
                                        value={transferData.move_in_date}
                                        min={transferData.move_out_date}
                                        max={todayString}
                                        onChange={(event) =>
                                            setTransferData('move_in_date', event.target.value)
                                        }
                                        required
                                        className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                    />

                                    {transferErrors.move_in_date && (
                                        <p className="mt-1 text-sm text-red-400">
                                            {transferErrors.move_in_date}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={transferProcessing || !transferData.unit_id}
                                    className="rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {transferProcessing ? 'Transferring...' : 'Transfer Tenant'}
                                </button>
                            </form>
                        ) : (
                            <p className="mt-4 text-sm text-[#A8BBC8]">
                                There are currently no vacant units available for transfer.
                            </p>
                        )}
                    </div>
                )}

                {/* End tenancy form */}

                {canManage && tenancy.status === 'active' && (
                    <div className="mt-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-6">
                        <h2 className="text-lg font-semibold text-white">
                            End Tenancy
                        </h2>

                        <p className="mt-2 text-sm text-[#A8BBC8]">
                            Record the tenant's move-out date. The tenancy will be
                            marked as ended and the unit will become vacant unless
                            it is under maintenance.
                        </p>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();

                                if (!window.confirm('Are you sure you want to end this tenancy?')) {
                                    return;
                                }

                                post(route('tenancies.end', tenancy.id));
                            }}
                            className="mt-5 max-w-md space-y-4"
                        >
                            <div>
                                <label
                                    htmlFor="move_out_date"
                                    className="mb-2 block text-sm font-medium text-white"
                                >
                                    Move-out date
                                </label>

                                <input
                                    id="move_out_date"
                                    type="date"
                                    value={data.move_out_date}
                                    min={tenancy.move_in_date}
                                    max={todayString}
                                    onChange={(event) =>
                                        setData('move_out_date', event.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white"
                                    required
                                />

                                {errors.move_out_date && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.move_out_date}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Ending tenancy...' : 'End Tenancy'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Related tenant record */}
                <div className="flex flex-wrap justify-between gap-3 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5">
                    <div>
                        <h2 className="font-semibold">Tenant Record</h2>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            View the complete tenant profile and their other tenancy records.
                        </p>
                    </div>

                    {tenancy.tenant && (
                        <Link
                            href={route('tenants.show', tenancy.tenant.id)}
                            className="inline-flex items-center gap-2 self-center text-sm font-medium text-teal-400 hover:text-teal-300"
                        >
                            View Tenant
                            <i className="bx bx-right-arrow-alt" />
                        </Link>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}