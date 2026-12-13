<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function userAssignments(): HasMany
    {
        return $this->hasMany(PropertyUserAssignment::class);
    }

    public function ownerAccesses(): HasMany
    {
        return $this->hasMany(OwnerUserAccess::class);
    }

    public function assignmentsCreated(): HasMany
    {
        return $this->hasMany(PropertyUserAssignment::class, 'assigned_by');
    }

    public function subscriptionPaymentsRecorded(): HasMany
    {
        return $this->hasMany(SubscriptionPayment::class, 'recorded_by');
    }

    public function subscriptionPaymentsVerified(): HasMany
    {
        return $this->hasMany(SubscriptionPayment::class, 'verified_by');
    }

    public function organizations(): BelongsToMany
    {
        return $this->belongsToMany(Organization::class)
            ->withPivot([
                'id',
                'role',
                'status',
                'invited_by',
                'joined_at',
            ])
            ->withTimestamps();
    }
}
