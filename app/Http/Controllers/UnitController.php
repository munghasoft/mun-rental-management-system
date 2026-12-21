<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\Property;
use App\Models\PropertyUserAssignment;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class UnitController extends Controller
{
    /**
     * Get the organization selected for the current request.
     */
    private function currentOrganization(Request $request): Organization
    {
        $organization = $request->attributes->get('currentOrganization');

        abort_unless($organization instanceof Organization, 403);

        return $organization;
    }

    /**
     * Get the signed-in user's role in the current organization.
     */
    private function currentRole(Request $request): string
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $organization = $this->currentOrganization($request);

        $membership = $user->organizations()
            ->where('organizations.id', $organization->id)
            ->wherePivot('status', 'active')
            ->first();

        abort_unless($membership, 403);

        return $membership->pivot->role;
    }

    /**
     * Find a unit belonging to the current organization.
     * Staff can only access units in properties assigned to them.
     */
    private function findUnit(Request $request, int $unitId): Unit
    {
        $organization = $this->currentOrganization($request);
        $role = $this->currentRole($request);

        $query = Unit::query()
            ->where('organization_id', $organization->id)
            ->with('property');

        if ($role === 'staff') {
            $user = $request->user();

            $query->whereHas('property.userAssignments', function ($assignmentQuery) use ($user, $organization) {
                $assignmentQuery
                    ->where('organization_id', $organization->id)
                    ->where('user_id', $user->id)
                    ->where('is_active', true);
            });
        } else {
            abort_unless(
                in_array($role, ['organization_owner', 'admin', 'manager'], true),
                403
            );
        }

        return $query->findOrFail($unitId);
    }

    /**
     * Display units belonging to the current organization.
     */
    public function index(Request $request): Response
    {
        $organization = $this->currentOrganization($request);
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager', 'staff'], true),
            403
        );

        $units = Unit::query()
            ->where('organization_id', $organization->id)
            ->with('property:id,name')
            ->withCount('tenancies')
            ->when($role === 'staff', function ($query) use ($request, $organization) {
                $user = $request->user();

                $query->whereHas('property.userAssignments', function ($assignmentQuery) use ($user, $organization) {
                    $assignmentQuery
                        ->where('organization_id', $organization->id)
                        ->where('user_id', $user->id)
                        ->where('is_active', true);
                });
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('units/index', [
            'units' => $units,
            'canManage' => in_array($role, ['organization_owner', 'admin', 'manager'], true),
            'canDelete' => in_array($role, ['organization_owner', 'admin'], true),
        ]);
    }

    /**
     * Show the form for creating a unit.
     */
    public function create(Request $request): Response
    {
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        $organization = $this->currentOrganization($request);

        $properties = Property::query()
            ->where('organization_id', $organization->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('units/create', [
            'properties' => $properties,
        ]);
    }

    /**
     * Save a new unit.
     */
    public function store(Request $request): RedirectResponse
    {
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        $organization = $this->currentOrganization($request);

        $validated = $request->validate([
            'property_id' => [
                'required',
                'integer',
                Rule::exists('properties', 'id')
                    ->where('organization_id', $organization->id),
            ],
            'unit_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('units', 'unit_number')
                    ->where(fn ($query) => $query->where('property_id', $request->property_id)),
            ],
            'monthly_rent' => [
                'required',
                'numeric',
                'min:0',
            ],
        ]);

        $unit = new Unit();

        // Organization ownership always comes from the backend.
        $unit->organization_id = $organization->id;

        $unit->property_id = $validated['property_id'];
        $unit->unit_number = $validated['unit_number'];
        $unit->monthly_rent = $validated['monthly_rent'];

        // A newly created unit starts vacant.
        $unit->status = 'vacant';

        $unit->save();

        return redirect()
            ->route('units.index')
            ->with('success', 'Unit created successfully.');
    }

    /**
     * Display one unit.
     */
    public function show(Request $request, int $unit): Response
    {
        $unitRecord = $this->findUnit($request, $unit);

        $unitRecord->loadCount([
            'tenancies',
            'meters',
            'inspections',
        ]);

        $role = $this->currentRole($request);

        return Inertia::render('units/show', [
            'unit' => $unitRecord,
            'canManage' => in_array($role, ['organization_owner', 'admin', 'manager'], true),
            'canDelete' => in_array($role, ['organization_owner', 'admin'], true),
        ]);
    }

    /**
     * Show the form for editing a unit.
     */
    public function edit(Request $request, int $unit): Response
    {
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        $unitRecord = $this->findUnit($request, $unit);

        return Inertia::render('units/edit', [
            'unit' => $unitRecord,
        ]);
    }

    /**
     * Update an existing unit.
     */
    public function update(Request $request, int $unit): RedirectResponse
    {
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        $unitRecord = $this->findUnit($request, $unit);

        $validated = $request->validate([
            'unit_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('units', 'unit_number')
                    ->where(fn ($query) => $query->where('property_id', $unitRecord->property_id))
                    ->ignore($unitRecord->id),
            ],
            'monthly_rent' => [
                'required',
                'numeric',
                'min:0',
            ],
        ]);

        $unitRecord->update($validated);

        return redirect()
            ->route('units.show', $unitRecord->id)
            ->with('success', 'Unit updated successfully.');
    }

    /**
     * Delete a unit.
     */
    public function destroy(Request $request, int $unit): RedirectResponse
    {
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin'], true),
            403
        );

        $unitRecord = $this->findUnit($request, $unit);

        try {
            $unitRecord->delete();
        } catch (QueryException $exception) {
            return back()->with(
                'error',
                'This unit cannot be deleted because it has related records, such as tenancy, meter, or billing records.'
            );
        }

        return redirect()
            ->route('units.index')
            ->with('success', 'Unit deleted successfully.');
    }
}