<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Invoice;

class ProcessOverdueInvoices extends Command
{
    protected $signature = 'app:process-overdue-invoices';

    protected $description = 'Mark unpaid rent invoices as overdue when their due dates have passed.';

    public function handle()
    {
        // Find unpaid invoices whose due dates are before today.
        $updatedInvoices = Invoice::query()
            ->where('status', 'unpaid')
            ->whereDate('due_date', '<', today())
            ->update([
                'status' => 'overdue',
            ]);

        // Report how many invoices were updated.
        
        $this->info("Marked {$updatedInvoices} invoice(s) as overdue.");

        return self::SUCCESS;
    }
}