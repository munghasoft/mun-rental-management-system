<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Psy\TabCompletion\Matcher\FunctionsMatcher;

class PropertyInspection extends Model
{
    //

    protected $fillable = [
        'property_id',
        'unit_id',
        'tenancy_id',
        'inspected_by',
        'inspection_type',
        'inspection_date',
        'overall_condition',
        'findings',
        'recommendations',
        'estimated_repair_cost',
        'next_inspection_date',
    ];

    protected function casts(): array
    {
        return [
            'inspection_date' => 'date',
            'next_inspection_date' => 'date',
            'estimated_repair_cost' => 'decimal:2',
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

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function tenancy(): BelongsTo
    {
        return $this->belongsTo(Tenancy::class);
    }

    public function inspector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'inspected_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(InspectionItem::class, 'property_inspection_id');
    }

    public function image(): HasMany
    {
        return $this->hasMany(PropertyImage::class);
    }
}
