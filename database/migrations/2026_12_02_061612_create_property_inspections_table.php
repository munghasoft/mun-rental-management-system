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
        Schema::create('property_inspections', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

            $table->unsignedBigInteger('property_id');
            $table->unsignedBigInteger('unit_id')->nullable();
            $table->unsignedBigInteger('tenancy_id')->nullable();

            $table->foreign(
                ['organization_id', 'property_id'],
                'pi_org_property_fk'
            )->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'unit_id'],
                'pi_org_unit_fk'
            )->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'tenancy_id'],
                'pi_org_tenancy_fk'
            )->references(['organization_id', 'id'])
                ->on('tenancies')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('inspected_by')->nullable()->constrained('users')->nullOnDelete()->cascadeOnUpdate();

            $table->enum('inspection_type', [
                'move_in',
                'routine',
                'move_out',
                'maintenance',
                'other',
            ]);

            $table->date('inspection_date');

            $table->enum('overall_condition', [
                'exception',
                'good',
                'fair',
                'poor',
                'critical',
            ])->default('good');

            $table->text('findings')->nullable();
            $table->text('recommendations')->nullable();

            $table->decimal('estimated_repair_cost', 15, 2)->default(0);

            $table->date('next_inspection_date')->nullable();

            $table->timestamps();

            $table->index(['organization_id', 'property_id', 'inspection_date'], 'pi_org_property_date_idx');
            $table->index(['organization_id', 'inspection_type'], 'pi_org_type_idx');

            $table->unique(
                ['organization_id', 'id'],
                'property_inspections_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_inspections');
    }
};
