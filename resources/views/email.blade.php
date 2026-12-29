<x-sunrice-notifications::frame :brand="$brand" :locale="$locale" :preheader="$preheader">
    <h1 style="font-size:24px;line-height:1.3">{{ $heading }}</h1>
    {!! $body !!}
    @foreach ($details['introLines'] as $line)
        <p>{!! htmlspecialchars(html_entity_decode(e($line), ENT_QUOTES | ENT_HTML5), ENT_NOQUOTES | ENT_SUBSTITUTE) !!}</p>
    @endforeach
    @if ($details['actionUrl'])
        <p><a href="{{ $details['actionUrl'] }}">{{ $details['actionText'] }}</a></p>
    @endif
    @foreach ($details['outroLines'] as $line)
        <p>{!! htmlspecialchars(html_entity_decode(e($line), ENT_QUOTES | ENT_HTML5), ENT_NOQUOTES | ENT_SUBSTITUTE) !!}</p>
    @endforeach
    <p style="white-space:pre-line">{{ $details['salutation'] }}</p>
</x-sunrice-notifications::frame>
