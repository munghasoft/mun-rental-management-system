<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
       

        Schema::create('owner_user_access', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('owner_id');

            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('granted_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            // Owner must belong to the same organization.
            $table->foreign(
                ['organization_id', 'owner_id'],
                'owner_access_org_owner_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('owners')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->enum('status', [
                'pending',
                'active',
                'revoked',
            ])->default('pending');

            $table->timestamp('invited_at')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('revoked_at')->nullable();

            $table->timestamps();

            // Supports organization-scoped references to access records.
            $table->unique(
                ['organization_id', 'id'],
                'owner_user_access_org_id_unique'
            );

            $table->unique(
                ['organization_id', 'owner_id', 'user_id'],
                'owner_access_unique'
            );

            $table->index(
                ['organization_id', 'user_id', 'status'],
                'owner_access_user_status_idx'
            );

            $table->index(
                ['organization_id', 'owner_id', 'status'],
                'owner_access_owner_status_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('owner_user_access');

       
    }
};
