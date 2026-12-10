<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TenantDocument extends Model
{
    //

    protected $fillable = [
        'tenant_id',
        'uploaded_by',
        'title',
        'document_type',
        'file_path',
        'original_file_name',
        'mime_type',
        'file_size',
        'expiry_date',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'expiry_date' => 'date',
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
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
