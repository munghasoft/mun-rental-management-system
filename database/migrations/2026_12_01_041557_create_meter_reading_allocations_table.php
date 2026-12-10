<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meter_reading_allocations', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('meter_reading_id');

           $table->unsignedBigInteger('unit_id');

            $table->decimal('allocated_units', 15, 3);

            $table->decimal('allocated_charge', 15, 2);

            $table->enum('allocation_method', [
                'submeter',
                'equal',
                'proportional',
                'manual',
            ]);

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'meter_reading_id'],
                'mra_org_reading_fk'
            )->references(['organization_id', 'id'])
                ->on('meter_readings')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'unit_id'],
                'mra_org_unit_fk'
            )->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(
                ['meter_reading_id', 'unit_id'],
                'mra_reading_unit_unique'
            );

            $table->unique(
                ['organization_id', 'id'],
                'meter_reading_allocations_org_id_unique'
            );

            $table->index(
                ['organization_id', 'unit_id'],
                'mra_org_unit_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meter_reading_allocations');
    }
};