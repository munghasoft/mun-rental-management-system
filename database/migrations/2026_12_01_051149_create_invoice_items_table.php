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
        Schema::create('invoice_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->unsignedBigInteger('invoice_id');

            $table->string('description', 150);
            $table->enum('item_type', [
                'rent',
                'water',
                'electricity',
                'garbage',
                'security',
                'other',
            ]);

            $table->decimal('quantity', 15, 3)->default(1);
            $table->decimal('unit_price', 15, 2)->default(0);
            $table->decimal('amount', 15, 2);

            $table->timestamps();

            // Ensure the invoice belongs to the same organization.

            $table->foreign(
                ['organization_id', 'invoice_id'],
                'invoice_items_org_invoice_fk'
            )->references(['organization_id', 'id'])
                ->on('invoices')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(['organization_id', 'invoice_id'], 'ii_org_invoice_idx');
            $table->index(['organization_id', 'item_type'], 'ii_org_type_idx');
            $table->unique(
                ['organization_id', 'id'],
                'invoice_items_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoice_items');
    }
};
