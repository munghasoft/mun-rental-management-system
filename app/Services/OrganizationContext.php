<?php

namespace App\Services;

use App\Models\Organization;
use App\Models\User;

class OrganizationContext
{
    /**
     * The session key used to remember the selected organization.
     */
    private const SESSION_KEY = 'current_organization_id';

    /**
     * Resolve the organization the authenticated user is currently using.
     */
    public function resolve(User $user): ?Organization
    {
        // Get all organizations where this user has active membership.

        $organizations = $user->organizations()
            ->wherePivot('status', 'active')
            ->get();

        // Read the organization ID stored in the user's session.

        $selectedOrganizationId = session(self::SESSION_KEY);

        // If an organization has already been selected, validate it.

        if ($selectedOrganizationId) {

            $organization = $organizations->firstWhere(
                'id',
                $selectedOrganizationId
            );

            // Only return it if the user still has active membership.

            if ($organization) {
                return $organization;
            }

            // The stored selection is no longer valid.

            session()->forget(self::SESSION_KEY);
        }

        // Automatically select an organization if the user has exactly one.

        if ($organizations->count() === 1) {

            $organization = $organizations->first();

            session()->put(self::SESSION_KEY, $organization->id);

            return $organization;
        }

        // No organization or multiple organizations without a selection.
        
        return null;
    }
}