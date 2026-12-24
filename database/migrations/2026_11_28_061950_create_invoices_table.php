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

            $table->unsignedBigInteger('tenant_id');
            $table->unsignedBigInteger('unit_id');

            $table->string('invoice_number',50);
            $table->unsignedTinyInteger('billing_month');
            $table->unsignedSmallInteger('billing_year');

            $table->decimal('rent_amount', 15, 2)->default(0);
            $table->decimal('water_amount', 15, 2)->default(0);
            $table->decimal('garbage_fee', 15, 2)->default(0);
            $table->decimal('security_fee', 15, 2)->default(0);
            $table->decimal('other_charges', 15, 2)->default(0);
            $table->decimal('total_amount', 15, 2)->default(0);
            $table->decimal('amount_paid', 15, 2)->default(0);
            $table->decimal('balance_due', 15, 2)->default(0);

            $table->date('due_date');

            $table->enum('status', [
                'unpaid',
                'partially_paid',
                'paid',
                'overdue',
            ])->default('unpaid');

            $table->timestamps();

            // Ensure the tenant belongs to the same organization.

            $table->foreign(
                ['organization_id', 'tenant_id'],
                'invoices_org_tenant_fk'
            )->references(['organization_id', 'id'])
                ->on('tenants')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Ensure the unit belongs to the same organization.

            $table->foreign(
                ['organization_id', 'unit_id'],
                'invoices_org_unit_fk'
            )->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(['organization_id', 'invoice_number']);
            $table->unique(
                ['organization_id', 'tenant_id', 'billing_month', 'billing_year'],
                'invoices_org_tenant_period_unique'
            );

            $table->index([
                'organization_id',
                'status',
                'due_date',
            ]);

            $table->unique(
                ['organization_id', 'id'],
                'invoices_org_id_unique'
            );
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
