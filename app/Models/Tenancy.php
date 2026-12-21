<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tenancy extends Model
{
    //
    protected $fillable = [
        'tenant_id',
        'unit_id',
        'move_in_date',
        'rent_start_date',
        'rent_months',
        'move_out_date',
        'monthly_rent',
        'security_deposit',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'move_in_date' => 'date',
            'rent_start_date' => 'date',
            'move_out_date' => 'date',
            'monthly_rent' => 'decimal:2',
            'security_deposit' => 'decimal:2',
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

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function rentAdjustments(): HasMany
    {
        return $this->hasMany(RentAdjustment::class);
    }

    public function agreements(): HasMany
    {
        return $this->hasMany(TenancyAgreement::class);
    }

    public function utilityBillAllocations(): HasMany
    {
        return $this->hasMany(UtilityBillAllocation::class);
    }

}
