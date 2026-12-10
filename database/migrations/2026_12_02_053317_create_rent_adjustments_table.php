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
        Schema::create('rent_adjustments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

            $table->unsignedBigInteger('tenancy_id');

            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete()->cascadeOnUpdate();

            $table->decimal('previous_rent',15, 2);
            $table->decimal('new_rent',15, 2);

            $table->date('effective_date');

            $table->string('reason', 255)->nullable();

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'tenancy_id'],
                'ra_org_tenancy_fk'
            )->references(['organization_id', 'id'])
                ->on('tenancies')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(
                ['organization_id', 'id'],
                'rent_adjustments_org_id_unique'
            );

            $table->index(['organization_id', 'tenancy_id', 'effective_date'], 'ra_org_tenancy_date_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rent_adjustments');
    }
};
