<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tenancy_agreements', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Agreement must belong to a tenancy in the same organization.
            $table->unsignedBigInteger('tenancy_id');

            $table->foreign(['organization_id', 'tenancy_id'], 'ta_org_tenancy_fk')
                ->references(['organization_id', 'id'])
                ->on('tenancies')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Central user who created the agreement.
            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->string('agreement_number', 100);

            $table->enum('agreement_type', [
                'rental',
                'lease',
                'renewal',
                'termination',
                'other',
            ]);

            $table->date('start_date');
            $table->date('end_date')->nullable();

            $table->decimal('agreed_monthly_rent', 15, 2);
            $table->decimal('agreed_security_deposit', 15, 2)->default(0);

            $table->enum('status', [
                'draft',
                'active',
                'expired',
                'terminated',
                'cancelled',
            ])->default('draft');

            $table->string('file_path', 500)->nullable();

            $table->text('special_terms')->nullable();

            $table->timestamp('signed_at')->nullable();

            $table->timestamps();

            // Agreement number must be unique within each organization.
            $table->unique(
                ['organization_id', 'agreement_number'],
                'ta_org_agreement_number_unique'
            );

            // Allows organization-scoped child relationships.
            $table->unique(
                ['organization_id', 'id'],
                'tenancy_agreements_org_id_unique'
            );

            $table->index(
                ['organization_id', 'tenancy_id', 'status'],
                'ta_org_tenancy_status_idx'
            );

            $table->index(
                ['organization_id', 'end_date'],
                'ta_org_end_date_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tenancy_agreements');
    }
};
