<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PropertyOwner extends Model
{
    protected $fillable = [
        'property_id',
        'owner_id',
        'owner_name',
        'phone',
        'email',
        'ownership_percentage',
        'ownership_start_date',
        'ownership_end_date',
        'is_primary_contact',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'ownership_percentage' => 'decimal:2',
            'ownership_start_date' => 'date',
            'ownership_end_date' => 'date',
            'is_primary_contact' => 'boolean',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(Owner::class);
    }
}