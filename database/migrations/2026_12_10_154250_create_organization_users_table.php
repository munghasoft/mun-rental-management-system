<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organization_user', function (Blueprint $table) {
            $table->id();

            // Organization this membership belongs to.
            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Login account belonging to the organization.
            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Role of this user within this organization.
            $table->enum('role', [
                'organization_owner',
                'admin',
                'manager',
                'staff',
            ]);

            // Controls whether the membership grants access.
            $table->enum('status', [
                'pending',
                'active',
                'suspended',
                'revoked',
            ])->default('pending');

            // User who invited this member, if applicable.
            $table->foreignId('invited_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            // When the user officially joined.
            $table->timestamp('joined_at')->nullable();

            $table->timestamps();

            // A user can only have one membership per organization.
            $table->unique(
                ['organization_id', 'user_id'],
                'organization_user_unique'
            );

            // Helps find active members and their roles.
            $table->index(
                ['organization_id', 'status', 'role'],
                'organization_user_org_status_role_idx'
            );

            // Helps find the organizations a user belongs to.
            $table->index(
                ['user_id', 'status'],
                'organization_user_user_status_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('organization_user');
    }
};
