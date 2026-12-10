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
        Schema::create('subscription_payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('organization_subscription_id');

            // Subscription must belong to the same organization.
            $table->foreign(
                ['organization_id', 'organization_subscription_id'],
                'sp_org_subscription_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('organization_subscriptions')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('recorded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('verified_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->string('payment_number', 50);

            $table->string('payment_method', 50);

            $table->string('provider', 100)->nullable();

            $table->string('transaction_reference', 150)->nullable();

            $table->enum('payment_purpose', [
                'setup_fee',
                'subscription_renewal',
                'plan_change',
            ])->default('subscription_renewal');

            $table->decimal('amount', 15, 2);

            $table->string('currency', 3)->default('UGX');

            $table->enum('status', [
                'pending',
                'completed',
                'failed',
                'refunded',
            ])->default('pending');

            $table->timestamp('paid_at')->nullable();
            $table->timestamp('verified_at')->nullable();

            $table->timestamp('period_starts_at')->nullable();
            $table->timestamp('period_ends_at')->nullable();

            $table->text('notes')->nullable();

            $table->json('metadata')->nullable();

            $table->timestamps();

            // Supports organization-scoped references.
            $table->unique(
                ['organization_id', 'id'],
                'subscription_payments_org_id_unique'
            );

            // Payment number must be unique within an organization.
            $table->unique(
                ['organization_id', 'payment_number'],
                'sp_org_payment_number_unique'
            );

            // Reporting and filtering indexes.
            $table->index(
                ['organization_id', 'status', 'created_at'],
                'sp_org_status_created_idx'
            );

            $table->index(
                ['organization_id', 'payment_method', 'created_at'],
                'sp_org_method_created_idx'
            );

            $table->index(
                ['organization_subscription_id', 'status'],
                'sp_org_subscription_status_idx'
            );

            // Prevent duplicate provider transaction references
            // within the same organization.
            $table->unique(
                ['organization_id', 'provider', 'transaction_reference'],
                'sp_org_provider_reference_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscription_payments');
    }
};
