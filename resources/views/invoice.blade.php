@php
    $nonce = Illuminate\Support\Facades\Vite::cspNonce();
    $said = match ($state) { 'paid' => __('Paid'), 'void' => __('Void'), 'review' => __('In review'), 'overdue' => __('Overdue'), default => __('Unpaid') };
    $transfer = $account === null ? [] : [__('Bank') => $account['bank'], __('Account number') => $account['number'], __('Account holder') => $account['holder'], __('Transfer message') => $invoice->number];
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>{{ __('Invoice') }} {{ $invoice->number }}</title>
    <style @if ($nonce) nonce="{{ $nonce }}" @endif>
        @page { size: A4; margin: 16mm 18mm 20mm; @bottom-left { content: "{{ $invoice->number }}"; font: 8pt system-ui, sans-serif; color: #52525b; } @bottom-right { content: counter(page) " / " counter(pages); font: 8pt system-ui, sans-serif; color: #52525b; } }
        * { box-sizing: border-box; }
        body { margin: 0; background: #f4f4f5; color: #18181b; font: 14px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
        h1, h2, p, dl, dd { margin: 0; }
        a { color: inherit; }
        .bar { display: flex; justify-content: flex-end; max-width: 210mm; margin: 0 auto; padding: 16px 0; }
        button { font: inherit; font-weight: 500; padding: 8px 16px; border: 0; border-radius: 8px; background: #18181b; color: #fff; cursor: pointer; }
        button:focus-visible { outline: 3px solid #71717a; outline-offset: 2px; }
        .paper { max-width: 210mm; margin: 0 auto 32px; padding: 16mm 18mm; background: #fff; box-shadow: 0 1px 4px rgb(0 0 0 / .12); overflow-wrap: anywhere; }
        header { display: flex; justify-content: space-between; align-items: flex-start; gap: 32px; }
        .brand { font-size: 20px; font-weight: 600; line-height: 1.3; }
        .brand img { display: block; width: auto; max-width: 65mm; height: 14mm; object-fit: contain; object-position: left; }
        .title { flex: none; max-width: 60%; text-align: right; }
        h1 { font-size: 24px; font-weight: 600; line-height: 1.2; letter-spacing: .06em; text-transform: uppercase; }
        h2, dt, th { font-size: 12px; font-weight: 500; color: #52525b; }
        dd { font-variant-numeric: tabular-nums; }
        .gist { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px 32px; margin: 32px 0 28px; padding: 14px 0; border: solid #18181b; border-width: 1.5px 0; }
        .gist dd { font-size: 18px; font-weight: 600; line-height: 1.4; }
        .void { margin: -12px 0 28px; font-size: 16px; font-weight: 600; }
        .about { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px 32px; margin-bottom: 32px; }
        h2 { margin-bottom: 4px; }
        .whole { display: inline-block; max-width: 100%; }
        .address { white-space: pre-line; }
        .dates { display: grid; gap: 10px; align-content: start; }
        .dates dt { margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 10px 0; text-align: left; vertical-align: top; border-bottom: 1px solid #d4d4d8; }
        th { padding-top: 0; padding-bottom: 6px; border-color: #18181b; }
        th:last-child, td:last-child { padding-left: 32px; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
        td strong { font-weight: 600; }
        small { display: block; font-size: 12px; color: #52525b; }
        .sums { width: 50%; margin: 10px 0 0 auto; }
        .sums div { display: flex; justify-content: space-between; gap: 24px; padding: 4px 0; }
        .sums dt { font-size: inherit; font-weight: 400; }
        .sums dd { white-space: nowrap; }
        .sums .total { margin-top: 6px; padding-top: 10px; border-top: 1.5px solid #18181b; font-size: 16px; font-weight: 600; }
        .sums .total dt { font-weight: inherit; color: inherit; }
        .pay { margin-top: 32px; }
        .pay h2 { font-size: 14px; font-weight: 600; color: inherit; }
        .facts { display: grid; grid-template-columns: max-content 1fr; gap: 4px 24px; margin-top: 10px; align-items: baseline; }
        .facts dd { font-weight: 500; }
        .note { margin-top: 10px; white-space: pre-line; }
        .way + .way { margin-top: 16px; }
        footer { margin-top: 36px; padding-top: 12px; border-top: 1px solid #d4d4d8; font-size: 12px; color: #52525b; }
        @media screen and (max-width: 640px) {
            .bar { padding: 12px 20px; }
            .paper { margin-bottom: 0; padding: 24px 20px 40px; box-shadow: none; }
            header { gap: 16px; } h1 { font-size: 18px; } .brand { font-size: 16px; } .brand img { max-width: 40vw; height: 40px; }
            .gist, .about { grid-template-columns: 1fr 1fr; }
            .gist > :first-child, .dates { grid-column: 1 / -1; }
            .sums { width: 100%; }
            .facts { grid-template-columns: auto 1fr; gap: 4px 16px; }
        }
        @media print {
            body { background: none; font-size: 10pt; }
            h2, dt, th, small, footer { font-size: 8.5pt; }
            .bar { display: none; }
            .paper { max-width: none; margin: 0; padding: 0; box-shadow: none; }
            tr, .sums, .pay, .gist, footer { break-inside: avoid; }
            h2 { break-after: avoid; }
        }
    </style>
</head>
<body>
    <div class="bar"><button type="button" id="print">{{ __('Print or save as PDF') }}</button></div>
    <main class="paper">
        <header>
            <div class="brand">@if ($logo)<img src="{{ $logo }}" alt="{{ $invoice->seller['name'] }}">@else{{ $invoice->seller['name'] }}@endif</div>
            <div class="title">
                <h1>{{ __('Invoice') }}</h1>
                <p>{{ $invoice->number }}</p>
            </div>
        </header>
        <dl class="gist">
            <div><dt>{{ in_array($state, ['open', 'overdue'], true) ? __('Amount due') : __('Total') }}</dt><dd>@if ($state === 'void')<s>{{ $money($invoice->total) }}</s>@else{{ $money($invoice->total) }}@endif</dd></div>
            @if ($invoice->paid_at)
                <div><dt>{{ __('Paid on') }}</dt><dd>{{ $day($invoice->paid_at) }}</dd></div>
            @elseif (in_array($state, ['open', 'overdue'], true))
                <div><dt>{{ __('Due date') }}</dt><dd>{{ $day($invoice->due()) }}</dd></div>
            @endif
            <div><dt>{{ __('Status') }}</dt><dd>{{ $said }}</dd></div>
        </dl>
        @if ($state === 'void')
            <p class="void">{{ __('This invoice is no longer valid. Do not pay it.') }}</p>
        @endif
        <div class="about">
            @foreach ([__('From') => $invoice->seller, __('Billed to') => $invoice->customer] as $what => $party)
                <section>
                    <h2>{{ $what }}</h2>
                    <p><strong>{{ $party['name'] }}</strong></p>
                    @if ($party['address'] !== '')
                        <p class="address">{{ $party['address'] }}</p>
                    @endif
                    @if ($party['tax_number'] !== '')
                        <p>{{ __('Tax number') }}: <span class="whole">{{ $party['tax_number'] }}</span></p>
                    @endif
                    <p>{{ $party['email'] }}</p>
                </section>
            @endforeach
            <dl class="dates">
                <div><dt>{{ __('Invoice date') }}</dt><dd>{{ $day($invoice->issued_at) }}</dd></div>
                @if ($invoice->period_start && $invoice->period_end)
                    <div><dt>{{ __('Period') }}</dt><dd>{{ $day($invoice->period_start) }} – {{ $day($invoice->period_end) }}</dd></div>
                @endif
            </dl>
        </div>
        <table>
            <thead><tr><th scope="col">{{ __('Description') }}</th><th scope="col">{{ __('Amount') }}</th></tr></thead>
            <tbody>
                @foreach ($invoice->lines as $line)
                    <tr>
                        @if ($line['interval'] === 'credit')
                            <td>{{ __('Credit for unused days') }}<small>{{ __('From invoice :number', ['number' => $line['name']]) }}</small></td>
                        @else
                            <td><strong>{{ $line['name'] }}</strong><small>{{ $line['interval'] === 'year' ? __('1 year') : __('1 month') }}@if ($invoice->period_start && $invoice->period_end), {{ $day($invoice->period_start) }} – {{ $day($invoice->period_end) }}@endif</small></td>
                        @endif
                        <td>{{ $money($line['amount']) }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
        <dl class="sums">
            @if ($invoice->tax_rate > 0)
                <div><dt>{{ $invoice->tax_included ? __('Subtotal before tax') : __('Subtotal') }}</dt><dd>{{ $money($invoice->subtotal) }}</dd></div>
                <div><dt>{{ $invoice->tax_included ? __('Tax :percent (included)', ['percent' => $percent]) : __('Tax :percent', ['percent' => $percent]) }}</dt><dd>{{ $money($invoice->tax) }}</dd></div>
            @endif
            <div class="total"><dt>{{ __('Total') }}</dt><dd>@if ($state === 'void')<s>{{ $money($invoice->total) }}</s>@else{{ $money($invoice->total) }}@endif</dd></div>
        </dl>
        @if ($state === 'review')
            <section class="pay">
                <h2>{{ __('Payment') }}</h2>
                <p>{{ __('A payment for this invoice is being checked. Do not pay it again.') }}</p>
            </section>
        @elseif ($paid)
            <section class="pay">
                <h2>{{ __('Payment') }}</h2>
                <dl class="facts">
                    <dt>{{ __('Paid on') }}</dt><dd>{{ $day($paid->paid_at) }}</dd>
                    <dt>{{ __('Payment method') }}</dt><dd>{{ $paid->method === Sunrice\Saas\Billing\Midtrans::METHOD ? __('Online, through Midtrans') : __('Bank transfer') }}</dd>
                    @if ($paid->refunded_amount > 0)
                        <dt>{{ __('Refunded') }}</dt><dd>{{ $money($paid->refunded_amount) }}</dd>
                    @endif
                </dl>
            </section>
        @elseif ($account || $online)
            <section class="pay">
                <h2>{{ __('How to pay') }}</h2>
                @if ($account)
                    <div class="way">
                        <p>{{ __('Transfer exactly :amount to this account, with the invoice number as the message.', ['amount' => $money($invoice->total)]) }}</p>
                        <dl class="facts">
                            @foreach ($transfer as $what => $value)
                                <dt>{{ $what }}</dt><dd>{{ $value }}</dd>
                            @endforeach
                        </dl>
                        @if ($account['instructions'] !== '')
                            <p class="note">{{ $account['instructions'] }}</p>
                        @endif
                    </div>
                @endif
                @if ($online)
                    <div class="way">
                        <p>{{ $account ? __('Or pay online with QRIS, an e-wallet, a virtual account or a card:') : __('Pay online with QRIS, an e-wallet, a virtual account or a card:') }}<br><a href="{{ $online }}">{{ $online }}</a></p>
                    </div>
                @endif
            </section>
        @endif
        <footer>{{ __('Questions about this invoice?') }} {{ $invoice->seller['name'] }}, <a href="mailto:{{ $invoice->seller['email'] }}">{{ $invoice->seller['email'] }}</a></footer>
    </main>
    <script @if ($nonce) nonce="{{ $nonce }}" @endif>document.getElementById('print').addEventListener('click', () => window.print());</script>
</body>
</html>
