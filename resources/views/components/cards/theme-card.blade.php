{{--
  Theme card — used inside the theme catalog tabs.
  Shows preview placeholder (fixed 3:4 aspect), name, price, actions.
  FR-04: if url_checkout empty → "Tanya Admin" scrolls to form;
         if url_demo empty → "Lihat Demo" disabled.
--}}
@props([
    'theme' => [],          // array: nama, harga, harga_normal, url_demo, url_checkout, label, ...
    'index' => 0,
    'formTarget' => '#form',
])

@php
    $hasDiscount = isset($theme['harga_normal']) && $theme['harga_normal'] > $theme['harga'];
    $checkoutMissing = empty($theme['url_checkout']);
    $demoMissing = empty($theme['url_demo']);
@endphp

<div class="group flex flex-col overflow-hidden rounded-[16px] border border-border bg-white transition-all duration-200 hover:border-primary/40 hover:shadow-sm">
    {{-- Preview placeholder: consistent 3:4 aspect, no layout shift --}}
    <div class="relative aspect-[3/4] w-full overflow-hidden bg-background">
        @if(empty($theme['gambar_preview']))
            <div class="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary-soft to-background p-4 text-center">
                <svg class="h-8 w-8 text-primary/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2"/>
                    <circle cx="8.5" cy="10" r="1.5"/>
                    <path d="m21 15-5-5-7 7"/>
                </svg>
                <p class="text-xs font-medium text-text-secondary">Preview tema<br><span class="text-xs">menunggu aset gambar</span></p>
            </div>
        @else
            <img src="{{ $theme['gambar_preview'] }}" alt="Preview tema {{ $theme['nama'] }}" class="h-full w-full object-cover" loading="lazy" decoding="async">
        @endif

        @if(!empty($theme['label']))
            <span class="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">{{ $theme['label'] }}</span>
        @endif
    </div>

    {{-- Body --}}
    <div class="flex flex-1 flex-col gap-3 p-4">
        <h3 class="text-base font-semibold text-text">{{ $theme['nama'] }}</h3>

        {{-- Provisional-name marker (PRD A.1: generic names until migration) --}}
        @if(!empty($theme['label']))
            <span class="inline-flex w-fit items-center rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-text-secondary">{{ $theme['label'] }}</span>
        @endif

        <div class="flex items-baseline gap-2">
            <span class="text-lg font-bold text-primary">{{ $theme['harga_display'] ?? ('Rp ' . number_format($theme['harga'], 0, ',', '.')) }}</span>
            @if($hasDiscount)
                <span class="text-sm text-text-secondary line-through">{{ $theme['harga_normal_display'] ?? ('Rp ' . number_format($theme['harga_normal'], 0, ',', '.')) }}</span>
            @endif
        </div>

        <div class="mt-auto flex flex-col gap-2 sm:flex-row">
            @if($checkoutMissing)
                {{-- No checkout URL → "Tanya Admin" scrolls to form (FR-04) --}}
                <a href="{{ $formTarget }}" class="inline-flex flex-1 items-center justify-center rounded-[10px] bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-hover" data-scroll-to-form>
                    Tanya Admin
                </a>
            @else
                <a href="{{ $theme['url_checkout'] }}" target="_blank" rel="noopener" class="inline-flex flex-1 items-center justify-center rounded-[10px] bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-hover" data-tracking="add_to_cart" data-theme="{{ $theme['nama'] }}">
                    Add to Cart
                </a>
            @endif

            @if($demoMissing)
                <button type="button" disabled class="inline-flex flex-1 cursor-not-allowed items-center justify-center rounded-[10px] border border-border bg-white px-4 py-2.5 text-sm font-semibold text-text-muted opacity-60">
                    Lihat Demo
                </button>
            @else
                <a href="{{ $theme['url_demo'] }}" target="_blank" rel="noopener" class="inline-flex flex-1 items-center justify-center rounded-[10px] border border-border bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft">
                    Lihat Demo
                </a>
            @endif
        </div>
    </div>
</div>
