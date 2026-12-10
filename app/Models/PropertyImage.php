<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PropertyImage extends Model
{
    //

    protected $fillable = [
        'property_id',
        'unit_id',
        'property_inspection_id',
        'uploaded_by',
        'image_path',
        'original_dile_name',
        'mime_type',
        'file_size',
        'image_type',
        'caption',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer'
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(property::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function inspection(): BelongsTo
    {
        return $this->belongsTo(PropertyInspection::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
