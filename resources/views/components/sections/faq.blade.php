{{--
  FAQ accordion (PRD 2.6.2 #10, FR-08, DESIGN 4.6).
  Buttons with aria-expanded/aria-controls, smooth transition.
--}}
@props(['faqs' => []])

<section id="faq" class="scroll-mt-20 bg-background">
    <div class="mx-auto max-w-[840px] px-5 py-16 lg:px-8 lg:py-24">
        <div class="text-center">
            <p class="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-sm font-medium text-primary">FAQ</p>
            <h2 class="text-[24px] leading-[32px] font-bold text-text lg:text-[40px] lg:leading-[48px]">Pertanyaan yang Sering Diajukan</h2>
            <p class="mt-3 text-base leading-relaxed text-text-secondary">Temukan jawaban seputar undangan website dan buku tamu digital Diamengundang.</p>
        </div>

        <div
            class="mt-10 space-y-3"
            x-data="{ open: 0 }"
        >
            @foreach($faqs as $i => $faq)
                <div class="overflow-hidden rounded-[16px] border border-border bg-white transition-colors duration-200" :class="open === {{ $i }} ? 'border-primary/40' : ''">
                    <h3>
                        <button
                            type="button"
                            class="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-text transition-colors duration-150 hover:text-primary"
                            :aria-expanded="open === {{ $i }} ? 'true' : 'false'"
                            :aria-controls="'faq-panel-{{ $i }}'"
                            :id="'faq-button-{{ $i }}'"
                            @click="open = open === {{ $i }} ? -1 : {{ $i }}"
                        >
                            <span>{{ $faq['pertanyaan'] }}</span>
                            <svg
                                class="h-5 w-5 shrink-0 text-primary transition-transform duration-200"
                                :class="open === {{ $i }} ? 'rotate-180' : ''"
                                viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
                            >
                                <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clip-rule="evenodd"/>
                            </svg>
                        </button>
                    </h3>
                    <div
                        :id="'faq-panel-{{ $i }}'"
                        :aria-labelledby="'faq-button-{{ $i }}'"
                        x-show="open === {{ $i }}"
                        x-collapse
                        x-cloak
                    >
                        <div class="border-t border-border px-6 py-4">
                            <p class="text-sm leading-relaxed text-text-secondary">{{ $faq['jawaban'] }}</p>
                        </div>
                    </div>
                </div>
            @endforeach
        </div>
    </div>
</section>
