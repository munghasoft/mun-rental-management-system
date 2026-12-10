<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PropertyFinancialSummary extends Model
{
    //

    protected $fillable = [
        'property_id',
        'summary_month',
        'summary_year',
        'total_rent_expected',
        'total_rent_collected',
        'total_expenses',
        'net_income',
    ];

    protected function casts(): array
    {
        return [
            'summary_month' => 'integer',
            'summary_year' => 'integer',
            'total_rent_expected' => 'decimal:2',
            'total_rent_collected' => 'decimal:2',
            'total_expenses' => 'decimal:2',
            'net_income' => 'decimal:2',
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
}
