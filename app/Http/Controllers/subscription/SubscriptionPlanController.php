<?php

namespace App\Http\Controllers\subscription;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SubscriptionPlan;
use Inertia\Inertia;

class SubscriptionPlanController extends Controller
{
    // it will display the subscription plans to the user

    public function index()
    {
        // fetch all active subscription plans from the database, ordered by sort_order.

        $plans = SubscriptionPlan::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        // return the plans to the Inertia view for rendering.

        return Inertia::render('subscription/plans', [
            'plans' => $plans,
        ]);
    }
}
