<?php

namespace App\Http\Controllers;

use App\Models\ExpenseCategory;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseCategoryController extends Controller
{
    //
        /**
     * Get the organization selected by the signed-in user.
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
     * Build an organization-scoped expense category query.
     */
    private function categoryQuery(Request $request): Builder
    {
        $organization = $this->currentOrganization($request);

        return ExpenseCategory::query()
            ->where('organization_id', $organization->id);
    }

    /**
     * Find a category belonging to the current organization.
     */
    private function findCategory(Request $request, int $categoryId): ExpenseCategory
    {
        return $this->categoryQuery($request)
            ->findOrFail($categoryId);
    }

        /**
     * Display expense categories belonging to the current organization.
     */
    public function index(Request $request): Response
    {
        $role = $this->currentRole($request);

        abort_unless(
            in_array($role, ['organization_owner', 'admin', 'manager', 'staff'], true),
            403
        );

        $categories = $this->categoryQuery($request)
            ->withCount('expenses')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('expense-categories/index', [
            'categories' => $categories,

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
     * Show the form for creating an expense category.
     */
    public function create(Request $request): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        return Inertia::render('expense-categories/create');
    }

        /**
     * Store a newly created expense category.
     */
    public function store(Request $request)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $organization = $this->currentOrganization($request);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('expense_categories', 'name')
                    ->where('organization_id', $organization->id),
            ],
            'description' => [
                'nullable',
                'string',
                'max:255',
            ],
        ]);

        $category = new ExpenseCategory($validated);

        $category->organization_id = $organization->id;

        $category->save();

        return Redirect::route('expense-categories.index')
            ->with('success', 'Expense category created successfully.');
    }

        /**
     * Show the form for editing an expense category.
     */
    public function edit(Request $request, int $category): Response
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $categoryRecord = $this->findCategory($request, $category);

        return Inertia::render('expense-categories/edit', [
            'category' => $categoryRecord,
        ]);
    }

        /**
     * Update the specified expense category.
     */
    public function update(Request $request, int $category)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $categoryRecord = $this->findCategory($request, $category);

        $organization = $this->currentOrganization($request);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('expense_categories', 'name')
                    ->where('organization_id', $organization->id)
                    ->ignore($categoryRecord->id),
            ],
            'description' => [
                'nullable',
                'string',
                'max:255',
            ],
        ]);

        $categoryRecord->update($validated);

        return Redirect::route('expense-categories.index')
            ->with('success', 'Expense category updated successfully.');
    }


        /**
     * Delete an expense category that has no associated expenses.
     */
    public function destroy(Request $request, int $category)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
        ]);

        $categoryRecord = $this->findCategory($request, $category);

        if ($categoryRecord->expenses()->exists()) {
            return Redirect::back()
                ->with('error', 'This category cannot be deleted because it is already associated with expenses. Deactivate it instead.');
        }

        $categoryRecord->delete();

        return Redirect::route('expense-categories.index')
            ->with('success', 'Expense category deleted successfully.');
    }


        /**
     * Activate or deactivate an expense category.
     */
    public function toggleStatus(Request $request, int $category)
    {
        $this->authorizeRole($request, [
            'organization_owner',
            'admin',
            'manager',
        ]);

        $categoryRecord = $this->findCategory($request, $category);

        $categoryRecord->update([
            'is_active' => !$categoryRecord->is_active,
        ]);

        $message = $categoryRecord->is_active
            ? 'Expense category activated successfully.'
            : 'Expense category deactivated successfully.';

        return Redirect::route('expense-categories.index')
            ->with('success', $message);
    }
}