<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tenant_documents', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Tenant must belong to the same organization.
            $table->unsignedBigInteger('tenant_id');

            $table->foreign(['organization_id', 'tenant_id'], 'td_org_tenant_fk')
                ->references(['organization_id', 'id'])
                ->on('tenants')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Central user account that uploaded the document.
            $table->foreignId('uploaded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->string('title', 150);
            $table->string('document_type', 100);
            $table->string('file_path', 500);
            $table->string('original_file_name', 255);
            $table->string('mime_type', 100)->nullable();

            $table->unsignedBigInteger('file_size')->nullable();

            $table->date('expiry_date')->nullable();

            $table->text('description')->nullable();

            $table->timestamps();

            // Parent reference support.
            $table->unique(
                ['organization_id', 'id'],
                'tenant_documents_org_id_unique'
            );

            $table->index(
                ['organization_id', 'tenant_id'],
                'td_org_tenant_idx'
            );

            $table->index(
                ['organization_id', 'document_type'],
                'td_org_type_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tenant_documents');
    }
};
