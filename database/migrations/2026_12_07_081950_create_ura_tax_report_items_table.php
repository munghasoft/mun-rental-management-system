<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ura_tax_report_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('ura_tax_report_id');

            $table->unsignedBigInteger('property_id');

            $table->decimal('gross_rental_income', 15, 2)->default(0);

            $table->decimal('allowable_expenses', 15, 2)->default(0);

            $table->decimal('other_adjustments', 15, 2)->default(0);

            $table->decimal('taxable_rental_income', 15, 2)->default(0);

            $table->decimal('tax_rate', 7, 4)->default(0);

            $table->decimal('calculated_tax', 15, 2)->default(0);

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'ura_tax_report_id'],
                'ura_tax_items_org_report_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('ura_tax_reports')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'property_id'],
                'ura_tax_items_org_property_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(
                ['organization_id', 'ura_tax_report_id', 'property_id'],
                'ura_tax_items_report_property_unique'
            );

            $table->index(
                ['organization_id', 'property_id'],
                'ura_tax_items_property_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ura_tax_report_items');
    }
};
