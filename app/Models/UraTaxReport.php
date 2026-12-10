<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UraTaxReport extends Model
{
    protected $fillable = [
        'prepared_by',
        'report_number',
        'period_start',
        'period_end',
        'tax_year',
        'gross_rental_income',
        'allowable_expenses',
        'other_adjustments',
        'taxable_rental_income',
        'tax_rate',
        'calculated_tax',
        'currency',
        'status',
        'ura_reference',
        'submitted_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'period_start' => 'date',
            'period_end' => 'date',
            'tax_year' => 'integer',
            'gross_rental_income' => 'decimal:2',
            'allowable_expenses' => 'decimal:2',
            'other_adjustments' => 'decimal:2',
            'taxable_rental_income' => 'decimal:2',
            'tax_rate' => 'decimal:4',
            'calculated_tax' => 'decimal:2',
            'submitted_at' => 'datetime',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function preparedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'prepared_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(UraTaxReportItem::class);
    }
}
