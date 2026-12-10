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
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->unsignedBigInteger('property_id')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete()->cascadeOnUpdate();

            $table->string('expense_number', 50);
            $table->string('category', 100);

            $table->text('description');

            $table->string('vendor_name', 150)->nullable();
            $table->decimal('amount', 15, 2);

            $table->enum('payment_method', [
                'cash',
                'mobile_money',
                'bank_transfer',
                'cheque',
                'other',
            ])->nullable();

            $table->string('receipt_reference', 100)->nullable();

            $table->date('expense_date');

            $table->enum('payment_status', [
                'paid',
                'unpaid',
            ])->default('paid');
            $table->timestamps();

            $table->unique(['organization_id', 'expense_number']);
            $table->index(['organization_id', 'property_id', 'expense_date']);
            $table->index(['organization_id', 'category']);

            $table->foreign(['organization_id', 'property_id'],'expenses_org_property_fk')
                ->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(
                ['organization_id', 'id'],
                'expenses_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};
