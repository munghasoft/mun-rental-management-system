<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\organization\OnboardingController;
use App\Http\Controllers\subscription\SubscriptionPlanController;
use App\Http\Controllers\PropertyController;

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

        });

    });

});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
