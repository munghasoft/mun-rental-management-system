<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\Owner;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OwnerController extends Controller
{
    /**
     * Get the organization selected by the signed-in user.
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
     * Check whether the user's role is allowed to perform an action.
     */
    private function authorizeRole(Request $request, array $allowedRoles): void
    {
        abort_unless(
            in_array($this->currentRole($request), $allowedRoles, true),
            403
        );
    }

    /**
     * Build an organization-scoped owner query.
     * Staff members only see owners linked to their assigned properties.
     */
    private function ownerQuery(Request $request): Builder
    {
        $organization = $this->currentOrganization($request);
        $role = $this->currentRole($request);

        $query = Owner::query()
            ->where('organization_id', $organization->id);

        if ($role === 'staff') {
            $user = $request->user();

            $query->whereHas('propertyOwners.property.userAssignments', function ($assignmentQuery) use ($user, $organization) {
                $assignmentQuery
                    ->where('organization_id', $organization->id)
                    ->where('user_id', $user->id)
                    ->where('is_active', true);
            });
        } elseif (!in_array($role, ['organization_owner', 'admin', 'manager'], true)) {
            abort(403);
        }

        return $query;
    }

    /**
     * Find an owner inside the current organization.
     */
    private function findOwner(Request $request, int $ownerId): Owner
    {
        return $this->ownerQuery($request)->findOrFail($ownerId);
    }

    /**
     * Display the owners belonging to the current organization.
     */
    public function index(Request $request): Response
    {
        $role = $this->currentRole($request);

        $owners = $this->ownerQuery($request)
            ->withCount([
                'propertyOwners as properties_count' => function ($query) use ($request, $role) {
                    $organization = $this->currentOrganization($request);

                    $query->where('organization_id', $organization->id);

                    if ($role === 'staff') {
                        $user = $request->user();

                        $query->whereHas('property.userAssignments', function ($assignmentQuery) use ($user, $organization) {
                            $assignmentQuery
                                ->where('organization_id', $organization->id)
                                ->where('user_id', $user->id)
                                ->where('is_active', true);
                        });
                    }
                },
            ])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('owners/index', [
            'owners' => $owners,
            'canManage' => in_array($role, ['organization_owner', 'admin', 'manager'], true),
            'canDelete' => in_array($role, ['organization_owner', 'admin'], true),
        ]);
    }

    /**
     * Show the form for creating an owner.
     */
    public function create(Request $request): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        return Inertia::render('owners/create');
    }

    /**
     * Store a newly created owner.
     */
    public function store(Request $request)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:255'],
            'nin_number' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string'],
        ]);

        $owner = new Owner($validated);

        $owner->organization_id = $this->currentOrganization($request)->id;

        $owner->save();

        return Redirect::route('owners.index')
            ->with('success', 'Owner created successfully.');
    }

    /**
     * Display the specified owner.
     */
    public function show(Request $request, int $owner): Response
    {
        $role = $this->currentRole($request);

        $ownerRecord = $this->findOwner($request, $owner);

        $organization = $this->currentOrganization($request);

        $ownerRecord->load([
            'propertyOwners' => function ($query) use ($request, $organization, $role) {
                $query->where('organization_id', $organization->id)
                    ->with('property');

                if ($role === 'staff') {
                    $user = $request->user();

                    $query->whereHas('property.userAssignments', function ($assignmentQuery) use ($user, $organization) {
                        $assignmentQuery
                            ->where('organization_id', $organization->id)
                            ->where('user_id', $user->id)
                            ->where('is_active', true);
                    });
                }
            },
        ]);

        return Inertia::render('owners/show', [
            'owner' => $ownerRecord,
            'canManage' => in_array($role, ['organization_owner', 'admin', 'manager'], true),
            'canDelete' => in_array($role, ['organization_owner', 'admin'], true),
        ]);
    }

    /**
     * Show the form for editing an owner.
     */
    public function edit(Request $request, int $owner): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $ownerRecord = $this->findOwner($request, $owner);

        return Inertia::render('owners/edit', [
            'owner' => $ownerRecord,
        ]);
    }

    /**
     * Update the specified owner.
     */
    public function update(Request $request, int $owner)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $ownerRecord = $this->findOwner($request, $owner);

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:255'],
            'nin_number' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string'],
        ]);

        $ownerRecord->update($validated);

        return Redirect::route('owners.show', $ownerRecord->id)
            ->with('success', 'Owner updated successfully.');
    }

    /**
     * Delete the specified owner.
     */
    public function destroy(Request $request, int $owner)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
        ]);

        $ownerRecord = $this->findOwner($request, $owner);

        try {
            $ownerRecord->delete();
        } catch (QueryException $exception) {
            throw ValidationException::withMessages([
                'owner' => 'This owner cannot be deleted because related records still exist.',
            ]);
        }

        return Redirect::route('owners.index')
            ->with('success', 'Owner deleted successfully.');
    }
}
