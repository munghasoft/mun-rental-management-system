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
        Schema::create('organization_subscriptions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('subscription_plan_id')
                ->constrained('subscription_plans')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->enum('billing_cycle', [
                'monthly',
                'yearly',
            ])->default('monthly');

            $table->enum('status', [
                'trialing',
                'active',
                'past_due',
                'expired',
                'cancelled',
                'suspended',
            ])->default('trialing');

            $table->string('currency', 3)->default('UGX');

            $table->decimal('subscription_amount', 15, 2)->default(0);

            $table->decimal('setup_fee_amount', 15, 2)->default(0);

            $table->timestamp('trial_started_at')->nullable();
            $table->timestamp('trial_ends_at')->nullable();

            $table->timestamp('current_period_starts_at')->nullable();
            $table->timestamp('current_period_ends_at')->nullable();

            $table->timestamp('grace_ends_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();

            $table->boolean('auto_renew')->default(false);

            $table->text('notes')->nullable();

            $table->timestamps();

            // Supports secure organization-scoped references.
            $table->unique(
                ['organization_id', 'id'],
                'organization_subscriptions_org_id_unique'
            );

            $table->index(
                ['organization_id', 'status'],
                'os_org_status_idx'
            );

            $table->index(
                ['subscription_plan_id', 'status'],
                'os_sub_status_idx'
            );

            $table->index(
                ['organization_id', 'current_period_ends_at'],
                'os_org_period_end_idx'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('organization_subscriptions');
    }
};
