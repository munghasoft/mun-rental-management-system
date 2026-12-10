<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OwnerPayout extends Model
{
    protected $fillable = [
        'owner_id',
        'statement_number',
        'period_start',
        'period_end',
        'gross_income',
        'total_deductions',
        'management_fees',
        'adjustments',
        'net_payable',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'period_start' => 'date',
            'period_end' => 'date',
            'gross_income' => 'decimal:2',
            'total_deductions' => 'decimal:2',
            'management_fees' => 'decimal:2',
            'adjustments' => 'decimal:2',
            'net_payable' => 'decimal:2',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(Owner::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OwnerPayoutItem::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(OwnerPayoutTransaction::class);
    }
}
