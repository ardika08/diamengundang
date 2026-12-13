{{--
  Features section (PRD 2.6.2 #8): "Kenapa Harus Diamengundang?" + 6 features.
--}}
@props(['features' => []])

@php
    $icons = ['check', 'timer', 'qr', 'whatsapp', 'message', 'send'];
@endphp

<section class="bg-background">
    <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
        <div class="mx-auto max-w-2xl text-center">
            <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">Fitur</p>
            <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Kenapa Harus Diamengundang?</h2>
            <p class="mt-3 text-base leading-relaxed text-text-secondary">Semua yang Anda butuhkan untuk undangan dan buku tamu digital yang berkesan, dalam satu platform.</p>
        </div>

        <div class="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @foreach($features as $i => $feature)
                <div class="reveal" style="transition-delay: {{ $i * 60 }}ms;">
                    <x-cards.feature-card
                        :icon="$icons[$i % count($icons)]"
                        :title="$feature['judul']"
                        :description="$feature['deskripsi']"
                        class="h-full"
                    />
                </div>
            @endforeach
        </div>
    </div>
</section>
