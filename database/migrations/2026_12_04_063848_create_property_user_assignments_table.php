<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('property_user_assignments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('property_id');

            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('assigned_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->date('assigned_at');
            $table->date('ended_at')->nullable();

            $table->boolean('is_active')->default(true);

            $table->text('notes')->nullable();

            $table->timestamps();

            // Ensure the property belongs to the same organization.
            $table->foreign(
                ['organization_id', 'property_id'],
                'pua_org_property_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Supports secure organization-scoped references.
            $table->unique(
                ['organization_id', 'id'],
                'property_user_assignments_org_id_unique'
            );

            $table->unique(
                ['property_id', 'user_id', 'assigned_at'],
                'pua_property_user_date_unique'
            );

            $table->index(
                ['organization_id', 'user_id', 'is_active'],
                'pua_org_user_active_idx'
            );

            $table->index(
                ['organization_id', 'property_id', 'is_active'],
                'pua_org_property_active_idx'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_user_assignments');
    }
};
