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
        Schema::create('expense_categories', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

            $table->string('name', 100);
            $table->string('description', 255)->nullable();

            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->unique(['organization_id', 'name'], 'ec_org_name_unique');
            $table->unique(['organization_id', 'id'], 'expense_categories_org_id_unique');
            
            $table->index(['organization_id', 'is_active'], 'ec_org_active_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('expense_categories');
    }
};
