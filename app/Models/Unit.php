<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Override;

class Unit extends Model
{
    //

    protected $fillable = [
        'organizatipn_id',
        'property_id',
        'unit_number',
        'monthly_rent',
        'status',
    ];

    protected function casts()
    {
        return [
            'monthly_rent' => 'decimal:2',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function tenants(): HasMany
    {
        return $this->hasMany(Tenant::class);
    }
    public function tenancies(): HasMany
    {
        return $this->hasMany(Tenant::class);
    }

    public function meterReadingAllocations(): HasMany
    {
        return $this->hasMany(MeterReading::class);
    }

    public function meters(): HasMany
    {
        return $this->hasMany(Meter::class);
    }

    public function inspections(): HasMany
    {
        return $this->hasMany(PropertyInspection::class);
    }

    public function utilityBillAllocations(): HasMany
    {
        return $this->hasMany(UtilityBillAllocation::class);
    }
}
