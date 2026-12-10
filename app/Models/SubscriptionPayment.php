<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SubscriptionPayment extends Model
{
    //

    protected $fillable = [
        'organization_subscription_id',
        'recorded_by',
        'verified_by',
        'payment_number',
        'payment_method',
        'provider',
        'transaction_reference',
        'payment_purpose',
        'amount',
        'currency',
        'status',
        'paid_at',
        'verified_at',
        'period_starts_at',
        'period_ends_at',
        'notes',
        'metadata',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'verified_at' => 'datetime',
            'paid_at' => 'datetime',
            'period_starts_at' => 'datetime',
            'period_ends_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function organizationSubscription(): BelongsTo
    {
        return $this->belongsTo(OrganizationSubscription::class);
    }
    
    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
