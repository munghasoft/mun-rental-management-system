<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('owner_payout_items', function (Blueprint $table) {
            $table->id();

            // Organization responsible for this financial entry.
            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Parent payout statement.
            $table->unsignedBigInteger('owner_payout_id');

            // Property and unit associated with this entry.
            $table->unsignedBigInteger('property_id')->nullable();
            $table->unsignedBigInteger('unit_id')->nullable();

            // Financial entry classification.
            $table->enum('item_type', [
                'rental_income',
                'deduction',
                'management_fee',
                'adjustment',
            ]);

            $table->string('description', 255);

            // Positive or negative financial amount.
            $table->decimal('amount', 15, 2);

            // Optional reference to the original financial record.
            $table->string('reference', 100)->nullable();

            $table->timestamps();

            // Ensure payout belongs to the same organization.
            $table->foreign(
                ['organization_id', 'owner_payout_id'],
                'owner_payout_items_org_payout_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('owner_payouts')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Ensure property belongs to the same organization.
            $table->foreign(
                ['organization_id', 'property_id'],
                'owner_payout_items_org_property_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Ensure unit belongs to the same organization.
            $table->foreign(
                ['organization_id', 'unit_id'],
                'owner_payout_items_org_unit_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(
                ['organization_id', 'owner_payout_id', 'item_type'],
                'owner_payout_items_type_idx'
            );

            $table->index(
                ['organization_id', 'property_id'],
                'owner_payout_items_property_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('owner_payout_items');
    }
};
