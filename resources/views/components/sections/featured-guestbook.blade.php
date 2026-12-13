{{--
  Featured Digital Guest Book (PRD 2.6.2 #4) — priority service.
  Must appear BEFORE the theme catalog.
--}}
@props(['data' => []])

@php
    $f = $data['guestbook_feature'];
@endphp

<section class="bg-white">
    <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
        <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {{-- Visual placeholder --}}
            <div class="reveal order-2 lg:order-1">
                <div class="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] border border-border bg-background">
                    <div class="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary-soft/60 to-background p-6 text-center">
                        <svg class="h-10 w-10 text-primary/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                            <rect x="5" y="2" width="14" height="20" rx="2"/>
                            <path d="M12 18h.01"/>
                            <path d="M9 5h6"/>
                        </svg>
                        <p class="text-sm font-medium text-text-secondary">{{ $f['image_note'] }}</p>
                    </div>
                </div>
            </div>

            {{-- Text --}}
            <div class="reveal order-1 lg:order-2">
                <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">
                    Layanan Unggulan
                </p>
                <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">{{ $f['title'] }}</h2>
                <p class="mt-4 text-base leading-relaxed text-text-secondary lg:text-[18px] lg:leading-[28px]">
                    {{ $f['summary'] }}
                </p>

                <ul class="mt-8 space-y-4">
                    @foreach($f['highlights'] as $hl)
                        <li class="flex items-start gap-3">
                            <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                                    <path d="M5 13l4 4L19 7"/>
                                </svg>
                            </span>
                            <span class="text-base text-text-secondary">{{ $hl }}</span>
                        </li>
                    @endforeach
                </ul>

                <div class="mt-10 flex flex-col gap-3 sm:flex-row">
                    <x-button href="{{ route('bukutamu') }}" variant="primary" size="lg">
                        Lihat Paket
                    </x-button>
                    <x-button href="#form" variant="secondary" size="lg" data-scroll-to-form>
                        Tanya Admin
                    </x-button>
                </div>
            </div>
        </div>
    </div>
</section>
