<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MeterReadingAllocation extends Model
{
    protected $fillable = [
        'meter_reading_id',
        'unit_id',
        'allocated_units',
        'allocated_charge',
        'allocation_method',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'allocated_units' => 'decimal:3',
            'allocated_charge' => 'decimal:2',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function meterReading(): BelongsTo
    {
        return $this->belongsTo(MeterReading::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }
}