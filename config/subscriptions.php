<?php

return [

    // Number of days an organization receives a free trial.
    'trial_days' => env('SUBSCRIPTION_TRIAL_DAYS', 14),

    // Number of additional days allowed after paid subscription expiry.
    'grace_days' => env('SUBSCRIPTION_GRACE_DAYS', 7),

];