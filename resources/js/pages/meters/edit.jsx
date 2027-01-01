import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ meter, properties, units, canChangeConfiguration }) {
    const { data, setData, put, processing, errors } = useForm({
        property_id: String(meter.property_id || ''),
        meter_number: meter.meter_number || '',
        meter_type: meter.meter_type || 'water',
        meter_scope: meter.meter_scope || 'property',
        reading_method: meter.reading_method || (
            meter.meter_type === 'water' ? 'increasing' : 'decreasing'
        ),
        unit_id: meter.unit_id ? String(meter.unit_id) : '',
        status: meter.status || 'active',
        installation_date: meter.installation_date
            ? String(meter.installation_date).slice(0, 10)
            : '',
        notes: meter.notes || '',
    });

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
        put(route('meters.update', meter.id));
    };

    return (
        <AppLayout>
            <Head title={`Edit Meter - ${meter.meter_number}`} />

            <div className="space-y-6 p-4 sm:p-6">
                <div>
                    <Link
                        href={route('meters.show', meter.id)}
                        className="mb-3 inline-flex items-center text-sm text-teal-400 hover:text-teal-300"
                    >
                        <i className="bx bx-arrow-back mr-2"></i>
                        Back to Meter
                    </Link>

                    <h1 className="text-2xl font-bold text-white">
                        Edit Meter
                    </h1>

                    <p className="mt-1 text-sm text-[#A8BBC8]">
                        Update the information for meter {meter.meter_number}.
                    </p>
                </div>

                {!canChangeConfiguration && (
                    <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4">
                        <div className="flex items-start gap-3">
                            <i className="bx bx-info-circle text-xl text-yellow-400"></i>
                            <div>
                                <h3 className="font-semibold text-yellow-300">
                                    Meter configuration is protected
                                </h3>
                                <p className="mt-1 text-sm text-yellow-200/80">
                                    This meter already has reading records.
                                    Its property, unit assignment, meter type
                                    and meter scope cannot be changed because
                                    they affect historical records.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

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
                                disabled={!canChangeConfiguration}
                                required
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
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
                                maxLength={100}
                                required
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500"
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
                                disabled={!canChangeConfiguration}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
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
                                    disabled={!canChangeConfiguration}
                                    required
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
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
                                disabled={!canChangeConfiguration}
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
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

                        {/* Unit */}
                        {data.meter_scope === 'unit' && (
                            <div>
                                <label className="mb-2 block text-sm font-medium text-white">
                                    Select Unit <span className="text-red-400">*</span>
                                </label>

                                <select
                                    value={data.unit_id}
                                    onChange={(e) => setData('unit_id', e.target.value)}
                                    disabled={!canChangeConfiguration || !data.property_id}
                                    required
                                    className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <option value="">Select unit</option>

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

                        {/* Status */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-white">
                                Meter Status <span className="text-red-400">*</span>
                            </label>

                            <select
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                required
                                className="w-full rounded-lg border border-[#29485B] bg-[#142B3B] px-3 py-2.5 text-white focus:border-teal-500 focus:ring-teal-500"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="replaced">Replaced</option>
                            </select>

                            {errors.status && (
                                <p className="mt-1 text-sm text-red-400">
                                    {errors.status}
                                </p>
                            )}
                        </div>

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
                                href={route('meters.show', meter.id)}
                                className="rounded-lg border border-[#456176] px-5 py-2.5 text-center text-sm font-medium text-[#A8BBC8] transition hover:bg-[#25465A]"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
