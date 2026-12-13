{{--
  Digital Guest Book landing `/bukutamu` — section order per PRD 2.6.3 (8 sections).
--}}
@extends('layouts.public')

@section('title', 'Buku Tamu Digital — Diamengundang')
@section('meta_description', 'Buku Tamu Digital untuk pernikahan dan acara Anda: check-in QR Code, dashboard real-time, dan kesan eksklusif. Lihat paket dan harganya.')
@section('og_title', 'Buku Tamu Digital — Diamengundang')

@section('content')
    @php
        $bukutamu = $content['bukutamu'];
    @endphp

    {{-- 1. Sticky header (same as home) --}}
    <x-navigation.header active="bukutamu" loginLabel="Login Buku Tamu Digital" />

    {{-- 2. Hero + lead form --}}
    <section class="bg-white">
        <div class="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-5 pb-16 pt-12 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
            {{-- Left: copy (no reveal — above the fold) --}}
            <div>
                <p class="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">
                    {{ $bukutamu['hero']['badge'] }}
                </p>
                <h1 class="text-[32px] leading-[40px] font-bold text-text lg:text-[56px] lg:leading-[64px]">
                    {{ $bukutamu['hero']['title'] }}
                </h1>
                <p class="mt-5 max-w-xl text-base leading-relaxed text-text-secondary lg:text-[18px] lg:leading-[28px]">
                    {{ $bukutamu['hero']['paragraph'] }}
                </p>
                <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                    <x-button href="#paket" variant="primary" size="lg">
                        Lihat Paket
                    </x-button>
                    <x-button href="#form" variant="secondary" size="lg" data-scroll-to-form>
                        Hubungi Kami
                    </x-button>
                </div>
            </div>

            {{-- Right: lead form card (same pattern as homepage hero) --}}
            <div class="lg:justify-self-end">
                <x-lead-form sourcePage="bukutamu" title="Hubungi Tim Buku Tamu Digital" subtitle="Pilih paket lalu isi data di bawah. Tim kami akan menghubungi Anda." />
            </div>
        </div>
    </section>

    {{-- 3. Masalah Lama vs Solusi Kami --}}
    <section class="bg-background">
        <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
            <div class="mx-auto max-w-2xl text-center">
                <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Masalah Lama vs Solusi Kami</h2>
                <p class="mt-3 text-base leading-relaxed text-text-secondary">Cara lama meninggalkan banyak kerumitan. Diamengundang hadir sebagai solusi modern.</p>
            </div>
            <div class="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div class="rounded-[16px] border border-border bg-white p-6 lg:p-8">
                    <h3 class="flex items-center gap-2 text-lg font-semibold text-text">
                        <svg class="h-5 w-5 text-danger" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 18 18 6M6 6l12 12"/></svg>
                        Masalah Lama
                    </h3>
                    <ul class="mt-5 space-y-4">
                        @foreach($bukutamu['problems'] as $p)
                            <li class="flex items-start gap-3 text-sm leading-relaxed text-text-secondary">
                                <span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" aria-hidden="true"></span>
                                {{ $p }}
                            </li>
                        @endforeach
                    </ul>
                </div>
                <div class="rounded-[16px] border border-primary/20 bg-primary-soft p-6 lg:p-8">
                    <h3 class="flex items-center gap-2 text-lg font-semibold text-text">
                        <svg class="h-5 w-5 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
                        Solusi Kami
                    </h3>
                    <ul class="mt-5 space-y-4">
                        @foreach($bukutamu['solutions'] as $s)
                            <li class="flex items-start gap-3 text-sm leading-relaxed text-text-secondary">
                                <span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-success" aria-hidden="true"></span>
                                {{ $s }}
                            </li>
                        @endforeach
                    </ul>
                </div>
            </div>
        </div>
    </section>

    {{-- 4. Main benefits --}}
    <section class="bg-white">
        <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
            <div class="mx-auto max-w-2xl text-center">
                <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Manfaat Utama</h2>
                <p class="mt-3 text-base leading-relaxed text-text-secondary">Tiga alasan mengapa Buku Tamu Digital Diamengundang menjadi pilihan.</p>
            </div>
            <div class="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                @foreach($bukutamu['benefits'] as $i => $benefit)
                    <div class="reveal rounded-[16px] border border-border bg-white p-6" style="transition-delay: {{ $i * 80 }}ms;">
                        <div class="flex h-12 w-12 items-center justify-center rounded-[12px] bg-primary-soft text-primary">
                            @if($i === 0)
                                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/></svg>
                            @elseif($i === 1)
                                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>
                            @else
                                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2 15 8l6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 9l6-1 3-6Z"/></svg>
                            @endif
                        </div>
                        <h3 class="mt-5 text-lg font-semibold text-text">{{ $benefit['judul'] }}</h3>
                        <p class="mt-2 text-sm leading-relaxed text-text-secondary">{{ $benefit['deskripsi'] }}</p>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    {{-- 5. Guest book testimonials --}}
    <section class="bg-background">
        <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
            <div class="mx-auto max-w-2xl text-center">
                <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">Testimoni</p>
                <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Kata Pengguna Buku Tamu</h2>
                <p class="mt-3 text-base leading-relaxed text-text-secondary">Mereka telah merasakan kemudahan Buku Tamu Digital Diamengundang.</p>
            </div>
            <div class="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                @foreach($content['guestbook_testimonials'] as $t)
                    <div class="reveal h-full">
                        <x-testimonials.text-card :name="$t['nama']" :quote="$t['kutipan']" :date="$t['tanggal']" class="h-full" />
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    {{-- 6. Packages & pricing --}}
    <section id="paket" class="scroll-mt-20 bg-white">
        <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
            <div class="mx-auto max-w-2xl text-center">
                <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">Paket & Harga</p>
                <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Pilih Paket Sesuai Kebutuhan</h2>
                <p class="mt-3 text-base leading-relaxed text-text-secondary">Harga sudah termasuk sistem, dukungan, dan perangkat. Pilih paket yang paling cocok untuk acara Anda.</p>
            </div>

            <div class="mt-12 space-y-14">
                @foreach($content['packages_groups'] as $group)
                    @php
                        $isUsher = $group === 'Paket Lengkap + Usher';
                    @endphp
                    <div>
                        <h3 class="text-center text-lg font-bold text-text lg:text-xl">{{ $group }}</h3>
                        @if($isUsher)
                            <div class="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                                @foreach(array_values(array_filter($content['packages'], fn($p) => $p['kelompok'] === $group)) as $pkg)
                                    <div class="reveal">
                                        <x-cards.package-card :package="$pkg" class="h-full" />
                                    </div>
                                @endforeach
                            </div>
                        @else
                            <div class="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                @foreach(array_values(array_filter($content['packages'], fn($p) => $p['kelompok'] === $group)) as $pkg)
                                    <div class="reveal">
                                        <x-cards.package-card :package="$pkg" class="h-full" />
                                    </div>
                                @endforeach
                            </div>
                        @endif
                    </div>
                @endforeach
            </div>

            <p class="mt-10 text-center text-sm text-text-secondary">{{ $content['packages_todo_note'] }}</p>
        </div>
    </section>

    {{-- 7. Closing CTA — scrolls to the form in the hero --}}
    <section class="bg-background">
        <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
            <div class="mx-auto max-w-2xl text-center">
                <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">{{ $bukutamu['closing']['title'] }}</h2>
                <p class="mt-4 text-base leading-relaxed text-text-secondary">{{ $bukutamu['closing']['paragraph'] }}</p>
                <div class="mt-8">
                    <x-button href="#form" variant="primary" size="lg" data-scroll-to-form>
                        Hubungi Kami
                    </x-button>
                </div>
            </div>
        </div>
    </section>

    {{-- 8. Footer (same as home) --}}
    <x-navigation.footer active="bukutamu" />

    {{-- Mobile menu overlay --}}
    <x-navigation.mobile-menu active="bukutamu" loginLabel="Login Buku Tamu Digital" />
@endsection

