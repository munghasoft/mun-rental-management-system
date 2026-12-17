import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

const breadcrumbs = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard() {

    return (
        <AppLayout breadcrumbs={breadcrumbs}>

            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">

                {/* Page heading */}

                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Dashboard Overview
                    </h1>

                    <p className="mt-1 text-sm text-slate-400">
                        Welcome back. Here is an overview of your rental business.
                    </p>
                </div>

                {/* Summary cards */}
                
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    <div className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-400">
                                Total Properties
                            </p>

                            <i className="bx bx-buildings text-2xl text-teal-400" />
                        </div>

                        <h2 className="mt-4 text-3xl font-bold text-white">
                            —
                        </h2>

                        <p className="mt-1 text-xs text-slate-400">
                            Properties managed
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-400">
                                Total Units
                            </p>

                            <i className="bx bx-door-open text-2xl text-teal-400" />
                        </div>

                        <h2 className="mt-4 text-3xl font-bold text-white">
                            —
                        </h2>

                        <p className="mt-1 text-xs text-slate-400">
                            Rental units
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-400">
                                Active Tenants
                            </p>

                            <i className="bx bx-group text-2xl text-teal-400" />
                        </div>

                        <h2 className="mt-4 text-3xl font-bold text-white">
                            —
                        </h2>

                        <p className="mt-1 text-xs text-slate-400">
                            Currently registered
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-400">
                                Rent Collected
                            </p>

                            <i className="bx bx-wallet text-2xl text-teal-400" />
                        </div>

                        <h2 className="mt-4 text-3xl font-bold text-white">
                            —
                        </h2>

                        <p className="mt-1 text-xs text-slate-400">
                            This month
                        </p>
                    </div>

                </div>

                {/* Financial overview */}
                <section>
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold text-white">
                            Financial Overview
                        </h2>

                        <p className="text-sm text-slate-400">
                            A summary of your rental income and expenses.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <div className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                            <p className="text-sm text-slate-400">
                                Expected Rent
                            </p>

                            <h3 className="mt-3 text-2xl font-bold text-white">
                                —
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                            <p className="text-sm text-slate-400">
                                Collected Rent
                            </p>

                            <h3 className="mt-3 text-2xl font-bold text-white">
                                —
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                            <p className="text-sm text-slate-400">
                                Outstanding Rent
                            </p>

                            <h3 className="mt-3 text-2xl font-bold text-white">
                                —
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                            <p className="text-sm text-slate-400">
                                Total Expenses
                            </p>

                            <h3 className="mt-3 text-2xl font-bold text-white">
                                —
                            </h3>
                        </div>

                    </div>
                </section>

                {/* Lower dashboard sections */}
                <div className="grid gap-6 xl:grid-cols-2">

                    {/* Recent payments */}
                    <section className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                        <div className="mb-5">
                            <h2 className="text-lg font-semibold text-white">
                                Recent Payments
                            </h2>

                            <p className="mt-1 text-sm text-slate-400">
                                The latest rent payments received.
                            </p>
                        </div>

                        <div className="flex min-h-40 items-center justify-center">
                            <p className="text-sm text-slate-400">
                                No payment information available yet.
                            </p>
                        </div>
                    </section>

                    {/* Upcoming rent */}
                    <section className="rounded-xl border border-[#294657] bg-[#1D3A4D] p-5">
                        <div className="mb-5">
                            <h2 className="text-lg font-semibold text-white">
                                Upcoming Rent
                            </h2>

                            <p className="mt-1 text-sm text-slate-400">
                                Tenants with upcoming rent deadlines.
                            </p>
                        </div>

                        <div className="flex min-h-40 items-center justify-center">
                            <p className="text-sm text-slate-400">
                                No upcoming rent information available yet.
                            </p>
                        </div>
                    </section>

                </div>

            </div>
        </AppLayout>
    );
}