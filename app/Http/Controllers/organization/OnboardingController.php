<?php

namespace App\Http\Controllers\organization;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\Request;
use App\Models\Organization;
use App\Models\Owner;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class OnboardingController extends Controller
{
    // display the onboarding form

    public function create()
    {
        return \Inertia\Inertia::render('organization/onboarding');
    }

    // handle the form submission

    public function store(Request $request): RedirectResponse
    {
        // validate the request data
        
        $validated = $request->validate([
            'organization_name' => ['required', 'string', 'max:150'],
            'owner_full_name' => ['required', 'string', 'max:150'],
            'owner_phone' => ['required', 'string', 'max:20'],
            'owner_email' => ['nullable', 'string', 'email', 'max:150'],
        ]);

        $user = $request->user();


        // database transaction to ensure atomicity

        $organization = DB::transaction(function () use ($validated, $user) {

            // Lock this user's database row while onboarding is processed.

            User::query()
                ->whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Check again after obtaining the lock.
            $alreadyOwnsOrganization = $user->organizations()
                ->wherePivot('role', 'organization_owner')
                ->wherePivot('status', 'active')
                ->exists();

            if ($alreadyOwnsOrganization) {
                throw ValidationException::withMessages([
                    'organization_name' => 'You have already completed organization onboarding.',
                ]);
            }

            
            // create the organization

            $organization = Organization::create([

                'name' => $validated['organization_name'],
                'owner_phone' => $validated['owner_phone'],
            ]);

            // create the owner and associate it with the organization

            $owner = $organization->owners()->create([
                'full_name' => $validated['owner_full_name'],
                'phone' => $validated['owner_phone'],
                'email' => $validated['owner_email'] ?? null,
            ]);

            // attach the user to the organization with the role of 'organization_owner'

            $organization->users()->attach($user->id, [
                'role' => 'organization_owner',
                'status' => 'active',
                'joined_at' => now(),
            ]);

            // create a user access record for the owner

            $ownerAccess = $owner->userAccesses()->make([
                'user_id' => $user->id,
                'status' => 'active',
                'accepted_at' => now(),
            ]);
            $ownerAccess->organization()->associate($organization);
            $ownerAccess->save();

            return $organization;
        });

        // Save the newly created organization as the current organization.
        
        $request->session()->put(
            'current_organization_id',
            $organization->id
        );

        // redirect to the subscription page with a success message

        return to_route('subscription.plans.index')
            ->with('success', 'Organization and owner created successfully. Please proceed to select a subscription plan.');
    }
}
