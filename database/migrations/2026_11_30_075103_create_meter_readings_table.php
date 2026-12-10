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
        Schema::create('meter_readings', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('recorded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->decimal('previous_reading', 15, 3);
            $table->decimal('current_reading', 15, 3);
            $table->decimal('units_consumed', 15, 3);
            $table->decimal('rate_per_unit', 15, 2)->default(0);
            $table->decimal('total_charge', 15, 2)->default(0);

            $table->date('reading_date');

            $table->unsignedTinyInteger('billing_month');
            $table->unsignedSmallInteger('billing_year');

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->unique(
                ['organization_id', 'id'],
                'meter_readings_org_id_unique'
            );

            $table->index(
                ['organization_id', 'billing_year', 'billing_month'],
                'mr_org_billing_period_idx'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('meter_readings');
    }
};
