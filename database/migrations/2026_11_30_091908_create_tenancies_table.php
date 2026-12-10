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
        Schema::create('tenancies', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->unsignedBigInteger('tenant_id');

            $table->unsignedBigInteger('unit_id');

            $table->date('move_in_date');
            $table->date('move_out_date')->nullable();

            $table->decimal('monthly_rent', 15, 2);
            $table->decimal('security_deposit', 15, 2)->default(0);

            $table->enum('status', [
                'active',
                'ended',
                'terminated',
            ])->default('active');

            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['organization_id', 'id'], 'tenancies_org_id_unique');

            $table->index(['organization_id', 'unit_id', 'status'], 'ten_org_unit_idx');
            $table->index(['tenant_id', 'status'], 'ten_tenant_status_idx');

            // Ensure the tenant belongs to the same organization.

            $table->foreign(
                ['organization_id', 'tenant_id'],
                'tenancies_org_tenant_fk'
            )->references(['organization_id', 'id'])
                ->on('tenants')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Ensure the unit belongs to the same organization.

            $table->foreign(
                ['organization_id', 'unit_id'],
                'tenancies_org_unit_fk'
            )->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tenancies');
    }
};
