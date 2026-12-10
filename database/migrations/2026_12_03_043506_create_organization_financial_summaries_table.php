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
        Schema::create('organization_financial_summaries', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedTinyInteger('summary_month');
            $table->unsignedSmallInteger('summary_year');

            $table->decimal('total_rent_expected', 15, 2)->default(0);
            $table->decimal('total_rent_collected', 15, 2)->default(0);
            $table->decimal('total_expenses', 15, 2)->default(0);
            $table->decimal('net_income', 15, 2)->default(0);

            $table->unsignedInteger('total_properties')->default(0);
            $table->unsignedInteger('total_occupied_units')->default(0);
            $table->unsignedInteger('total_vacant_units')->default(0);

            $table->timestamps();

            // Supports secure organization-scoped relationships.
            $table->unique(
                ['organization_id', 'id'],
                'organization_financial_summaries_org_id_unique'
            );

            // One summary per organization per month.
            $table->unique(
                ['organization_id', 'summary_month', 'summary_year'],
                'ofs_org_period_unique'
            );

            $table->index(
                ['organization_id', 'summary_year', 'summary_month'],
                'ofs_org_year_month_idx'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('organization_financial_summaries');
    }
};
