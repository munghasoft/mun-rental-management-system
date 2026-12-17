<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrganizationSubscription extends Model
{
    use HasFactory;
    //

    protected $fillable = [
        'subscription_plan_id',
        'billing_cycle',
        'status',
        'currency',
        'subscription_amount',
        'setup_fee_amount',
        'trial_started_at',
        'trial_ends_at',
        'current_period_starts_at',
        'current_period_ends_at',
        'grace_ends_at',
        'cancelled_at',
        'auto_renew',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'subscription_amount' => 'decimal:2',
            'setup_fee_amount' => 'decimal:2',
            'trial_started_at' => 'datetime',
            'trial_ends_at' => 'datetime',
            'current_period_starts_at' => 'datetime',
            'current_period_ends_at' => 'datetime',
            'grace_ends_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'auto_renew' => 'boolean',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function subscriptionPlan(): BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class);
    }
    public function payments(): HasMany
    {
        return $this->hasMany(SubscriptionPayment::class);
    }
}
