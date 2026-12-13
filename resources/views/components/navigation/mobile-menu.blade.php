{{--
  Mobile menu — full screen overlay.
  - Close button visible
  - Esc closes
  - Body scroll locked while open
  - Simple focus trap (via Alpine store trapFocus)
--}}
@props([
    'active' => 'home',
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

<div
    x-data
    x-show="$store.menu.open"
    x-cloak
    x-transition:enter="transition ease-out duration-200"
    x-transition:enter-start="opacity-0"
    x-transition:enter-end="opacity-100"
    x-transition:leave="transition ease-in duration-150"
    x-transition:leave-start="opacity-100"
    x-transition:leave-end="opacity-0"
    @keydown.escape="$store.menu.closeMenu()"
    id="mobile-menu"
    data-mobile-menu
    class="fixed inset-0 z-50 flex flex-col bg-white lg:hidden"
    role="dialog"
    aria-modal="true"
    aria-label="Menu navigasi"
>
    <div class="flex h-16 items-center justify-between border-b border-border px-5">
        <span class="flex items-center gap-2" aria-hidden="true">
            <span class="flex h-9 w-9 items-center justify-center rounded-[10px] bg-primary text-white">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M12 3c3 3.8 6 6.5 6 10a6 6 0 1 1-12 0c0-3.5 3-6.2 6-10Z"/>
                </svg>
            </span>
            <span class="text-lg font-bold text-text">Diamengundang</span>
        </span>
        <button
            type="button"
            data-mobile-menu-close
            class="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-text"
            aria-label="Tutup menu"
            @click="$store.menu.closeMenu()"
        >
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18"/>
            </svg>
        </button>
    </div>

    <nav class="flex-1 overflow-y-auto px-5 py-6" aria-label="Menu ponsel">
        <ul class="space-y-1">
            @foreach($links as $link)
                <li>
                    <a
                        href="{{ $link['href'] }}"
                        @click="$store.menu.closeMenu()"
                        class="block rounded-[10px] px-4 py-3 text-base font-medium transition-colors duration-150 {{ $link['active'] ? 'bg-primary-soft text-primary' : 'text-text hover:bg-background hover:text-primary' }}"
                    >{{ $link['label'] }}</a>
                </li>
            @endforeach
        </ul>

        <div class="mt-6 border-t border-border pt-6">
            @if($loginUrl)
                <a
                    href="{{ $loginUrl }}"
                    target="_blank"
                    rel="noopener"
                    class="flex w-full items-center justify-center rounded-[10px] border border-border bg-white px-4 py-3 text-sm font-semibold text-primary transition-colors duration-150 hover:bg-primary-soft"
                    @click="$store.menu.closeMenu()"
                >{{ $loginLabel }}</a>
            @endif
            <a
                href="#form"
                data-scroll-to-form
                class="mt-3 flex w-full items-center justify-center rounded-[10px] bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-hover"
                @click="$store.menu.closeMenu()"
            >Hubungi Kami</a>
        </div>
    </nav>
</div>
