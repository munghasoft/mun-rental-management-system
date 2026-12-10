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
        Schema::create('subscription_plans', function (Blueprint $table) {
            $table->id();

            $table->string('name', 100);

            // Every subscription plan must have a unique slug.
            $table->string('slug', 50)->unique();

            $table->text('description')->nullable();

            $table->unsignedInteger('min_units')->default(1);
            $table->unsignedInteger('max_units')->nullable();
            $table->unsignedInteger('max_users')->nullable();

            $table->decimal('monthly_price', 15, 2)->nullable();
            $table->decimal('yearly_price', 15, 2)->nullable();
            $table->decimal('setup_fee', 15, 2)->default(0);

            $table->unsignedInteger('free_sms_per_month')->default(0);

            $table->json('features')->nullable();

            $table->boolean('is_active')->default(true);

            $table->unsignedInteger('sort_order')->default(0);

            $table->timestamps();

            $table->index(
                ['is_active', 'sort_order'],
                'sp_active_sort_idx'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscription_plans');
    }
};
