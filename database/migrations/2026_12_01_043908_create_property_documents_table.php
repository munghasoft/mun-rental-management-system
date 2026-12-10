<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('property_documents', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unsignedBigInteger('property_id');

            $table->unsignedBigInteger('unit_id')->nullable();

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

            $table->text('description')->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'property_id'],
                'pd_org_property_fk'
            )->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'unit_id'],
                'pd_org_unit_fk'
            )->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->unique(
                ['organization_id', 'id'],
                'property_documents_org_id_unique'
            );

            $table->index(
                ['organization_id', 'property_id'],
                'pd_org_property_idx'
            );

            $table->index(
                ['organization_id', 'document_type'],
                'pd_org_type_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('property_documents');
    }
};