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
        Schema::create('property_images', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete()->cascadeOnUpdate();

            $table->unsignedBigInteger('property_id');
            $table->unsignedBigInteger('unit_id')->nullable();
            $table->unsignedBigInteger('property_inspection_id')->nullable();

            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete()->cascadeOnUpdate();

            $table->string('image_path', 500);
            $table->string('original_file_name', 255);
            $table->string('mime_type', 100)->nullable();

            $table->unsignedBigInteger('file_size')->nullable();

            $table->enum('image_type', [
                'property',
                'unit',
                'inspection',
                'maintenance',
                'other',
            ])->default('property');

            $table->string('caption', 255)->nullable();

            $table->timestamps();

            $table->foreign(
                ['organization_id', 'property_id'],'pimg_org_property_fk')
                ->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'unit_id'],
                'pimg_org_unit_fk'
            )->references(['organization_id', 'id'])
                ->on('units')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign(
                ['organization_id', 'property_inspection_id'],
                'pimg_org_inspection_fk'
            )->references(['organization_id', 'id'])
                ->on('property_inspections')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(['organization_id', 'property_id'], 'pimg_org_property_idx');
            $table->index(['organization_id', 'property_inspection_id'], 'pimg_org_inspection_idx');

            $table->unique(
                ['organization_id', 'id'],
                'property_images_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('property_images');
    }
};
