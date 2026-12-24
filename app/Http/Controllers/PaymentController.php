<?php

namespace App\Http\Controllers;
use App\Models\Organization;
use App\Models\Payment;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Property;
use App\Models\Tenant;
use App\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\RedirectResponse;
use App\Models\PaymentAllocation;
use Barryvdh\DomPDF\Facade\Pdf;
use Symfony\Component\HttpFoundation\Response as HttpResponse;


class PaymentController extends Controller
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

    // Find a payment belonging to the current organization.

    private function findPayment(Request $request, int $paymentId): Payment
    {
        $organization = $this->currentOrganization($request);

        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $query = Payment::query()
            ->where('organization_id', $organization->id)
            ->with([
                'tenant',
                'recorder',
                'allocations.invoice.unit.property',
            ]);

        // Staff can only access payments for tenants connected
        // to invoices in their assigned properties.
        if ($this->currentRole($request) === 'staff') {

            // Require at least one allocation in an assigned property.
            $query->whereHas(
                'allocations.invoice.unit.property.userAssignments',
                function ($assignmentQuery) use ($user, $organization) {
                    $assignmentQuery
                        ->where('organization_id', $organization->id)
                        ->where('user_id', $user->id)
                        ->where('is_active', true)
                        ->whereNull('ended_at');
                }
            );

            // Reject payments containing allocations outside assigned properties.
            $query->whereDoesntHave(
                'allocations',
                function ($allocationQuery) use ($user, $organization) {
                    $allocationQuery->whereDoesntHave(
                        'invoice.unit.property.userAssignments',
                        function ($assignmentQuery) use ($user, $organization) {
                            $assignmentQuery
                                ->where('organization_id', $organization->id)
                                ->where('user_id', $user->id)
                                ->where('is_active', true)
                                ->whereNull('ended_at');
                        }
                    );
                }
            );
        }
        return $query->findOrFail($paymentId);
    }

    /**
     * Display payments belonging to the current organization.
     */
    public function index(Request $request): Response
    {
        $organization = $this->currentOrganization($request);

        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $role = $this->currentRole($request);


        // Validate the payment filters submitted by the user.

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'property_id' => ['nullable', 'integer'],
            'payment_method' => [
                'nullable',
                'in:cash,mobile_money,bank_transfer,cheque,other',
            ],
            'status' => ['nullable', 'in:completed,reversed'],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
        ]);

        // Retrieve payments belonging to the current organization.

       $paymentsQuery = Payment::query()

            ->where('organization_id', $organization->id)
            ->with([
                'tenant',
                'recorder',
                'allocations.invoice.unit.property',
            ]);

        // Search by receipt number or tenant details.

        if (!empty($filters['search'])) {
            $search = $filters['search'];

            $paymentsQuery->where(function ($query) use ($search) {
                $query->where('receipt_number', 'like', "%{$search}%")
                    ->orWhereHas('tenant', function ($tenantQuery) use ($search) {
                        $tenantQuery->where('full_name', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    });
            });
        }

        // Filter payments by property.

        if (!empty($filters['property_id'])) {
            $paymentsQuery->whereHas(
                'allocations.invoice.unit.property',
                function ($propertyQuery) use ($filters, $organization) {
                    $propertyQuery
                        ->where('properties.id', $filters['property_id'])
                        ->where('properties.organization_id', $organization->id);
                }
            );
        }

        // Filter payments by payment method.

        if (!empty($filters['payment_method'])) {
            $paymentsQuery->where(
                'payment_method',
                $filters['payment_method']
            );
        }

        // Filter payments by status.

        if (!empty($filters['status'])) {
            $paymentsQuery->where(
                'status',
                $filters['status']
            );
        }

        // Filter payments by payment date.

        if (!empty($filters['date_from'])) {
            $paymentsQuery->whereDate(
                'paid_at',
                '>=',
                $filters['date_from']
            );
        }

        if (!empty($filters['date_to'])) {
            $paymentsQuery->whereDate(
                'paid_at',
                '<=',
                $filters['date_to']
            );
}

        // Restrict staff to payments allocated to their assigned properties.

        if ($role === 'staff') {
            // Only show payments that have allocations in assigned properties.
            $paymentsQuery->whereHas(
                'allocations.invoice.unit.property.userAssignments',
                function ($assignmentQuery) use ($user, $organization) {
                    $assignmentQuery
                        ->where('organization_id', $organization->id)
                        ->where('user_id', $user->id)
                        ->where('is_active', true)
                        ->whereNull('ended_at');
                }
            );

            // Do not expose payments that also contain allocations
            // belonging to properties outside the staff member's assignments.

            $paymentsQuery->whereDoesntHave(
                'allocations',
                function ($allocationQuery) use ($user, $organization) {
                    $allocationQuery->whereDoesntHave(
                        'invoice.unit.property.userAssignments',
                        function ($assignmentQuery) use ($user, $organization) {
                            $assignmentQuery
                                ->where('organization_id', $organization->id)
                                ->where('user_id', $user->id)
                                ->where('is_active', true)
                                ->whereNull('ended_at');
                        }
                    );
                }
            );
        }

        $payments = $paymentsQuery
            ->latest('paid_at')
            ->paginate(15)
            ->withQueryString();

        // Retrieve properties available to the current user.

        $propertiesQuery = Property::query()
            ->where('organization_id', $organization->id);

        // Staff should only see properties assigned to them.
        if ($role === 'staff') {
            $propertiesQuery->whereHas(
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

        $properties = $propertiesQuery
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('payments/index', [
            'payments' => $payments,
            'properties' => $properties,
            'filters' => $filters,
            'canManage' => in_array(
                $role,
                ['organization_owner', 'admin', 'manager'],
                true
            ),
        ]);
    }

    // payment creation

    public function create(Request $request): Response
    {
        // Get the organization currently selected by the user
        
        $organization = $this->currentOrganization($request);

        // Confirm the user's role in this organization.

        $role = $this->currentRole($request);

        // Only authorized organization users can record payments.
        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        // Retrieve tenants belonging to this organization.
        $tenantsQuery = Tenant::query()
            ->where('organization_id', $organization->id)
            ->with('unit.property');

        

        $tenants = $tenantsQuery
            ->orderBy('full_name')
            ->get([
                'id',
                'full_name',
                'phone',
            ]);

        return Inertia::render('payments/create', [
            'tenants' => $tenants,
        ]);
    }

    public function outstandingInvoices(Request $request, int $tenant): \Illuminate\Http\JsonResponse
    {
        // Get the current organization.
        $organization = $this->currentOrganization($request);

        // Check the user's organization role.
        $role = $this->currentRole($request);

        // Only authorized users can retrieve invoices for payment.
        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        // Confirm that the tenant belongs to this organization.
        $tenantExists = Tenant::query()
            ->where('organization_id', $organization->id)
            ->where('id', $tenant)
            ->exists();

        abort_unless($tenantExists, 404);

        // Retrieve the tenant's outstanding invoices.
        $invoices = Invoice::query()
            ->where('organization_id', $organization->id)
            ->where('tenant_id', $tenant)
            ->whereIn('status', ['unpaid', 'partially_paid', 'overdue'])
            ->orderBy('due_date')
            ->get([
                'id',
                'invoice_number',
                'total_amount',
                'amount_paid',
                'balance_due',
                'due_date',
                'status',
            ]);

        return response()->json($invoices);
    }

    // Record a new tenant payment.

    public function store(Request $request): RedirectResponse
    {
        // Get the current organization.
        $organization = $this->currentOrganization($request);

        // Confirm the authenticated user's role.
        $role = $this->currentRole($request);

        // Only authorized users can record payments.
        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager'], true),
            403
        );

        // Validate the information submitted by the payment form.
        $validated = $request->validate([
            'tenant_id' => [
                'required',
                'integer',
                'exists:tenants,id',
            ],

            'payment_method' => [
                'required',
                'in:cash,mobile_money,bank_transfer,cheque,other',
            ],

            'paid_at' => [
                'required',
                'date',
            ],

            'transaction_reference' => [
                'nullable',
                'string',
                'max:100',
            ],

            'notes' => [
                'nullable',
                'string',
                'max:1000',
            ],

            'allocations' => [
                'required',
                'array',
                'min:1',
            ],

            'allocations.*.invoice_id' => [
                'required',
                'integer',
                'distinct',
            ],

            'allocations.*.amount' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,2',
            ],
        ]);

        // Confirm that the tenant belongs to this organization.
        $tenantExists = Tenant::query()
            ->where('organization_id', $organization->id)
            ->where('id', $validated['tenant_id'])
            ->exists();

        if (!$tenantExists) {
            throw ValidationException::withMessages([
                'tenant_id' => 'The selected tenant does not belong to this organization.',
            ]);
        }

        // The payment and all allocations must succeed together.
        DB::transaction(function () use ($validated, $organization, $request) {

            $totalAllocated = 0;

            $invoiceIds = collect($validated['allocations'])
                ->pluck('invoice_id')
                ->sort()
                ->values();

            // Retrieve and lock all selected invoices.
            $invoices = Invoice::query()
                ->where('organization_id', $organization->id)
                ->where('tenant_id', $validated['tenant_id'])
                ->whereIn('id', $invoiceIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            // Ensure every submitted invoice was found.
            if ($invoices->count() !== $invoiceIds->count()) {
                throw ValidationException::withMessages([
                    'allocations' => 'One or more selected invoices are invalid.',
                ]);
            }

            // Validate every allocation against its invoice balance.
            foreach ($validated['allocations'] as $allocation) {

                $invoice = $invoices->get($allocation['invoice_id']);

                if (!in_array(
                    $invoice->status,
                    ['unpaid', 'partially_paid', 'overdue'],
                    true
                )) {
                    throw ValidationException::withMessages([
                        'allocations' => "Invoice {$invoice->invoice_number} cannot receive payments.",
                    ]);
                }

                $amountInCents = (int) round((float) $allocation['amount'] * 100);
                $balanceInCents = (int) round((float) $invoice->balance_due * 100);

                if ($amountInCents > $balanceInCents) {
                    throw ValidationException::withMessages([
                        'allocations' => "The allocation for invoice {$invoice->invoice_number} exceeds its outstanding balance.",
                    ]);
                }

                $totalAllocated += $amountInCents;
            }

            // Convert the total back to a decimal monetary amount.
            $totalAmount = $totalAllocated / 100;

            // Generate a unique receipt number for this organization.
            do {
                $receiptNumber = 'RCT-' . now()->format('Ymd') . '-'
                    . strtoupper(Str::random(6));
            } while (
                Payment::query()
                    ->where('organization_id', $organization->id)
                    ->where('receipt_number', $receiptNumber)
                    ->exists()
            );

            // Create the payment record.
            $payment = new Payment();

            $payment->organization_id = $organization->id;
            $payment->tenant_id = $validated['tenant_id'];
            $payment->recorded_by = $request->user()->id;
            $payment->receipt_number = $receiptNumber;
            $payment->amount = $totalAmount;
            $payment->payment_method = $validated['payment_method'];
            $payment->transaction_reference = $validated['transaction_reference'] ?? null;
            $payment->paid_at = $validated['paid_at'];
            $payment->status = 'completed';
            $payment->notes = $validated['notes'] ?? null;

            $payment->save();

            // Create allocations and update the corresponding invoices.
            foreach ($validated['allocations'] as $allocation) {

                $invoice = $invoices->get($allocation['invoice_id']);

                $allocatedAmount = (int) round((float) $allocation['amount'] * 100);

                $allocationRecord = new PaymentAllocation();

                $allocationRecord->organization_id = $organization->id;
                $allocationRecord->payment_id = $payment->id;
                $allocationRecord->invoice_id = $invoice->id;
                $allocationRecord->allocated_amount = $allocatedAmount / 100;

                $allocationRecord->save();

                // Calculate the invoice's new financial position.
                $newAmountPaid = (int) round((float) $invoice->amount_paid * 100)
                    + $allocatedAmount;

                $newBalance = (int) round((float) $invoice->total_amount * 100)
                    - $newAmountPaid;

                $invoice->amount_paid = $newAmountPaid / 100;
                $invoice->balance_due = max(0, $newBalance) / 100;

                // Update the invoice status.
                if ($newBalance <= 0) {
                    $invoice->status = 'paid';
                } else {
                    $invoice->status = 'partially_paid';
                }

                $invoice->save();
            }
        });

        return redirect()
            ->route('payments.index')
            ->with('success', 'Payment recorded successfully.');
    }


    /**
     * Display the details of a recorded payment.
     */
    public function show(Request $request, int $payment): Response
    {
        // Retrieve the payment using organization and staff access restrictions.
        $payment = $this->findPayment($request, $payment);

        return Inertia::render('payments/show', [
            'payment' => $payment,
        ]);
    }


    /**
     * Download a payment receipt as PDF.
     */
    public function downloadReceipt(Request $request, int $payment): HttpResponse
    {
        $payment = $this->findPayment($request, $payment);

        $pdf = Pdf::loadView('payments.receipt', [
            'payment' => $payment,
        ]);

        $pdf->setPaper('A4', 'portrait');

        return $pdf->download($payment->receipt_number . '.pdf');
    }

    /**
     * Open a payment receipt in the browser for printing.
     */
    public function printReceipt(Request $request, int $payment): HttpResponse
    {
        $payment = $this->findPayment($request, $payment);

        $pdf = Pdf::loadView('payments.receipt', [
            'payment' => $payment,
        ]);

        $pdf->setPaper('A4', 'portrait');

        return $pdf->stream($payment->receipt_number . '.pdf');
}
}
