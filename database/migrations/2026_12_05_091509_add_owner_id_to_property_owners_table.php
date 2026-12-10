
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('property_owners', function (Blueprint $table) {
            $table->foreignId('owner_id')
                ->nullable()
                ->after('property_id')
                ->constrained('owners')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->index(
                ['organization_id', 'owner_id'],
                'po_org_owner_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::table('property_owners', function (Blueprint $table) {
            $table->dropIndex('po_org_owner_idx');
            $table->dropConstrainedForeignId('owner_id');
        });
    }
};
