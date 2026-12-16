{{--
  Theme catalog (PRD 2.6.2 #6, FR-04).
  Server-side rendered (SSR): theme data is built in app/Support/ThemeCatalog.php
  and the panels/cards render with Blade @foreach + <x-cards.theme-card>.
  Alpine ONLY manages the active tab (x-show / ARIA roving tabindex).
  First panel is visible WITHOUT JS (no x-cloak); other panels are hidden.
  Keyboard ←/→/Home/End via @keydown directives on the tablist.
--}}
@props(['categories' => [], 'catalog' => [], 'todo' => []])

<section id="tema" class="scroll-mt-20 bg-background">
    <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
        <div class="mx-auto max-w-2xl text-center">
            <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">Katalog Tema</p>
            <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Pilih Tema Undangan</h2>
            <p class="mt-3 text-base leading-relaxed text-text-secondary">Beragam tema undangan website siap pakai untuk hari bahagia Anda. Pilih kategori untuk melihat pilihan tema.</p>
        </div>

        <div class="mt-10" x-data="themeTabs({ count: {{ count($catalog) }} })">
            {{-- Tablist, ARIA: arrow keys, Home/End, roving tabindex --}}
            <div
                x-ref="tablist"
                role="tablist"
                aria-label="Kategori tema"
                class="flex flex-wrap gap-2"
                @keydown.left.prevent="move(-1)"
                @keydown.right.prevent="move(1)"
                @keydown.home.prevent="move(-9999)"
                @keydown.end.prevent="move(9999)"
            >
                @foreach($catalog as $i => $tab)
                    <button
                        type="button"
                        role="tab"
                        id="{{ $tab['id'] }}"
                        aria-controls="panel-{{ $loop->index }}"
                        :aria-selected="{{ $i }} === active"
                        :tabindex="{{ $i }} === active ? 0 : -1"
                        @click="setActive({{ $i }})"
                        class="inline-flex min-h-11 items-center rounded-[10px] border px-4 py-2 text-sm font-medium transition-colors duration-150"
                        :class="{{ $i }} === active ? 'border-primary bg-primary text-white' : 'border-border bg-white text-text-secondary hover:border-primary hover:text-primary'"
                    >
                        {{ $tab['label'] }}
                        <span class="ml-1 text-xs opacity-80">({{ $tab['count'] }})</span>
                    </button>
                @endforeach
            </div>

            {{-- Tab panels (SSR): first panel visible without JS --}}
            @foreach($catalog as $i => $tab)
                <div
                    role="tabpanel"
                    id="panel-{{ $loop->index }}"
                    x-show="active === {{ $i }}"
                    {{ $loop->first ? '' : 'x-cloak' }}
                    aria-labelledby="{{ $tab['id'] }}"
                    class="mt-8"
                >
                    <div class="grid grid-cols-1 gap-5 min-[375px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        @foreach($tab['themes'] as $theme)
                            <x-cards.theme-card :theme="$theme" />
                        @endforeach
                    </div>
                </div>
            @endforeach
        </div>

        {{-- Exclusive card --}}
        <div class="reveal mt-12">
            <div class="flex flex-col items-center justify-between gap-6 rounded-[16px] border border-primary/20 bg-primary-soft p-8 text-center lg:flex-row lg:text-left">
                <div>
                    <h3 class="text-xl font-bold text-text lg:text-2xl">Butuh Tema Eksklusif?</h3>
                    <p class="mt-2 text-sm text-text">Konsultasikan kebutuhan tema custom atau permintaan demo khusus dengan tim kami.</p>
                </div>
                <x-button href="#form" variant="primary" data-scroll-to-form>
                    Request Demo
                </x-button>
            </div>
        </div>
    </div>
</section>
