<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Organization extends Model
{
    //

    protected $fillable = [
        'name',
        'owner_phone',
        'subscription_plan',
        'sms_credits',
    ];

    protected function casts():
    array
    {
        return [
            'sms_credits' => 'integer',
        ];
    }
}
