<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('meters', function (Blueprint $table) {
            // Defines how meter readings are calculated.
            // Null allows existing meters to use their appropriate default.
            $table->enum('reading_method', [
                'increasing',
                'decreasing',
            ])->nullable()->after('meter_scope');
        });
    }

    public function down(): void
    {
        Schema::table('meters', function (Blueprint $table) {
            $table->dropColumn('reading_method');
        });
    }
};