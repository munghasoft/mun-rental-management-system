<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RentAdjustment extends Model
{
    //

    protected $fillable = [
        'tenancy_id',
        'approved_by',
        'new_rent',
        'effective_date',
        'reason',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'previous_rent' => 'decimal:2',
            'new_rent' => 'decimal:2',
            'effective_date' => 'date',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function tenacy(): BelongsTo
    {
        return $this->belongsTo(Tenancy::class);
    }
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
