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
        Schema::create('inspection_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->unsignedBigInteger('property_inspection_id');

            $table->string('item_name', 150);

            $table->enum('condition', [
                'excellent',
                'good',
                'fair',
                'poor',
                'damaged',
                'not_applicable',
            ]);

            $table->text('description')->nullable();
            $table->text('recommended_action')->nullable();

            $table->decimal('estimated_repair_cost', 15, 2)->default(0);

            
            $table->timestamps();

            $table->foreign(
                ['organization_id', 'property_inspection_id'],
                'ii_org_inspection_fk'
            )->references(['organization_id', 'id'])
                ->on('property_inspections')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(
                ['organization_id', 'id'],
                'inspection_items_org_id_unique'
            );

            $table->index(['organization_id', 'property_inspection_id'],'ii_org_inspection_idx');
            $table->index(['organization_id', 'condition'],'ii_org_condition_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inspection_items');
    }
};
