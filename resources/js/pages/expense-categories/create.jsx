import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/expense-categories');
    };

    return (
        <AppLayout breadcrumbs={[
            { title: 'Expense Categories', href: '/expense-categories' },
            { title: 'Create', href: '/expense-categories/create' },
        ]}>
            <Head title="Create Expense Category" />

            <div className="min-h-screen bg-[#142B3B] p-4 text-[#F8FAFC] sm:p-6">
                <div className="mx-auto max-w-3xl space-y-6">

                    <div>
                        <h1 className="text-2xl font-bold">
                            Create Expense Category
                        </h1>

                        <p className="mt-1 text-sm text-[#A8BBC8]">
                            Add a category to organize your organization's expenses.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:p-7"
                    >
                        {/* Category Name */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Category Name <span className="text-red-400">*</span>
                            </label>

                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="e.g. Repairs and Maintenance"
                                className="w-full rounded-lg border border-[#365D73] bg-[#142B3B] px-4 py-3 text-white outline-none focus:border-[#0F766E]"
                            />

                            {errors.name && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Description
                            </label>

                            <textarea
                                rows="4"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Briefly describe what expenses belong to this category..."
                                className="w-full rounded-lg border border-[#365D73] bg-[#142B3B] px-4 py-3 text-white outline-none focus:border-[#0F766E]"
                            />

                            {errors.description && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#29485B] pt-5 sm:flex-row">
                            <Link
                                href="/expense-categories"
                                className="rounded-lg border border-[#365D73] px-5 py-3 text-center text-sm font-semibold text-[#A8BBC8] transition hover:bg-[#29485B]"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0D9488] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Saving...' : 'Save Category'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}