<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\Tenancy;
use App\Models\User;
use App\Models\Unit;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class TenancyController extends Controller
{
    /**
     * Get the organization selected by the authenticated user.
     */
    private function currentOrganization(Request $request): Organization
    {
        $organization = $request->attributes->get('currentOrganization');

        abort_unless($organization instanceof Organization, 403);

        return $organization;
    }

    /**
     * Get the authenticated user's role in the current organization.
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
     * Restrict access to permitted organization roles.
     */
    private function authorizeRole(Request $request, array $allowedRoles): void
    {
        abort_unless(
            in_array($this->currentRole($request), $allowedRoles, true),
            403
        );
    }

    /**
     * Find a tenancy belonging to the current organization.
     */
    private function findTenancy(Request $request, int $tenancyId): Tenancy
    {
        $organization = $this->currentOrganization($request);

        $query = Tenancy::query()
            ->where('organization_id', $organization->id)
            ->with([
                'tenant',
                'unit.property',
            ]);

        // Staff members can only access tenancies on assigned properties.
        if ($this->currentRole($request) === 'staff') {
            $user = $request->user();

            $query->whereHas('unit.property.userAssignments', function ($assignment) use ($user, $organization) {
                $assignment
                    ->where('organization_id', $organization->id)
                    ->where('user_id', $user->id)
                    ->where('is_active', true)
                    ->whereNull('ended_at');
            });
        }

        return $query->findOrFail($tenancyId);
    }

    /**
     * Display the organization's tenancy directory.
     */
    public function index(Request $request): Response
    {
        $organization = $this->currentOrganization($request);

        $role = $this->currentRole($request);

        $query = Tenancy::query()
            ->where('organization_id', $organization->id)
            ->with([
                'tenant',
                'unit.property',
            ])
            ->latest('move_in_date');

        // Limit staff members to their assigned properties.
        if ($role === 'staff') {
            $user = $request->user();

            $query->whereHas('unit.property.userAssignments', function ($assignment) use ($user, $organization) {
                $assignment
                    ->where('organization_id', $organization->id)
                    ->where('user_id', $user->id)
                    ->where('is_active', true)
                    ->whereNull('ended_at');
            });
        }

        return Inertia::render('tenancies/index', [
            'tenancies' => $query->paginate(15)->withQueryString(),

            'canManage' => in_array(
                $role,
                ['organization_owner', 'admin', 'manager'],
                true
            ),
        ]);
    }

    /**
     * Display one tenancy and its related information.
     */
    public function show(Request $request, int $tenancy): Response
    {
        // Find the tenancy belonging to the current organization.

        $tenancy = $this->findTenancy($request, $tenancy);

        // Get the currently selected organization.
        $organization = $this->currentOrganization($request);

        // Get the role of the authenticated user.
        $role = $this->currentRole($request);

        // Determine whether the user can manage tenancies.
        $canManage = in_array(
            $role,
            ['organization_owner', 'admin', 'manager'],
            true
        );

        // Start by retrieving this tenant's tenancy history
        // within the currently selected organization.

        $tenancyHistoryQuery = Tenancy::where('organization_id', $organization->id)
            ->where('tenant_id', $tenancy->tenant_id)
            ->with('unit.property');

        // If the authenticated user is staff, restrict history
        // to properties assigned to that staff member.

        if ($role === 'staff') {
            $user = $request->user();

            $tenancyHistoryQuery->whereHas('unit.property.userAssignments', function ($query) use ($user, $organization) {
                $query->where('organization_id', $organization->id)
                    ->where('user_id', $user->id)
                    ->where('is_active', true)
                    ->whereNull('ended_at');
            });
        }

        // Retrieve the history, with the newest tenancy first.
        
        $tenancyHistory = $tenancyHistoryQuery
            ->orderByDesc('move_in_date')
            ->orderByDesc('id')
            ->get();

        // Get vacant units available for transfers.
        $availableUnits = [];

        if ($canManage) {
            $availableUnits = Unit::where('organization_id', $organization->id)
                ->where('status', 'vacant')
                ->whereDoesntHave('tenancies', function ($query) {
                    $query->where('status', 'active');
                })
                ->with('property:id,name')
                ->orderBy('unit_number')
                ->get([
                    'id',
                    'property_id',
                    'unit_number',
                    'monthly_rent',
                ]);
        }

        // Send the tenancy information to the React page.
        return Inertia::render('tenancies/show', [
            'tenancy' => $tenancy,
            'canManage' => $canManage,
            'availableUnits' => $availableUnits,
            'tenancyHistory' => $tenancyHistory,
        ]);
    }

    /**
     * End a tenancy and update the unit's status.
     */

    public function end(Request $request, int $tenancy): \Illuminate\Http\RedirectResponse
    {
        // Only the organization owner, admin, or manager can end a tenancy.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Get the organization selected by the authenticated user.
        $organization = $this->currentOrganization($request);

        // Perform all changes in one database transaction.
        DB::transaction(function () use ($request, $tenancy, $organization) {

            // Find and lock the tenancy belonging to this organization.
            $tenancyRecord = Tenancy::where('organization_id', $organization->id)
                ->lockForUpdate()
                ->findOrFail($tenancy);

            // A tenancy can only be ended while it is active.
            abort_unless($tenancyRecord->status === 'active', 422);

            // Validate the move-out date against the tenancy's move-in date.
            $validated = $request->validate([
                'move_out_date' => [
                    'required',
                    'date',
                    'after_or_equal:' . $tenancyRecord->move_in_date->toDateString(),
                    'before_or_equal:today',
                ],
            ]);

            // Find and lock the unit belonging to the same organization.
            $unit = $tenancyRecord->unit()
                ->where('organization_id', $organization->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Record the tenancy's end date and status.
            $tenancyRecord->update([
                'move_out_date' => $validated['move_out_date'],
                'status' => 'ended',
            ]);

            // Make the unit vacant unless it is already under maintenance.
            if ($unit->status !== 'maintenance') {
                $unit->update([
                    'status' => 'vacant',
                ]);
            }
        });

        // Return the user to the tenancy details page.
        return redirect()
            ->route('tenancies.show', $tenancy)
            ->with('success', 'Tenancy ended successfully.');
    }

public function transfer(Request $request, int $tenancy): \Illuminate\Http\RedirectResponse
{
    // Only authorized organization roles can transfer a tenancy.
    $this->authorizeRole($request, [
        'organization_owner',
        'admin',
        'manager',
    ]);

    // Get the currently selected organization.
    $organization = $this->currentOrganization($request);

    // Validate the information submitted by the transfer form.
    $validated = $request->validate([
        'unit_id' => [
            'required',
            'integer',
            Rule::exists('units', 'id')
                ->where('organization_id', $organization->id),
        ],
        'move_out_date' => [
            'required',
            'date',
            'before_or_equal:today',
        ],
        'move_in_date' => [
            'required',
            'date',
            'after_or_equal:move_out_date',
            'before_or_equal:today',
        ],
    ]);

    // Perform the transfer as one database transaction.
    $newTenancy = DB::transaction(function () use (
        $validated,
        $tenancy,
        $organization
    ) {

        // Find the existing tenancy within the current organization.
        $oldTenancy = Tenancy::where('organization_id', $organization->id)
            ->lockForUpdate()
            ->findOrFail($tenancy);

        // Only active tenancies can be transferred.
        abort_unless($oldTenancy->status === 'active', 422);

        // A tenant cannot transfer into the same unit.
        abort_if(
            (int) $oldTenancy->unit_id === (int) $validated['unit_id'],
            422
        );

        // The move-out date cannot be earlier than the original move-in date.
        abort_if(
            $validated['move_out_date'] < $oldTenancy->move_in_date->toDateString(),
            422
        );

        // Lock both units in ascending ID order to reduce deadlock risk.
        $units = Unit::where('organization_id', $organization->id)
            ->whereIn('id', [
                $oldTenancy->unit_id,
                $validated['unit_id'],
            ])
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        // Retrieve the old and new units.
        $oldUnit = $units->get($oldTenancy->unit_id);
        $newUnit = $units->get($validated['unit_id']);

        // Both units must belong to the current organization.
        abort_unless($oldUnit && $newUnit, 404);

        // The new unit must be vacant.
        abort_unless($newUnit->status === 'vacant', 422);

        // Confirm that the new unit has no other active tenancy.
        $hasActiveTenancy = Tenancy::where('organization_id', $organization->id)
            ->where('unit_id', $newUnit->id)
            ->where('status', 'active')
            ->exists();

        abort_if($hasActiveTenancy, 422);

        // Lock the tenant record so its current unit information is updated safely.
        $tenant = $oldTenancy->tenant()
            ->where('organization_id', $organization->id)
            ->lockForUpdate()
            ->firstOrFail();

        // Preserve the existing security deposit.
        $securityDeposit = $oldTenancy->security_deposit;

        // End the old tenancy and record its move-out date.
        $oldTenancy->update([
            'status' => 'ended',
            'move_out_date' => $validated['move_out_date'],
        ]);

        // Make the old unit vacant unless it is under maintenance.
        if ($oldUnit->status !== 'maintenance') {
            $oldUnit->update([
                'status' => 'vacant',
            ]);
        }

        // Create a new tenancy record.
        $newTenancy = new Tenancy();

        // Assign the tenant being transferred.
        $newTenancy->tenant_id = $tenant->id;

        // Assign the new unit.
        $newTenancy->unit_id = $newUnit->id;

        // Record the new move-in date.
        $newTenancy->move_in_date = $validated['move_in_date'];

        // The new tenancy has not ended.
        $newTenancy->move_out_date = null;

        // Get the monthly rent from the new unit.
        $newTenancy->monthly_rent = $newUnit->monthly_rent;

        // Preserve the existing security deposit.
        $newTenancy->security_deposit = $securityDeposit;

        // Set the new tenancy as active.
        $newTenancy->status = 'active';

        // Start with empty notes.
        $newTenancy->notes = null;

        // Assign the organization from the authenticated context.
        $newTenancy->organization_id = $organization->id;

        // Save the new tenancy.
        $newTenancy->save();

        // Update the tenant's current unit information.
        $tenant->update([
            'unit_id' => $newUnit->id,
            'move_in_date' => $validated['move_in_date'],
            'security_deposit' => $securityDeposit,
        ]);

        // Mark the new unit as occupied.
        $newUnit->update([
            'status' => 'occupied',
        ]);

        return $newTenancy;
    });

    // Open the newly created tenancy details page.
    return redirect()
        ->route('tenancies.show', $newTenancy->id)
        ->with('success', 'Tenant transferred successfully.');
}
}