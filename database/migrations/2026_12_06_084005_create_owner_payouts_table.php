<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('owner_payouts', function (Blueprint $table) {
            $table->id();

            // Organization managing this payout.
            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Owner receiving this payout statement.
            $table->unsignedBigInteger('owner_id');

            // Unique statement reference within an organization.
            $table->string('statement_number', 50);

            // Statement period.
            $table->date('period_start');
            $table->date('period_end');

            // Financial summary.
            $table->decimal('gross_income', 15, 2)->default(0);
            $table->decimal('total_deductions', 15, 2)->default(0);
            $table->decimal('management_fees', 15, 2)->default(0);
            $table->decimal('adjustments', 15, 2)->default(0);
            $table->decimal('net_payable', 15, 2)->default(0);

            // Statement status.
            $table->enum('status', [
                'draft',
                'approved',
                'partially_paid',
                'paid',
                'cancelled',
            ])->default('draft');

            $table->text('notes')->nullable();

            $table->timestamps();

            // Ensure the owner belongs to this same organization.
            $table->foreign(
                ['organization_id', 'owner_id'],
                'owner_payouts_org_owner_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('owners')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Prevent duplicate statement numbers within an organization.
            $table->unique(
                ['organization_id', 'statement_number'],
                'owner_payouts_statement_unique'
            );

            $table->unique(
                ['organization_id', 'id'],
                'owner_payouts_org_id_unique'
            );

            // Improve searches by owner and statement period.
            $table->index(
                ['organization_id', 'owner_id', 'period_start'],
                'owner_payouts_owner_period_idx'
            );

            $table->index(
                ['organization_id', 'status'],
                'owner_payouts_status_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('owner_payouts');
    }
};
