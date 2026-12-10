<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PropertyUtilityBillReading extends Model
{
    //
    protected $fillable = [
        'property_utility_bill_id',
        'meter_reading_id',
    ];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function propertyUtilityBill(): BelongsTo
    {
        return $this->belongsTo(PropertyUtilityBill::class);
    }

    public function meterReading(): BelongsTo
    {
        return $this->belongsTo(MeterReading::class);
    }
}
