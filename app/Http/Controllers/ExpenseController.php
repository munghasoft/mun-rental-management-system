<?php

namespace App\Http\Controllers;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Organization;
use App\Models\Property;
use App\Models\User;
use App\Models\ExpensePayment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;
use Illuminate\Http\RedirectResponse;

class ExpenseController extends Controller
{
    //

    private function currentOrganization(Request $request): Organization
    {
        $organization = $request->attributes->get('currentOrganization');

        abort_unless($organization instanceof Organization, 403);

        return $organization;
    }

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

    private function authorizeRole(Request $request, array $allowedRoles): void
    {
        abort_unless(
            in_array($this->currentRole($request), $allowedRoles, true),
            403
        );
    }

    private function expenseQuery(Request $request): Builder
    {
        $organization = $this->currentOrganization($request);

        return Expense::query()
            ->where('organization_id', $organization->id);
    }

    private function findExpense(Request $request, int $expenseId): Expense
    {
        return $this->expenseQuery($request)
            ->findOrFail($expenseId);
    }

    private function assignedPropertyIds(Request $request): array
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        $organization = $this->currentOrganization($request);

        return $user->userAssignments()
            ->where('organization_id', $organization->id)
            ->where('is_active', true)
            ->whereNull('ended_at')
            ->pluck('property_id')
            ->all();
    }

    private function applyStaffPropertyScope(
    Request $request,
    Builder $query
    ): Builder {
        if ($this->currentRole($request) === 'staff') {
            $propertyIds = $this->assignedPropertyIds($request);

            $query->whereIn('property_id', $propertyIds);
        }

        return $query;
    }

    private function generateExpenseNumber(Organization $organization): string
    {
        do {
            $expenseNumber = 'EXP-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6));

            $exists = Expense::query()
                ->where('organization_id', $organization->id)
                ->where('expense_number', $expenseNumber)
                ->exists();

        } while ($exists);

        return $expenseNumber;
    }

    private function validateExpenseData(
        Request $request,
        Organization $organization
    ): array {
        return $request->validate([
            'expense_category_id' => [
                'required',
                'integer',
                Rule::exists('expense_categories', 'id')
                    ->where('organization_id', $organization->id)
                    ->where('is_active', true),
            ],

            'property_id' => [
                'nullable',
                'integer',
                Rule::exists('properties', 'id')
                    ->where('organization_id', $organization->id),
            ],

            'description' => [
                'required',
                'string',
                'max:5000',
            ],

            'vendor_name' => [
                'nullable',
                'string',
                'max:150',
            ],

            'amount' => [
                'required',
                'numeric',
                'gt:0',
                'max:9999999999999.99',
            ],

            'expense_date' => [
                'required',
                'date',
            ],

            'receipt_reference' => [
                'nullable',
                'string',
                'max:100',
            ],
        ]);
    }

    // Displays expenses belonging to a certain organization

    public function index(Request $request): Response
    {
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, [
                'organization_owner',
                'admin',
                'manager',
                'staff',
            ], true),
            403
        );

        $query = $this->expenseQuery($request);

        $this->applyStaffPropertyScope($request, $query);

        // Search expenses by number, category, description, or vendor.
        if ($request->filled('search')) {
            $search = trim($request->input('search'));

            $query->where(function (Builder $subQuery) use ($search) {
                $subQuery->where('expense_number', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('vendor_name', 'like', "%{$search}%");
            });
        }

        // Filter by property.
        if ($request->filled('property_id')) {
            $query->where('property_id', $request->input('property_id'));
        }

        // Filter by expense category.
        if ($request->filled('expense_category_id')) {
            $query->where(
                'expense_category_id',
                $request->input('expense_category_id')
            );
        }

        // Filter by payment status.
        if (in_array($request->input('payment_status'), [
            'unpaid',
            'partially_paid',
            'paid',
        ], true)) {
            $query->where(
                'payment_status',
                $request->input('payment_status')
            );
        }

        // Filter by starting expense date.
        if ($request->filled('date_from')) {
            $query->whereDate(
                'expense_date',
                '>=',
                $request->input('date_from')
            );
        }

        // Filter by ending expense date.
        if ($request->filled('date_to')) {
            $query->whereDate(
                'expense_date',
                '<=',
                $request->input('date_to')
            );
        }

        $expenses = $query
            ->with([
                'property',
                'expenseCategory',
                'recorder',
            ])
            ->withSum('payments', 'amount')
            ->orderByDesc('expense_date')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        // Retrieve properties available to the current user.
        $organization = $this->currentOrganization($request);

        $propertiesQuery = Property::query()
            ->where('organization_id', $organization->id);

        if ($role === 'staff') {
            $propertiesQuery->whereIn(
                'id',
                $this->assignedPropertyIds($request)
            );
        }

        $properties = $propertiesQuery
            ->orderBy('name')
            ->get(['id', 'name']);

        // Retrieve expense categories belonging to this organization.
        $categories = ExpenseCategory::query()
            ->where('organization_id', $organization->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('expenses/index', [
            'expenses' => $expenses,
            'properties' => $properties,
            'categories' => $categories,

            'filters' => $request->only([
                'search',
                'property_id',
                'expense_category_id',
                'payment_status',
                'date_from',
                'date_to',
            ]),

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

    public function show(Request $request, int $expense): Response
    {
        // Allow all authorized organization members to view expenses.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
            'staff',
        ]);

        // Start with expenses belonging to the current organization.
        $query = $this->expenseQuery($request);

        // Staff can only view expenses for their assigned properties.
        $query = $this->applyStaffPropertyScope($request, $query);

        // Retrieve the expense and its related information.
        $expenseRecord = $query
            ->with([
                'property',
                'expenseCategory',
                'recorder',
                'payments.recorder',
            ])
            ->withSum('payments', 'amount')
            ->findOrFail($expense);

        $role = $this->currentRole($request);

        return Inertia::render('expenses/show', [
            'expense' => $expenseRecord,

            'canManage' => in_array($role, [
                'organization_owner',
                'admin',
                'manager',
            ], true),

            'canDelete' => in_array($role, [
                'organization_owner',
                'admin',
            ], true),
        ]);
    }

    public function storePayment(Request $request, int $expenseId): RedirectResponse
    {
        // Only organization owners, admins and managers can record payments.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        $user = $request->user();

        abort_unless($user instanceof User, 403);

        // Validate the payment information.
        $validated = $request->validate([
            'amount' => [
                'required',
                'numeric',
                'gt:0',
                'max:9999999999999.99',
            ],
            'payment_method' => [
                'required',
                Rule::in([
                    'cash',
                    'mobile_money',
                    'bank_transfer',
                    'cheque',
                    'other',
                ]),
            ],
            'transaction_reference' => [
                'nullable',
                'string',
                'max:100',
            ],
            'paid_at' => [
                'required',
                'date',
            ],
            'notes' => [
                'nullable',
                'string',
                'max:5000',
            ],
        ]);

        DB::transaction(function () use (
            $validated,
            $organization,
            $user,
            $expenseId
        ) {
            // Lock the expense to prevent simultaneous payments
            // from exceeding its outstanding balance.
            $expense = Expense::query()
                ->where('organization_id', $organization->id)
                ->lockForUpdate()
                ->findOrFail($expenseId);

            // Convert monetary values into cents for accurate calculations.
            $toCents = static function ($value): int {
                $formatted = number_format((float) $value, 2, '.', '');

                return (int) str_replace('.', '', $formatted);
            };

            $totalAmount = $toCents($expense->amount);

            $alreadyPaid = $toCents(
                $expense->payments()->sum('amount')
            );

            $paymentAmount = $toCents($validated['amount']);

            $outstandingBalance = $totalAmount - $alreadyPaid;

            // Prevent overpayment.
            if ($paymentAmount > $outstandingBalance) {
                throw ValidationException::withMessages([
                    'amount' => 'The payment cannot exceed the outstanding expense balance.',
                ]);
            }

            // Create the payment record.
            $payment = new ExpensePayment([
                'recorded_by' => $user->id,
                'amount' => number_format($paymentAmount / 100, 2, '.', ''),
                'payment_method' => $validated['payment_method'],
                'transaction_reference' => $validated['transaction_reference'] ?? null,
                'paid_at' => $validated['paid_at'],
                'notes' => $validated['notes'] ?? null,
            ]);

            // Assign protected ownership fields on the server.
            $payment->organization_id = $organization->id;
            $payment->expense_id = $expense->id;

            $payment->save();

            // Calculate the new payment status.
            $newPaidTotal = $alreadyPaid + $paymentAmount;

            if ($newPaidTotal >= $totalAmount) {
                $expense->payment_status = 'paid';
            } elseif ($newPaidTotal > 0) {
                $expense->payment_status = 'partially_paid';
            } else {
                $expense->payment_status = 'unpaid';
            }

            $expense->save();
        });

        return Redirect::route('expenses.show', $expenseId)
            ->with('success', 'Expense payment recorded successfully.');
    }
    /*

    */

    public function create(Request $request): Response
    {
        // Only owners, admins, and managers can record expenses.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        // Retrieve properties belonging to this organization.
        $properties = Property::query()
            ->where('organization_id', $organization->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        // Only active expense categories can be selected.
        $categories = ExpenseCategory::query()
            ->where('organization_id', $organization->id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('expenses/create', [
            'properties' => $properties,
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        // Only owners, admins, and managers can record expenses.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        $user = $request->user();
        abort_unless($user instanceof User, 403);

        // Validate submitted expense information.
        $data = $this->validateExpenseData($request, $organization);

        // Retrieve the selected category from this organization.
        $category = ExpenseCategory::query()
            ->where('organization_id', $organization->id)
            ->where('is_active', true)
            ->findOrFail($data['expense_category_id']);

        // Save the expense inside a database transaction.
        DB::transaction(function () use (
            $data,
            $organization,
            $user,
            $category
        ) {
            $expense = new Expense();

            $expense->organization_id = $organization->id;
            $expense->recorded_by = $user->id;
            $expense->expense_number = $this->generateExpenseNumber($organization);

            $expense->expense_category_id = $category->id;

            // Keep the category name as a snapshot for historical records.
            $expense->category = $category->name;

            $expense->property_id = $data['property_id'] ?? null;
            $expense->description = $data['description'];
            $expense->vendor_name = $data['vendor_name'] ?? null;
            $expense->amount = $data['amount'];
            $expense->receipt_reference = $data['receipt_reference'] ?? null;

            // Actual payments will be recorded separately.
            $expense->payment_status = 'unpaid';
            $expense->payment_method = null;

            $expense->expense_date = $data['expense_date'];

            $expense->save();
        });

        return Redirect::route('expenses.index')
            ->with('success', 'Expense recorded successfully.');
    }

    public function edit(Request $request, int $expense): Response
    {
        // Only authorized management roles can edit expenses.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        // Retrieve the expense within the current organization.
        $expenseRecord = $this->expenseQuery($request)
            ->withCount('payments')
            ->findOrFail($expense);

        // Retrieve properties belonging to this organization.
        $properties = Property::query()
            ->where('organization_id', $organization->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        // Retrieve active expense categories belonging to this organization.
        $categories = ExpenseCategory::query()
            ->where('organization_id', $organization->id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('expenses/edit', [
            'expense' => $expenseRecord,
            'properties' => $properties,
            'categories' => $categories,

            // An expense amount cannot be changed after payments exist.
            'canUpdateAmount' => $expenseRecord->payments_count === 0,
        ]);
    }

    public function update(Request $request, int $expenseId): RedirectResponse
    {
        // Only owners, admins and managers can update expenses.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        // Validate the submitted expense information.
        $validated = $this->validateExpenseData($request, $organization);

        DB::transaction(function () use (
            $validated,
            $organization,
            $expenseId
        ) {
            // Lock the expense while checking and updating its financial details.
            $expense = Expense::query()
                ->where('organization_id', $organization->id)
                ->lockForUpdate()
                ->findOrFail($expenseId);

            // Check whether this expense has any recorded payments.
            $hasPayments = $expense->payments()->exists();

            // Protect the original amount after payments have been recorded.
            if (
                $hasPayments &&
                number_format((float) $validated['amount'], 2, '.', '') !==
                number_format((float) $expense->amount, 2, '.', '')
            ) {
                throw ValidationException::withMessages([
                    'amount' => 'The expense amount cannot be changed because payments have already been recorded.',
                ]);
            }

            // Retrieve the selected category within the current organization.
            $category = ExpenseCategory::query()
                ->where('organization_id', $organization->id)
                ->where('is_active', true)
                ->findOrFail($validated['expense_category_id']);

            // Update the expense information.
            $expense->expense_category_id = $category->id;
            $expense->category = $category->name;
            $expense->property_id = $validated['property_id'] ?? null;
            $expense->description = $validated['description'];
            $expense->vendor_name = $validated['vendor_name'] ?? null;
            $expense->amount = $validated['amount'];
            $expense->expense_date = $validated['expense_date'];
            $expense->receipt_reference = $validated['receipt_reference'] ?? null;

            $expense->save();
        });

        return Redirect::route('expenses.show', $expenseId)
            ->with('success', 'Expense updated successfully.');
    }

    public function destroy(Request $request, int $expenseId): RedirectResponse
    {
        // Only organization owners and admins can delete expenses.
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
        ]);

        $organization = $this->currentOrganization($request);

        DB::transaction(function () use ($organization, $expenseId) {

            // Retrieve and lock the expense within the current organization.
            $expense = Expense::query()
                ->where('organization_id', $organization->id)
                ->lockForUpdate()
                ->findOrFail($expenseId);

            // Protect financial history.
            if ($expense->payments()->exists()) {
                throw ValidationException::withMessages([
                    'expense' => 'This expense cannot be deleted because payments have already been recorded.',
                ]);
            }

            $expense->delete();
        });

        return Redirect::route('expenses.index')
            ->with('success', 'Expense deleted successfully.');
    }
    
}
