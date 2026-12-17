<?php

namespace App\Http\Middleware;

use App\Services\OrganizationContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class OrganizationContextMiddleware
{
    /**
     * Store the organization context service.
     */
    protected OrganizationContext $organizationContext;

    /**
     * Receive the service when Laravel creates this middleware.
     */
    public function __construct(OrganizationContext $organizationContext)
    {
        $this->organizationContext = $organizationContext;
    }

    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Get the currently authenticated user.
        
        $user = $request->user();

        // Resolve the organization this user is authorized to access.

        $organization = $this->organizationContext->resolve($user);


        // If no valid organization exists, redirect to onboarding.

        if (!$organization) {
            return redirect()->route('organization.onboarding');
        }

        // Make the resolved organization available throughout this request.

        $request->attributes->set(
            'currentOrganization',
            $organization
        );

        // Allow the request to continue.

        return $next($request);
    }
}