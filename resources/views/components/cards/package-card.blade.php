{{--
  Package card: Guest Book pricing (PRD A.2 / FR-07).
  Shows package name, feature list, normal & discounted price, badge, CTA.
  "Pilih Paket" scrolls to the lead form and selects the package (name/slug).
--}}
@props([
    'package' => [],
    'formTarget' => '#form',
])

@php
    $badge = $package['badge'] ?? null;
    $hasDiscount = ($package['harga_normal'] ?? 0) > ($package['harga'] ?? 0);
    $featured = $badge !== null;
    $isDraft = !empty($package['fitur_draft']);
@endphp

<div x-data class="relative flex flex-col overflow-hidden rounded-[16px] border {{ $featured ? 'border-primary' : 'border-border' }} bg-white p-6 transition-colors duration-200 {{ $featured ? '' : 'hover:border-border-strong' }}" {{ $attributes->merge(['class' => 'h-full']) }}>
    @if($featured)
        <div class="absolute inset-x-0 top-0 h-1 bg-primary"></div>
        <span class="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">{{ $badge }}</span>
    @endif

    <h4 class="text-lg font-semibold text-text">{{ $package['nama'] }}</h4>

    <div class="mt-4 flex flex-wrap items-baseline gap-2">
        <span class="text-3xl font-bold text-primary">Rp {{ number_format($package['harga'], 0, ',', '.') }}</span>
        @if($hasDiscount)
            <span class="text-base text-text-secondary line-through">Rp {{ number_format($package['harga_normal'], 0, ',', '.') }}</span>
        @endif
    </div>

    <ul class="mt-6 space-y-2.5">
        @if($isDraft)
            <li class="mb-3">
                <span class="inline-flex w-fit items-center rounded-[8px] border border-border bg-background px-2.5 py-1 text-xs font-medium text-text-secondary">
                    Daftar fitur menunggu konfirmasi
                </span>
            </li>
        @endif
        @foreach($package['fitur'] as $fitur)
            <li class="flex items-start gap-2.5 text-sm text-text-secondary">
                <svg class="mt-0.5 h-4 w-4 shrink-0 text-success" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.707-9.293a1 1 0 0 0-1.414-1.414L9 10.586 7.707 9.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4Z" clip-rule="evenodd"/>
                </svg>
                {{ $fitur }}
            </li>
        @endforeach
    </ul>

    <div class="mt-auto pt-6">
        <a
            href="{{ $formTarget }}"
            data-scroll-to-form
            @click="$dispatch('select-package', {
                name: {{ Js::from($package['nama']) }},
                slug: {{ Js::from($package['slug'] ?? '') }}
            })"
            class="inline-flex w-full items-center justify-center rounded-[10px] px-4 py-3 text-sm font-semibold transition-colors duration-150 {{ $featured ? 'bg-primary text-white hover:bg-primary-hover' : 'border border-primary bg-transparent text-primary hover:bg-primary-soft' }}"
        >
            Pilih Paket
        </a>
    </div>
</div>
