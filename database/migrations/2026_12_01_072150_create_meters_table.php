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
        Schema::create('meters', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

            $table->unsignedBigInteger('property_id');
            $table->unsignedBigInteger('unit_id')->nullable();

            $table->string('meter_number', 100);

            $table->enum('meter_type', [
                'water',
                'electricity',
            ]);
            $table->enum('meter_scope', [
                'property',
                'unit',
            ]);
            $table->enum('status', [
                'active',
                'inactive',
                'replaced',
            ])->default('active');

            $table->date('installation_date')->nullable();

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'property_id'],
                'meters_org_property_fk'
            )->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'unit_id'],
                'meters_org_unit_fk'
            )->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(['property_id', 'meter_number'], 'meter_property_number_unique');
            $table->unique(
                ['organization_id', 'id'],
                'meters_org_id_unique'
            );

            $table->index([
                'organization_id', 'property_id', 'meter_type'
            ], 'meter_org_property_type_idx');
            $table->index([
                'organization_id', 'status'
            ], 'meter_org_status_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('meters');
    }
};
