{{--
  Free trial CTA (PRD 2.6.2 #7, FR-05).
  CTA "Coba Gratis" links to config (site.links.trial). If null → TODO,
  hide the button (per task: if null hide/disable with TODO note in config).
--}}
<section class="bg-white">
    <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
        <div class="rounded-[16px] border border-primary/20 bg-primary-soft p-8 text-center lg:p-12">
            <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[36px] lg:leading-[44px]">Coba Gratis Sekarang</h2>
            <p class="mx-auto mt-3 max-w-xl text-base leading-relaxed text-text-secondary">
                Rasakan sendiri kemudahan membuat undangan website dengan Diamengundang. Mulai tanpa biaya, tanpa komitmen.
            </p>
            <div class="mt-8">
                @if(config('site.links.trial'))
                    <x-button href="{{ config('site.links.trial') }}" variant="primary" size="lg" target="_blank" rel="noopener">
                        Coba Gratis
                    </x-button>
                @else
                    {{-- TODO: URL Coba Gratis belum tersedia (PRD 5.4 #5) --}}
                    <x-button href="#" variant="primary" size="lg" disabled>
                        Coba Gratis
                    </x-button>
                    <p class="mt-3 text-xs text-text-secondary">Tautan Coba Gratis akan tersedia.</p>
                @endif
            </div>
        </div>
    </div>
</section>
