<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ura_tax_reports', function (Blueprint $table) {
            $table->id();

            $table->foreignId('organization_id')
                ->constrained('organizations')
                ->restrictOnDelete()
                ->cascadeOnUpdate();

            $table->foreignId('prepared_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->string('report_number', 50);

            $table->date('period_start');

            $table->date('period_end');

            $table->unsignedSmallInteger('tax_year');

            $table->decimal('gross_rental_income', 15, 2)->default(0);

            $table->decimal('allowable_expenses', 15, 2)->default(0);

            $table->decimal('other_adjustments', 15, 2)->default(0);

            $table->decimal('taxable_rental_income', 15, 2)->default(0);

            $table->decimal('tax_rate', 7, 4)->default(0);

            $table->decimal('calculated_tax', 15, 2)->default(0);

            $table->string('currency', 3)->default('UGX');

            $table->enum('status', [
                'draft',
                'reviewed',
                'submitted',
                'accepted',
                'rejected',
            ])->default('draft');

            $table->string('ura_reference', 100)->nullable();

            $table->timestamp('submitted_at')->nullable();

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->unique(
                ['organization_id', 'id'],
                'ura_tax_reports_org_id_unique'
            );

            $table->unique(
                ['organization_id', 'report_number'],
                'ura_tax_reports_number_unique'
            );

            $table->index(
                ['organization_id', 'period_start', 'period_end'],
                'ura_tax_reports_period_idx'
            );

            $table->index(
                ['organization_id', 'status'],
                'ura_tax_reports_status_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ura_tax_reports');
    }
};
