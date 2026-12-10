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
        Schema::table('expenses', function (Blueprint $table) {
            //
            $table->unsignedBigInteger('expense_category_id')->nullable()->after('organization_id');

            $table->index(['organization_id', 'expense_category_id'], 'exp_org_category_idx');

            $table->foreign(['organization_id', 'expense_category_id'],'expenses_org_category_fk')
                ->references(['organization_id', 'id'])
                ->on('expense_categories')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('expenses', function (Blueprint $table) {
            $table->dropForeign('expenses_org_category_fk');

            $table->dropIndex('exp_org_category_idx');

            $table->dropColumn('expense_category_id');
        });
    }
};
