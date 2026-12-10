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
        Schema::create('tenants', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();
            $table->unsignedBigInteger('unit_id');

            $table->string('full_name', 150);
            $table->string('phone', 20);
            $table->string('nin_number', 20)->nullable();
            $table->string('next_of_kin_name', 150)->nullable();
            $table->string('next_of_kin_phone', 20)->nullable();

            $table->date('move_in_date');

            $table->decimal('security_deposit', 15, 2)->default(0);
            $table->decimal('credit_balance', 15, 2)->default(0);

            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['organization_id', 'is_active']);
            $table->index(['unit_id', 'is_active']);
            $table->unique(
                ['organization_id', 'id'],
                'tenants_org_id_unique'
            );

            $table->foreign(
            ['organization_id', 'unit_id'],
            'tenants_org_unit_fk'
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
        Schema::dropIfExists('tenants');
    }
};
