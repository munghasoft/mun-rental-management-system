<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maintenance_requests', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('property_id');

            $table->unsignedBigInteger('unit_id')->nullable();

            $table->unsignedBigInteger('tenant_id')->nullable();

            $table->foreign(
                ['organization_id', 'property_id'],
                'mr_org_property_fk'
            )->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'unit_id'],
                'mr_org_unit_fk'
            )->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'tenant_id'],
                'mr_org_tenant_fk'
            )->references(['organization_id', 'id'])
                ->on('tenants')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('reported_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('assigned_to')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->string('title', 150);

            $table->text('description');

            $table->enum('priority', [
                'low',
                'medium',
                'high',
                'urgent',
            ])->default('medium');

            $table->enum('status', [
                'open',
                'assigned',
                'in_progress',
                'completed',
                'cancelled',
            ])->default('open');

            $table->decimal('estimated_cost', 15, 2)->default(0);

            $table->decimal('actual_cost', 15, 2)->default(0);

            $table->date('reported_date');

            $table->date('completed_date')->nullable();

            $table->text('resolution_notes')->nullable();

            $table->timestamps();

            $table->index(
                ['organization_id', 'status', 'priority'],
                'mr_org_status_priority_idx'
            );

            $table->index(
                ['organization_id', 'property_id', 'reported_date'],
                'mr_org_property_date_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_requests');
    }
};