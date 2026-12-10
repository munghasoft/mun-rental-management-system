<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Override;

class Tenant extends Model
{
    //

    protected $fillable = [
        'unit_id',
        'full_name',
        'phone',
        'nin_number',
        'next_of_kin_name',
        'next_of_kin_phone',
        'move_in_date',
        'security_deposit',
        'credit_balance',
        'is_active',
    ];

    #[Override]
    protected function casts()
    {
        return [
            'move_in_date' => 'date',
            'security_deposit' => 'decimal:2',
            'credit_balance' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function tenancies(): HasMany
    {
        return $this->hasMany(Tenancy::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(TenantDocument::class);
    }
}
