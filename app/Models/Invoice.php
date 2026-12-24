<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    protected $fillable = [
        'tenant_id',
        'tenancy_id',
        'unit_id',
        'invoice_number',
        'billing_month',
        'billing_year',
        'billing_period_start',
        'billing_period_end',
        'rent_amount',
        'water_amount',
        'garbage_fee',
        'security_fee',
        'other_charges',
        'total_amount',
        'amount_paid',
        'balance_due',
        'due_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'billing_month' => 'integer',
            'billing_year' => 'integer',
            'rent_amount' => 'decimal:2',
            'water_amount' => 'decimal:2',
            'garbage_fee' => 'decimal:2',
            'security_fee' => 'decimal:2',
            'other_charges' => 'decimal:2',
            'total_amount' => 'decimal:2',
            'amount_paid' => 'decimal:2',
            'balance_due' => 'decimal:2',
            'due_date' => 'date',
            'billing_period_start' => 'date',
            'billing_period_end' => 'date',
            'cancelled_at' => 'datetime',
            'cancellation_reason' => 'string',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function tenancy(): BelongsTo
    {
        return $this->belongsTo(Tenancy::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(PaymentAllocation::class);
    }
}