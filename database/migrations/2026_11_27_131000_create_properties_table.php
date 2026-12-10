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
        Schema::create('properties', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->string('name', 150);
            $table->string('location');
            $table->decimal('default_garbage_fee', 15, 2)->default(0);
            $table->decimal('default_security_fee', 15, 2)->default(0);
            $table->decimal('water_unit_rate', 15, 2)->default(0);
            
            $table->timestamps();

            $table->index(['organization_id', 'name']);
            
            $table->unique(['organization_id', 'id'],'properties_org_id_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
