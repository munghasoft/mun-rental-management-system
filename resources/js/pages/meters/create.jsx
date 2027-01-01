import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create({ properties, units }) {
    const { data, setData, post, processing, errors } = useForm({
        property_id: '',
        meter_number: '',
        meter_type: 'water',
        meter_scope: 'property',
        reading_method: 'decreasing',
        unit_id: '',
        installation_date: '',
        notes: '',
    });

    // Only show units belonging to the selected property.
    const filteredUnits = units.filter(
        (unit) => String(unit.property_id) === String(data.property_id)
    );

    const handlePropertyChange = (propertyId) => {
        setData((previousData) => ({
            ...previousData,
            property_id: propertyId,
            unit_id: '',
        }));
    };

    const handleScopeChange = (scope) => {
        setData((previousData) => ({
            ...previousData,
            meter_scope: scope,
            unit_id: scope === 'property' ? '' : previousData.unit_id,
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('meters.store'));
    };

    return (
        <AppLayout>
            <Head title="Register Meter" />

            <div className="space-y-6 p-4 sm:p-6">
                <div>
                    <Link
                        href={route('meters.index')}
                        className="mb-3 inline-flex items-center text-sm text-teal-400 hover:text-teal-300"
                    >
                        <i className="bx bx-arrow-back mr-2"></i>
                        Back to Meters
                    </Link>

                    <h1 className="text-2xl font-bold text-white">
                        Register Meter
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Add a water or electricity meter to a property or unit.
                    </p>
                </div>

                <form onSubmit={submit}>
                    <div className="max-w-3xl space-y-6 rounded-xl border border-[#29485B] bg-[#1D3A4D] p-5 sm:p-6">

                        {/* Property */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Property <span className="text-red-400">*</span>
                            </label>

                            <select
                                value={data.property_id}
                                onChange={(e) => handlePropertyChange(e.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500"
                                required
                            >
                                <option value="">Select property</option>

                                {properties.map((property) => (
                                    <option key={property.id} value={property.id}>
                                        {property.name}
                                    </option>
                                ))}
                            </select>

                            {errors.property_id && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.property_id}
                                </p>
                            )}
                        </div>

                        {/* Meter number */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Meter Number <span className="text-red-400">*</span>
                            </label>

                            <input
                                type="text"
                                value={data.meter_number}
                                onChange={(e) => setData('meter_number', e.target.value)}
                                placeholder="Enter meter number"
                                maxLength={100}
                                required
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white placeholder-[#8298A8] focus:border-teal-500 focus:ring-teal-500"
                            />

                            {errors.meter_number && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.meter_number}
                                </p>
                            )}
                        </div>

                        {/* Meter type */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Meter Type <span className="text-red-400">*</span>
                            </label>

                            <select
                                value={data.meter_type}
                                onChange={(e) => {
                                    const meterType = e.target.value;

                                    setData((previousData) => ({
                                        ...previousData,
                                        meter_type: meterType,
                                        reading_method:
                                            meterType === 'water' ? 'increasing' : 'decreasing',
                                    }));
                                }}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500"
                            >
                                <option value="water">Water</option>
                                <option value="electricity">Electricity</option>
                            </select>

                            {errors.meter_type && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.meter_type}
                                </p>
                            )}
                        </div>

                        {/* Electricity Reading Method */}
                        {data.meter_type === 'electricity' && (
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Electricity Reading Method
                                    <span className="text-red-400"> *</span>
                                </label>

                                <select
                                    value={data.reading_method}
                                    onChange={(e) =>
                                        setData('reading_method', e.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500"
                                    required
                                >
                                    <option value="decreasing">
                                        Prepaid — Remaining Units Decrease
                                    </option>

                                    <option value="increasing">
                                        Conventional — Meter Readings Increase
                                    </option>
                                </select>

                                {errors.reading_method && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.reading_method}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-[#A8BBC8]">
                                    Select how this electricity meter displays its readings.
                                </p>
                            </div>
                        )}

                        {/* Meter scope */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Meter Assignment <span className="text-red-400">*</span>
                            </label>

                            <select
                                value={data.meter_scope}
                                onChange={(e) => handleScopeChange(e.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500"
                            >
                                <option value="property">Entire Property</option>
                                <option value="unit">Individual Unit</option>
                            </select>

                            {errors.meter_scope && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.meter_scope}
                                </p>
                            )}
                        </div>

                        {/* Unit selection */}
                        {data.meter_scope === 'unit' && (
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Select Unit <span className="text-red-400">*</span>
                                </label>

                                <select
                                    value={data.unit_id}
                                    onChange={(e) => setData('unit_id', e.target.value)}
                                    disabled={!data.property_id}
                                    required
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500 disabled:opacity-50"
                                >
                                    <option value="">
                                        {!data.property_id
                                            ? 'Select a property first'
                                            : 'Select unit'}
                                    </option>

                                    {filteredUnits.map((unit) => (
                                        <option key={unit.id} value={unit.id}>
                                            {unit.unit_number}
                                        </option>
                                    ))}
                                </select>

                                {data.property_id && filteredUnits.length === 0 && (
                                    <p className="mt-1 text-sm text-yellow-400">
                                        No units are registered under this property.
                                    </p>
                                )}

                                {errors.unit_id && (
                                    <p className="mt-1 text-sm text-red-400">
                                        {errors.unit_id}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Installation date */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Installation Date
                            </label>

                            <input
                                type="date"
                                value={data.installation_date}
                                onChange={(e) => setData('installation_date', e.target.value)}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500"
                            />

                            {errors.installation_date && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.installation_date}
                                </p>
                            )}
                        </div>

                        {/* Notes */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Notes
                            </label>

                            <textarea
                                rows="3"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="Additional information about this meter..."
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white placeholder-[#8298A8] focus:border-teal-500 focus:ring-teal-500"
                            />

                            {errors.notes && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.notes}
                                </p>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col-reverse gap-3 border-t border-[#29485B] pt-5 sm:flex-row sm:justify-end">
                            <Link
                                href={route('meters.index')}
                                className="rounded-lg border border-[#456176] px-5 py-2.5 text-center text-sm font-medium text-[#A8BBC8] transition hover:bg-[#25465A]"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Registering...' : 'Register Meter'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
