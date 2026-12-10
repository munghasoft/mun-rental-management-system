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
        Schema::create('payment_allocations', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

            $table->unsignedBigInteger('payment_id');
            $table->unsignedBigInteger('invoice_id');

            $table->decimal('allocated_amount', 15, 2);

            $table->timestamps();

            // Ensure the payment belongs to the same organization.

            $table->foreign(
                ['organization_id', 'payment_id'],
                'payment_allocations_org_payment_fk'
            )->references(['organization_id', 'id'])
                ->on('payments')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Ensure the invoice belongs to the same organization.

            $table->foreign(
                ['organization_id', 'invoice_id'],
                'payment_allocations_org_invoice_fk'
            )->references(['organization_id', 'id'])
                ->on('invoices')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(['payment_id', 'invoice_id']);

            $table->index(['organization_id', 'invoice_id']);

            $table->unique(
                ['organization_id', 'id'],
                'payment_allocations_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payment_allocations');
    }
};
