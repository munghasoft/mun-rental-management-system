
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

// Edit an existing meter reading
export default function Edit({ reading }) {
    // Form state
    const { data, setData, put, processing, errors } = useForm({
        current_reading: reading.current_reading ?? '',
        reading_date: reading.reading_date
            ? String(reading.reading_date).slice(0, 10)
            : '',
        notes: reading.notes || '',
    });

    // Meter information
    const meter = reading.meter;

    // Determine the meter reading method
    const readingMethod =
        meter?.meter_type === 'water'
            ? 'increasing'
            : meter?.reading_method || 'decreasing';

    const isDecreasing = readingMethod === 'decreasing';

    // Format reading values
    const formatReading = (value) =>
        Number(value || 0).toLocaleString('en-UG', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 3,
        });

    // Submit the corrected reading
    const handleSubmit = (e) => {
        e.preventDefault();

        put(route('meter-readings.update', reading.id));
    };

    return (
        <AppLayout>
            <Head title={`Edit Reading - ${meter?.meter_number || ''}`} />

            <div className="space-y-6 p-4 sm:p-6">

                {/* Page heading */}
                <div>
                    <Link
                        href={route('meter-readings.index')}
                        className="mb-3 inline-flex items-center text-sm text-teal-400 hover:text-teal-300"
                    >
                        <i className="bx bx-arrow-back mr-2"></i>
                        Back to Meter Readings
                    </Link>

                    <h1 className="text-2xl font-bold text-white">
                        Edit Meter Reading
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Correct the recorded meter reading information.
                    </p>
                </div>

                {/* Reading form */}
                <form
                    onSubmit={handleSubmit}
                    className="max-w-3xl space-y-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:p-6"
                >

                    {/* Meter information */}
                    <div>
                        <h2 className="mb-4 font-semibold text-white">
                            Meter Information
                        </h2>

                        <div className="grid grid-cols-1 gap-4 rounded-lg border border-[#29485B] bg-[#142B3B] p-4 sm:grid-cols-2">

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Meter Number
                                </p>
                                <p className="mt-1 font-medium text-white">
                                    {meter?.meter_number || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Meter Type
                                </p>
                                <p className="mt-1 font-medium capitalize text-white">
                                    {meter?.meter_type || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Property
                                </p>
                                <p className="mt-1 font-medium text-white">
                                    {meter?.property?.name || '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Assigned Unit
                                </p>
                                <p className="mt-1 font-medium text-white">
                                    {meter?.unit?.unit_number || 'Not assigned'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Reading Method
                                </p>
                                <p className="mt-1 font-medium text-white">
                                    {isDecreasing
                                        ? 'Prepaid - decreasing'
                                        : 'Conventional - increasing'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-[#A8BBC8]">
                                    Previous Reading
                                </p>
                                <p className="mt-1 font-medium text-white">
                                    {formatReading(reading.previous_reading)}
                                </p>
                            </div>
                        </div>

                        <p className="mt-2 text-xs text-[#A8BBC8]">
                            The meter assignment cannot be changed when editing a reading.
                        </p>
                    </div>

                    {/* Reading correction fields */}
                    <div className="space-y-4">
                        <h2 className="font-semibold text-white">
                            Reading Details
                        </h2>

                        {/* Current reading */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                {isDecreasing
                                    ? 'Remaining Electricity Units'
                                    : 'Current Meter Reading'}
                            </label>

                            <input
                                type="number"
                                step="0.001"
                                min="0"
                                value={data.current_reading}
                                onChange={(e) =>
                                    setData('current_reading', e.target.value)
                                }
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                                required
                            />

                            {errors.current_reading && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.current_reading}
                                </p>
                            )}

                            <p className="mt-1 text-xs text-[#A8BBC8]">
                                {isDecreasing
                                    ? 'Enter the corrected remaining units displayed on the prepaid electricity meter.'
                                    : 'Enter the corrected cumulative meter reading.'}
                            </p>
                        </div>

                        {/* Reading date */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Reading Date
                            </label>

                            <input
                                type="date"
                                value={data.reading_date}
                                onChange={(e) =>
                                    setData('reading_date', e.target.value)
                                }
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                                required
                            />

                            {errors.reading_date && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.reading_date}
                                </p>
                            )}
                        </div>

                        {/* Notes */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Notes
                            </label>

                            <textarea
                                rows="4"
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                placeholder="Enter any additional information..."
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-4 py-3 text-white focus:border-teal-500 focus:outline-none"
                            />

                            {errors.notes && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.notes}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Form actions */}
                    <div className="flex flex-col-reverse gap-3 border-t border-[#29485B] pt-5 sm:flex-row sm:justify-end">
                        <Link
                            href={route('meter-readings.index')}
                            className="rounded-lg border border-[#29485B] px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-[#142B3B]"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Updating...' : 'Update Reading'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
