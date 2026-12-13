{{--
  Artist video testimonials (FR-02, PRD 2.6.2 #3).
  Grid of placeholders (4:5) — embeds are lazy-loaded once URLs exist.
  FR-02: embed dimuat saat hampir terlihat (IntersectionObserver di app.js).
--}}
@props(['testimonials' => []])

<section class="bg-background">
    <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
        <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">
                Dipercaya Para Artis
            </h2>
            <p class="mt-3 text-base leading-relaxed text-text-secondary">
                Banyak artis dan selebriti telah mempercayakan undangan serta buku tamu digital mereka kepada Diamengundang.
            </p>
        </div>

        <div class="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @foreach($testimonials as $item)
                <div class="reveal">
                    <x-testimonials.video-card :item="$item" :index="$loop->index" />
                </div>
            @endforeach
        </div>

        <p class="mt-8 text-center text-sm text-text-secondary">
            * Video testimoni artis (embed Instagram) — menunggu data dari Pemilik.
        </p>
    </div>
</section>
