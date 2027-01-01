<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\Property;
use App\Models\PropertyUtilityRate;
use App\Models\MeterReading;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UtilityRateController extends Controller
{
    // Get the currently selected organization
    private function currentOrganization(Request $request): Organization
    {
        $organization = $request->attributes->get('currentOrganization');

        abort_unless($organization instanceof Organization, 403);

        return $organization;
    }

    // Get the authenticated user's role in the current organization
    private function currentRole(Request $request): string
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        return (string) $user->organizations()
            ->where('organizations.id', $this->currentOrganization($request)->id)
            ->wherePivot('status', 'active')
            ->value('organization_user.role');
    }

    // Restrict access to permitted organization roles
    private function authorizeRole(Request $request, array $roles): void
    {
        abort_unless(
            in_array($this->currentRole($request), $roles, true),
            403
        );
    }

    // Get properties belonging to the current organization
    private function propertiesQuery(Request $request)
    {
        return Property::query()
            ->where('organization_id', $this->currentOrganization($request)->id);
    }

    // Get utility rates belonging to the current organization
    private function ratesQuery(Request $request)
    {
        return PropertyUtilityRate::query()
            ->where('organization_id', $this->currentOrganization($request)->id);
    }


    // Display utility rates belonging to the current organization
    public function index(Request $request): Response
    {
        // Only permitted organization members can view utility rates
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Start with rates belonging to the current organization
        $rates = $this->ratesQuery($request)
            ->with('property')

            // Filter by property
            ->when($request->filled('property_id'), function ($query) use ($request) {
                $query->where('property_id', $request->property_id);
            })

            // Filter by utility type
            ->when($request->filled('utility_type'), function ($query) use ($request) {
                $query->where('utility_type', $request->utility_type);
            })

            // Filter by charging method
            ->when($request->filled('charging_method'), function ($query) use ($request) {
                $query->where('charging_method', $request->charging_method);
            })

            // Filter by active or inactive status
            ->when($request->filled('is_active'), function ($query) use ($request) {
                $query->where('is_active', $request->is_active);
            })

            // Show the most recently effective rates first
            ->orderByDesc('effective_from')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        // Load properties for the listing filters
        $properties = $this->propertiesQuery($request)
            ->orderBy('name')
            ->get(['id', 'name']);

        // Send the data to the React page
        return Inertia::render('utility-rates/index', [
            'rates' => $rates,
            'properties' => $properties,

            // Preserve selected filters
            'filters' => $request->only([
                'property_id',
                'utility_type',
                'charging_method',
                'is_active',
            ]),
        ]);
    }


    // Display the form for registering a utility rate
    public function create(Request $request): Response
    {
        // Only authorized organization members can register rates
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Load properties belonging to the current organization
        $properties = $this->propertiesQuery($request)
            ->orderBy('name')
            ->get(['id', 'name']);

        // Display the registration form
        return Inertia::render('utility-rates/create', [
            'properties' => $properties,
        ]);
    }


    // Save a new utility rate
    public function store(Request $request): RedirectResponse
    {
        // Only authorized organization members can register rates
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Validate the submitted rate information
        $validated = $request->validate([
            'property_id' => ['required', 'integer'],
            'utility_type' => ['required', 'in:water,electricity,garbage,security'],
            'rate' => ['required', 'numeric', 'min:0.01'],
            'charging_method' => ['required', 'in:per_unit,fixed_monthly'],
            'effective_from' => ['required', 'date'],
            'effective_until' => ['nullable', 'date', 'after_or_equal:effective_from'],
            'is_active' => ['required', 'boolean'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        // Confirm that the selected property belongs to this organization
        $propertyExists = $this->propertiesQuery($request)
            ->whereKey($validated['property_id'])
            ->exists();

        if (!$propertyExists) {
            throw ValidationException::withMessages([
                'property_id' => 'The selected property is invalid.',
            ]);
        }

        // Prevent overlapping active rates for the same property and utility
        if ($validated['is_active']) {

            $overlappingRate = $this->ratesQuery($request)
                ->where('property_id', $validated['property_id'])
                ->where('utility_type', $validated['utility_type'])
                ->where('charging_method', $validated['charging_method'])
                ->where('is_active', true)

                // Existing rate must start before the new rate ends
                ->when(
                    !empty($validated['effective_until']),
                    function ($query) use ($validated) {
                        $query->whereDate(
                            'effective_from',
                            '<=',
                            $validated['effective_until']
                        );
                    }
                )

                // Existing rate must not end before the new rate starts
                ->where(function ($query) use ($validated) {
                    $query->whereNull('effective_until')
                        ->orWhereDate(
                            'effective_until',
                            '>=',
                            $validated['effective_from']
                        );
                })
                ->exists();

            if ($overlappingRate) {
                throw ValidationException::withMessages([
                    'effective_from' => 'An active rate already exists for this property and utility during the selected period.',
                ]);
            }
        }

        // Create the utility rate with server-controlled organization ownership
        $utilityRate = new PropertyUtilityRate();

        $utilityRate->organization_id = $this->currentOrganization($request)->id;

        $utilityRate->fill([
            'property_id' => $validated['property_id'],
            'utility_type' => $validated['utility_type'],
            'rate' => $validated['rate'],
            'charging_method' => $validated['charging_method'],
            'effective_from' => $validated['effective_from'],
            'effective_until' => $validated['effective_until'],
            'is_active' => $validated['is_active'],
            'notes' => $validated['notes'] ?? null,
        ]);

        $utilityRate->save();

        // Return to the utility rates listing
        return redirect()
            ->route('utility-rates.index')
            ->with('success', 'Utility rate registered successfully.');
    }

    // Display the form for editing an existing utility rate
    public function edit(Request $request, int $utilityRate): Response
    {
        // Only authorized organization members can edit rates
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Retrieve the rate within the current organization
        $rate = $this->ratesQuery($request)
            ->with('property')
            ->findOrFail($utilityRate);

        // Load properties belonging to the current organization
        $properties = $this->propertiesQuery($request)
            ->orderBy('name')
            ->get(['id', 'name']);

        // Display the editing form
        return Inertia::render('utility-rates/edit', [
            'utilityRate' => $rate,
            'properties' => $properties,
        ]);
    }

    
    // Update an existing utility rate
    public function update(Request $request, int $utilityRate): RedirectResponse
    {
        // Only authorized organization members can update rates
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Retrieve the rate within the current organization
        $rate = $this->ratesQuery($request)
            ->findOrFail($utilityRate);

        // Validate the submitted information
        $validated = $request->validate([
            'property_id' => ['required', 'integer'],
            'utility_type' => ['required', 'in:water,electricity,garbage,security'],
            'rate' => ['required', 'numeric', 'min:0.01'],
            'charging_method' => ['required', 'in:per_unit,fixed_monthly'],
            'effective_from' => ['required', 'date'],
            'effective_until' => ['nullable', 'date', 'after_or_equal:effective_from'],
            'is_active' => ['required', 'boolean'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        // Confirm that the selected property belongs to this organization
        $propertyExists = $this->propertiesQuery($request)
            ->whereKey($validated['property_id'])
            ->exists();

        if (!$propertyExists) {
            throw ValidationException::withMessages([
                'property_id' => 'The selected property is invalid.',
            ]);
        }

        // Check whether the pricing details or effective dates are changing
        $pricingChanged =
            (int) $rate->property_id !== (int) $validated['property_id'] ||
            $rate->utility_type !== $validated['utility_type'] ||
            $rate->charging_method !== $validated['charging_method'] ||
            (float) $rate->rate !== (float) $validated['rate'] ||
            $rate->effective_from?->format('Y-m-d') !== $validated['effective_from'] ||
            $rate->effective_until?->format('Y-m-d') !== ($validated['effective_until'] ?? null);

        // Protect historical pricing when meter readings already exist
        if ($pricingChanged) {
            $readingExists = MeterReading::query()
                ->where('organization_id', $rate->organization_id)
                ->whereHas('meter', function ($query) use ($rate) {
                    $query->where('property_id', $rate->property_id)
                        ->where('meter_type', $rate->utility_type);
                })
                ->where(function ($query) use ($rate, $validated) {

                    // Check readings within the old effective period
                    $query->where(function ($oldPeriod) use ($rate) {
                        $oldPeriod->whereDate(
                            'reading_date',
                            '>=',
                            $rate->effective_from
                        );

                        if ($rate->effective_until) {
                            $oldPeriod->whereDate(
                                'reading_date',
                                '<=',
                                $rate->effective_until
                            );
                        }
                    })

                    // Also check readings within the proposed new period
                    ->orWhere(function ($newPeriod) use ($validated) {
                        $newPeriod->whereDate(
                            'reading_date',
                            '>=',
                            $validated['effective_from']
                        );

                        if (!empty($validated['effective_until'])) {
                            $newPeriod->whereDate(
                                'reading_date',
                                '<=',
                                $validated['effective_until']
                            );
                        }
                    });
                })
                ->exists();

            if ($readingExists) {
                throw ValidationException::withMessages([
                    'rate' => 'Pricing details cannot be changed because meter readings exist within the old or proposed effective period. Register a new rate instead.',
                ]);
            }
        }

        // Prevent overlapping active rates, excluding the current record
        if ($validated['is_active']) {
            $overlappingRate = $this->ratesQuery($request)
                ->where('id', '!=', $rate->id)
                ->where('property_id', $validated['property_id'])
                ->where('utility_type', $validated['utility_type'])
                ->where('charging_method', $validated['charging_method'])
                ->where('is_active', true)

                ->when(
                    !empty($validated['effective_until']),
                    function ($query) use ($validated) {
                        $query->whereDate(
                            'effective_from',
                            '<=',
                            $validated['effective_until']
                        );
                    }
                )

                ->where(function ($query) use ($validated) {
                    $query->whereNull('effective_until')
                        ->orWhereDate(
                            'effective_until',
                            '>=',
                            $validated['effective_from']
                        );
                })
                ->exists();

            if ($overlappingRate) {
                throw ValidationException::withMessages([
                    'effective_from' => 'Another active rate already exists during the selected period.',
                ]);
            }
        }

        // Update the existing rate
        $rate->fill([
            'property_id' => $validated['property_id'],
            'utility_type' => $validated['utility_type'],
            'rate' => $validated['rate'],
            'charging_method' => $validated['charging_method'],
            'effective_from' => $validated['effective_from'],
            'effective_until' => $validated['effective_until'],
            'is_active' => $validated['is_active'],
            'notes' => $validated['notes'] ?? null,
        ]);

        $rate->save();

        // Return to the utility rates listing
        return redirect()
            ->route('utility-rates.index')
            ->with('success', 'Utility rate updated successfully.');
    }

    
    // Activate or deactivate an existing utility rate
    public function toggleStatus(Request $request, int $utilityRate): RedirectResponse
    {
        // Only authorized organization members can change rate status
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Retrieve the rate within the current organization
        $rate = $this->ratesQuery($request)
            ->findOrFail($utilityRate);

        // Determine the new status
        $newStatus = !$rate->is_active;

        // Check for overlapping active rates before reactivation
        if ($newStatus) {
            $overlappingRate = $this->ratesQuery($request)
                ->where('id', '!=', $rate->id)
                ->where('property_id', $rate->property_id)
                ->where('utility_type', $rate->utility_type)
                ->where('charging_method', $rate->charging_method)
                ->where('is_active', true)
                ->whereDate('effective_from', '<=', $rate->effective_until ?? '9999-12-31')
                ->where(function ($query) use ($rate) {
                    $query->whereNull('effective_until')
                        ->orWhereDate('effective_until', '>=', $rate->effective_from);
                })
                ->exists();

            if ($overlappingRate) {
                throw ValidationException::withMessages([
                    'is_active' => 'Another active rate already covers this effective period. Adjust the dates before activating this rate.',
                ]);
            }
        }

        // Change only the status; preserve all historical pricing details
        $rate->is_active = $newStatus;
        $rate->save();

        return redirect()
            ->route('utility-rates.index')
            ->with(
                'success',
                $newStatus
                    ? 'Utility rate activated successfully.'
                    : 'Utility rate deactivated successfully.'
            );
    }
}