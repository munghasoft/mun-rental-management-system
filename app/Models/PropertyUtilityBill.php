<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PropertyUtilityBill extends Model
{
    //
    protected $fillable = [
        'property_id',
        'utility_type',
        'billing_month',
        'billing_year',
        'total_units_consumed',
        'rate_per_unit',
        'total_amount',
        'billing_status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'billing_month' => 'integer',
            'billing_year' => 'integer',
            'total_unit_consumed' => 'decimal:3',
            'rate_per_unit' => 'decimal:2',
            'total_amount' => 'decimal:2',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(property::class);
    }

    public function propertyUtilityBillingReadings(): HasMany
    {
        return $this->hasMany(PropertyUtilityBillReading::class);
    }

    public function utiliyBillAllocations(): HasMany
    {
        return $this->hasMany(UtilityBillAllocation::class);
    }
}
