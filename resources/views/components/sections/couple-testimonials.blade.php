{{--
  Couple testimonials "Ini Kata Mereka" (PRD 2.6.2 #5, FR-03).
  Scroll-snap carousel: 1 card (mobile), 2 (tablet), 3 (desktop).
  Remaining cards reachable via accessible prev/next buttons (hidden when
  no scroll available).
--}}
@props(['testimonials' => []])

<div
    class="mx-auto max-w-[1200px]"
    x-data="testimonialsSlider({ total: {{ count($testimonials) }} })"
>
    <div class="flex items-end justify-between gap-4">
        <div class="max-w-2xl">
            <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">Testimoni</p>
            <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Ini Kata Mereka</h2>
            <p class="mt-3 text-base leading-relaxed text-text-secondary">Pengalaman nyata dari pasangan yang telah menggunakan layanan Diamengundang.</p>
        </div>

        {{-- Carousel controls --}}
        <div class="flex shrink-0 gap-2" role="group" aria-label="Navigasi testimoni">
            <button
                type="button"
                @click="prev()"
                :disabled="!canPrev"
                class="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-text-secondary transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Testimoni sebelumnya"
            >
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
            </button>
            <button
                type="button"
                @click="next()"
                :disabled="!canNext"
                class="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-text-secondary transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Testimoni berikutnya"
            >
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
            </button>
        </div>
    </div>

    {{-- Scroll-snap track --}}
    <div
        x-ref="track"
        class="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-4 sm:px-4"
        role="list"
        aria-label="Daftar testimoni"
    >
        @foreach($testimonials as $i => $t)
            <div
                class="w-[86%] shrink-0 snap-start sm:w-[46%] md:w-[48%] lg:w-[calc(33.333%-13.5px)]"
                role="listitem"
            >
                <x-testimonials.text-card :name="$t['nama']" :quote="$t['kutipan']" class="h-full" />
            </div>
        @endforeach
    </div>
</div>
