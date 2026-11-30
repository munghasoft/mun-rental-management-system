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
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->foreignId('tenant_id')->constrained('tenants')->restrictOnDelete()->cascadeOnUpdate();
            $table->foreignId('unit_id')->constrained('units')->restrictOnDelete()->cascadeOnUpdate();

            $table->string('invoice_number',50);
            $table->unsignedTinyInteger('billing_month');
            $table->unsignedSmallInteger('billing_year');

            $table->decimal('rent_amount', 2)->default(0);
            $table->decimal('water_amount', 2)->default(0);
            $table->decimal('garbage_fee', 2)->default(0);
            $table->decimal('security_fee', 2)->default(0);
            $table->decimal('other_charges', 2)->default(0);
            $table->decimal('total_amount', 2)->default(0);
            $table->decimal('amount_paid', 2)->default(0);
            $table->decimal('balance_due', 2)->default(0);

            $table->date('due_date');

            $table->enum('status', [
                'unpaid',
                'partially_paid',
                'paid',
                'overdue',
            ])->default('unpaid');
            $table->timestamps();

            $table->unique(['organization_id', 'invoice_number']);
            $table->unique(['tenant_id', 'billing_month', 'billing_year']);

            $table->index([
                'organization_id',
                'status',
                'due_date',
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
