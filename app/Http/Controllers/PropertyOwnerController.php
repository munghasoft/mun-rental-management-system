<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\Owner;
use App\Models\Property;
use App\Models\PropertyOwner;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PropertyOwnerController extends Controller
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
     * Find a property belonging to the current organization.
     */
    private function findProperty(Request $request, int $propertyId): Property
    {
        return Property::query()
            ->where(
                'organization_id',
                $this->currentOrganization($request)->id
            )
            ->findOrFail($propertyId);
    }

    /**
     * Find an ownership record belonging to the selected property
     * and current organization.
     */
    private function findPropertyOwner(
        Request $request,
        Property $property,
        int $propertyOwnerId
    ): PropertyOwner {
        return PropertyOwner::query()
            ->where('organization_id', $this->currentOrganization($request)->id)
            ->where('property_id', $property->id)
            ->findOrFail($propertyOwnerId);
    }

    /**
     * Prevent the property's active ownership percentages
     * from exceeding 100%.
     */
    private function checkOwnershipPercentage(
        Property $property,
        float $percentage,
        ?int $ignoreId = null,
        ?string $startDate = null,
        ?string $endDate = null
    ): void {
        $today = now()->toDateString();

        $isCurrentlyActive =
            (!$startDate || $startDate <= $today) &&
            (!$endDate || $endDate >= $today);

        // Historical or future ownership does not affect today's total.
        if (!$isCurrentlyActive) {
            return;
        }

        $query = PropertyOwner::query()
            ->where('organization_id', $property->organization_id)
            ->where('property_id', $property->id)
            ->where(function ($query) use ($today) {
                $query->whereNull('ownership_start_date')
                    ->orWhereDate('ownership_start_date', '<=', $today);
            })
            ->where(function ($query) use ($today) {
                $query->whereNull('ownership_end_date')
                    ->orWhereDate('ownership_end_date', '>=', $today);
            });

        if ($ignoreId !== null) {
            $query->where('id', '!=', $ignoreId);
        }

        $existingPercentage = (float) $query->sum('ownership_percentage');

        if (($existingPercentage + $percentage) > 100.00) {
            throw ValidationException::withMessages([
                'ownership_percentage' =>
                    'The total active ownership percentage for this property cannot exceed 100%.',
            ]);
        }
    }

    /**
     * Assign an existing owner to a property.
     */
    public function store(Request $request, int $property)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $propertyRecord = $this->findProperty($request, $property);

        $organization = $this->currentOrganization($request);

        $validated = $request->validate([
            'owner_id' => [
                'required',
                'integer',
                Rule::exists('owners', 'id')
                    ->where('organization_id', $organization->id),
            ],
            'ownership_percentage' => [
                'required',
                'numeric',
                'gt:0',
                'lte:100',
            ],
            'ownership_start_date' => [
                'nullable',
                'date',
            ],
            'ownership_end_date' => [
                'nullable',
                'date',
                'after_or_equal:ownership_start_date',
            ],
            'is_primary_contact' => [
                'sometimes',
                'boolean',
            ],
            'notes' => [
                'nullable',
                'string',
            ],
        ]);

        return DB::transaction(function () use (
            $validated,
            $propertyRecord,
            $organization
        ) {
            $owner = Owner::query()
                ->where('organization_id', $organization->id)
                ->findOrFail($validated['owner_id']);

            // Prevent the same owner from being assigned twice
            // to the same property.
            $alreadyAssigned = PropertyOwner::query()
                ->where('organization_id', $organization->id)
                ->where('property_id', $propertyRecord->id)
                ->where('owner_id', $owner->id)
                ->exists();

            if ($alreadyAssigned) {
                throw ValidationException::withMessages([
                    'owner_id' => 'This owner is already linked to this property.',
                ]);
            }

            $percentage = (float) $validated['ownership_percentage'];

            $startDate = $validated['ownership_start_date'] ?? null;
            $endDate = $validated['ownership_end_date'] ?? null;

            $this->checkOwnershipPercentage(
                $propertyRecord,
                $percentage,
                null,
                $startDate,
                $endDate
            );

            $isPrimary = $validated['is_primary_contact'] ?? false;

            // Only one ownership record can be the primary contact.
            if ($isPrimary) {
                PropertyOwner::query()
                    ->where('organization_id', $organization->id)
                    ->where('property_id', $propertyRecord->id)
                    ->update(['is_primary_contact' => false]);
            }

            $ownership = new PropertyOwner();

            $ownership->organization_id = $organization->id;
            $ownership->property_id = $propertyRecord->id;
            $ownership->owner_id = $owner->id;

            // Preserve the existing database columns.
            $ownership->owner_name = $owner->full_name;
            $ownership->phone = $owner->phone;
            $ownership->email = $owner->email ?? '';

            $ownership->ownership_percentage = $percentage;
            $ownership->ownership_start_date = $startDate;
            $ownership->ownership_end_date = $endDate;
            $ownership->is_primary_contact = $isPrimary;
            $ownership->notes = $validated['notes'] ?? null;

            $ownership->save();

            return redirect()
                ->route('properties.show', $propertyRecord->id)
                ->with('success', 'Owner assigned to property successfully.');
        });
    }

    /**
     * Update an existing property ownership record.
     */
    public function update(
        Request $request,
        int $property,
        int $propertyOwner
    ): RedirectResponse {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $propertyRecord = $this->findProperty($request, $property);

        $ownership = $this->findPropertyOwner(
            $request,
            $propertyRecord,
            $propertyOwner
        );

        $validated = $request->validate([
            'ownership_percentage' => [
                'required',
                'numeric',
                'gt:0',
                'lte:100',
            ],
            'ownership_start_date' => [
                'nullable',
                'date',
            ],
            'ownership_end_date' => [
                'nullable',
                'date',
                'after_or_equal:ownership_start_date',
            ],
            'is_primary_contact' => [
                'sometimes',
                'boolean',
            ],
            'notes' => [
                'nullable',
                'string',
            ],
        ]);

        return DB::transaction(function () use (
            $validated,
            $ownership,
            $propertyRecord
        ) {
            $percentage = (float) $validated['ownership_percentage'];

            $startDate = $validated['ownership_start_date'] ?? null;
            $endDate = $validated['ownership_end_date'] ?? null;

            $this->checkOwnershipPercentage(
                $propertyRecord,
                $percentage,
                $ownership->id,
                $startDate,
                $endDate
            );

            $isPrimary = $validated['is_primary_contact'] ?? false;

            if ($isPrimary) {
                PropertyOwner::query()
                    ->where('organization_id', $propertyRecord->organization_id)
                    ->where('property_id', $propertyRecord->id)
                    ->where('id', '!=', $ownership->id)
                    ->update(['is_primary_contact' => false]);
            }

            $ownership->ownership_percentage = $percentage;
            $ownership->ownership_start_date = $startDate;
            $ownership->ownership_end_date = $endDate;
            $ownership->is_primary_contact = $isPrimary;
            $ownership->notes = $validated['notes'] ?? null;

            $ownership->save();

            return redirect()
                ->route('properties.show', $propertyRecord->id)
                ->with('success', 'Property ownership updated successfully.');
        });
    }

    /**
     * Remove an owner from a property.
     */
    public function destroy(
        Request $request,
        int $property,
        int $propertyOwner
    ): RedirectResponse {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
        ]);

        $propertyRecord = $this->findProperty($request, $property);

        $ownership = $this->findPropertyOwner(
            $request,
            $propertyRecord,
            $propertyOwner
        );

        $ownership->delete();

        return redirect()
            ->route('properties.show', $propertyRecord->id)
            ->with('success', 'Owner removed from property successfully.');
    }
}