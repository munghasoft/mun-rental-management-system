
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create({ meters }) {
    // Section 1: Meter reading form data.
    const { data, setData, post, processing, errors } = useForm({
        meter_id: '',
        current_reading: '',
        reading_date: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    // Section 2: Identify the selected meter.
    const selectedMeter = meters.find(
        (meter) => String(meter.id) === String(data.meter_id)
    );

    // Determine how the selected meter calculates consumption.
    const readingMethod = selectedMeter?.meter_type === 'water'
        ? 'increasing'
        : (selectedMeter?.reading_method || 'decreasing');

    const isDecreasingMeter = readingMethod === 'decreasing';

    // Section 3: Form instructions based on the meter type.
    const readingLabel = isDecreasingMeter
        ? 'Remaining Electricity Units'
        : 'Current Meter Reading';

    const readingPlaceholder = isDecreasingMeter
        ? 'Enter remaining units displayed on the meter'
        : 'Enter current meter reading';

    const readingHelp = isDecreasingMeter
        ? 'Enter the remaining electricity units displayed by the prepaid meter. Consumption is calculated from the decrease since the previous reading.'
        : 'Enter the cumulative reading displayed on the meter. Consumption is calculated from the increase since the previous reading.';

    // Section 4: Submit the reading.
    const submit = (e) => {
        e.preventDefault();

        post(route('meter-readings.store'));
    };

    return (
        <AppLayout>
            <Head title="Record Meter Reading" />

            <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">

                {/* Page Heading */}
                <div>
                    <Link
                        href={route('meter-readings.index')}
                        className="mb-3 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white"
                    >
                        <i className="bx bx-arrow-back"></i>
                        Back to Meter Readings
                    </Link>

                    <h1 className="text-2xl font-bold text-white">
                        Record Meter Reading
                    </h1>

                    <p className="mt-1 text-sm text-gray-400">
                        Enter the current reading. Consumption and charges will be calculated automatically.
                    </p>
                </div>

                {/* Reading Form */}
                <form
                    onSubmit={submit}
                    className="space-y-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:p-6"
                >

                    {/* Meter Selection */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-white">
                            Select Meter *
                        </label>

                        <select
                            value={data.meter_id}
                            onChange={(e) => {
                                setData('meter_id', e.target.value);
                                setData('current_reading', '');
                            }}
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-white focus:border-teal-500 focus:outline-none"
                            required
                        >
                            <option value="">Select a meter</option>

                            {meters.map((meter) => (
                                <option key={meter.id} value={meter.id}>
                                    {meter.meter_number} - {meter.meter_type} - {meter.property?.name}
                                    {meter.unit ? ` (${meter.unit.unit_number})` : ''}
                                </option>
                            ))}
                        </select>

                        {errors.meter_id && (
                            <p className="mt-1 text-sm text-red-400">
                                {errors.meter_id}
                            </p>
                        )}
                    </div>

                    {/* Selected Meter Information */}
                    {selectedMeter && (
                        <div className="rounded-lg border border-[#29485B] bg-[#142B3B] p-4">
                            <h3 className="mb-3 font-semibold text-white">
                                Selected Meter
                            </h3>

                            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                <div>
                                    <p className="text-gray-400">Property</p>
                                    <p className="text-white">
                                        {selectedMeter.property?.name || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-400">Meter type</p>
                                    <p className="capitalize text-white">
                                        {selectedMeter.meter_type}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-400">Meter scope</p>
                                    <p className="capitalize text-white">
                                        {selectedMeter.meter_scope}
                                    </p>
                                </div>

                                {/* Previous Reading Information */}
                                <div>
                                    <p className="text-gray-400">Previous Reading</p>

                                    <p className="text-white">
                                        {selectedMeter.latest_reading_value !== null &&
                                        selectedMeter.latest_reading_value !== undefined
                                            ? Number(selectedMeter.latest_reading_value).toLocaleString()
                                            : 'No previous reading'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-400">Previous Reading Date</p>

                                    <p className="text-white">
                                        {selectedMeter.latest_reading_date
                                            ? selectedMeter.latest_reading_date.slice(0, 10)
                                            : 'Not yet recorded'}
                                    </p>
                                </div>

                                {selectedMeter.unit && (
                                    <div>
                                        <p className="text-gray-400">Unit</p>
                                        <p className="text-white">
                                            {selectedMeter.unit.unit_number}
                                        </p>
                                    </div>
                                )}

                                {selectedMeter.meter_type === 'electricity' && (
                                    <div>
                                        <p className="text-gray-400">
                                            Reading method
                                        </p>
                                        <p className="text-white">
                                            {isDecreasingMeter
                                                ? 'Prepaid - decreasing'
                                                : 'Conventional - increasing'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Current Meter Reading */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-white">
                            {readingLabel} *
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="0.001"
                            value={data.current_reading}
                            onChange={(e) => setData('current_reading', e.target.value)}
                            placeholder={readingPlaceholder}
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-white placeholder-gray-500 focus:border-teal-500 focus:outline-none"
                            required
                        />

                        <p className="mt-2 text-xs leading-relaxed text-gray-400">
                            {readingHelp}
                        </p>

                        {errors.current_reading && (
                            <p className="mt-1 text-sm text-red-400">
                                {errors.current_reading}
                            </p>
                        )}
                    </div>

                    {/* Reading Date */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-white">
                            Reading Date *
                        </label>

                        <input
                            type="date"
                            value={data.reading_date}
                            onChange={(e) => setData('reading_date', e.target.value)}
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-white focus:border-teal-500 focus:outline-none"
                            required
                        />

                        {errors.reading_date && (
                            <p className="mt-1 text-sm text-red-400">
                                {errors.reading_date}
                            </p>
                        )}
                    </div>

                    {/* Additional Notes */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-white">
                            Notes
                        </label>

                        <textarea
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            rows="3"
                            placeholder="Optional notes about this reading"
                            className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-3 text-white placeholder-gray-500 focus:border-teal-500 focus:outline-none"
                        />

                        {errors.notes && (
                            <p className="mt-1 text-sm text-red-400">
                                {errors.notes}
                            </p>
                        )}
                    </div>

                    {/* Form Actions */}
                    <div className="flex flex-col-reverse gap-3 border-t border-[#29485B] pt-5 sm:flex-row sm:justify-end">
                        <Link
                            href={route('meter-readings.index')}
                            className="rounded-lg border border-[#29485B] px-5 py-2.5 text-center text-sm font-medium text-gray-300 hover:bg-[#142B3B]"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing || meters.length === 0}
                            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Saving...' : 'Record Reading'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
