<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizationFinancialSummary extends Model
{
    //

    protected $fillable = [
        'summary_month',
        'summary_year',
        'total_rent_expected',
        'total_rent_collected',
        'total_expenses',
        'net_income',
        'total_properties',
        'total_occupied_units',
        'total_vacant_units',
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
            'total_properties' => 'integer',
            'total_occupied_units' => 'integer',
            'total_vacant_units' => 'integer',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
