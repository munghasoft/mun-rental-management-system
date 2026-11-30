<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class property extends Model
{
    //
    protected $fillable = [
        'organization_id',
        'name',
        'location',
        'default_garbage_fee',
        'default_security_fee',
        'water_unit_rate',
    ];

    protected function casts(): array
    {
        return [
            'default_garbage_fee' => 'decimal:2',
            'default_security_fee' => 'decimal:2',
            'water_unit_rate' => 'decimal:2',
        ];
    }

    public function organizations(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function units(): HasMany
    {
        return $this->hasMany(Unit::class);
    }
}
