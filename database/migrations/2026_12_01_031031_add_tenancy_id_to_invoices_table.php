<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->unsignedBigInteger('tenancy_id')
                ->nullable()
                ->after('tenant_id');

            $table->foreign(['organization_id', 'tenancy_id'], 'invoices_org_tenancy_fk')
                ->references(['organization_id', 'id'])
                ->on('tenancies')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->dropForeign('invoices_org_tenancy_fk');
            $table->dropColumn('tenancy_id');
        });
    }
};
