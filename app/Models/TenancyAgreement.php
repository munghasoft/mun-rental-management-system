<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TenancyAgreement extends Model
{
    //

    protected $fillable = [
        'tenancy_id',
        'created_by',
        'agreement_number',
        'agreement_type',
        'start_date',
        'agreed_monthly_rent',
        'agreed_security_deposit',
        'status',
        'file_path',
        'special_terms',
        'signed_at',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'agreed_monthly_rent' => 'decimal:2',
            'agreed_security_deposit' => 'decimal:2',
            'signed_at' => 'datetime',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function tenancy(): BelongsTo
    {
        return $this->belongsTo(Tenancy::class);
    }
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
