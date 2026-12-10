<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('utility_bill_allocations', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Utility bill must belong to the same organization.
            $table->unsignedBigInteger('property_utility_bill_id');

            $table->foreign(
                ['organization_id', 'property_utility_bill_id'],
                'uba_org_bill_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('property_utility_bills')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Unit must belong to the same organization.
            $table->unsignedBigInteger('unit_id');

            $table->foreign(['organization_id', 'unit_id'], 'uba_org_unit_fk')
                ->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Optional tenancy reference.
            $table->unsignedBigInteger('tenancy_id')->nullable();

            $table->foreign(['organization_id', 'tenancy_id'], 'uba_org_tenancy_fk')
                ->references(['organization_id', 'id'])
                ->on('tenancies')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Optional invoice item reference.
            $table->unsignedBigInteger('invoice_item_id')->nullable();

            $table->foreign(
                ['organization_id', 'invoice_item_id'],
                'uba_org_invoice_item_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('invoice_items')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->decimal('allocated_units', 15, 3)->default(0);
            $table->decimal('allocated_amount', 15, 2)->default(0);

            $table->enum('allocation_method', [
                'submeter',
                'equal',
                'proportional',
                'manual',
            ]);

            $table->text('notes')->nullable();

            $table->timestamps();

            // Supports future organization-scoped child relationships.
            $table->unique(
                ['organization_id', 'id'],
                'utility_bill_allocations_org_id_unique'
            );

            $table->unique(
                ['organization_id', 'property_utility_bill_id', 'unit_id'],
                'uba_org_bill_unit_unique'
            );

            $table->index(
                ['organization_id', 'unit_id'],
                'uba_org_unit_idx'
            );

            $table->index(
                ['organization_id', 'tenancy_id'],
                'uba_org_tenancy_idx'
            );

            $table->index(
                ['organization_id', 'invoice_item_id'],
                'uba_org_invoice_item_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('utility_bill_allocations');
    }
};
