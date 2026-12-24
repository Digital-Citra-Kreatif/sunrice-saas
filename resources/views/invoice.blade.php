@php($nonce = Illuminate\Support\Facades\Vite::cspNonce())
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>{{ $invoice->number }}</title>
    <style @if ($nonce) nonce="{{ $nonce }}" @endif>
        @page { size: A4; margin: 18mm 16mm; }
        * { box-sizing: border-box; }
        body { margin: 0; background: #f4f4f5; color: #18181b; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        h1, h2, p, dl, dd { margin: 0; }
        .bar { display: flex; justify-content: flex-end; max-width: 210mm; margin: 0 auto; padding: 16px; }
        button { font: inherit; font-weight: 500; padding: 8px 16px; border: 0; border-radius: 8px; background: #18181b; color: #fff; cursor: pointer; }
        button:focus-visible { outline: 3px solid #a1a1aa; outline-offset: 2px; }
        .paper { max-width: 210mm; margin: 0 auto 32px; padding: 18mm 16mm; background: #fff; box-shadow: 0 1px 4px rgb(0 0 0 / .12); overflow-wrap: anywhere; }
        header { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; padding-bottom: 24px; border-bottom: 2px solid #18181b; }
        h1 { font-size: 30px; line-height: 1.15; letter-spacing: -.01em; }
        .number { font-size: 16px; color: #52525b; }
        .state { flex: none; padding: 5px 14px; border: 1.5px solid; border-radius: 99px; font-size: 14px; font-weight: 600; }
        .paid { color: #15803d; } .open { color: #a16207; } .void { color: #b91c1c; }
        .about { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 32px; padding: 28px 0; }
        h2, dt, th { font-size: 13px; font-weight: 500; color: #71717a; }
        .party strong { font-size: 16px; }
        .address { white-space: pre-line; }
        .dates { display: flex; flex-wrap: wrap; gap: 12px 48px; grid-column: 1 / -1; }
        .dates dd { font-weight: 500; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 12px 0; text-align: left; vertical-align: top; border-bottom: 1px solid #e4e4e7; }
        th { padding-bottom: 8px; }
        th:last-child, td:last-child { padding-left: 24px; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
        .sums { width: 320px; max-width: 100%; margin: 16px 0 0 auto; }
        .sums div { display: flex; justify-content: space-between; gap: 24px; padding: 5px 0; }
        .sums dt { font-size: 15px; color: #52525b; }
        .sums dd { white-space: nowrap; font-variant-numeric: tabular-nums; }
        .sums .total { margin-top: 8px; padding-top: 12px; border-top: 2px solid #18181b; font-size: 18px; font-weight: 700; }
        .sums .total dt { font-size: inherit; font-weight: inherit; color: inherit; }
        @media (max-width: 600px) {
            .paper { margin-bottom: 0; padding: 24px 20px 40px; box-shadow: none; }
            header { gap: 12px; } h1 { font-size: 24px; } .state { padding: 3px 10px; font-size: 13px; }
            .about { grid-template-columns: 1fr; }
        }
        @media print {
            body { background: none; font-size: 11pt; }
            .bar { display: none; }
            .paper { max-width: none; margin: 0; padding: 0; box-shadow: none; }
            .about { grid-template-columns: 1fr 1fr; }
            tr, .sums { break-inside: avoid; }
        }
    </style>
</head>
<body>
    <div class="bar"><button type="button" id="print">{{ __('Print or save as PDF') }}</button></div>
    <main class="paper">
        <header>
            <div>
                <h1>{{ __('Invoice') }}</h1>
                <p class="number">{{ $invoice->number }}</p>
            </div>
            <p class="state {{ $invoice->status->value }}">{{ match ($invoice->status->value) { 'paid' => __('Paid'), 'void' => __('No longer valid'), default => __('To be paid') } }}</p>
        </header>
        <div class="about">
            @foreach ([__('From') => $invoice->seller, __('For') => $invoice->customer] as $what => $party)
                <section class="party">
                    <h2>{{ $what }}</h2>
                    <p><strong>{{ $party['name'] }}</strong></p>
                    @if ($party['address'] !== '')
                        <p class="address">{{ $party['address'] }}</p>
                    @endif
                    @if ($party['tax_number'] !== '')
                        <p>{{ __('Tax number: :number', ['number' => $party['tax_number']]) }}</p>
                    @endif
                    <p>{{ $party['email'] }}</p>
                </section>
            @endforeach
            <dl class="dates">
                <div><dt>{{ __('Date') }}</dt><dd>{{ $day($invoice->issued_at) }}</dd></div>
                @if ($invoice->paid_at)
                    <div><dt>{{ __('Paid on') }}</dt><dd>{{ $day($invoice->paid_at) }}</dd></div>
                @elseif (! $invoice->voided_at)
                    <div><dt>{{ __('To be paid by') }}</dt><dd>{{ $day($invoice->due_at) }}</dd></div>
                @endif
                @if ($invoice->period_start && $invoice->period_end)
                    <div><dt>{{ __('Period') }}</dt><dd>{{ $day($invoice->period_start) }} – {{ $day($invoice->period_end) }}</dd></div>
                @endif
            </dl>
        </div>
        <table>
            <thead><tr><th scope="col">{{ __('What it is for') }}</th><th scope="col">{{ __('Amount') }}</th></tr></thead>
            <tbody>
                @foreach ($invoice->lines as $line)
                    <tr><td>{{ match ($line['interval']) { 'credit' => __('Days you paid with :number and will not use', ['number' => $line['name']]), 'year' => __(':plan, for a year', ['plan' => $line['name']]), default => __(':plan, for a month', ['plan' => $line['name']]) } }}</td><td>{{ $money($line['amount']) }}</td></tr>
                @endforeach
            </tbody>
        </table>
        <dl class="sums">
            @if ($invoice->tax_rate > 0)
                <div><dt>{{ __('Without tax') }}</dt><dd>{{ $money($invoice->subtotal) }}</dd></div>
                <div><dt>{{ $invoice->tax_included ? __('Tax :percent, in the price', ['percent' => $percent]) : __('Tax :percent', ['percent' => $percent]) }}</dt><dd>{{ $money($invoice->tax) }}</dd></div>
            @endif
            <div class="total"><dt>{{ __('Total') }}</dt><dd>{{ $money($invoice->total) }}</dd></div>
        </dl>
    </main>
    <script @if ($nonce) nonce="{{ $nonce }}" @endif>document.getElementById('print').addEventListener('click', () => window.print());</script>
</body>
</html>
