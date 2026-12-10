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
        Schema::create('property_owners', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->foreignId('property_id')->constrained('properties')->restrictOnDelete()->cascadeOnUpdate();

            $table->string('owner_name', 150);
            $table->string('phone', 20);
            $table->string('email', 150);

            $table->decimal('ownership_percentage', 5, 2)->default(100);

            $table->date('ownership_start_date')->nullable();
            $table->date('ownership_end_date')->nullable();

            $table->boolean('is_primary_contact')->default(false);

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(['organization_id', 'property_id'], 'po_org_property_idx');
            $table->index(['organization_id', 'owner_name'], 'po_org_owner_name_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_owners');
    }
};
