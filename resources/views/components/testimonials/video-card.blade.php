{{--
  Artist video testimonial placeholder / lazy embed.
  FR-02 + PRD 4.5.3: do NOT load Instagram embed.js now.
  When url_instagram is provided later, the element gets data-instagram-url
  and the app.js lazy-loader injects embed.js via IntersectionObserver.
--}}
@props([
    'item' => [],   // array: nama_artis, url_instagram, keterangan
    'index' => 0,
])

@php
    $hasUrl = !empty($item['url_instagram']);
    $label = $item['keterangan'] ?? 'TODO: URL Instagram artis (PRD 5.4 #2)';
@endphp

<div
    class="overflow-hidden rounded-[16px] border border-border bg-white"
    @if($hasUrl) data-instagram-url="{{ $item['url_instagram'] }}" @endif
    @if(!$hasUrl) data-instagram-placeholder @endif
>
    <div class="relative aspect-[4/5] w-full">
        @if($hasUrl)
            {{-- Embed zone populated by app.js when URL exists --}}
            <div class="instagram-embed-zone flex h-full w-full flex-col items-center justify-center gap-2 bg-background p-4 text-center">
                <svg class="h-8 w-8 text-primary/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="9"/>
                    <polygon points="10,8 16,12 10,16" fill="currentColor" stroke="none"/>
                </svg>
                <p class="text-xs font-medium text-text-secondary">Video testimoni artis (embed Instagram)<br><span class="text-xs">{{ $label }}</span></p>
            </div>
        @else
            {{-- Placeholder — clearly labelled while data is missing --}}
            <div class="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary-soft to-background p-4 text-center">
                <span class="flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary">
                    <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                        <path d="M12 8.5v-6M12 20.5v-6M15.5 10h-7M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"/>
                    </svg>
                </span>
                <div>
                    <p class="text-sm font-semibold text-text">Video testimoni artis (embed Instagram)</p>
                    <p class="mt-1 text-xs text-text-secondary">menunggu data</p>
                </div>
            </div>
        @endif
    </div>
    <div class="border-t border-border p-3">
        <p class="text-sm font-semibold text-text">{{ $item['nama_artis'] ?? '—' }}</p>
        @if(!$hasUrl)
            <p class="mt-0.5 text-xs text-text-secondary">{{ $label }}</p>
        @endif
    </div>
</div>
