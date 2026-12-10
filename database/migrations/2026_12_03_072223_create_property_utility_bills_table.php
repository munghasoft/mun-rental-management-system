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
        Schema::create('property_utility_bills', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

            $table->unsignedBigInteger('property_id');

            $table->enum('utility_type', [
                'water',
                'electricity',
                'garbage',
                'security',
            ]);

            $table->unsignedTinyInteger('billing_month');
            $table->unsignedSmallInteger('billing_year');

            $table->decimal('total_units_consumed',15, 3)->default(0);
            $table->decimal('rate_per_unit',15, 2)->default(0);
            $table->decimal('total_amount',15, 2)->default(0);

            $table->enum('billing_status', [
                'draft',
                'approved',
                'invoiced',
            ])->default('draft');

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'property_id'],
                'pub_org_property_fk'
            )->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(
                ['organization_id', 'id'],
                'property_utility_bills_org_id_unique'
            );

            $table->unique(
                [
                    'organization_id',
                    'property_id',
                    'utility_type',
                    'billing_month',
                    'billing_year',
                ],
                'pub_org_property_utility_period_unique'
            );

            $table->index(['organization_id', 'billing_year', 'billing_month'], 'pub_org_period_idx');
            $table->index(['organization_id', 'billing_status',], 'pub_org_status_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_utility_bills');
    }
};
