{{--
  Testimonial text card.
  Shows initials, name, the quote (or an explicit migration placeholder).
--}}
@props([
    'name' => '',
    'quote' => '',
    'date' => null,
    'initials' => null,
])

@php
    $initials = $initials ?? collect(explode(' ', $name))->filter(fn ($w) => $w !== '')->take(2)->map(fn ($w) => mb_substr($w, 0, 1))->implode('');
    $isPlaceholder = str_contains($quote, '[');
@endphp

<figure class="flex flex-col gap-4 rounded-[16px] border border-border bg-white p-6" {{ $attributes->merge(['class' => 'h-full']) }}>
    <svg class="h-6 w-6 text-primary-soft -mt-1" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M9.983 3v7.391c0 5.704-3.731 9.57-8.983 10.609l-.995-2.151c2.432-.917 3.995-3.638 3.995-5.849h-4v-10h9.983Zm14.017 0v7.391c0 5.704-3.748 9.571-9 10.609l-.996-2.151c2.433-.917 3.996-3.638 3.996-5.849h-3.983v-10h9.983Z"/>
    </svg>

    <blockquote class="text-sm leading-relaxed text-text-secondary">
        @if($isPlaceholder)
            <span class="italic text-text-secondary">{{ $quote }}</span>
        @else
            {{ $quote }}
        @endif
    </blockquote>

    <figcaption class="mt-auto flex items-center gap-3 border-t border-border pt-4">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary" aria-hidden="true">
            {{ $initials }}
        </span>
        <div>
            <p class="text-sm font-semibold text-text">{{ $name }}</p>
            @if($date)
                <p class="text-xs text-text-secondary">{{ $date }}</p>
            @else
                <p class="text-xs text-text-secondary">Mempelai Diamengundang</p>
            @endif
        </div>
    </figcaption>
</figure>
