<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->string('action', 100);

            $table->string('subject_type', 150)->nullable();

            $table->unsignedBigInteger('subject_id')->nullable();

            $table->json('old_values')->nullable();

            $table->json('new_values')->nullable();

            $table->ipAddress('ip_address')->nullable();

            $table->string('user_agent', 500)->nullable();

            $table->text('description')->nullable();

            $table->timestamp('created_at')->useCurrent();

            // Supports secure organization-scoped references.
            $table->unique(
                ['organization_id', 'id'],
                'audit_logs_org_id_unique'
            );

            $table->index(
                ['organization_id', 'created_at'],
                'audit_org_created_idx'
            );

            $table->index(
                ['organization_id', 'user_id', 'created_at'],
                'audit_org_user_created_idx'
            );

            $table->index(
                ['subject_type', 'subject_id'],
                'audit_subject_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
