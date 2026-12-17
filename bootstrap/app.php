<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\OrganizationContextMiddleware;
use App\Http\Middleware\SubscriptionAccessMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {

        // register our custom middleware aliases for organization context and subscription access.

        $middleware->alias([
            'organization.context' => OrganizationContextMiddleware::class,
            'subscription.access' => SubscriptionAccessMiddleware::class,
        ]);

        // Keep the existing web middleware.

        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);


    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
