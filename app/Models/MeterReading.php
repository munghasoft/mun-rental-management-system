<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MeterReading extends Model
{
    //
    protected $fillable = [
        'property_id',
        'meter_id',
        'unit_id',
        'recorded_by',
        'meter_number',
        'meter_type',
        'previous_reading',
        'current_reading',
        'units_consumed',
        'rate_per_unit',
        'total_charge',
        'reading_date',
        'billing_month',
        'billing_year',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'previous_reading' => 'decimal:3',
            'current_reading' => 'decimal:3',
            'units_consumed' => 'decimal:3',
            'rate_per_unit' => 'decimal:2',
            'total_charge' => 'decimal:2',
            'reading_date' => 'date',
            'billing_month' => 'integer',
            'billing_year' => 'integer',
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
    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }
    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(MeterReadingAllocation::class);
    }

    public function meter(): BelongsTo
    {
      
    return $this->belongsTo(Meter::class);
    }
    public function propertyUtilityBillReadings(): HasMany
    {
        return $this->hasMany(PropertyUtilityBillReading::class);
    }
}
