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
        // Step 1: Remove the old individual foreign keys.

        Schema::table('property_owners', function (Blueprint $table) {
            $table->dropForeign('property_owners_property_id_foreign');
            $table->dropForeign('property_owners_owner_id_foreign');
        });

        // Step 2: Add composite foreign keys.

        Schema::table('property_owners', function (Blueprint $table) {

            // Property and organization must match.

            $table->foreign(
                ['organization_id', 'property_id'],
                'po_org_property_fk'
            )->references(['organization_id', 'id'])
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            // Owner and organization must match.

            $table->foreign(
                ['organization_id', 'owner_id'],
                'po_owner_fk'
            )->references(['organization_id', 'id'])
                ->on('owners')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Step 1: Remove composite foreign keys.

        Schema::table('property_owners', function (Blueprint $table) {
            $table->dropForeign('po_org_property_fk');
            $table->dropForeign('po_owner_fk');
        });

        // Step 2: Restore the original individual foreign keys.

        Schema::table('property_owners', function (Blueprint $table) {

            $table->foreign('property_id')
                ->references('id')
                ->on('properties')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreign('owner_id')
                ->references('id')
                ->on('owners')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
        });
    }
};
 