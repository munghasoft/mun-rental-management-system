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
        Schema::create('owners', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->string('full_name', 150);
            $table->string('phone', 20);
            $table->string('email', 150)->nullable();
            $table->string('address', 255)->nullable();
            $table->string('nin_number', 20)->nullable();

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(
                ['organization_id', 'full_name'],
                'owners_org_name_idx'
            );

            $table->index(
                ['organization_id', 'phone'],
                'owners_org_phone_idx'
            );

            $table->unique(
                ['organization_id', 'id'],
                'owners_org_id_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('owners');
    }
};