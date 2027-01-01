<?php

namespace App\Http\Controllers;

use App\Models\Meter;
use App\Models\MeterReading;
use App\Models\Organization;
use App\Models\Unit;
use App\Models\PropertyUtilityRate;
use App\Models\MeterReadingAllocation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class MeterReadingController extends Controller
{
    /**
     * Get the current organization.
     */
    private function currentOrganization(Request $request): Organization
    {
        $organization = $request->attributes->get('currentOrganization');

        abort_unless($organization instanceof Organization, 403);

        return $organization;
    }

    /**
     * Get the user's role in the current organization.
     */
    private function currentRole(Request $request): string
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        return (string) $user->organizations()
            ->whereKey($this->currentOrganization($request)->id)
            ->wherePivot('status', 'active')
            ->value('organization_user.role');
    }

    /**
     * Restrict access according to organization role.
     */
    private function authorizeRole(Request $request, array $roles): void
    {
        abort_unless(
            in_array($this->currentRole($request), $roles, true),
            403
        );
    }

    /**
     * Get organization-owned meters.
     */
    private function metersQuery(Request $request)
    {
        return Meter::query()
            ->where('organization_id', $this->currentOrganization($request)->id);
    }

    /**
     * Get organization-owned meter readings.
     */
    private function readingsQuery(Request $request)
    {
        return MeterReading::query()
            ->where('organization_id', $this->currentOrganization($request)->id);
    }

    /**
     * Display meter readings.
     */
   
    public function index(Request $request): Response
    {
        // Section 1: Check user permissions.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Section 2: Validate and collect filter values.
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'meter_type' => ['nullable', 'in:water,electricity'],
            'property_id' => ['nullable', 'integer'],
            'billing_month' => ['nullable', 'integer', 'between:1,12'],
            'billing_year' => ['nullable', 'integer', 'between:2000,2100'],
        ]);

        // Section 3: Start with organization-scoped meter readings.
        $query = $this->readingsQuery($request)
            ->with([
                'meter.property',
                'meter.unit',
                'recorder',
            ]);

        // Filter by meter number or property name.
        if (! empty($filters['search'])) {
            $search = $filters['search'];

            $query->whereHas('meter', function ($meterQuery) use ($search) {
                $meterQuery->where('meter_number', 'like', "%{$search}%")
                    ->orWhereHas('property', function ($propertyQuery) use ($search) {
                        $propertyQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        // Filter by utility type.
        if (! empty($filters['meter_type'])) {
            $query->whereHas('meter', function ($meterQuery) use ($filters) {
                $meterQuery->where('meter_type', $filters['meter_type']);
            });
        }

        // Filter by property.
        if (! empty($filters['property_id'])) {
            $query->whereHas('meter', function ($meterQuery) use ($filters) {
                $meterQuery->where('property_id', $filters['property_id']);
            });
        }

        // Filter by billing month.
        if (! empty($filters['billing_month'])) {
            $query->where('billing_month', $filters['billing_month']);
        }

        // Filter by billing year.
        if (! empty($filters['billing_year'])) {
            $query->where('billing_year', $filters['billing_year']);
        }

        // Section 4: Retrieve filtered readings with pagination.
        $readings = $query
            ->orderByDesc('reading_date')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        // Section 5: Retrieve properties for the filter dropdown.
        $properties = $this->currentOrganization($request)
            ->properties()
            ->orderBy('name')
            ->get(['id', 'name']);

        // Section 6: Return data to the reading history page.
        return Inertia::render('meter-readings/index', [
            'readings' => $readings,
            'filters' => $filters,
            'properties' => $properties,
        ]);
    }


    /**
    * Show the meter reading registration form.
    */
    
    public function create(Request $request): Response
    {
        // Section 1: Check user permissions.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Section 2: Retrieve active meters and their latest reading details.
        $meters = $this->metersQuery($request)
            ->where('status', 'active')
            ->with(['property', 'unit'])

            // Retrieve the latest recorded meter value.
            ->addSelect([
                'latest_reading_value' => MeterReading::query()
                    ->select('current_reading')
                    ->whereColumn('meter_readings.meter_id', 'meters.id')
                    ->whereColumn('meter_readings.organization_id', 'meters.organization_id')
                    ->orderByDesc('reading_date')
                    ->orderByDesc('id')
                    ->limit(1),

                // Retrieve the date of the latest reading.
                'latest_reading_date' => MeterReading::query()
                    ->select('reading_date')
                    ->whereColumn('meter_readings.meter_id', 'meters.id')
                    ->whereColumn('meter_readings.organization_id', 'meters.organization_id')
                    ->orderByDesc('reading_date')
                    ->orderByDesc('id')
                    ->limit(1),
            ])

            ->orderBy('meter_number')
            ->get();

        // Section 3: Display the reading registration form.
        return Inertia::render('meter-readings/create', [
            'meters' => $meters,
        ]);
    }


    /**
     * Store a new meter reading.
     */
   
    public function store(Request $request): RedirectResponse
    {
        // Section 1: Check user permissions.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Section 2: Validate submitted reading details.
        $validated = $request->validate([
            'meter_id' => ['required', 'integer'],
            'current_reading' => ['required', 'numeric', 'min:0'],
            'reading_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);

        // Section 3: Save the reading inside a database transaction.
        $reading = DB::transaction(function () use ($request, $validated) {

            // Retrieve an active meter belonging to the current organization.
            $meter = $this->metersQuery($request)
                ->whereKey($validated['meter_id'])
                ->where('status', 'active')
                ->lockForUpdate()
                ->firstOrFail();

            // Section 4: Determine how this meter records readings.
            // Water meters always increase.
            // Electricity meters use their configured method.
            // Existing electricity meters without a method default to decreasing.
            $readingMethod = $meter->meter_type === 'water'
                ? 'increasing'
                : ($meter->reading_method ?? 'decreasing');

            // Retrieve the latest reading for this meter.
            $previousReadingRecord = $this->readingsQuery($request)
                ->where('meter_id', $meter->id)
                ->orderByDesc('reading_date')
                ->orderByDesc('id')
                ->lockForUpdate()
                ->first();

            // Section 5: Prevent readings from being entered out of chronological order.
            if (
                $previousReadingRecord &&
                $previousReadingRecord->reading_date->toDateString() >= $validated['reading_date']
            ) {
                throw ValidationException::withMessages([
                    'reading_date' => 'The reading date must be later than the previous meter reading.',
                ]);
            }

            $currentReading = (float) $validated['current_reading'];

            // Identify whether this is the first reading for the meter.
            $isOpeningReading = ! $previousReadingRecord;

            // Section 6: Establish the previous reading.
            // The first reading becomes the opening baseline.
            // It must not generate consumption or a charge.
            $previousReading = $isOpeningReading
                ? $currentReading
                : (float) $previousReadingRecord->current_reading;

            // Section 7: Calculate consumption according to the meter method.
            if ($isOpeningReading) {
                $unitsConsumed = 0;
            } elseif ($readingMethod === 'decreasing') {

                // Prepaid electricity: remaining units should decrease.
                if ($currentReading > $previousReading) {
                    throw ValidationException::withMessages([
                        'current_reading' => 'For a decreasing meter, the current reading cannot be higher than the previous reading.',
                    ]);
                }

                $unitsConsumed = round(
                    $previousReading - $currentReading,
                    3
                );

            } else {

                // Conventional electricity and water: readings should increase.
                if ($currentReading < $previousReading) {
                    throw ValidationException::withMessages([
                        'current_reading' => 'For an increasing meter, the current reading cannot be lower than the previous reading.',
                    ]);
                }

                $unitsConsumed = round(
                    $currentReading - $previousReading,
                    3
                );
            }

            // Section 8: Find the applicable active per-unit utility rate.
            $utilityRate = PropertyUtilityRate::query()
                ->where('organization_id', $this->currentOrganization($request)->id)
                ->where('property_id', $meter->property_id)
                ->where('utility_type', $meter->meter_type)
                ->where('charging_method', 'per_unit')
                ->where('is_active', true)
                ->whereDate('effective_from', '<=', $validated['reading_date'])
                ->where(function ($query) use ($validated) {
                    $query->whereNull('effective_until')
                        ->orWhereDate('effective_until', '>=', $validated['reading_date']);
                })
                ->orderByDesc('effective_from')
                ->first();

            /* An opening baseline does not require a rate because it has no charge.
            // All subsequent readings must have an applicable rate.
            if (! $utilityRate && ! $isOpeningReading) {
                throw ValidationException::withMessages([
                    'meter_id' => 'No active per-unit utility rate is configured for this meter on the selected reading date.',
                ]);
            } */

            // Section 9: Calculate the charge.
            $ratePerUnit = $utilityRate
                ? (float) $utilityRate->rate
                : 0;

            $totalCharge = round(
                $unitsConsumed * $ratePerUnit,
                2
            );

            // Convert the reading date to obtain its billing month and year.
            $readingDate = \Illuminate\Support\Carbon::parse(
                $validated['reading_date']
            );

            // Create a new reading instance.
            $meterReading = new MeterReading();

            // Assign organization ID directly from the authenticated organization context.
            // This avoids accepting organization_id through mass assignment.
            $meterReading->organization_id = $this->currentOrganization($request)->id;

            // Fill the remaining validated reading details.
            $meterReading->fill([
                'meter_id' => $meter->id,
                'recorded_by' => $request->user()->id,
                'previous_reading' => $previousReading,
                'current_reading' => $currentReading,
                'units_consumed' => $unitsConsumed,
                'rate_per_unit' => $ratePerUnit,
                'total_charge' => $totalCharge,
                'reading_date' => $validated['reading_date'],
                'billing_month' => $readingDate->month,
                'billing_year' => $readingDate->year,
                'notes' => $validated['notes'] ?? null,
            ]);

            // Save the reading to the database.
            $meterReading->save();

            return $meterReading;
        });

        // Section 11: Redirect to the newly created reading.
        return Redirect::route('meter-readings.show', $reading->id)
            ->with('success', 'Meter reading recorded successfully.');
    }



    /**
    * Display a meter reading.
    */
    public function show(Request $request, MeterReading $meterReading): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $reading = $this->readingsQuery($request)
            ->with([
                'meter.property',
                'meter.unit',
                'recorder',
                'allocations.unit',
                'propertyUtilityBillReadings.propertyUtilityBill',
            ])
            ->whereKey($meterReading->id)
            ->firstOrFail();

        return Inertia::render('meter-readings/show', [
            'reading' => $reading,
        ]);
    }


    // Display the form for editing a meter reading
    public function edit(Request $request, int $meterReading): Response
    {
        // Only authorized organization roles can edit meter readings
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Retrieve the reading within the current organization's scope
        $reading = $this->readingsQuery($request)
            ->with([
                'meter.property',
                'meter.unit',
                'recorder',
            ])
            ->findOrFail($meterReading);

        // Prevent editing readings already linked to utility bills
        if ($reading->propertyUtilityBillReadings()->exists()) {
            abort(403, 'This reading cannot be edited because it is already linked to a utility bill.');
        }

        // Load the reading and its meter details into the edit page
        return Inertia::render('meter-readings/edit', [
            'reading' => $reading,
        ]);
    }


    /**
     * Update an existing meter reading.
     */
    public function update(Request $request, int $meterReading): RedirectResponse
    {
        // Only authorized organization roles can update readings
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Retrieve the reading within the current organization
        $reading = $this->readingsQuery($request)
            ->with('meter')
            ->findOrFail($meterReading);

        // Protect readings already attached to utility bills
        if ($reading->propertyUtilityBillReadings()->exists()) {
            return back()->withErrors([
                'current_reading' => 'This reading cannot be edited because it is already linked to a utility bill.',
            ]);
        }

        // Find the latest reading recorded for this meter
        $latestReading = MeterReading::query()
            ->where('organization_id', $reading->organization_id)
            ->where('meter_id', $reading->meter_id)
            ->orderByDesc('reading_date')
            ->orderByDesc('id')
            ->first();

        // Prevent changing an older reading that later readings depend on
        if ($latestReading && $latestReading->id !== $reading->id) {
            return back()->withErrors([
                'current_reading' => 'This reading cannot be edited because later readings exist for this meter. Edit the latest reading instead.',
            ]);
        }

        // Validate the submitted correction
        $validated = $request->validate([
            'current_reading' => ['required', 'numeric', 'min:0'],
            'reading_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        // Find the reading immediately before this one
        $previousReading = MeterReading::query()
            ->where('organization_id', $reading->organization_id)
            ->where('meter_id', $reading->meter_id)
            ->where(function ($query) use ($reading) {
                $query->where('reading_date', '<', $reading->reading_date)
                    ->orWhere(function ($subQuery) use ($reading) {
                        $subQuery->where('reading_date', $reading->reading_date)
                            ->where('id', '<', $reading->id);
                    });
            })
            ->orderByDesc('reading_date')
            ->orderByDesc('id')
            ->first();

        // Determine how this meter measures consumption
        $meter = $reading->meter;

        $readingMethod = $meter->meter_type === 'water'
            ? 'increasing'
            : ($meter->reading_method ?? 'decreasing');

        $currentValue = (float) $validated['current_reading'];

        // First reading is an opening baseline
        if (!$previousReading) {
            $previousValue = $currentValue;
            $unitsConsumed = 0;
            $ratePerUnit = 0;
            $totalCharge = 0;
        } else {
            $previousValue = (float) $previousReading->current_reading;

            // Calculate consumption according to the meter method
            if ($readingMethod === 'decreasing') {
                if ($currentValue > $previousValue) {
                    return back()->withErrors([
                        'current_reading' => 'The remaining units cannot be greater than the previous reading.',
                    ]);
                }

                $unitsConsumed = $previousValue - $currentValue;
            } else {
                if ($currentValue < $previousValue) {
                    return back()->withErrors([
                        'current_reading' => 'The current reading cannot be lower than the previous reading.',
                    ]);
                }

                $unitsConsumed = $currentValue - $previousValue;
            }

            // Find the applicable active per-unit utility rate
            $rate = PropertyUtilityRate::query()
                ->where('organization_id', $reading->organization_id)
                ->where('property_id', $meter->property_id)
                ->where('utility_type', $meter->meter_type)
                ->where('charging_method', 'per_unit')
                ->where('is_active', true)
                ->whereDate('effective_from', '<=', $validated['reading_date'])
                ->where(function ($query) use ($validated) {
                    $query->whereNull('effective_until')
                        ->orWhereDate('effective_until', '>=', $validated['reading_date']);
                })
                ->orderByDesc('effective_from')
                ->first();

            $ratePerUnit = $rate ? (float) $rate->rate : 0;
            $totalCharge = $unitsConsumed * $ratePerUnit;
        }

        // Save the corrected reading and recalculated amounts
        $reading->previous_reading = $previousValue;
        $reading->current_reading = $currentValue;
        $reading->units_consumed = $unitsConsumed;
        $reading->rate_per_unit = $ratePerUnit;
        $reading->total_charge = $totalCharge;
        $reading->reading_date = $validated['reading_date'];
        $reading->billing_month = (int) date('m', strtotime($validated['reading_date']));
        $reading->billing_year = (int) date('Y', strtotime($validated['reading_date']));
        $reading->notes = $validated['notes'] ?? null;

        $reading->save();

        // Return to the meter reading details
        return redirect()
            ->route('meter-readings.show', $reading->id)
            ->with('success', 'Meter reading updated successfully.');
    }



    /**
     * Delete a meter reading.
     */
    public function destroy(Request $request, int $meterReading): RedirectResponse
    {
        // Only authorized organization roles can delete readings
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
        ]);

        // Retrieve the reading within the current organization's scope
        $reading = $this->readingsQuery($request)
            ->findOrFail($meterReading);

        // Protect readings already attached to utility bills
        if ($reading->propertyUtilityBillReadings()->exists()) {
            return back()->with(
                'error',
                'This reading cannot be deleted because it is linked to a utility bill.'
            );
        }

        // Protect readings used in unit allocation
        if ($reading->allocations()->exists()) {
            return back()->with(
                'error',
                'This reading cannot be deleted because it has unit allocations.'
            );
        }

        // Find the latest reading for this meter
        $latestReading = MeterReading::query()
            ->where('organization_id', $reading->organization_id)
            ->where('meter_id', $reading->meter_id)
            ->orderByDesc('reading_date')
            ->orderByDesc('id')
            ->first();

        // Prevent deleting an older reading that later readings depend on
        if ($latestReading && $latestReading->id !== $reading->id) {
            return back()->with(
                'error',
                'This reading cannot be deleted because later readings exist for this meter. Delete the latest reading first.'
            );
        }

        // Delete the reading
        $reading->delete();

        // Return to the meter readings listing
        return redirect()
            ->route('meter-readings.index')
            ->with('success', 'Meter reading deleted successfully.');
    }

/*============================= Meter Allocation Allocation =================== */

    /**
     * Display the meter reading allocation form.
     */
    public function createAllocations(Request $request, int $meterReading): Response|RedirectResponse
    {
        // Section 1: Check user permissions.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Section 2: Retrieve the reading within the current organization.
        $reading = $this->readingsQuery($request)
            ->with([
                'meter.property',
                'meter.unit',
                'allocations.unit',
            ])
            ->findOrFail($meterReading);

        // Section 3: Only property-level meters can be distributed manually.
        if ($reading->meter->meter_scope !== 'property') {
            abort(403, 'Only property-level meter readings can be allocated to multiple units.');
        }

        // Section 4: Prevent changes to readings already used in utility bills.
        if ($reading->propertyUtilityBillReadings()->exists()) {
            abort(403, 'This reading is already linked to a utility bill and cannot be allocated.');
        }

        // Section 5: Prevent duplicate allocation registration for now.
        if ($reading->allocations()->exists()) {
            return redirect()
                ->route('meter-readings.show', $reading->id)
                ->with('error', 'This meter reading already has allocations.');
        }

        // Section 6: Retrieve units belonging to this meter's property.
        $units = Unit::query()
            ->where('organization_id', $reading->organization_id)
            ->where('property_id', $reading->meter->property_id)
            ->orderBy('unit_number')
            ->get([
                'id',
                'unit_number',
                'monthly_rent',
                'status',
            ]);

        // Section 7: Display the allocation form.
        return Inertia::render('meter-readings/allocations/create', [
            'reading' => $reading,
            'units' => $units,
        ]);
    }


    /**
     * Save meter reading allocations for property units.
     */
    public function storeAllocations(Request $request, int $meterReading): RedirectResponse
    {
        // Section 1: Check user permissions.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Section 2: Validate submitted allocation details.
        $validated = $request->validate([
            'allocation_method' => [
                'required',
                'in:equal,proportional,manual,submeter',
            ],

            'allocations' => [
                'required',
                'array',
                'min:1',
            ],

            'allocations.*.unit_id' => [
                'required',
                'integer',
                'distinct',
            ],

            'allocations.*.value' => [
                'required_if:allocation_method,proportional,manual,submeter',
                'nullable',
                'numeric',
                'min:0',
                'decimal:0,3',
            ],
        ]);

        // Section 3: Process allocations inside a database transaction.
        DB::transaction(function () use ($request, $validated, $meterReading) {

            // Retrieve and lock the reading within the current organization.
            $reading = $this->readingsQuery($request)
                ->with('meter')
                ->whereKey($meterReading)
                ->lockForUpdate()
                ->firstOrFail();

            // Section 4: Confirm that this is a property-level meter.
            if ($reading->meter->meter_scope !== 'property') {
                throw ValidationException::withMessages([
                    'allocation_method' => 'Only property-level meter readings can be allocated.',
                ]);
            }

            // Prevent allocating an opening reading with zero consumption.
            if ((float) $reading->units_consumed <= 0) {
                throw ValidationException::withMessages([
                    'allocations' => 'This reading has no consumption available for allocation.',
                ]);
            }

            // Prevent duplicate allocations.
            if ($reading->allocations()->exists()) {
                throw ValidationException::withMessages([
                    'allocations' => 'This reading already has allocations.',
                ]);
            }

            // Protect readings already linked to utility bills.
            if ($reading->propertyUtilityBillReadings()->exists()) {
                throw ValidationException::withMessages([
                    'allocations' => 'This reading is already linked to a utility bill.',
                ]);
            }

            // Section 5: Confirm that all submitted units belong to this property.
            $allocationInputs = $validated['allocations'];

            $unitIds = array_column($allocationInputs, 'unit_id');

            $units = Unit::query()
                ->where('organization_id', $reading->organization_id)
                ->where('property_id', $reading->meter->property_id)
                ->whereIn('id', $unitIds)
                ->get(['id']);

            if ($units->count() !== count($allocationInputs)) {
                throw ValidationException::withMessages([
                    'allocations' => 'One or more selected units do not belong to this property.',
                ]);
            }

            // Section 6: Convert consumption to thousandths to avoid floating-point allocation differences.
            $totalUnits = (int) round(
                (float) $reading->units_consumed * 1000
            );

            $allocatedUnits = [];

            // Section 7: Calculate equal allocations.
            if ($validated['allocation_method'] === 'equal') {

                $unitCount = count($allocationInputs);

                $baseUnits = intdiv($totalUnits, $unitCount);

                $remainingUnits = $totalUnits % $unitCount;

                foreach ($allocationInputs as $index => $allocation) {
                    $allocatedUnits[$index] = $baseUnits
                        + ($index < $remainingUnits ? 1 : 0);
                }

            // Section 8: Calculate proportional allocations.
            } elseif ($validated['allocation_method'] === 'proportional') {

                $totalWeight = array_sum(
                    array_map(
                        fn ($allocation) => (float) $allocation['value'],
                        $allocationInputs
                    )
                );

                if ($totalWeight <= 0) {
                    throw ValidationException::withMessages([
                        'allocations' => 'The total proportional weight must be greater than zero.',
                    ]);
                }

                $allocatedSoFar = 0;
                $lastIndex = count($allocationInputs) - 1;

                foreach ($allocationInputs as $index => $allocation) {

                    // Give the final unit the remaining amount to prevent rounding differences.
                    if ($index === $lastIndex) {
                        $allocatedUnits[$index] = $totalUnits - $allocatedSoFar;
                    } else {
                        $share = (int) round(
                            $totalUnits
                            * (float) $allocation['value']
                            / $totalWeight
                        );

                        $allocatedUnits[$index] = $share;
                        $allocatedSoFar += $share;
                    }
                }

            // Section 9: Handle manual and submeter allocations.
            } else {

                foreach ($allocationInputs as $index => $allocation) {
                    $allocatedUnits[$index] = (int) round(
                        (float) $allocation['value'] * 1000
                    );
                }

                if (array_sum($allocatedUnits) !== $totalUnits) {
                    throw ValidationException::withMessages([
                        'allocations' => 'The allocated units must equal the total meter consumption of '
                            . number_format($totalUnits / 1000, 3)
                            . ' units.',
                    ]);
                }
            }

            // Section 10: Calculate the unit charges in cents.
            $totalChargeCents = (int) round(
                (float) $reading->total_charge * 100
            );

            $allocatedCharges = [];
            $chargeAllocatedSoFar = 0;

            $lastIndex = count($allocationInputs) - 1;

            foreach ($allocatedUnits as $index => $unitsInMilli) {

                if ($index === $lastIndex) {
                    $allocatedCharges[$index] = $totalChargeCents
                        - $chargeAllocatedSoFar;
                } else {
                    $charge = (int) round(
                        $totalChargeCents * $unitsInMilli / $totalUnits
                    );

                    $allocatedCharges[$index] = $charge;
                    $chargeAllocatedSoFar += $charge;
                }
            }

            // Section 11: Save each unit allocation.
            foreach ($allocationInputs as $index => $allocation) {

                $unitAllocation = new MeterReadingAllocation();

                // Set organization from the trusted reading, not frontend input.
                $unitAllocation->organization_id = $reading->organization_id;

                $unitAllocation->fill([
                    'meter_reading_id' => $reading->id,
                    'unit_id' => $allocation['unit_id'],
                    'allocated_units' => $allocatedUnits[$index] / 1000,
                    'allocated_charge' => $allocatedCharges[$index] / 100,
                    'allocation_method' => $validated['allocation_method'],
                ]);

                $unitAllocation->save();
            }
        });

        // Section 12: Return to the meter reading details.
        return redirect()
            ->route('meter-readings.show', $meterReading)
            ->with('success', 'Meter reading allocations saved successfully.');
    }


}