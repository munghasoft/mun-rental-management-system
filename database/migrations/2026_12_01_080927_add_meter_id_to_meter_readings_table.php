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
        Schema::table('meter_readings', function (Blueprint $table) {
            $table->unsignedBigInteger('meter_id')
                ->nullable()
                ->after('id');

            $table->foreign(['organization_id', 'meter_id'], 'readings_org_meter_fk')
                ->references(['organization_id', 'id'])
                ->on('meters')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(
                ['organization_id', 'meter_id', 'reading_date'],
                'mr_org_meter_date_idx'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('meter_readings', function (Blueprint $table) {
            $table->dropIndex('mr_org_meter_date_idx');

            $table->dropForeign('readings_org_meter_fk');

            $table->dropColumn('meter_id');
        });
    }
};
