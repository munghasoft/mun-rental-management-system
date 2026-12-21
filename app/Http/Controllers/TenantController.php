<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Tenant;
use App\Models\Tenancy;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;
use Illuminate\Support\Str;

class TenantController extends Controller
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
     * Retrieve a tenant belonging to the current organization.
     *
     * Staff members can only access tenants in their assigned properties.
     */
    private function findTenant(Request $request, int $tenantId): Tenant
    {
        $organization = $this->currentOrganization($request);
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $query = Tenant::query()
            ->where('organization_id', $organization->id);

        if ($this->currentRole($request) === 'staff') {
            $query->whereHas('unit.property.userAssignments', function ($assignmentQuery) use ($user) {
                $assignmentQuery
                    ->where('user_id', $user->id)
                    ->where('is_active', true)
                    ->whereNull('ended_at');
            });
        }

        return $query->findOrFail($tenantId);
    }

    /**
     * Display the tenant listing.
     */
    public function index(Request $request): Response
    {
        $organization = $this->currentOrganization($request);
        $role = $this->currentRole($request);
        $user = $request->user();

        $query = Tenant::query()
            ->where('organization_id', $organization->id)
            ->with(['unit.property'])
            ->withCount('tenancies')
            ->orderByDesc('created_at');

        // Staff members only see tenants in their assigned properties.
        if ($role === 'staff') {
            $query->whereHas('unit.property.userAssignments', function ($assignmentQuery) use ($user) {
                $assignmentQuery
                    ->where('user_id', $user->id)
                    ->where('is_active', true)
                    ->whereNull('ended_at');
            });
        }

        return Inertia::render('tenants/index', [
            'tenants' => $query->paginate(15)->withQueryString(),

            'canManage' => in_array(
                $role,
                ['organization_owner', 'admin', 'manager'],
                true
            ),
        ]);
    }

    /**
     * Display the tenant registration form.
     */
    public function create(Request $request): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        // Only show vacant units without an active tenancy.
        $availableUnits = Unit::query()
            ->where('organization_id', $organization->id)
            ->where('status', 'vacant')
            ->whereDoesntHave('tenancies', function ($query) {
                $query->where('status', 'active');
            })
            ->with('property')
            ->orderBy('property_id')
            ->orderBy('unit_number')
            ->get();

        return Inertia::render('tenants/create', [
            'availableUnits' => $availableUnits,
        ]);
    }

    /**
     * Register a tenant and create their initial active tenancy.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        $validated = $request->validate([
            'unit_id' => ['required', 'integer'],
            'full_name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:20'],
            'nin_number' => ['nullable', 'string', 'max:20'],
            'next_of_kin_name' => ['nullable', 'string', 'max:150'],
            'next_of_kin_phone' => ['nullable', 'string', 'max:20'],
            'move_in_date' => ['required', 'date', 'before_or_equal:today'],
            'rent_start_date' => ['required', 'date', 'after_or_equal:move_in_date',],
            'rent_months' => [ 'required', 'integer', 'min:1', 'max:120',],
            'security_deposit' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($validated, $organization) {

            // Lock the selected unit to prevent simultaneous registrations.
            $unit = Unit::query()
                ->where('organization_id', $organization->id)
                ->lockForUpdate()
                ->findOrFail($validated['unit_id']);

            // The unit must be vacant before a new tenancy can begin.
            if ($unit->status !== 'vacant') {
                throw ValidationException::withMessages([
                    'unit_id' => 'This unit is no longer vacant. Please select another unit.',
                ]);
            }

            // A unit must not already have an active tenancy.
            $hasActiveTenancy = Tenancy::query()
                ->where('organization_id', $organization->id)
                ->where('unit_id', $unit->id)
                ->where('status', 'active')
                ->exists();

            if ($hasActiveTenancy) {
                throw ValidationException::withMessages([
                    'unit_id' => 'This unit already has an active tenancy.',
                ]);
            }

            // Create the tenant's personal record.
            $tenant = new Tenant();

            $tenant->organization_id = $organization->id;
            $tenant->unit_id = $unit->id;
            $tenant->full_name = $validated['full_name'];
            $tenant->phone = $validated['phone'];
            $tenant->nin_number = $validated['nin_number'] ?? null;
            $tenant->next_of_kin_name = $validated['next_of_kin_name'] ?? null;
            $tenant->next_of_kin_phone = $validated['next_of_kin_phone'] ?? null;
            $tenant->move_in_date = $validated['move_in_date'];
            $tenant->security_deposit = $validated['security_deposit'];
            $tenant->credit_balance = 0;
            $tenant->is_active = true;

            $tenant->save();

            // Create the initial rental arrangement.
            $tenancy = new Tenancy();

            $tenancy->organization_id = $organization->id;
            $tenancy->tenant_id = $tenant->id;
            $tenancy->unit_id = $unit->id;
            $tenancy->move_in_date = $validated['move_in_date'];
            $tenancy->rent_start_date = $validated['rent_start_date'];
            $tenancy->rent_months = $validated['rent_months'];
            $tenancy->monthly_rent = $unit->monthly_rent;
            $tenancy->security_deposit = $validated['security_deposit'];
            $tenancy->status = 'active';

            $tenancy->save();


            // Get the agreed rent start date.
            $rentStartDate = Carbon::parse($validated['rent_start_date']);

            // Get the monthly rent directly from the database.
            $monthlyRent = $unit->monthly_rent;

            // Get the number of months selected during registration.
            $rentMonths = (int) $validated['rent_months'];

            // Generate one invoice for each monthly rent period.
            for ($month = 0; $month < $rentMonths; $month++) {

                // Calculate the beginning of this rent period.
                $periodStart = $rentStartDate->copy()
                    ->addMonthsNoOverflow($month);

                // Calculate the beginning of the next rent period.
                $nextPeriodStart = $rentStartDate->copy()
                    ->addMonthsNoOverflow($month + 1);

                // The current period ends one day before the next period.
                $periodEnd = $nextPeriodStart->copy()->subDay();

                // Create the rent invoice.
                $invoice = new Invoice();

                $invoice->organization_id = $organization->id;
                $invoice->tenant_id = $tenant->id;
                $invoice->tenancy_id = $tenancy->id;
                $invoice->unit_id = $unit->id;

                $invoice->invoice_number = 'INV-' . strtoupper((string) Str::uuid());

                $invoice->billing_month = $periodStart->month;
                $invoice->billing_year = $periodStart->year;

                $invoice->billing_period_start = $periodStart->toDateString();
                $invoice->billing_period_end = $periodEnd->toDateString();

                $invoice->rent_amount = $monthlyRent;
                $invoice->water_amount = 0;
                $invoice->garbage_fee = 0;
                $invoice->security_fee = 0;
                $invoice->other_charges = 0;

                $invoice->total_amount = $monthlyRent;
                $invoice->amount_paid = 0;
                $invoice->balance_due = $monthlyRent;

                // Rent is due at the beginning of its agreed period.
                $invoice->due_date = $periodStart->toDateString();

                // Creating an invoice does not mean payment was received.
                $invoice->status = 'unpaid';

                $invoice->save();

                // Create the rent item belonging to this invoice.
                $invoiceItem = new InvoiceItem();

                $invoiceItem->organization_id = $organization->id;
                $invoiceItem->invoice_id = $invoice->id;
                $invoiceItem->description = 'Rent from '
                    . $periodStart->format('d M Y')
                    . ' to '
                    . $periodEnd->format('d M Y');

                $invoiceItem->item_type = 'rent';
                $invoiceItem->quantity = 1;
                $invoiceItem->unit_price = $monthlyRent;
                $invoiceItem->amount = $monthlyRent;

                $invoiceItem->save();
            }

            // Mark the unit as occupied after the tenancy and all initial invoices are saved.
            $unit->status = 'occupied';
            $unit->save();
        });

        return redirect()
            ->route('tenants.index')
            ->with('success', 'Tenant registered and tenancy created successfully.');
    }

    /**
     * Display tenant details and rental history.
     */
    public function show(Request $request, int $tenant): Response
    {
        $tenantRecord = $this->findTenant($request, $tenant);

        $tenantRecord->load([
            'unit.property',
            'tenancies' => function ($query) {
                $query->with('unit.property')
                    ->orderByDesc('move_in_date');
            },
        ]);

        $role = $this->currentRole($request);

        return Inertia::render('tenants/show', [
            'tenant' => $tenantRecord,

            'canManage' => in_array(
                $role,
                ['organization_owner', 'admin', 'manager'],
                true
            ),

            'canDelete' => in_array(
                $role,
                ['organization_owner', 'admin'],
                true
            ),
        ]);
    }

    /**
     * Display the tenant editing form.
     */
  public function edit(Request $request, int $tenant): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        $tenantRecord = $this->findTenant($request, $tenant);

        $tenantRecord->load('unit.property');

        // Retrieve this tenant's active tenancy within the current organization.
        $activeTenancy = Tenancy::query()
            ->where('organization_id', $organization->id)
            ->where('tenant_id', $tenantRecord->id)
            ->where('status', 'active')
            ->with('unit.property')
            ->first();

        return Inertia::render('tenants/edit', [
            'tenant' => $tenantRecord,
            'activeTenancy' => $activeTenancy,
        ]);
    }

    /**
     * Update a tenant's personal information.
     *
     * Unit changes and rental dates are handled through the tenancy workflow.
     */
  public function update(Request $request, int $tenant): RedirectResponse
    {
        // Only authorized organization roles can edit tenants.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        // Get the organization selected by the signed-in user.
        $organization = $this->currentOrganization($request);

        // Find the tenant inside the current organization.
        $tenantRecord = $this->findTenant($request, $tenant);

        // Validate all submitted tenant and tenancy information.
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:20'],
            'nin_number' => ['nullable', 'string', 'max:20'],
            'next_of_kin_name' => ['nullable', 'string', 'max:150'],
            'next_of_kin_phone' => ['nullable', 'string', 'max:20'],

            'move_in_date' => [
                'required',
                'date',
                'before_or_equal:today',
            ],

            'rent_start_date' => [
                'required',
                'date',
                'after_or_equal:move_in_date',
            ],

            'rent_months' => [
                'required',
                'integer',
                'min:1',
                'max:120',
            ],

            'monthly_rent' => [
                'required',
                'numeric',
                'min:0',
            ],

            'security_deposit' => [
                'required',
                'numeric',
                'min:0',
            ],
        ]);

        // Update the tenant and current tenancy together.
        DB::transaction(function () use (
            $validated,
            $tenantRecord,
            $organization
        ) {
            // Lock the tenant record during this update.
            $tenant = Tenant::query()
                ->where('organization_id', $organization->id)
                ->lockForUpdate()
                ->findOrFail($tenantRecord->id);

            // Find and lock the tenant's current active tenancy.
            $tenancy = Tenancy::query()
                ->where('organization_id', $organization->id)
                ->where('tenant_id', $tenant->id)
                ->where('status', 'active')
                ->lockForUpdate()
                ->first();

            if (!$tenancy) {
                throw ValidationException::withMessages([
                    'move_in_date' => 'This tenant has no active tenancy to update.',
                ]);
            }

            // Determine whether the rent arrangement has changed.
            $rentArrangementChanged =
                $tenancy->rent_start_date?->toDateString()
                    !== $validated['rent_start_date']
                || (int) $tenancy->rent_months !== (int) $validated['rent_months']
                || (float) $tenancy->monthly_rent !== (float) $validated['monthly_rent'];

            // Get all invoices belonging to this tenancy.
            $invoices = Invoice::query()
                ->where('organization_id', $organization->id)
                ->where('tenancy_id', $tenancy->id)
                ->lockForUpdate()
                ->get();

            // Check whether the original move-in date has changed.
            $moveInDateChanged =
                $tenancy->move_in_date?->toDateString()
                !== $validated['move_in_date'];

            // Preserve the original move-in date once invoices exist.
            if ($moveInDateChanged && $invoices->isNotEmpty()) {
                throw ValidationException::withMessages([
                    'move_in_date' =>
                        'The move-in date cannot be changed because invoices already exist for this tenancy.',
                ]);
            }
            
           // Protect all existing invoices from being deleted or rewritten.

            if ($rentArrangementChanged && $invoices->isNotEmpty()) {
                throw ValidationException::withMessages([
                    'rent_start_date' =>
                        'The rent arrangement cannot be changed because invoices already exist for this tenancy. Existing financial records must be preserved.',
                ]);
            }

            // Check whether the security deposit has already been used
            // in financial transactions.
            $securityDepositChanged =
                (float) $tenancy->security_deposit
                !== (float) $validated['security_deposit'];

            if ($securityDepositChanged) {

                $hasDepositTransactions = DB::table('security_deposit_transactions')
                    ->where('organization_id', $organization->id)
                    ->where('tenancy_id', $tenancy->id)
                    ->exists();

                if ($hasDepositTransactions) {
                    throw ValidationException::withMessages([
                        'security_deposit' =>
                            'The security deposit cannot be changed because transactions already exist for this tenancy.',
                    ]);
                }
            }

            // Update the tenant's personal information.

            $tenant->full_name = $validated['full_name'];
            $tenant->phone = $validated['phone'];
            $tenant->nin_number = $validated['nin_number'] ?? null;
            $tenant->next_of_kin_name = $validated['next_of_kin_name'] ?? null;
            $tenant->next_of_kin_phone = $validated['next_of_kin_phone'] ?? null;

            // Keep the tenant's occupancy and deposit information synchronized.

            $tenant->move_in_date = $validated['move_in_date'];
            $tenant->security_deposit = $validated['security_deposit'];

            $tenant->save();

            // Update the current tenancy.

            $tenancy->move_in_date = $validated['move_in_date'];
            $tenancy->rent_start_date = $validated['rent_start_date'];
            $tenancy->rent_months = $validated['rent_months'];
            $tenancy->monthly_rent = $validated['monthly_rent'];
            $tenancy->security_deposit = $validated['security_deposit'];

            $tenancy->save();

            // Rebuild unpaid rent invoices if the rent arrangement changed.
            // Generate rent invoices only when no previous invoices exist.
            if ($rentArrangementChanged) {

                $this->generateRentInvoices(
                    $organization,
                    $tenant,
                    $tenancy,
                    (int) $validated['rent_months']
                );
            }
        });

        return redirect()
            ->route('tenants.show', $tenantRecord->id)
            ->with('success', 'Tenant and tenancy information updated successfully.');
    }

    /**
     * Deactivate a tenant without deleting their rental history.
     */
    public function destroy(Request $request, int $tenant): RedirectResponse
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
        ]);

        $tenantRecord = $this->findTenant($request, $tenant);

        $hasActiveTenancy = $tenantRecord->tenancies()
            ->where('status', 'active')
            ->exists();

        if ($hasActiveTenancy) {
            throw ValidationException::withMessages([
                'tenant' => 'This tenant has an active tenancy. End the tenancy before deactivating the tenant.',
            ]);
        }

        $tenantRecord->is_active = false;
        $tenantRecord->save();

        return redirect()
            ->route('tenants.index')
            ->with('success', 'Tenant deactivated successfully. Their rental history has been preserved.');
    }

    private function generateRentInvoices(
        Organization $organization,
        Tenant $tenant,
        Tenancy $tenancy,
        int $rentMonths
    ): void {

        // Get the agreed rent start date.
        $rentStartDate = Carbon::parse($tenancy->rent_start_date);

        // Get the monthly rent from the tenancy record.
        $monthlyRent = $tenancy->monthly_rent;

        // Generate one invoice for every agreed rent month.
        for ($month = 0; $month < $rentMonths; $month++) {

            // Calculate the beginning of this rent period.
            $periodStart = $rentStartDate->copy()
                ->addMonthsNoOverflow($month);

            // Calculate the beginning of the next rent period.
            $nextPeriodStart = $rentStartDate->copy()
                ->addMonthsNoOverflow($month + 1);

            // End this period one day before the next period begins.
            $periodEnd = $nextPeriodStart->copy()->subDay();

            // Create the invoice.
            $invoice = new Invoice();

            $invoice->organization_id = $organization->id;
            $invoice->tenant_id = $tenant->id;
            $invoice->tenancy_id = $tenancy->id;
            $invoice->unit_id = $tenancy->unit_id;

            $invoice->invoice_number = 'INV-' . strtoupper((string) Str::uuid());

            $invoice->billing_month = $periodStart->month;
            $invoice->billing_year = $periodStart->year;

            $invoice->billing_period_start = $periodStart->toDateString();
            $invoice->billing_period_end = $periodEnd->toDateString();

            $invoice->rent_amount = $monthlyRent;
            $invoice->water_amount = 0;
            $invoice->garbage_fee = 0;
            $invoice->security_fee = 0;
            $invoice->other_charges = 0;

            $invoice->total_amount = $monthlyRent;
            $invoice->amount_paid = 0;
            $invoice->balance_due = $monthlyRent;

            $invoice->due_date = $periodStart->toDateString();
            $invoice->status = 'unpaid';

            $invoice->save();

            // Create the rent item belonging to this invoice.
            $invoiceItem = new InvoiceItem();

            $invoiceItem->organization_id = $organization->id;
            $invoiceItem->invoice_id = $invoice->id;

            $invoiceItem->description = 'Rent from '
                . $periodStart->format('d M Y')
                . ' to '
                . $periodEnd->format('d M Y');

            $invoiceItem->item_type = 'rent';
            $invoiceItem->quantity = 1;
            $invoiceItem->unit_price = $monthlyRent;
            $invoiceItem->amount = $monthlyRent;

            $invoiceItem->save();
        }
    }
}
