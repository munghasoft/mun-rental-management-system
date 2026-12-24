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

        });

    });

});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
