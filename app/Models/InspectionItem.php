<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InspectionItem extends Model
{
    //

    protected $fillable = [
        'property_inspection_id',
        'item_name',
        'condition',
        'description',
        'recommended_action',
        'estimated_repair_cost',
    ];

    protected function casts(): array
    {
        return [
            'estimated_repair_cost' => 'decimal:2',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function inspection(): BelongsTo
    {
        return $this->belongsTo(PropertyInspection::class, 'property_inspection_id');
    }

}
