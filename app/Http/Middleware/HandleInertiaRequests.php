<?php

namespace App\Http\Middleware;

use App\Services\OrganizationContext;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     */
    protected $rootView = 'app';

    /**
     * Get the Inertia version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Share data with all Inertia pages.
     */
    public function share(Request $request): array
    {
        // Generate a random inspirational quote.
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        // Get the currently authenticated user.
        $user = $request->user();

        // First check whether organization middleware already resolved it.
        $organization = $request->attributes->get('currentOrganization');

        // If it has not been resolved yet, use our OrganizationContext service.
        if (!$organization && $user) {
            $organization = app(OrganizationContext::class)->resolve($user);
        }

        return array_merge(parent::share($request), [
            'name' => config('app.name'),

            'quote' => [
                'message' => trim($message),
                'author' => trim($author),
            ],

            'auth' => [
                'user' => $user,
            ],

            'currentOrganization' => $organization ? [
                'id' => $organization->id,
                'name' => $organization->name,
            ] : null,
        ]);
    }
}