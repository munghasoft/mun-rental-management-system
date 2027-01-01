<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\organization\OnboardingController;
use App\Http\Controllers\subscription\SubscriptionPlanController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\PropertyOwnerController;
use App\Http\Controllers\UnitController;
use App\Http\Controllers\OwnerController;
use App\Http\Controllers\TenantController;
use App\Http\Controllers\TenancyController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ExpenseCategoryController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\MeterController;
use App\Http\Controllers\MeterReadingController;
use App\Http\Controllers\UtilityRateController;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {

    // Organization onboarding does not require an existing organization.

    Route::get('organization/onboarding', [OnboardingController::class, 'create'])
        ->name('organization.onboarding');

    Route::post('organization/onboarding', [OnboardingController::class, 'store'])
        ->name('organization.onboarding.store');


    // Routes requiring an authenticated user and an active organization.

    Route::middleware(['organization.context'])->group(function () {

        // Route to display the list of subscription plans.

        Route::get('subscription/plans', [SubscriptionPlanController::class, 'index'])
            ->name('subscription.plans.index');

        // Route to handle the creation of a new subscription plan.

        Route::post('subscription/plans', [SubscriptionPlanController::class, 'store'])     ->name('subscription.plans.store');

        // subscription access middleware ensures that only organizations with an active subscription or valid trial can access the dashboard.

        Route::middleware(['subscription.access'])->group( function () {

            // Dashboard route accessible only to organizations with an active subscription or valid trial.

            Route::get('dashboard', function () {
                return Inertia::render('dashboard');
            })->name('dashboard');

            // Resource route for managing properties, accessible only to organizations with an active subscription or valid trial.

            Route::resource('properties', PropertyController::class);

            Route::post(
                'properties/{property}/owners',
                [PropertyOwnerController::class, 'store']
            )->name('properties.owners.store');

            Route::put(
                'properties/{property}/owners/{propertyOwner}',
                [PropertyOwnerController::class, 'update']
            )->name('properties.owners.update');

            Route::delete(
                'properties/{property}/owners/{propertyOwner}',
                [PropertyOwnerController::class, 'destroy']
            )->name('properties.owners.destroy');

            // Resource route for managing units, accessible only to organizations with an active subscription or valid trial.

            Route::resource('units', UnitController::class);

            // Resource route for managing owners, accessible only to organizations with an active subscription or valid trial.

            Route::resource('owners', OwnerController::class);

            // Resource route for managing tenants, accessible only to organizations with an active subscription or valid trial.

            Route::resource('tenants', TenantController::class);


            Route::get('/tenancies', [TenancyController::class, 'index'])
                ->name('tenancies.index');

            Route::get('/tenancies/{tenancy}', [TenancyController::class, 'show'])
                ->name('tenancies.show');

            Route::post('/tenancies/{tenancy}/end', [TenancyController::class, 'end'])
                ->name('tenancies.end');

            Route::post('/tenancies/{tenancy}/transfer', [TenancyController::class, 'transfer'])->name('tenancies.transfer');

            // Invoice management.
            Route::resource('invoices', InvoiceController::class)
             ->only(['index', 'show', 'edit', 'update']);

             Route::post('invoices/{invoice}/cancel', [InvoiceController::class, 'cancel'])
                ->name('invoices.cancel');

            Route::get('invoices/{invoice}/pdf', [InvoiceController::class, 'downloadPdf'])
                ->name('invoices.pdf');

            Route::get('invoices/{invoice}/print', [InvoiceController::class, 'printInvoice'])->name('invoices.print');

            // Payments management routes

            Route::get('payments', [PaymentController::class, 'index'])
                ->name('payments.index');

            Route::get('payments/create', [PaymentController::class, 'create'])
                ->name('payments.create');

            Route::post('payments', [PaymentController::class, 'store'])
                ->name('payments.store');

            Route::get('payments/{payment}', [PaymentController::class, 'show'])
                ->name('payments.show');

            Route::get('payments/tenants/{tenant}/outstanding-invoices', [
                PaymentController::class,
                'outstandingInvoices',
            ])->name('payments.outstanding-invoices');

            Route::get('payments/{payment}/receipt/download', [
                PaymentController::class,
                'downloadReceipt',
            ])->name('payments.receipt.download');

            Route::get('payments/{payment}/receipt/print', [
                PaymentController::class,
                'printReceipt',
            ])->name('payments.receipt.print');


            // Expense category management routes.

            Route::get('expense-categories', [ExpenseCategoryController::class, 'index'])
                ->name('expense-categories.index');

            Route::get('expense-categories/create', [ExpenseCategoryController::class, 'create'])
                ->name('expense-categories.create');

            Route::post('expense-categories', [ExpenseCategoryController::class, 'store'])
                ->name('expense-categories.store');

            Route::get('expense-categories/{category}/edit', [ExpenseCategoryController::class, 'edit'])
                ->name('expense-categories.edit');

            Route::put('expense-categories/{category}', [ExpenseCategoryController::class, 'update'])
                ->name('expense-categories.update');

            Route::delete('expense-categories/{category}', [ExpenseCategoryController::class, 'destroy'])
                ->name('expense-categories.destroy');

            Route::patch('expense-categories/{category}/toggle-status', [
                ExpenseCategoryController::class,
                'toggleStatus',
            ])->name('expense-categories.toggle-status');

            // Expense Management
            Route::get('expenses', [ExpenseController::class, 'index'])
                ->name('expenses.index');

            Route::get('expenses/create', [ExpenseController::class, 'create'])
                ->name('expenses.create');

            Route::post('expenses', [ExpenseController::class, 'store'])
                ->name('expenses.store');

            Route::get('expenses/{expense}', [ExpenseController::class, 'show'])
                ->name('expenses.show');

            Route::post('expenses/{expense}/payments', [ExpenseController::class, 'storePayment'])
                ->name('expenses.payments.store');

            Route::get('expenses/{expense}/edit', [ExpenseController::class, 'edit'])
                ->name('expenses.edit');

            Route::put('expenses/{expense}', [ExpenseController::class, 'update'])
                ->name('expenses.update');

            Route::delete('expenses/{expense}', [ExpenseController::class, 'destroy'])
                ->name('expenses.destroy');

            // Meter Management
            Route::get('meters', [MeterController::class, 'index'])->name('meters.index');

            Route::get('meters/create', [MeterController::class, 'create'])->name('meters.create');

            Route::post('meters', [MeterController::class, 'store'])->name('meters.store');

            Route::get('meters/{meter}', [MeterController::class, 'show'])->name('meters.show');

            Route::get('meters/{meter}/edit', [MeterController::class, 'edit'])->name('meters.edit');

            Route::put('meters/{meter}', [MeterController::class, 'update'])->name('meters.update');

            Route::delete('meters/{meter}', [MeterController::class, 'destroy'])->name('meters.destroy');

            // Meter Reading Management
            Route::get('meter-readings', [MeterReadingController::class, 'index'])
                ->name('meter-readings.index');

            Route::get('meter-readings/create', [MeterReadingController::class, 'create'])
                ->name('meter-readings.create');

            Route::post('meter-readings', [MeterReadingController::class, 'store'])
                ->name('meter-readings.store');

            Route::get('meter-readings/{meterReading}', [MeterReadingController::class, 'show'])
                ->name('meter-readings.show');

            // Update an existing meter reading
            Route::put('meter-readings/{meterReading}', [MeterReadingController::class, 'update'])
                ->name('meter-readings.update');

            // Display the meter reading edit form
            Route::get('meter-readings/{meterReading}/edit', [MeterReadingController::class, 'edit'])
                ->name('meter-readings.edit');

            // Delete a meter reading
            Route::delete('meter-readings/{meterReading}', [MeterReadingController::class, 'destroy'])
                ->name('meter-readings.destroy');

            // Meter Reading Allocation Management

            // Display the allocation form for a meter reading
            Route::get('meter-readings/{meterReading}/allocations/create', [MeterReadingController::class, 'createAllocations'])
                ->name('meter-readings.allocations.create');

            // Save unit allocations for a meter reading
            Route::post('meter-readings/{meterReading}/allocations', [MeterReadingController::class, 'storeAllocations'])
                ->name('meter-readings.allocations.store');

            // Utility Rate Management
            Route::get('utility-rates', [UtilityRateController::class, 'index'])
                ->name('utility-rates.index');

            Route::get('utility-rates/create', [UtilityRateController::class, 'create'])
                ->name('utility-rates.create');

            Route::post('utility-rates', [UtilityRateController::class, 'store'])
                ->name('utility-rates.store');

            Route::get('utility-rates/{utilityRate}/edit', [UtilityRateController::class, 'edit'])
                ->name('utility-rates.edit');

            Route::put('utility-rates/{utilityRate}', [UtilityRateController::class, 'update'])
                ->name('utility-rates.update');

            Route::patch('utility-rates/{utilityRate}/toggle-status', [UtilityRateController::class, 'toggleStatus'])
                ->name('utility-rates.toggle-status');

        });

    });

});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
