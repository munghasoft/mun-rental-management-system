<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\organization\OnboardingController;
use App\Http\Controllers\subscription\SubscriptionPlanController;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {

    // Organization onboarding
    
    Route::get('organization/onboarding', [OnboardingController::class, 'create'])->name('organization.onboarding');

    // handle the form submission
    Route::post('organization/onboarding', [OnboardingController::class, 'store'])->name('organization.onboarding.store');

    // Subscription Plan
    Route::get('subscription/plans', [SubscriptionPlanController::class, 'index'])->name('subscription.plans.index');

    // Dashboard
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
