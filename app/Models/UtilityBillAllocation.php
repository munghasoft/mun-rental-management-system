<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UtilityBillAllocation extends Model
{
    //

    protected $fillable = [
        'property_utility_bill_id',
        'unit_id',
        'tenancy_id',
        'invoice_item_id',
        'allocated_units',
        'allocated_amount',
        'allocation_method',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'allocated_units' => 'decimal:3',
            'allocated_amount' => 'decimal:2',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function propertyUtilityBill(): BelongsTo
    {
        return $this->belongsTo(PropertyUtilityBill::class);
    }
    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }
    public function tenancy(): BelongsTo
    {
        return $this->belongsTo(Tenancy::class);
    }
    public function invoiceItem(): BelongsTo
    {
        return $this->belongsTo(InvoiceItem::class);
    }
}
