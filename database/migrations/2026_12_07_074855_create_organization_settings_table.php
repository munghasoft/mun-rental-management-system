<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organization_settings', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->unique()
                ->constrained('organizations')
                ->cascadeOnDelete()
                ->cascadeOnUpdate();

            $table->string('currency', 3)->default('UGX');

            $table->string('timezone', 50)->default('Africa/Kampala');

            $table->string('date_format', 20)->default('d/m/Y');

            $table->unsignedTinyInteger('rent_due_day')->default(1);

            $table->unsignedSmallInteger('grace_period_days')->default(0);

            $table->boolean('late_fee_enabled')->default(false);

            $table->enum('late_fee_type', [
                'fixed',
                'percentage',
            ])->nullable();

            $table->decimal('late_fee_amount', 15, 2)->default(0);

            $table->json('reminder_days_before')->nullable();

            $table->json('reminder_days_after')->nullable();

            $table->string('receipt_prefix', 20)->default('RCP');

            $table->string('invoice_prefix', 20)->default('INV');

            $table->json('settings')->nullable();

            $table->timestamps();

            // Supports organization-scoped references.
            $table->unique(
                ['organization_id', 'id'],
                'organization_settings_org_id_unique'
            );

            $table->index(
                ['late_fee_enabled'],
                'org_settings_late_fee_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('organization_settings');
    }
};
