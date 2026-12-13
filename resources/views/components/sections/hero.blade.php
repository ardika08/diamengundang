{{--
  Homepage hero + lead form card (PRD 2.6.2 #2).
  Desktop: text left, form card right. Mobile: stacked (form below).
--}}
@props([
    'data' => [],
])

@php
    $hero = $data['hero'];
@endphp

<section class="bg-white">
    <div class="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-5 pb-16 pt-12 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20 lg:pb-24">
        {{-- Left: copy (no reveal — above the fold) --}}
        <div>
            <p class="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">
                {{ $hero['eyebrow'] }}
            </p>

            <h1 class="text-[32px] leading-[40px] font-bold text-text lg:text-[56px] lg:leading-[64px]">
                {{ $hero['title'] }},
            </h1>

            <p class="mt-2 text-lg font-semibold text-primary">{{ $hero['tagline'] }}</p>

            <p class="mt-5 max-w-xl text-base leading-relaxed text-text-secondary lg:text-[18px] lg:leading-[28px]">
                {{ $hero['subtitle'] }}. Kehadiran penuh makna untuk setiap tamu, mulai dari undangan hingga buku tamu digital untuk hari bahagia Anda.
            </p>

            <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <x-button href="#form" variant="primary" size="lg" data-scroll-to-form>
                    Hubungi Kami
                </x-button>
                <x-button href="{{ route('home') }}#tema" variant="secondary" size="lg">
                    Lihat Tema
                </x-button>
            </div>

            {{-- Social proof --}}
            <div class="mt-10 flex items-center gap-6">
                <div>
                    <p class="text-2xl font-bold text-text">{{ $hero['badge'] }}</p>
                    <p class="text-xs text-text-secondary">telah dipercaya pasangan<br>di Indonesia</p>
                </div>
                <div class="h-10 w-px bg-border" aria-hidden="true"></div>
                <div class="flex items-center gap-4">
                    <a href="{{ config('site.links.instagram') }}" target="_blank" rel="noopener" class="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-text-secondary transition-colors duration-150 hover:border-primary hover:text-primary" aria-label="Instagram Diamengundang">
                        <x-elements.icon name="instagram" class="h-5 w-5" />
                    </a>
                    <a href="{{ config('site.links.tiktok') }}" target="_blank" rel="noopener" class="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-text-secondary transition-colors duration-150 hover:border-primary hover:text-primary" aria-label="TikTok Diamengundang">
                        <x-elements.icon name="tiktok" class="h-5 w-5" />
                    </a>
                </div>
            </div>
        </div>

        {{-- Right: lead form card (no reveal — above the fold) --}}
        <div class="lg:justify-self-end">
            <x-lead-form sourcePage="home" title="Lanjutkan Persiapan Acara Anda" subtitle="Isi data di bawah, admin Diamengundang akan menghubungi Anda." />
        </div>
    </div>
</section>
