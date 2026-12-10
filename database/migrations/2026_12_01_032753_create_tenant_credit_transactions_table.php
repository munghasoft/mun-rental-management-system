<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tenant_credit_transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Tenant must belong to the same organization.
            $table->unsignedBigInteger('tenant_id');

            $table->foreign(['organization_id', 'tenant_id'], 'tct_org_tenant_fk')
                ->references(['organization_id', 'id'])
                ->on('tenants')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Optional payment reference.
            $table->unsignedBigInteger('payment_id')->nullable();

            $table->foreign(['organization_id', 'payment_id'], 'tct_org_payment_fk')
                ->references(['organization_id', 'id'])
                ->on('payments')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Optional invoice reference.
            $table->unsignedBigInteger('invoice_id')->nullable();

            $table->foreign(['organization_id', 'invoice_id'], 'tct_org_invoice_fk')
                ->references(['organization_id', 'id'])
                ->on('invoices')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Central user account; no organization composite FK needed.
            $table->foreignId('recorded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->enum('transaction_type', [
                'credit_added',
                'credit_applied',
                'adjustment',
            ]);

            $table->decimal('amount', 15, 2);

            $table->dateTime('transaction_date');

            $table->text('description')->nullable();

            $table->timestamps();

            // Allows this table to be referenced safely by organization.
            $table->unique(
                ['organization_id', 'id'],
                'tenant_credit_transactions_org_id_unique'
            );

            $table->index(
                ['organization_id', 'tenant_id', 'transaction_date'],
                'tct_org_tenant_date_idx'
            );

            $table->index(
                ['organization_id', 'transaction_type'],
                'tct_org_type_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tenant_credit_transactions');
    }
};
