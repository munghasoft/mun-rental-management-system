<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizationSetting extends Model
{
    protected $fillable = [
        'currency',
        'timezone',
        'date_format',
        'rent_due_day',
        'grace_period_days',
        'late_fee_enabled',
        'late_fee_type',
        'late_fee_amount',
        'reminder_days_before',
        'reminder_days_after',
        'receipt_prefix',
        'invoice_prefix',
        'settings',
    ];

    protected function casts(): array
    {
        return [
            'rent_due_day' => 'integer',
            'grace_period_days' => 'integer',
            'late_fee_enabled' => 'boolean',
            'late_fee_amount' => 'decimal:2',
            'reminder_days_before' => 'array',
            'reminder_days_after' => 'array',
            'settings' => 'array',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
