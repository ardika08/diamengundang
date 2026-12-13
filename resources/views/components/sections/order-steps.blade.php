{{--
  How to order (PRD 2.6.2 #9): 3-step self-service order.
--}}
@props(['steps' => []])

<section class="bg-white">
    <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
        <div class="mx-auto max-w-2xl text-center">
            <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">Cara Order</p>
            <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Cara Order</h2>
            <p class="mt-3 text-base leading-relaxed text-text-secondary">Mulai undangan website Anda dalam tiga langkah mudah.</p>
        </div>

        <ol class="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
            @foreach($steps as $i => $step)
                <li class="reveal relative flex flex-col gap-4 rounded-[16px] border border-border bg-white p-6" style="transition-delay: {{ $i * 80 }}ms;">
                    <span class="flex h-10 w-10 items-center justify-center rounded-[10px] bg-primary text-base font-bold text-white" aria-hidden="true">{{ $i + 1 }}</span>
                    <div>
                        <h3 class="text-lg font-semibold text-text">{{ $step['judul'] }}</h3>
                        <p class="mt-2 text-sm leading-relaxed text-text-secondary">{{ $step['deskripsi'] }}</p>
                    </div>
                </li>
            @endforeach
        </ol>
    </div>
</section>
