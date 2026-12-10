<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('security_deposit_transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('tenancy_id');

            $table->unsignedBigInteger('payment_id')->nullable();

            $table->foreignId('recorded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->enum('transaction_type', [
                'deposit_received',
                'deduction',
                'refund',
                'adjustment',
            ]);

            $table->decimal('amount', 15, 2);

            $table->dateTime('transaction_date');

            $table->text('description')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'tenancy_id'],
                'sdt_org_tenancy_fk'
            )->references(['organization_id', 'id'])
                ->on('tenancies')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'payment_id'],
                'sdt_org_payment_fk'
            )->references(['organization_id', 'id'])
                ->on('payments')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(
                ['organization_id', 'id'],
                'security_deposit_transactions_org_id_unique'
            );

            $table->index(
                ['organization_id', 'tenancy_id', 'transaction_date'],
                'sdt_org_tenancy_date_idx'
            );

            $table->index(
                ['organization_id', 'transaction_type'],
                'sdt_org_type_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('security_deposit_transactions');
    }
};