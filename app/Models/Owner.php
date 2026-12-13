<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Owner extends Model
{
    //
    protected $fillable = [

        'full_name',
        'phone',
        'email',
        'address',
        'nin_number',
        'notes',
    ];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function propertyOwners(): HasMany
    {
        return $this->hasMany(PropertyOwner::class);
    }

    public function userAccesses(): HasMany
    {
        return $this->hasMany(OwnerUserAccess::class);
    }
}
