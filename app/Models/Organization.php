<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Organization extends Model
{
    use HasFactory;
    //

    protected $fillable = [
        'name',
        'owner_phone',
        'subscription_plan',
        'sms_credits',
    ];

    protected function casts():
    array
    {
        return [
            'sms_credits' => 'integer',
        ];
    }

    // Properties belonging to this organization
    public function properties(): HasMany
    {
        return $this->hasMany(Property::class);
    }

    public function expenseCategories(): HasMany
    {
        return $this->hasMany(ExpenseCategory::class);
    }

    public function propertyFinancialSummaries(): HasMany
    {
        return $this->hasMany(PropertyFinancialSummary::class);
    }

    public function financialSummaries(): HasMany
    {
        return $this->hasMany(OrganizationFinancialSummary::class);
    }

    public function utilityBills(): HasMany
    {
        return $this->hasMany(PropertyUtilityBill::class);
    }

    public function utilityBillAllocations(): HasMany
    {
        return $this->hasMany(UtilityBillAllocation::class);
    }

    public function userAssignments(): HasMany
    {
        return $this->hasMany(PropertyUserAssignment::class);
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(OrganizationSubscription::class);
    }

    public function currentSubscription(): HasOne
    {
        return $this->hasOne(OrganizationSubscription::class)->latestOfMany();
    }

    public function subscriptionPayments(): HasMany
    {
        return $this->hasMany(SubscriptionPayment::class);
    }

    public function owners(): HasMany
    {
        return $this->hasMany(Owner::class);
    }

    public function smsCreditTransactions(): HasMany
    {
        return $this->hasMany(SmsCreditTransaction::class);
    }

    public function smsTemplates(): HasMany
    {
        return $this->hasMany(SmsTemplate::class);
    }

    public function settings(): HasOne
    {
        return $this->hasOne(OrganizationSetting::class);
    }

    public function uraTaxReports(): HasMany
    {
        return $this->hasMany(UraTaxReport::class);
    }


    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withPivot([
                'id',
                'role',
                'status',
                'invited_by',
                'joined_at',
            ])
            ->withTimestamps();
    }
}