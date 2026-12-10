<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('owner_payout_transactions', function (Blueprint $table) {
            $table->id();

            // Organization responsible for this transaction.
            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Payout statement being paid.
            $table->unsignedBigInteger('owner_payout_id');

            // User who recorded the transaction.
            $table->foreignId('recorded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            // Payment information.
            $table->decimal('amount', 15, 2);

            $table->enum('payment_method', [
                'cash',
                'bank_transfer',
                'mobile_money',
                'cheque',
                'other',
            ]);

            $table->string('transaction_reference', 100)->nullable();

            // Transaction status.
            $table->enum('status', [
                'pending',
                'completed',
                'failed',
                'reversed',
            ])->default('pending');

            $table->timestamp('paid_at')->nullable();

            $table->text('notes')->nullable();

            $table->timestamps();

            // Ensure the payout belongs to this organization.
            $table->foreign(
                ['organization_id', 'owner_payout_id'],
                'owner_payout_transactions_org_payout_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('owner_payouts')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(
                ['organization_id', 'owner_payout_id', 'status'],
                'owner_payout_transactions_status_idx'
            );

            $table->index(
                ['organization_id', 'paid_at'],
                'owner_payout_transactions_paid_at_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('owner_payout_transactions');
    }
};
