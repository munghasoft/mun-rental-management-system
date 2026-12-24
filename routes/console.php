<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// This is where you can register all of the commands for an application.

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Schedule the subscription lifecycle command to run daily.

Schedule::command('app:process-subscription-lifecycle')
    ->daily()
    ->withoutOverlapping();

// Schedule rent invoice overdue processing to run daily.

Schedule::command('app:process-overdue-invoices')
    ->daily()
    ->withoutOverlapping();
