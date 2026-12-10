<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_logs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('tenant_id')->nullable();

            $table->unsignedBigInteger('invoice_id')->nullable();

            $table->unsignedBigInteger('payment_id')->nullable();

            // Tenant must belong to the same organization.
            $table->foreign(
                ['organization_id', 'tenant_id'],
                'sms_logs_org_tenant_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('tenants')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Invoice must belong to the same organization.
            $table->foreign(
                ['organization_id', 'invoice_id'],
                'sms_logs_org_invoice_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('invoices')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Payment must belong to the same organization.
            $table->foreign(
                ['organization_id', 'payment_id'],
                'sms_logs_org_payment_fk'
            )
                ->references(['organization_id', 'id'])
                ->on('payments')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->string('phone_number', 20);

            $table->text('message');

            $table->string('provider', 100)->nullable();

            $table->string('provider_message_id', 150)->nullable();

            $table->enum('status', [
                'queued',
                'sent',
                'delivered',
                'failed',
            ])->default('queued');

            $table->dateTime('sent_at')->nullable();

            $table->text('failure_reason')->nullable();

            $table->timestamps();

            $table->unique(
                ['organization_id', 'id'],
                'sms_logs_org_id_unique'
            );

            $table->index(
                ['organization_id', 'status', 'created_at'],
                'sms_org_status_created_idx'
            );

            $table->index(
                ['organization_id', 'tenant_id', 'created_at'],
                'sms_org_tenant_created_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_logs');
    }
};
