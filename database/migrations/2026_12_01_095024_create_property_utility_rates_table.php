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
        Schema::create('property_utility_rates', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

           $table->unsignedBigInteger('property_id');

            $table->enum('utility_type', [
                'water',
                'electricity',
                'garbage',
                'security',
            ]);

            $table->decimal('rate', 15, 2);

            $table->enum('charging_method', [
                'per_unit',
                'fixed_monthly'
            ]);

            $table->date('effective_from');
            $table->date('effective_until')->nullable();

            $table->boolean('is_active')->default(true);

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'property_id'],
                'pur_org_property_fk'
            )->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(['organization_id', 'property_id', 'utility_type'], 'pur_org_prop_type_idx');
            $table->index(['property_id', 'effective_from', 'effective_until'], 'pur_property_date_idx');

            $table->unique(
                ['organization_id', 'id'],
                'property_utility_rates_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_utility_rates');
    }
};
