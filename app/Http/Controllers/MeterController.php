<?php

namespace App\Http\Controllers;

use App\Models\Meter;
use App\Models\Organization;
use App\Models\Property;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class MeterController extends Controller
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
     * Get the current user's role in the organization.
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
     * Check whether the user has permission.
     */
    private function authorizeRole(Request $request, array $roles): void
    {
        abort_unless(
            in_array($this->currentRole($request), $roles, true),
            403
        );
    }

    /**
     * Get properties belonging to the current organization.
     */
    private function propertiesQuery(Request $request)
    {
        return Property::query()
            ->where('organization_id', $this->currentOrganization($request)->id);
    }

    /**
     * Get meters belonging to the current organization.
     */
    private function metersQuery(Request $request)
    {
        return Meter::query()
            ->where('organization_id', $this->currentOrganization($request)->id);
    }

    /**
     * Display meters belonging to the current organization.
     */
    public function index(Request $request): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $meters = $this->metersQuery($request)
            ->with(['property', 'unit'])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('meters/index', [
            'meters' => $meters,
        ]);
    }

    /**
     * Show the form for registering a meter.
     */
    public function create(Request $request): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        $properties = $this->propertiesQuery($request)
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        $units = Unit::query()
            ->where('organization_id', $organization->id)
            ->select('id', 'unit_number', 'property_id')
            ->orderBy('unit_number')
            ->get();

        return Inertia::render('meters/create', [
            'properties' => $properties,
            'units' => $units,
        ]);
    }

    /**
     * Store a newly registered meter.
     */
    public function store(Request $request): RedirectResponse
    {
        // Authorize who can register meters.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Get the active organization from the server-side context.
        $organization = $this->currentOrganization($request);

        // Validate the submitted meter information.
        $validated = $request->validate([
            'property_id' => [
                'required',
                'integer',
                Rule::exists('properties', 'id')
                    ->where('organization_id', $organization->id),
            ],
            'meter_number' => [
                'required',
                'string',
                'max:100',
                Rule::unique('meters', 'meter_number')
                    ->where('property_id', $request->input('property_id')),
            ],
            'meter_type' => [
                'required',
                Rule::in(['water', 'electricity']),
            ],
            'meter_scope' => [
                'required',
                Rule::in(['property', 'unit']),
            ],
            'reading_method' => [
                'nullable',
                Rule::in(['increasing', 'decreasing']),
            ],
            'unit_id' => [
                'nullable',
                'required_if:meter_scope,unit',
                Rule::exists('units', 'id')
                    ->where('organization_id', $organization->id)
                    ->where('property_id', $request->input('property_id')),
            ],
            'installation_date' => [
                'nullable',
                'date',
            ],
            'notes' => [
                'nullable',
                'string',
            ],
        ]);

        // A property-wide meter must not be linked to an individual unit.
        if ($validated['meter_scope'] === 'property') {
            $validated['unit_id'] = null;
        }

        // Determine the reading method from the utility type.
        // Water always increases; electricity defaults to prepaid/decreasing.
        $readingMethod = $validated['meter_type'] === 'water'
            ? 'increasing'
            : ($validated['reading_method'] ?? 'decreasing');

        // Create the meter using trusted organization information.
        $meter = new Meter();

        $meter->organization_id = $organization->id;
        $meter->property_id = $validated['property_id'];
        $meter->unit_id = $validated['unit_id'] ?? null;
        $meter->meter_number = $validated['meter_number'];
        $meter->meter_type = $validated['meter_type'];
        $meter->meter_scope = $validated['meter_scope'];
        $meter->reading_method = $readingMethod;
        $meter->status = 'active';
        $meter->installation_date = $validated['installation_date'] ?? null;
        $meter->notes = $validated['notes'] ?? null;

        $meter->save();

        return Redirect::route('meters.index')
            ->with('success', 'Meter registered successfully.');
    }

    /**
     * Display a meter details and its latest reading history.
     */
    public function show(Request $request, int $meter): Response
    {
        // Only authorized organization roles can view meter details
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Retrieve the meter within the current organization's scope
        $meter = $this->metersQuery($request)
            ->with([
                'property',
                'unit',

                // Load the latest 10 readings with their recorders
                'readings' => function ($query) {
                    $query->with('recorder')
                        ->orderByDesc('reading_date')
                        ->orderByDesc('id')
                        ->limit(10);
                },
            ])
            ->findOrFail($meter);

        // Send the meter and reading history to the React page
        return Inertia::render('meters/show', [
            'meter' => $meter,
        ]);
    }

    /**
     * Show the form for editing a meter.
     */
    
    public function edit(Request $request, int $meter): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        $meter = $this->metersQuery($request)
            ->with(['property', 'unit'])
            ->withCount('readings')
            ->findOrFail($meter);

        $properties = $this->propertiesQuery($request)
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        $units = Unit::query()
            ->where('organization_id', $organization->id)
            ->select('id', 'unit_number', 'property_id')
            ->orderBy('unit_number')
            ->get();

        return Inertia::render('meters/edit', [
            'meter' => $meter,
            'properties' => $properties,
            'units' => $units,
            'canChangeConfiguration' => $meter->readings_count === 0,
        ]);
    }


    /**
     * Update an existing meter.
     */
    public function update(Request $request, int $meter): RedirectResponse
    {
        // Authorize who can update meters.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Get the active organization and find its meter.
        $organization = $this->currentOrganization($request);
        $meter = $this->metersQuery($request)->findOrFail($meter);

        // Validate the submitted information.
        $validated = $request->validate([
            'property_id' => [
                'required',
                'integer',
                Rule::exists('properties', 'id')
                    ->where('organization_id', $organization->id),
            ],
            'meter_number' => [
                'required',
                'string',
                'max:100',
                Rule::unique('meters', 'meter_number')
                    ->where('property_id', $request->input('property_id'))
                    ->ignore($meter->id),
            ],
            'meter_type' => [
                'required',
                Rule::in(['water', 'electricity']),
            ],
            'meter_scope' => [
                'required',
                Rule::in(['property', 'unit']),
            ],
            'reading_method' => [
                'nullable',
                Rule::in(['increasing', 'decreasing']),
            ],
            'unit_id' => [
                'nullable',
                'required_if:meter_scope,unit',
                Rule::exists('units', 'id')
                    ->where('organization_id', $organization->id)
                    ->where('property_id', $request->input('property_id')),
            ],
            'status' => [
                'required',
                Rule::in(['active', 'inactive', 'replaced']),
            ],
            'installation_date' => [
                'nullable',
                'date',
            ],
            'notes' => [
                'nullable',
                'string',
            ],
        ]);

        // A property-wide meter must not belong to an individual unit.
        if ($validated['meter_scope'] === 'property') {
            $validated['unit_id'] = null;
        }

        // Determine the reading method.
        $readingMethod = $validated['meter_type'] === 'water'
            ? 'increasing'
            : ($validated['reading_method']
                ?? $meter->reading_method
                ?? 'decreasing');

        // Protect historical reading records from changes that
        // would make their original consumption calculations misleading.
        if ($meter->readings()->exists()) {
            $protectedFields = [
                'property_id' => $validated['property_id'],
                'unit_id' => $validated['unit_id'] ?? null,
                'meter_type' => $validated['meter_type'],
                'meter_scope' => $validated['meter_scope'],
                'reading_method' => $readingMethod,
            ];

            foreach ($protectedFields as $field => $newValue) {
                if ((string) ($meter->$field ?? '') !==
                    (string) ($newValue ?? '')) {
                    return Redirect::back()
                        ->withErrors([
                            $field => 'This field cannot be changed because the meter already has reading records.',
                        ]);
                }
            }
        }

        // Save the updated meter information.
        $meter->property_id = $validated['property_id'];
        $meter->unit_id = $validated['unit_id'] ?? null;
        $meter->meter_number = $validated['meter_number'];
        $meter->meter_type = $validated['meter_type'];
        $meter->meter_scope = $validated['meter_scope'];
        $meter->reading_method = $readingMethod;
        $meter->status = $validated['status'];
        $meter->installation_date = $validated['installation_date'] ?? null;
        $meter->notes = $validated['notes'] ?? null;

        $meter->save();

        return Redirect::route('meters.show', $meter->id)
            ->with('success', 'Meter updated successfully.');
    }

    /**
     * Delete a meter that has no reading history.
     */
    public function destroy(Request $request, int $meter): RedirectResponse
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
        ]);

        $meter = $this->metersQuery($request)->findOrFail($meter);

        if ($meter->readings()->exists()) {
            return Redirect::back()
                ->withErrors([
                    'meter' => 'This meter cannot be deleted because it has reading records. You can mark it as inactive or replaced instead.',
                ]);
        }

        $meter->delete();

        return Redirect::route('meters.index')
            ->with('success', 'Meter deleted successfully.');
    }
}