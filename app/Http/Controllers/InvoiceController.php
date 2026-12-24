<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Organization;
use App\Models\User;
use App\Models\Property;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Models\InvoiceItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Barryvdh\DomPDF\Facade\Pdf;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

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

        // Get the user's role in this organization.
        $role = $this->currentRole($request);

        // Get the authenticated user.
        $user = $request->user();

        // Validate the filters submitted through the URL.
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'property_id' => ['nullable', 'integer'],
            'status' => ['nullable', 'in:unpaid,partially_paid,paid,overdue,cancelled'],
            'billing_month' => ['nullable', 'integer', 'between:1,12'],
            'billing_year' => ['nullable', 'integer', 'between:2000,2100'],
        ]);

        // Start with invoices belonging to the current organization.
        $query = Invoice::query()
            ->where('organization_id', $organization->id)
            ->with([
                'tenant',
                'unit.property',
                'tenancy',
            ]);

        // Staff can only access invoices for their assigned properties.
        if ($role === 'staff') {
            $query->whereHas(
                'unit.property.userAssignments',
                function ($assignmentQuery) use ($user, $organization) {
                    $assignmentQuery
                        ->where('organization_id', $organization->id)
                        ->where('user_id', $user->id)
                        ->where('is_active', true)
                        ->whereNull('ended_at');
                }
            );
        }

        // Search by invoice number, tenant name or tenant phone.
        if (!empty($filters['search'])) {
            $search = trim($filters['search']);

            $query->where(function ($searchQuery) use ($search) {
                $searchQuery
                    ->where('invoice_number', 'like', "%{$search}%")
                    ->orWhereHas('tenant', function ($tenantQuery) use ($search) {
                        $tenantQuery
                            ->where('full_name', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    });
            });
        }

        // Filter invoices by property.
        if (!empty($filters['property_id'])) {
            $query->whereHas('unit', function ($unitQuery) use ($filters) {
                $unitQuery->where('property_id', $filters['property_id']);
            });
        }

        // Filter invoices by payment status.
        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        // Filter invoices by billing month.
        if (!empty($filters['billing_month'])) {
            $query->where('billing_month', $filters['billing_month']);
        }

        // Filter invoices by billing year.
        if (!empty($filters['billing_year'])) {
            $query->where('billing_year', $filters['billing_year']);
        }

        // Retrieve properties available to this user.
        $propertyQuery = Property::query()
            ->where('organization_id', $organization->id);

        // Staff can only filter by their assigned properties.
        if ($role === 'staff') {
            $propertyQuery->whereHas(
                'userAssignments',
                function ($assignmentQuery) use ($user, $organization) {
                    $assignmentQuery
                        ->where('organization_id', $organization->id)
                        ->where('user_id', $user->id)
                        ->where('is_active', true)
                        ->whereNull('ended_at');
                }
            );
        }

        $properties = $propertyQuery
            ->orderBy('name')
            ->get(['id', 'name']);

        // Display the filtered invoice listing.
        return Inertia::render('invoices/index', [
            'invoices' => $query
                ->orderByDesc('created_at')
                ->paginate(15)
                ->withQueryString(),

            'properties' => $properties,

            'filters' => $filters,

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
        $invoice = $this->findInvoice($request, $invoice);
        $role = $this->currentRole($request);

        // Only authorized organization members can manage invoices.
        $canManage = in_array(
            $role,
            ['organization_owner', 'admin', 'manager'],
            true
        );

        // Check whether payments have been recorded.
        $hasPayments = $invoice->allocations()->exists()
            || (float) $invoice->amount_paid > 0;

        // Check whether invoice items are linked to utility bills.
        $hasUtilityAllocations = $invoice->items()
            ->whereHas('utilityBillAllocations')
            ->exists();

        // Determine whether this invoice can be edited.
        $canEdit = $canManage
            && !$hasPayments
            && !$hasUtilityAllocations
            && !in_array($invoice->status, ['paid', 'partially_paid', 'cancelled'], true);

        // Only unpaid and overdue invoices can be cancelled.
        $canCancel = $canManage
            && !$hasPayments
            && !$hasUtilityAllocations
            && in_array($invoice->status, ['unpaid', 'overdue'], true);

        return Inertia::render('invoices/show', [
            'invoice' => $invoice,
            'canEdit' => $canEdit,
            'canCancel' => $canCancel,
        ]);
    }


    /**
     * Download an invoice as a PDF document.
     */
    public function downloadPdf(Request $request, int $invoice): HttpResponse
    {
        // Retrieve the invoice using the existing organization and staff restrictions.
        $invoice = $this->findInvoice($request, $invoice);

        // Generate a PDF using the invoice information.
        $pdf = Pdf::loadView('invoices.pdf', [
            'invoice' => $invoice,
        ]);

        // Set the PDF page size and orientation.
        $pdf->setPaper('A4', 'portrait');

        // Download the generated PDF using the invoice number as its filename.
        return $pdf->download($invoice->invoice_number . '.pdf');
    }

    /**
     * Open an invoice PDF for printing.
     */
    public function printInvoice(Request $request, int $invoice): HttpResponse
    {
        // Retrieve the invoice using the existing organization and staff restrictions.
        $invoice = $this->findInvoice($request, $invoice);

        // Generate the invoice using our existing PDF template.
        $pdf = Pdf::loadView('invoices.pdf', [
            'invoice' => $invoice,
        ]);

        // Use A4 portrait paper.
        $pdf->setPaper('A4', 'portrait');

        // Display the PDF in the browser instead of downloading it.
        return $pdf->stream($invoice->invoice_number . '.pdf');
    }

    // Cancel invoice if it is unpaid

    public function cancel(Request $request, int $invoice): RedirectResponse
    {
        $organization = $this->currentOrganization($request);
        $role = $this->currentRole($request);

        // Only authorized organization members can cancel invoices.
        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        // Validate the reason for cancellation.
        $validated = $request->validate([
            'cancellation_reason' => ['required', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($invoice, $organization, $validated) {

            // Retrieve and lock the invoice belonging to this organization.
            $invoiceRecord = Invoice::query()
                ->where('organization_id', $organization->id)
                ->lockForUpdate()
                ->findOrFail($invoice);

            // Only unpaid or overdue invoices can be cancelled.
            if (!in_array($invoiceRecord->status, ['unpaid', 'overdue'], true)) {
                throw ValidationException::withMessages([
                    'invoice' => 'Only unpaid or overdue invoices can be cancelled.',
                ]);
            }

            // Never cancel an invoice with recorded payments.
            if (
                $invoiceRecord->allocations()->exists()
                || (float) $invoiceRecord->amount_paid > 0
            ) {
                throw ValidationException::withMessages([
                    'invoice' => 'This invoice cannot be cancelled because payments have been recorded.',
                ]);
            }

            // Protect utility bills already linked to invoice items.
            if ($invoiceRecord->items()->whereHas('utilityBillAllocations')->exists()) {
                throw ValidationException::withMessages([
                    'invoice' => 'This invoice cannot be cancelled because its items are linked to utility bills.',
                ]);
            }

            // Preserve the invoice and record its cancellation details.
            $invoiceRecord->status = 'cancelled';
            $invoiceRecord->cancelled_at = now();
            $invoiceRecord->cancellation_reason = $validated['cancellation_reason'];

            $invoiceRecord->save();
        });

        return redirect()
            ->route('invoices.show', $invoice)
            ->with('success', 'Invoice cancelled successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
   public function edit(Request $request, int $invoice): Response
    {
        // Get the invoice within the current organization's records.
        $invoice = $this->findInvoice($request, $invoice);

        // Only organization owners, admins and managers can edit invoices.
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        // Do not allow editing invoices that already have payment allocations.
       abort_if(
            in_array($invoice->status, ['paid', 'partially_paid', 'cancelled'], true)
                || $invoice->allocations()->exists()
                || (float) $invoice->amount_paid > 0,
            403,
            'This invoice cannot be edited because it is paid, partially paid, or cancelled.'
        );

        // Do not allow editing invoices whose items are linked to utility bills.
        abort_if(
            $invoice->items()
                ->whereHas('utilityBillAllocations')
                ->exists(),
            403,
            'This invoice cannot be edited because some items are linked to utility bills.'
        );

        // Display the invoice editing page.
        return Inertia::render('invoices/edit', [
            'invoice' => $invoice,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, int $invoice): RedirectResponse
    {
        // Get the current organization.
        $organization = $this->currentOrganization($request);

        // Only owners, admins and managers can update invoices.
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        // Validate the information submitted by the invoice editing form.
        $validated = $request->validate([
            'due_date' => ['required', 'date'],

            'items' => ['required', 'array', 'min:1'],

            'items.*.id' => ['nullable', 'integer'],

            'items.*.description' => ['required', 'string', 'max:150'],

            'items.*.item_type' => [
                'required',
                'in:rent,water,electricity,garbage,security,other',
            ],

            'items.*.quantity' => ['required', 'numeric', 'gt:0'],

            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
        ]);


        // Collect the IDs of existing invoice items submitted by the form.
        $itemIds = collect($validated['items'])
            ->pluck('id')
            ->filter()
            ->values();

        // Prevent the same existing item from being submitted more than once.
        if ($itemIds->duplicates()->isNotEmpty()) {
            throw ValidationException::withMessages([
                'items' => 'An invoice item cannot be submitted more than once.',
            ]);
        }

        // Save the invoice and its line items as one transaction.
        DB::transaction(function () use ($invoice, $organization, $validated) {

            // Retrieve and lock the invoice while editing.
            $invoiceRecord = Invoice::query()
                ->where('organization_id', $organization->id)
                ->lockForUpdate()
                ->findOrFail($invoice);

            // Prevent editing an invoice that already has payment allocations.
            if (
                in_array($invoiceRecord->status, ['paid', 'partially_paid', 'cancelled'], true)
                || $invoiceRecord->allocations()->exists()
                || (float) $invoiceRecord->amount_paid > 0
            ) {
                throw ValidationException::withMessages([
                    'invoice' => 'This invoice cannot be edited because it is paid, partially paid, or cancelled.',
                ]);
            }

            // Prevent editing invoices linked to utility bill allocations.
            if (
                $invoiceRecord->items()
                    ->whereHas('utilityBillAllocations')
                    ->exists()
            ) {
                throw ValidationException::withMessages([
                    'invoice' => 'This invoice cannot be edited because some items are linked to utility bills.',
                ]);
            }

            // Retrieve the existing invoice items.
            $existingItems = $invoiceRecord->items()
                ->get()
                ->keyBy('id');

            // Prepare totals for the different invoice item categories.
            $totals = [
                'rent' => 0,
                'water' => 0,
                'electricity' => 0,
                'garbage' => 0,
                'security' => 0,
                'other' => 0,
            ];

            // Process every submitted invoice item.
            foreach ($validated['items'] as $itemData) {

                // Calculate the line item's amount on the server.
                $quantity = (float) $itemData['quantity'];
                $unitPrice = (float) $itemData['unit_price'];

                $amount = round($quantity * $unitPrice, 2);

                // Update an existing item or prepare a new one.
                if (!empty($itemData['id'])) {

                    $item = $existingItems->get($itemData['id']);

                    // Ensure the submitted item belongs to this invoice.
                    if (!$item) {
                        throw ValidationException::withMessages([
                            'items' => 'An invoice item does not belong to this invoice.',
                        ]);
                    }

                    // Remove the processed item from the remaining items.
                    $existingItems->forget($itemData['id']);

                } else {

                    // Create a new invoice item.
                    $item = new InvoiceItem();

                    $item->organization_id = $organization->id;
                    $item->invoice_id = $invoiceRecord->id;
                }

                // Update the item's information.
                $item->description = $itemData['description'];
                $item->item_type = $itemData['item_type'];
                $item->quantity = $quantity;
                $item->unit_price = $unitPrice;
                $item->amount = $amount;

                $item->save();

                // Add the item amount to its category total.
                $totals[$item->item_type] += $amount;
            }

            // Delete existing items that were removed from the submitted form.
            foreach ($existingItems as $item) {
                $item->delete();
            }

            // Calculate the combined invoice total.
            $totalAmount = array_sum($totals);

            // Update the invoice's financial summary.
            $invoiceRecord->rent_amount = $totals['rent'];
            $invoiceRecord->water_amount = $totals['water'];
            $invoiceRecord->garbage_fee = $totals['garbage'];
            $invoiceRecord->security_fee = $totals['security'];

            // Electricity and other charges share the other_charges column.
            $invoiceRecord->other_charges =
                $totals['electricity'] + $totals['other'];

            $invoiceRecord->total_amount = $totalAmount;

            // Recalculate the outstanding balance.
            $invoiceRecord->balance_due =
                $totalAmount - (float) $invoiceRecord->amount_paid;

            // Update the invoice due date.
            $invoiceRecord->due_date = $validated['due_date'];

            // Set the correct invoice status.
            if ((float) $invoiceRecord->amount_paid >= $totalAmount && $totalAmount > 0) {
                $invoiceRecord->status = 'paid';
            } elseif ((float) $invoiceRecord->amount_paid > 0) {
                $invoiceRecord->status = 'partially_paid';
            } elseif ($invoiceRecord->due_date->toDateString() < now()->toDateString()) {
                $invoiceRecord->status = 'overdue';
            } else {
                $invoiceRecord->status = 'unpaid';
            }

            // Save the updated invoice.
            $invoiceRecord->save();
        });

        // Return to the updated invoice details page.
        return redirect()
            ->route('invoices.show', $invoice)
            ->with('success', 'Invoice updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
