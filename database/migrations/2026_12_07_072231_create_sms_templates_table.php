<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_templates', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->string('name', 100);

            $table->string('slug', 100);

            $table->enum('category', [
                'rent_reminder',
                'payment_confirmation',
                'overdue_notice',
                'lease_expiry',
                'maintenance_update',
                'general',
            ])->default('general');

            $table->text('message');

            $table->boolean('is_active')->default(true);

            $table->timestamps();

            // Supports secure organization-scoped references.
            $table->unique(
                ['organization_id', 'id'],
                'sms_templates_org_id_unique'
            );

            $table->unique(
                ['organization_id', 'slug'],
                'sms_templates_org_slug_unique'
            );

            $table->index(
                ['organization_id', 'category'],
                'sms_templates_org_category_idx'
            );

            $table->index(
                ['organization_id', 'is_active'],
                'sms_templates_org_active_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_templates');
    }
};
