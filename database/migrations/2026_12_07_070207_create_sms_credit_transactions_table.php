<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_credit_transactions', function (Blueprint $table) {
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

            $table->enum('transaction_type', [
                'credit',
                'debit',
                'refund',
                'adjustment',
            ]);

            $table->string('reason', 100);

            $table->unsignedInteger('credits');

            $table->unsignedInteger('balance_before');

            $table->unsignedInteger('balance_after');

            $table->string('reference', 100)->nullable();

            $table->text('description')->nullable();

            $table->timestamps();

            // Supports organization-scoped references.
            $table->unique(
                ['organization_id', 'id'],
                'sms_credit_transactions_org_id_unique'
            );

            $table->index(
                ['organization_id', 'created_at'],
                'sms_credit_org_date_idx'
            );

            $table->index(
                ['organization_id', 'transaction_type'],
                'sms_credit_org_type_idx'
            );

            $table->index(
                ['organization_id', 'reference'],
                'sms_credit_org_reference_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_credit_transactions');
    }
};
