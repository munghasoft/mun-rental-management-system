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
        Schema::create('units', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->foreignId('property_id')->constrained('properties')->restrictOnDelete()->cascadeOnUpdate();

            $table->string('unit_number', 50);
            $table->decimal('monthly_rent', 15, 2);
            $table->enum('status', [
                'occupied',
                'vacant',
                'maintennance',
            ])->default('vacant');

            $table->timestamps();

            $table->unique(['property_id', 'unit_number']);

            $table->index(['organization_id', 'property_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('units');
    }
};
