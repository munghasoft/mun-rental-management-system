<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UraTaxReportItem extends Model
{
    protected $fillable = [
        'ura_tax_report_id',
        'property_id',
        'gross_rental_income',
        'allowable_expenses',
        'other_adjustments',
        'taxable_rental_income',
        'tax_rate',
        'calculated_tax',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'gross_rental_income' => 'decimal:2',
            'allowable_expenses' => 'decimal:2',
            'other_adjustments' => 'decimal:2',
            'taxable_rental_income' => 'decimal:2',
            'tax_rate' => 'decimal:4',
            'calculated_tax' => 'decimal:2',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function uraTaxReport(): BelongsTo
    {
        return $this->belongsTo(UraTaxReport::class);
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }
}
