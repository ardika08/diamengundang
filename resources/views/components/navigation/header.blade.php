{{--
  Public header (sticky white, subtle bottom border).
  Menu: Home, Buku Tamu Digital, Tema, FAQ, Affiliate, Tutorial.
  Affiliate/Tutorial only render when their URL is configured (FR-24);
  when null they are hidden (do NOT re-point them to #form).
  Secondary button: Login Dashboard / Login Buku Tamu Digital.
  Primary CTA: Hubungi Kami → scroll to #form on THIS page + focus first field.
--}}
@props([
    'active' => 'home',           // 'home' | 'bukutamu'
    'loginLabel' => 'Login Dashboard',
])

@php
    $affiliate = config('site.links.affiliate');
    $tutorial = config('site.links.tutorial');
    $links = [
        ['label' => 'Home', 'href' => route('home'), 'active' => $active === 'home'],
        ['label' => 'Buku Tamu Digital', 'href' => route('bukutamu'), 'active' => $active === 'bukutamu'],
        ['label' => 'Tema', 'href' => route('home') . '#tema', 'active' => false],
        ['label' => 'FAQ', 'href' => route('home') . '#faq', 'active' => false],
    ];
    // Only show Affiliate/Tutorial when a real URL is configured.
    if ($affiliate) {
        $links[] = ['label' => 'Affiliate', 'href' => $affiliate, 'active' => false];
    }
    if ($tutorial) {
        $links[] = ['label' => 'Tutorial', 'href' => $tutorial, 'active' => false];
    }
    $loginUrl = $active === 'bukutamu' ? config('site.links.login_buku_tamu') : config('site.links.login_dashboard');
@endphp

<header data-header x-data class="sticky top-0 z-40 w-full border-b border-border bg-white" @keydown.escape.window="$store.menu.open && $store.menu.closeMenu()" @keydown.tab.window="$store.menu.trapFocus($event)">
    <div class="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-3 min-[375px]:px-4 sm:gap-3 lg:px-8">
        {{-- Logo (wordmark) --}}
        <a href="{{ route('home') }}" class="flex shrink-0 items-center gap-1.5 sm:gap-2" aria-label="Diamengundang — Beranda">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-primary text-white min-[375px]:h-8 min-[375px]:w-8 md:h-9 md:w-9" aria-hidden="true">
                <svg class="h-4 w-4 min-[375px]:h-4 min-[375px]:w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M12 3c3 3.8 6 6.5 6 10a6 6 0 1 1-12 0c0-3.5 3-6.2 6-10Z"/>
                </svg>
            </span>
            <span class="text-[15px] font-bold leading-tight text-text min-[375px]:text-base sm:text-lg">Diamengundang</span>
        </a>

        {{-- Desktop nav --}}
        <nav class="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi utama">
            @foreach($links as $link)
                @php
                    $cls = $link['active']
                        ? 'bg-primary-soft text-primary'
                        : 'text-text-secondary hover:bg-background hover:text-primary';
                @endphp
                <a href="{{ $link['href'] }}" class="whitespace-nowrap rounded-[10px] px-3 py-2 text-sm font-medium transition-colors duration-150 {{ $cls }}">
                    {{ $link['label'] }}
                </a>
            @endforeach
        </nav>

        {{-- Right actions --}}
        <div class="flex shrink-0 items-center gap-1.5 min-[375px]:gap-2">
            @if($loginUrl)
                <a
                    href="{{ $loginUrl }}"
                    target="_blank"
                    rel="noopener"
                    class="whitespace-nowrap hidden rounded-[10px] px-3 py-2 text-sm font-semibold text-primary transition-colors duration-150 hover:bg-primary-soft lg:inline-flex xl:px-4"
                >{{ $loginLabel }}</a>
            @endif

            {{-- Primary CTA → scroll to local #form. Label shortens on very small screens. --}}
            <a
                href="#form"
                data-scroll-to-form
                class="inline-flex min-h-11 items-center justify-center rounded-[10px] bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-hover md:px-6 md:py-3 md:text-base"
            >
                <span class="md:hidden">Hubungi</span>
                <span class="hidden md:inline">Hubungi Kami</span>
            </a>

            {{-- Mobile menu trigger --}}
            <button
                type="button"
                data-mobile-menu-trigger
                class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-border text-text lg:hidden"
                aria-label="Buka menu"
                :aria-expanded="$store.menu.open.toString()"
                aria-controls="mobile-menu"
                @click="$store.menu.openMenu()"
            >
                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path d="M4 6h16M4 12h16M4 18h16"/>
                </svg>
            </button>
        </div>
    </div>
</header>
