<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Property extends Model
{
    protected $fillable = [
        'organization_id',
        'name',
        'location',
        'default_garbage_fee',
        'default_security_fee',
        'water_unit_rate',
    ];

    protected function casts(): array
    {
        return [
            'default_garbage_fee' => 'decimal:2',
            'default_security_fee' => 'decimal:2',
            'water_unit_rate' => 'decimal:2',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function units(): HasMany
    {
        return $this->hasMany(Unit::class);
    }

    public function meters(): HasMany
    {
        return $this->hasMany(Meter::class);
    }

    public function utilityRate(): HasMany
    {
        return $this->hasMany(PropertyUtilityRate::class);
    }

    public function inspections(): HasMany
    {
        return $this->hasMany(PropertyInspection::class);
    }

    public function image(): HasMany
    {
        return $this->hasMany(PropertyImage::class);
    }

    public function owners(): HasMany
    {
        return $this->hasMany(PropertyOwner::class);
    }

    public function financialSummary(): HasMany
    {
        return $this->hasMany(PropertyFinancialSummary::class);
    }

    public function utilityBills(): HasMany
    {
        return $this->hasMany(PropertyUtilityBill::class);
    }

    public function userAssignments(): HasMany
    {
        return $this->hasMany(PropertyUserAssignment::class);
    }

    public function uraTaxReportItems(): HasMany
    {
        return $this->hasMany(UraTaxReportItem::class);
    }
}