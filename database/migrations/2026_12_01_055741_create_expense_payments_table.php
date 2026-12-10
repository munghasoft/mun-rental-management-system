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
        Schema::create('expense_payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

            $table->unsignedBigInteger('expense_id');

            $table->foreignId('recorded_by')->constrained('users')->restrictOnDelete()->cascadeOnUpdate();

            $table->decimal('amount', 15, 2);

            $table->enum('payment_method', [
                'cash',
                'mobile_money',
                'bank_transfer',
                'cheque',
                'other',
            ]);

            $table->string('transaction_reference', 100)->nullable();

            $table->dateTime('paid_at');

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'expense_id'],
                'ep_org_expense_fk'
            )->references(['organization_id', 'id'])
                ->on('expenses')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(['organization_id', 'expense_id', 'paid_at'], 'ep_org_expense_paid_idx');

            $table->unique(
                ['organization_id', 'id'],
                'expense_payments_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('expense_payments');
    }
};
