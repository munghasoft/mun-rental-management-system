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
        Schema::create('property_utility_bill_readings', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

           $table->unsignedBigInteger('property_utility_bill_id');

            $table->unsignedBigInteger('meter_reading_id');

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'property_utility_bill_id'],
                'pubr_org_bill_fk'
            )->references(['organization_id', 'id'])
                ->on('property_utility_bills')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'meter_reading_id'],
                'pubr_org_reading_fk'
            )->references(['organization_id', 'id'])
                ->on('meter_readings')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(['property_utility_bill_id', 'meter_reading_id'], 'pubr_bill_reading_unique');

            $table->unique(['organization_id', 'meter_reading_id'], 'pubr_org_reading_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_utility_bill_readings');
    }
};
