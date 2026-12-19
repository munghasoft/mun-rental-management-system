<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\Organization;
use App\Models\User;
use App\Models\Owner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PropertyController extends Controller
{
    /**
     * Get the current organization from the middleware.
     */
    private function currentOrganization(Request $request): Organization
    {
        return $request->attributes->get('currentOrganization');
    }

    /**
     * Check whether the user has permission to perform an action.
     */
   private function authorizeRole(Request $request,array $allowedRoles): void {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $role = $user->organizations()
            ->where('organizations.id', session('current_organization_id'))
            ->wherePivot('status', 'active')
            ->first()
            ?->pivot
            ?->role;

        abort_unless(
            in_array($role, $allowedRoles, true),
            403,
            'You are not authorized to perform this action.'
        );
    }

    /**
     * Find a property belonging to the current organization.
     * Staff members can only access properties assigned to them.
     */
    private function findProperty(
        Request $request,
        int $propertyId
    ): Property {
        $organization = $this->currentOrganization($request);

        $propertyQuery = Property::query()
            ->where('organization_id', $organization->id);

        $user = $request->user();

abort_unless($user instanceof User, 403);

        $role = $user->organizations()
            ->where('organizations.id', $organization->id)
            ->wherePivot('status', 'active')
            ->first()
            ?->pivot
            ?->role;

        if ($role === 'staff') {
            $propertyQuery->whereHas(
                'userAssignments',
                function ($query) use ($user, $organization) {
                    $query->where('organization_id', $organization->id)
                        ->where('user_id', $user->id)
                        ->where('is_active', true);
                }
            );
        }

        return $propertyQuery->findOrFail($propertyId);
    }

    /**
     * Display all properties belonging to the organization.
     */
    public function index(Request $request)
    {
        $organization = $this->currentOrganization($request);

        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $role = $user->organizations()
            ->where('organizations.id', $organization->id)
            ->wherePivot('status', 'active')
            ->first()
            ?->pivot
            ?->role;

        $propertiesQuery = Property::query()
            ->where('organization_id', $organization->id)
            ->withCount('units')
            ->latest();

        if ($role === 'staff') {
            $propertiesQuery->whereHas(
                'userAssignments',
                function ($query) use ($user, $organization) {
                    $query->where('organization_id', $organization->id)
                        ->where('user_id', $user->id)
                        ->where('is_active', true);
                }
            );
        } else {
            abort_unless(
                in_array(
                    $role,
                    ['organization_owner', 'admin', 'manager'],
                    true
                ),
                403
            );
        }

        return Inertia::render('properties/index', [
            'properties' => $propertiesQuery->paginate(10),
        ]);
    }

    /**
     * Display the form for creating a property.
     */
    public function create(Request $request)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        return Inertia::render('properties/create');
    }

    /**
     * Save a new property.
     */
    public function store(Request $request)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'location' => ['required', 'string', 'max:255'],

            'default_garbage_fee' => [
                'required',
                'numeric',
                'min:0',
            ],

            'default_security_fee' => [
                'required',
                'numeric',
                'min:0',
            ],

            'water_unit_rate' => [
                'required',
                'numeric',
                'min:0',
            ],
        ]);

        $property = new Property($validated);

        // Never accept organization_id from the frontend.
        $property->organization_id = $organization->id;

        $property->save();

        return redirect()
            ->route('properties.index')
            ->with('success', 'Property created successfully.');
    }

    /**
     * Display one property.
     */
    public function show(Request $request, int $property)
    {
        // Find the property belonging to the current organization.
        $property = $this->findProperty($request, $property);

        // Count the units belonging to this property.
        $property->loadCount('units');

        // Load the ownership records and the actual owner details.
        $property->load('owners.owner');

        // Get the currently authenticated user.
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        // Get the organization currently selected by the user.
        $organization = $this->currentOrganization($request);

        // Find the user's active membership in this organization.
        $membership = $user->organizations()
            ->where('organizations.id', $organization->id)
            ->wherePivot('status', 'active')
            ->first();

        // Get the user's role in this organization.
        $role = $membership?->pivot?->role;

        // Only the owner and admin can delete properties.
        $canDelete = in_array(
            $role,
            ['organization_owner', 'admin'],
            true
        );

        // Owner, admin and manager can manage property ownership.
        $canManageOwners = in_array(
            $role,
            ['organization_owner', 'admin', 'manager'],
            true
        );

        // Retrieve owners who belong to this organization
        // and have not yet been assigned to this property.
        $availableOwners = $canManageOwners

            ? Owner::query()
                ->where('organization_id', $organization->id)
                ->whereDoesntHave('propertyOwners', function ($query) use ($property) {
                    $query->where('property_id', $property->id);
                })
                ->orderBy('full_name')
                ->get()
            : collect();

        // Send the property and ownership information to React.
        return Inertia::render('properties/show', [
            'property' => $property,
            'canDelete' => $canDelete,
            'canManageOwners' => $canManageOwners,
            'availableOwners' => $availableOwners,
        ]);
    }

    /**
     * Display the form for editing a property.
     */
    public function edit(Request $request, int $property)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $property = $this->findProperty($request, $property);

        return Inertia::render('properties/edit', [
            'property' => $property,
        ]);
    }

    /**
     * Update an existing property.
     */
    public function update(Request $request, int $property)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $property = $this->findProperty($request, $property);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'location' => ['required', 'string', 'max:255'],

            'default_garbage_fee' => [
                'required',
                'numeric',
                'min:0',
            ],

            'default_security_fee' => [
                'required',
                'numeric',
                'min:0',
            ],

            'water_unit_rate' => [
                'required',
                'numeric',
                'min:0',
            ],
        ]);

        $property->update($validated);

        return redirect()
            ->route('properties.index')
            ->with('success', 'Property updated successfully.');
    }

    /**
     * Delete a property.
     */
    public function destroy(Request $request, int $property)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
        ]);

        // Find the property to delete, ensuring it belongs to the current organization and that the user has permission to delete it.

        $property = $this->findProperty($request, $property);

        try {
            $property->delete();
        } catch (QueryException $exception) {
            throw ValidationException::withMessages([
                'property' => 'This property cannot be deleted because it has related records. Please remove or resolve those records first.',
            ]);
        }

        // Redirect back to the properties index with a success message.

        return redirect()
            ->route('properties.index')
            ->with('success', 'Property deleted successfully.');
    }
}