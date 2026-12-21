<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Organization;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{

    // Get the organization selected by the authenticated user.

    private function currentOrganization(Request $request): Organization
    {
        $organization = $request->attributes->get('currentOrganization');

        abort_unless($organization instanceof Organization, 403);

        return $organization;
    }

    // Get the user's role in the current organization.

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


    // Find an invoice belonging to the current organization.
    private function findInvoice(Request $request, int $invoiceId): Invoice
    {
        $organization = $this->currentOrganization($request);

        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $query = Invoice::query()
            ->where('organization_id', $organization->id)
            ->with([
                'tenant',
                'unit.property',
                'tenancy',
                'items',
                'allocations.payment.recorder',
            ]);

        // Staff can only access invoices for their assigned properties.
        if ($this->currentRole($request) === 'staff') {
            $query->whereHas('unit.property.userAssignments', function ($assignmentQuery) use ($user, $organization) {
                $assignmentQuery
                    ->where('organization_id', $organization->id)
                    ->where('user_id', $user->id)
                    ->where('is_active', true)
                    ->whereNull('ended_at');
            });
        }

        return $query->findOrFail($invoiceId);
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        // Get the current organization.
        $organization = $this->currentOrganization($request);

        // Get the user's role.
        $role = $this->currentRole($request);

        // Get the authenticated user.
        $user = $request->user();

        // Retrieve invoices belonging to this organization.
        $query = Invoice::query()
            ->where('organization_id', $organization->id)
            ->with([
                'tenant',
                'unit.property',
                'tenancy',
            ])
            ->orderByDesc('created_at');

        // Staff can only see invoices for their assigned properties.
        if ($role === 'staff') {
            $query->whereHas('unit.property.userAssignments', function ($assignmentQuery) use ($user, $organization) {
                $assignmentQuery
                    ->where('organization_id', $organization->id)
                    ->where('user_id', $user->id)
                    ->where('is_active', true)
                    ->whereNull('ended_at');
            });
        }

        // Display the invoice listing.
        return Inertia::render('invoices/index', [
            'invoices' => $query->paginate(15)->withQueryString(),

            'canManage' => in_array(
                $role,
                ['organization_owner', 'admin', 'manager'],
                true
            ),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, int $invoice): Response
    {
        // Find the invoice within the current organization's records.
        $invoice = $this->findInvoice($request, $invoice);

        // Display the invoice details.
        return Inertia::render('invoices/show', [
            'invoice' => $invoice,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
