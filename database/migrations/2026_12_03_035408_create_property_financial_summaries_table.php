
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
        Schema::create('property_financial_summaries', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('property_id');

            $table->unsignedTinyInteger('summary_month');
            $table->unsignedSmallInteger('summary_year');

            $table->decimal('total_rent_expected', 15, 2)->default(0);
            $table->decimal('total_rent_collected', 15, 2)->default(0);
            $table->decimal('total_expenses', 15, 2)->default(0);
            $table->decimal('net_income', 15, 2)->default(0);

            $table->timestamps();

            // Ensure the property belongs to the same organization.
            $table->foreign(
                ['organization_id', 'property_id'],
                'pfs_org_property_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Allows other organization-scoped tables to reference this record safely.
            $table->unique(
                ['organization_id', 'id'],
                'property_financial_summaries_org_id_unique'
            );

            $table->unique(
                ['property_id', 'summary_month', 'summary_year'],
                'pfs_property_period_unique'
            );

            $table->index(
                ['organization_id', 'summary_year', 'summary_month'],
                'pfs_org_period_idx'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_financial_summaries');
    }
};
