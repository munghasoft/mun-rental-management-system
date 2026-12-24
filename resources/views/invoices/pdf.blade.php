
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">

    <title>Invoice {{ $invoice->invoice_number }}</title>

    <style>
        @page {
            margin: 35px;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #263746;
            line-height: 1.5;
        }

        .header {
            width: 100%;
            border-bottom: 3px solid #0F766E;
            padding-bottom: 18px;
            margin-bottom: 25px;
        }

        .header-table,
        .details-table,
        .items-table,
        .totals-table {
            width: 100%;
            border-collapse: collapse;
        }

        .company-name {
            font-size: 22px;
            font-weight: bold;
            color: #0F766E;
        }

        .invoice-title {
            font-size: 25px;
            font-weight: bold;
            text-align: right;
            color: #142B3B;
        }

        .invoice-number {
            text-align: right;
            color: #64748b;
        }

        .section-title {
            font-size: 12px;
            font-weight: bold;
            color: #0F766E;
            margin-bottom: 8px;
        }

        .details-table {
            margin-bottom: 25px;
        }

        .details-table td {
            width: 50%;
            vertical-align: top;
            padding: 8px 0;
        }

        .muted {
            color: #64748b;
        }

        .items-table th {
            background-color: #142B3B;
            color: #ffffff;
            padding: 10px 8px;
            text-align: left;
        }

        .items-table td {
            border-bottom: 1px solid #e2e8f0;
            padding: 10px 8px;
        }

        .text-right {
            text-align: right;
        }

        .totals-table {
            width: 50%;
            margin-left: auto;
            margin-top: 20px;
        }

        .totals-table td {
            padding: 7px;
        }

        .grand-total {
            background-color: #142B3B;
            color: #ffffff;
            font-weight: bold;
            font-size: 13px;
        }

        .balance {
            color: #0F766E;
            font-weight: bold;
        }

        .status {
            display: inline-block;
            padding: 5px 10px;
            background-color: #e0f2f1;
            color: #0F766E;
            border-radius: 4px;
            font-weight: bold;
        }

        .footer {
            border-top: 1px solid #e2e8f0;
            margin-top: 45px;
            padding-top: 12px;
            text-align: center;
            color: #64748b;
            font-size: 9px;
        }
    </style>
</head>

<body>

    <div class="header">
        <table class="header-table">
            <tr>
                <td>
                    <div class="company-name">
                        {{ $invoice->unit->property->name }}
                    </div>

                    <div class="muted">
                        Property Management Invoice
                    </div>
                </td>

                <td>
                    <div class="invoice-title">INVOICE</div>

                    <div class="invoice-number">
                        {{ $invoice->invoice_number }}
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <table class="details-table">
        <tr>
            <td>
                <div class="section-title">BILL TO</div>

                <strong>{{ $invoice->tenant->full_name }}</strong><br>

                Phone: {{ $invoice->tenant->phone }}
            </td>

            <td>
                <div class="section-title">INVOICE DETAILS</div>

                Invoice Number: {{ $invoice->invoice_number }}<br>

                Invoice Date:
                {{ $invoice->created_at?->format('d M Y') ?? '—' }}<br>

                Due Date:
                {{ $invoice->due_date?->format('d M Y') ?? '—' }}<br>

                Status:
                <span class="status">
                    {{ strtoupper(str_replace('_', ' ', $invoice->status)) }}
                </span>
            </td>
        </tr>

        <tr>
            <td>
                <div class="section-title">PROPERTY DETAILS</div>

                Property: {{ $invoice->unit->property->name }}<br>

                Unit: {{ $invoice->unit->unit_number }}
            </td>

            <td>
                <div class="section-title">BILLING PERIOD</div>

                Start:
                {{ $invoice->billing_period_start?->format('d M Y') ?? '—' }}<br>

                End:
                {{ $invoice->billing_period_end?->format('d M Y') ?? '—' }}
            </td>
        </tr>
    </table>

    <div class="section-title">INVOICE ITEMS</div>

    <table class="items-table">
        <thead>
            <tr>
                <th width="45%">Description</th>
                <th width="15%" class="text-right">Quantity</th>
                <th width="20%" class="text-right">Unit Price</th>
                <th width="20%" class="text-right">Amount</th>
            </tr>
        </thead>

        <tbody>
            @foreach ($invoice->items as $item)
                <tr>
                    <td>{{ $item->description }}</td>

                    <td class="text-right">
                        {{ number_format((float) $item->quantity, 2) }}
                    </td>

                    <td class="text-right">
                        {{ number_format((float) $item->unit_price, 2) }}
                    </td>

                    <td class="text-right">
                        {{ number_format((float) $item->amount, 2) }}
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals-table">
        <tr>
            <td>Total Amount</td>

            <td class="text-right">
                {{ number_format((float) $invoice->total_amount, 2) }}
            </td>
        </tr>

        <tr>
            <td>Amount Paid</td>

            <td class="text-right">
                {{ number_format((float) $invoice->amount_paid, 2) }}
            </td>
        </tr>

        <tr class="grand-total">
            <td>Balance Due</td>

            <td class="text-right">
                {{ number_format((float) $invoice->balance_due, 2) }}
            </td>
        </tr>
    </table>

    @if ($invoice->status === 'cancelled')
        <p>
            <strong>Cancellation Date:</strong>
            {{ $invoice->cancelled_at?->format('d M Y') ?? '—' }}
        </p>

        <p>
            <strong>Cancellation Reason:</strong>
            {{ $invoice->cancellation_reason ?? '—' }}
        </p>
    @endif

    <div class="footer">
        This invoice was generated electronically by Munrenta.
    </div>

</body>
</html>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">

    <title>Invoice {{ $invoice->invoice_number }}</title>

    <style>
        @page {
            margin: 35px;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #263746;
            line-height: 1.5;
        }

        .header {
            width: 100%;
            border-bottom: 3px solid #0F766E;
            padding-bottom: 18px;
            margin-bottom: 25px;
        }

        .header-table,
        .details-table,
        .items-table,
        .totals-table {
            width: 100%;
            border-collapse: collapse;
        }

        .company-name {
            font-size: 22px;
            font-weight: bold;
            color: #0F766E;
        }

        .invoice-title {
            font-size: 25px;
            font-weight: bold;
            text-align: right;
            color: #142B3B;
        }

        .invoice-number {
            text-align: right;
            color: #64748b;
        }

        .section-title {
            font-size: 12px;
            font-weight: bold;
            color: #0F766E;
            margin-bottom: 8px;
        }

        .details-table {
            margin-bottom: 25px;
        }

        .details-table td {
            width: 50%;
            vertical-align: top;
            padding: 8px 0;
        }

        .muted {
            color: #64748b;
        }

        .items-table th {
            background-color: #142B3B;
            color: #ffffff;
            padding: 10px 8px;
            text-align: left;
        }

        .items-table td {
            border-bottom: 1px solid #e2e8f0;
            padding: 10px 8px;
        }

        .text-right {
            text-align: right;
        }

        .totals-table {
            width: 50%;
            margin-left: auto;
            margin-top: 20px;
        }

        .totals-table td {
            padding: 7px;
        }

        .grand-total {
            background-color: #142B3B;
            color: #ffffff;
            font-weight: bold;
            font-size: 13px;
        }

        .balance {
            color: #0F766E;
            font-weight: bold;
        }

        .status {
            display: inline-block;
            padding: 5px 10px;
            background-color: #e0f2f1;
            color: #0F766E;
            border-radius: 4px;
            font-weight: bold;
        }

        .footer {
            border-top: 1px solid #e2e8f0;
            margin-top: 45px;
            padding-top: 12px;
            text-align: center;
            color: #64748b;
            font-size: 9px;
        }
    </style>
</head>

<body>

    <div class="header">
        <table class="header-table">
            <tr>
                <td>
                    <div class="company-name">
                        {{ $invoice->unit->property->name }}
                    </div>

                    <div class="muted">
                        Property Management Invoice
                    </div>
                </td>

                <td>
                    <div class="invoice-title">INVOICE</div>

                    <div class="invoice-number">
                        {{ $invoice->invoice_number }}
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <table class="details-table">
        <tr>
            <td>
                <div class="section-title">BILL TO</div>

                <strong>{{ $invoice->tenant->full_name }}</strong><br>

                Phone: {{ $invoice->tenant->phone }}
            </td>

            <td>
                <div class="section-title">INVOICE DETAILS</div>

                Invoice Number: {{ $invoice->invoice_number }}<br>

                Invoice Date:
                {{ $invoice->created_at?->format('d M Y') ?? '—' }}<br>

                Due Date:
                {{ $invoice->due_date?->format('d M Y') ?? '—' }}<br>

                Status:
                <span class="status">
                    {{ strtoupper(str_replace('_', ' ', $invoice->status)) }}
                </span>
            </td>
        </tr>

        <tr>
            <td>
                <div class="section-title">PROPERTY DETAILS</div>

                Property: {{ $invoice->unit->property->name }}<br>

                Unit: {{ $invoice->unit->unit_number }}
            </td>

            <td>
                <div class="section-title">BILLING PERIOD</div>

                Start:
                {{ $invoice->billing_period_start?->format('d M Y') ?? '—' }}<br>

                End:
                {{ $invoice->billing_period_end?->format('d M Y') ?? '—' }}
            </td>
        </tr>
    </table>

    <div class="section-title">INVOICE ITEMS</div>

    <table class="items-table">
        <thead>
            <tr>
                <th width="45%">Description</th>
                <th width="15%" class="text-right">Quantity</th>
                <th width="20%" class="text-right">Unit Price</th>
                <th width="20%" class="text-right">Amount</th>
            </tr>
        </thead>

        <tbody>
            @foreach ($invoice->items as $item)
                <tr>
                    <td>{{ $item->description }}</td>

                    <td class="text-right">
                        {{ number_format((float) $item->quantity, 2) }}
                    </td>

                    <td class="text-right">
                        {{ number_format((float) $item->unit_price, 2) }}
                    </td>

                    <td class="text-right">
                        {{ number_format((float) $item->amount, 2) }}
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals-table">
        <tr>
            <td>Total Amount</td>

            <td class="text-right">
                {{ number_format((float) $invoice->total_amount, 2) }}
            </td>
        </tr>

        <tr>
            <td>Amount Paid</td>

            <td class="text-right">
                {{ number_format((float) $invoice->amount_paid, 2) }}
            </td>
        </tr>

        <tr class="grand-total">
            <td>Balance Due</td>

            <td class="text-right">
                {{ number_format((float) $invoice->balance_due, 2) }}
            </td>
        </tr>
    </table>

    @if ($invoice->status === 'cancelled')
        <p>
            <strong>Cancellation Date:</strong>
            {{ $invoice->cancelled_at?->format('d M Y') ?? '—' }}
        </p>

        <p>
            <strong>Cancellation Reason:</strong>
            {{ $invoice->cancellation_reason ?? '—' }}
        </p>
    @endif

    <div class="footer">
        This invoice was generated electronically by Mun rental.
    </div>

</body>
</html>
