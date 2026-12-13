{{--
  Public footer (FR-09).
  Contact details displayed as PLAIN TEXT (never tel:/mailto: links).
  Social icons: Instagram + TikTok only. "Contact" → #form.
--}}
@props([
    'active' => 'home',
])

@php
    $site = config('site');
    $contact = $site['contact'];
    $links = $site['links'];
    $services = $site['services']['jadwal'];
@endphp

<footer class="border-t border-border bg-white">
    <div class="mx-auto max-w-[1200px] px-5 py-12 lg:px-8 lg:py-16">
        <div class="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {{-- Brand + about --}}
            <div class="lg:pr-8">
                <a href="{{ route('home') }}" class="inline-flex items-center gap-2" aria-label="Diamengundang — Beranda">
                    <span class="flex h-9 w-9 items-center justify-center rounded-[10px] bg-primary text-white" aria-hidden="true">
                        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                            <path d="M12 3c3 3.8 6 6.5 6 10a6 6 0 1 1-12 0c0-3.5 3-6.2 6-10Z"/>
                        </svg>
                    </span>
                    <span class="text-lg font-bold text-text">Diamengundang</span>
                </a>
                <p class="mt-4 text-sm leading-relaxed text-text-secondary">
                    Solusi undangan website dan buku tamu digital untuk pernikahan dan acara istimewa Anda. Berdiri sejak {{ $site['brand']['founded_year'] }}.
                </p>
                <div class="mt-5 flex items-center gap-3">
                    @if($links['instagram'])
                        <a href="{{ $links['instagram'] }}" target="_blank" rel="noopener" class="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-text-secondary transition-colors duration-150 hover:border-primary hover:text-primary" aria-label="Instagram Diamengundang">
                            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                                <rect x="3" y="3" width="18" height="18" rx="5"/>
                                <circle cx="12" cy="12" r="4"/>
                                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
                            </svg>
                        </a>
                    @endif
                    @if($links['tiktok'])
                        <a href="{{ $links['tiktok'] }}" target="_blank" rel="noopener" class="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-text-secondary transition-colors duration-150 hover:border-primary hover:text-primary" aria-label="TikTok Diamengundang">
                            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z"/>
                            </svg>
                        </a>
                    @endif
                </div>
            </div>

            {{-- Quick links --}}
            <nav aria-label="Tautan cepat">
                <h2 class="text-sm font-semibold uppercase tracking-wide text-text">Tautan Cepat</h2>
                <ul class="mt-4 space-y-1">
                    <li><a href="{{ route('home') }}" class="inline-block min-h-11 py-2.5 text-sm text-text-secondary transition-colors duration-150 hover:text-primary">Beranda</a></li>
                    <li><a href="{{ route('bukutamu') }}" class="inline-block min-h-11 py-2.5 text-sm text-text-secondary transition-colors duration-150 hover:text-primary">Buku Tamu Digital</a></li>
                    <li><a href="{{ route('home') }}#tema" class="inline-block min-h-11 py-2.5 text-sm text-text-secondary transition-colors duration-150 hover:text-primary">Katalog Tema</a></li>
                    <li><a href="{{ route('home') }}#faq" class="inline-block min-h-11 py-2.5 text-sm text-text-secondary transition-colors duration-150 hover:text-primary">FAQ</a></li>
                    <li><a href="#form" data-scroll-to-form class="inline-block min-h-11 py-2.5 text-sm text-text-secondary transition-colors duration-150 hover:text-primary">Contact</a></li>
                </ul>
            </nav>

            {{-- Services --}}
            <nav aria-label="Layanan">
                <h2 class="text-sm font-semibold uppercase tracking-wide text-text">Layanan</h2>
                <ul class="mt-4 space-y-1">
                    @foreach($services as $service)
                        <li class="min-h-11 flex items-center py-2.5"><span class="text-sm text-text-secondary">{{ $service }}</span></li>
                    @endforeach
                </ul>
            </nav>

            {{-- Contact (plain text) --}}
            <div>
                <h2 class="text-sm font-semibold uppercase tracking-wide text-text">Kontak</h2>
                <ul class="mt-4 space-y-3 text-sm text-text-secondary">
                    <li class="flex items-start gap-2">
                        <svg class="mt-0.5 h-4 w-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                            <path d="M12 21s-7-5.7-7-11a7 7 0 1 1 14 0c0 5.3-7 11-7 11ZM9.3 10.5 11 12l3.6-3.6"/>
                        </svg>
                        <span>Telepon: {{ $contact['phone'] }}</span>
                    </li>
                    <li class="flex items-start gap-2">
                        <svg class="mt-0.5 h-4 w-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                            <rect x="3" y="5" width="18" height="14" rx="2"/>
                            <path d="m3 7 9 6 9-6"/>
                        </svg>
                        <span>Email: {{ $contact['email'] }}</span>
                    </li>
                    <li class="flex items-start gap-2">
                        <svg class="mt-0.5 h-4 w-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                            <path d="M12 21s-7-5.7-7-11a7 7 0 1 1 14 0c0 5.3-7 11-7 11ZM9.5 10h5M12 7.5v5"/>
                        </svg>
                        <span class="leading-relaxed">{{ $contact['address'] }}</span>
                    </li>
                </ul>

                <div class="mt-5 space-y-1">
                    @if($links['login_dashboard'])
                        <a href="{{ $links['login_dashboard'] }}" target="_blank" rel="noopener" class="inline-block min-h-11 py-2.5 text-sm font-medium text-primary hover:underline">Login Dashboard</a>
                    @endif
                    @if($links['login_buku_tamu'])
                        <a href="{{ $links['login_buku_tamu'] }}" target="_blank" rel="noopener" class="inline-block min-h-11 py-2.5 text-sm font-medium text-primary hover:underline">Login Buku Tamu Digital</a>
                    @endif
                </div>
            </div>
        </div>

        {{-- Bottom bar --}}
        <div class="mt-12 border-t border-border pt-6 text-center">
            <p class="text-sm text-text-secondary">© {{ date('Y') }} Diamengundang. Semua hak dilindungi.</p>
        </div>
    </div>
</footer>
