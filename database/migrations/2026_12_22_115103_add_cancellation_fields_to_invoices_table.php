<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->enum('status', [
                'unpaid',
                'partially_paid',
                'paid',
                'overdue',
                'cancelled',
            ])->default('unpaid')->change();

            $table->timestamp('cancelled_at')->nullable()->after('status');

            $table->string('cancellation_reason', 500)
                ->nullable()
                ->after('cancelled_at');
        });
    }

    public function down(): void
    {
        // Restore cancelled invoices to unpaid before removing the status.
        DB::table('invoices')
            ->where('status', 'cancelled')
            ->update(['status' => 'unpaid']);

        Schema::table('invoices', function (Blueprint $table) {
            $table->enum('status', [
                'unpaid',
                'partially_paid',
                'paid',
                'overdue',
            ])->default('unpaid')->change();

            $table->dropColumn([
                'cancelled_at',
                'cancellation_reason',
            ]);
        });
    }
};