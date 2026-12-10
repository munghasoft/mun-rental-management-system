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
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->unsignedBigInteger('tenant_id');
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete()->cascadeOnUpdate();

            $table->string('receipt_number', 50);
            $table->decimal('amount', 15, 2);

            $table->enum('payment_method',[
                'cash',
                'mobile_money',
                'bank_transfer',
                'cheque',
                'other',
            ]);
            $table->string('transaction_reference', 100)->nullable();

            $table->dateTime('paid_at');

            $table->enum('status', [
                'completed',
                'reversed',
            ])->default('completed');
            $table->text('notes')->nullable();
            
            $table->timestamps();

            // Ensure the tenant belongs to the same organization as the payment.

            $table->foreign(
                ['organization_id', 'tenant_id'],
                'payments_org_tenant_fk'
            )->references(['organization_id', 'id'])
                ->on('tenants')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(['organization_id', 'receipt_number']);
            $table->index(['organization_id', 'tenant_id', 'paid_at',]);
            $table->index(['organization_id', 'status']);

            $table->unique(
                ['organization_id', 'id'],
                'payments_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
