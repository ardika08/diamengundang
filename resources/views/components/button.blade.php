{{--
  Button component (all variants + states).
  Usage:
    <x-button href="#" variant="primary" size="md">Hubungi Kami</x-button>
    <x-button :loading="$true" variant="primary">Kirim...</x-button>
    <x-button variant="secondary">Lihat Tema</x-button>
    <x-button variant="text">Lihat Selengkapnya</x-button>

  Props:
    href        - if set, renders <a>; otherwise <button>
    variant     - 'primary' | 'secondary' | 'text'
    size        - 'sm' | 'md' | 'lg'
    loading     - boolean (button mode only)
    disabled    - boolean
    type        - 'button'|'submit'|'reset' (button mode)
    class       - extra classes
--}}
@props([
    'href' => null,
    'variant' => 'primary',
    'size' => 'md',
    'loading' => false,
    'disabled' => false,
    'type' => 'button',
    'class' => '',
])

@php
    $base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-[10px] transition-all duration-150 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2';

    $variants = [
        'primary'   => 'bg-primary text-white hover:bg-primary-hover active:scale-[0.98] disabled:bg-primary/50 disabled:pointer-events-none',
        'secondary' => 'bg-white text-primary border border-border-strong hover:border-primary hover:bg-primary-soft active:scale-[0.98] disabled:text-primary/50 disabled:pointer-events-none',
        'text'      => 'text-primary hover:underline underline-offset-4 disabled:text-text-muted disabled:pointer-events-none',
    ];

    $sizes = [
        'sm' => 'px-4 py-2 text-sm',
        'md' => 'px-6 py-3 text-base',
        'lg' => 'px-8 py-4 text-lg',
    ];

    $classes = trim($base . ' ' . ($variants[$variant] ?? $variants['primary']) . ' ' . ($sizes[$size] ?? $sizes['md']) . ' ' . $class);
@endphp

@if($href && !$disabled)
    <a href="{{ $href }}" class="{{ $classes }}" {{ $attributes->except(['type', 'loading']) }}>
        {{ $slot }}
    </a>
@elseif($href)
    <span class="{{ $classes }} opacity-50 pointer-events-none">{{ $slot }}</span>
@else
    <button
        type="{{ $type }}"
        @if($loading) x-data x-bind:disabled="true" @endif
        @if($disabled) disabled @endif
        class="{{ $classes }}"
        {{ $attributes->except(['type', 'loading']) }}
    >
        @if($loading)
            <svg class="animate-spin h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
        @endif
        {{ $slot }}
    </button>
@endif
