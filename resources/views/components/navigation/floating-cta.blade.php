{{--
  Floating mobile CTA (only < md / 768px).
  Two actions: Hubungi Kami → #form, Lihat Tema → #tema.
  Hidden automatically while the lead form card is visible (app.js via
  IntersectionObserver on [data-lead-form-card]).
--}}
<aside
    data-floating-cta
    class="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 p-3 backdrop-blur-sm transition-transform duration-300 md:hidden"
    aria-label="Aksi cepat"
>
    <div class="mx-auto flex max-w-[1200px] items-center gap-2 px-1">
        <a
            href="#form"
            data-scroll-to-form
            class="inline-flex flex-1 items-center justify-center rounded-[10px] bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-hover"
        >Hubungi Kami</a>
        <a
            href="{{ route('home') }}#tema"
            class="inline-flex flex-1 items-center justify-center rounded-[10px] border border-border bg-white px-4 py-3 text-sm font-semibold text-primary transition-colors duration-150 hover:bg-primary-soft"
        >Lihat Tema</a>
    </div>
</aside>
