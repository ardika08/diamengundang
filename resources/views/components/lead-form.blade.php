{{--
  Lead form component: used on both / and /bukutamu.
  id="form". Contains the five mandatory PRD fields (FR-10), plus
  hidden honeypot (name=website), hidden source_page, hidden package.

  BEHAVIOUR (backend not built yet):
    - Client-side light validation (messages in Indonesian, values preserved)
    - On valid submit: fetch POST /lead with csrf header
    - Non-2xx (currently 404/405) → FAILED state
    - ?demo=success → after submit show SUCCESS with "Buka WhatsApp" (# href)
    - aria-live announces states

  NOTE: This page must NEVER contain direct WhatsApp link strings in the
  rendered HTML (PRD FR-09 / T12). In demo success mode the button href is "#".
--}}
@props([
    'sourcePage' => 'home',           // 'home' | 'bukutamu'
    'title' => 'Lanjutkan Persiapan Acara Anda',
    'subtitle' => 'Isi data di bawah, admin Diamengundang akan menghubungi Anda.',
])

@php
    $sources = config('site.lead_sources', []);
    // Minor 8: use the app timezone, not server local date.
    $today = now()->toDateString();
    // Minor 7: demo mode is LOCAL only (never in testing/production).
    $isDemo = app()->isLocal() && request()->query('demo') === 'success';
@endphp

<div
    id="form"
    data-lead-form-card
    class="scroll-mt-20 rounded-[16px] border border-border bg-white p-6 sm:p-8"
    x-data="leadForm({
        sourcePage: @js($sourcePage),
        isDemo: @js($isDemo),
        sources: @js($sources),
        today: @js($today),
    })"
    @submit.prevent="submit()"
    @select-package.window="selectPackage($event.detail.name, $event.detail.slug)"
>
    <div class="mb-6">
        <h2 class="text-xl font-bold text-text sm:text-2xl">{{ $title }}</h2>
        <p class="mt-2 text-sm text-text-secondary">{{ $subtitle }}</p>
    </div>

    {{-- Selected package chip (shown when a package was chosen) --}}
    <div
        x-show="selectedPackageName"
        x-cloak
        x-transition.opacity
        class="mb-5 flex items-center justify-between gap-3 rounded-[10px] border border-border-strong bg-primary-soft px-4 py-3"
    >
        <p class="text-sm font-medium text-primary">
            <span aria-hidden="true"></span>
            Paket terpilih: <span x-text="selectedPackageName"></span>
        </p>
        <button
            type="button"
            @click="clearPackage()"
            class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] text-primary transition-colors hover:bg-primary-light"
            :aria-label="'Hapus paket ' + selectedPackageName"
        >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18"/>
            </svg>
        </button>
    </div>

    {{-- FORM BODY (default state). All inputs incl. honeypot & hidden live here. --}}
    <form x-show="ui === 'form'" method="POST" action="/lead">
        @csrf

        {{-- Honeypot: visually + functionally hidden from AT, tabindex -1. INSIDE the form. --}}
        <div class="hidden" aria-hidden="true">
            <label for="website">Jangan diisi</label>
            <input
                id="website"
                type="text"
                name="website"
                tabindex="-1"
                autocomplete="off"
                x-model="honeypot"
            >
        </div>

        <input type="hidden" name="source_page" :value="sourcePage">
        <input type="hidden" name="package" :value="selectedPackageSlug">

        {{-- Field: nama --}}
        <div class="mb-4" x-data>
            <label for="nama" class="mb-1.5 block text-sm font-medium text-text">Nama <span aria-hidden="true" class="text-danger">*</span></label>
            <input
                id="nama" name="nama" type="text" inputmode="text"
                autocomplete="name" placeholder="Contoh: Budi Santoso"
                x-model="fields.nama"
                @blur="validateField('nama')"
                :class="fieldClass('nama')"
                :aria-invalid="errors.nama ? 'true' : 'false'"
                :aria-describedby="errors.nama ? 'nama-error' : null"
            >
            <template x-if="errors.nama">
                <p id="nama-error" class="mt-1.5 text-xs text-danger" role="alert" x-text="errors.nama"></p>
            </template>
        </div>

        {{-- Field: no. whatsapp --}}
        <div class="mb-4">
            <label for="whatsapp" class="mb-1.5 block text-sm font-medium text-text">No. WhatsApp <span aria-hidden="true" class="text-danger">*</span></label>
            <input
                id="whatsapp" name="whatsapp" type="tel" inputmode="numeric"
                x-model="fields.whatsapp"
                @blur="validateField('whatsapp')"
                placeholder="Contoh: 0812 3456 7890"
                :class="fieldClass('whatsapp')"
                :aria-invalid="errors.whatsapp ? 'true' : 'false'"
                :aria-describedby="errors.whatsapp ? 'whatsapp-error whatsapp-hint' : 'whatsapp-hint'"
            >
            <p id="whatsapp-hint" class="mt-1.5 text-xs text-text-secondary">Terima format 08xx, +62 8xx, atau 62 8xx.</p>
            <template x-if="errors.whatsapp">
                <p id="whatsapp-error" class="mt-1.5 text-xs text-danger" role="alert" x-text="errors.whatsapp"></p>
            </template>
        </div>

        {{-- Field: tanggal acara --}}
        <div class="mb-4">
            <label for="tanggal_acara" class="mb-1.5 block text-sm font-medium text-text">Tanggal Acara <span aria-hidden="true" class="text-danger">*</span></label>
            <input
                id="tanggal_acara" name="tanggal_acara" type="date"
                :min="today"
                x-model="fields.tanggal_acara"
                @blur="validateField('tanggal_acara')"
                :class="fieldClass('tanggal_acara')"
                :aria-invalid="errors.tanggal_acara ? 'true' : 'false'"
                :aria-describedby="errors.tanggal_acara ? 'tanggal_acara-error' : null"
            >
            <template x-if="errors.tanggal_acara">
                <p id="tanggal_acara-error" class="mt-1.5 text-xs text-danger" role="alert" x-text="errors.tanggal_acara"></p>
            </template>
        </div>

        {{-- Field: kota asal --}}
        <div class="mb-4">
            <label for="kota" class="mb-1.5 block text-sm font-medium text-text">Kota Asal <span aria-hidden="true" class="text-danger">*</span></label>
            <input
                id="kota" name="kota" type="text" inputmode="text"
                autocomplete="address-level2"
                placeholder="Contoh: Tangerang"
                x-model="fields.kota"
                @blur="validateField('kota')"
                :class="fieldClass('kota')"
                :aria-invalid="errors.kota ? 'true' : 'false'"
                :aria-describedby="errors.kota ? 'kota-error' : null"
            >
            <template x-if="errors.kota">
                <p id="kota-error" class="mt-1.5 text-xs text-danger" role="alert" x-text="errors.kota"></p>
            </template>
        </div>

        {{-- Field: sumber info --}}
        <div class="mb-4">
            <label for="sumber" class="mb-1.5 block text-sm font-medium text-text">Tahu info Diamengundang dari mana <span aria-hidden="true" class="text-danger">*</span></label>
            <select
                id="sumber" name="sumber"
                x-model="fields.sumber"
                @change="validateField('sumber')"
                :class="fieldClass('sumber')"
                :aria-invalid="errors.sumber ? 'true' : 'false'"
                :aria-describedby="errors.sumber ? 'sumber-error' : null"
            >
                <option value="" disabled>Pilih sumber</option>
                @foreach($sources as $source)
                    <option value="{{ $source }}">{{ $source }}</option>
                @endforeach
            </select>
            <template x-if="errors.sumber">
                <p id="sumber-error" class="mt-1.5 text-xs text-danger" role="alert" x-text="errors.sumber"></p>
            </template>

            {{-- Conditional "Lainnya" text field --}}
            <div x-show="showLainnya" x-cloak x-transition.opacity class="mt-3">
                <label for="sumber_lainnya" class="mb-1.5 block text-sm font-medium text-text">Tulis sumber informasi <span aria-hidden="true" class="text-danger">*</span></label>
                <input
                    id="sumber_lainnya" name="sumber_lainnya" type="text"
                    x-model="fields.sumber_lainnya"
                    @blur="validateField('sumber_lainnya')"
                    :class="fieldClass('sumber_lainnya')"
                    :aria-invalid="errors.sumber_lainnya ? 'true' : 'false'"
                    :aria-describedby="errors.sumber_lainnya ? 'sumber_lainnya-error' : null"
                >
                <template x-if="errors.sumber_lainnya">
                    <p id="sumber_lainnya-error" class="mt-1.5 text-xs text-danger" role="alert" x-text="errors.sumber_lainnya"></p>
                </template>
            </div>
        </div>

        {{-- Submit --}}
        <button
            type="submit"
            :disabled="ui === 'submitting'"
            class="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-primary px-6 py-3.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
        >
            <svg x-show="ui === 'submitting'" x-cloak class="h-4 w-4 shrink-0 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.4 0 0 5.4 0 12h4z"/>
            </svg>
            <span x-text="ui === 'submitting' ? 'Mengirim...' : 'Kirim'"></span>
        </button>
    </form>

    {{-- SUCCESS state --}}
    <div x-show="ui === 'success'" x-cloak x-transition.opacity role="status">
        <div class="flex flex-col items-center gap-4 text-center">
            <span class="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
                <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M5 13l4 4L19 7"/>
                </svg>
            </span>
            <div>
                <h3 class="text-xl font-bold text-text">Terima kasih, {{-- dinamic name --}}<span x-text="fields.nama || 'Sahabat Diamengundang'"></span>!</h3>
                <p class="mt-2 text-sm text-text-secondary">Data Anda berhasil kami terima. Admin Diamengundang akan segera menghubungi Anda lewat WhatsApp.</p>
            </div>
            <a
                href="#"
                id="open-whatsapp-demo"
                @click.prevent
                class="inline-flex items-center justify-center gap-2 rounded-[10px] bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-hover"
            >
                Buka WhatsApp
            </a>
            <p class="text-xs text-text-secondary">Tombol WhatsApp aktif setelah backend form terpasang.</p>
        </div>
    </div>

    {{-- FAILED state --}}
    <div x-show="ui === 'failed'" x-cloak x-transition.opacity role="alert">
        <div class="flex flex-col items-center gap-4 text-center">
            <span class="flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-danger">
                <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M12 9v4m0 4h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0Z"/>
                </svg>
            </span>
            <div>
                <h3 class="text-xl font-bold text-text">Pengiriman gagal</h3>
                <p class="mt-2 text-sm text-text-secondary">Maaf, terjadi kendala saat mengirim data Anda. Silakan coba lagi.</p>
            </div>
            <button
                type="button"
                @click="ui = 'form'"
                class="inline-flex items-center justify-center rounded-[10px] border border-border-strong bg-white px-6 py-3 text-sm font-semibold text-primary transition-colors duration-150 hover:bg-primary-soft"
            >Coba Lagi</button>
        </div>
    </div>

    {{-- aria-live status announcement --}}
    <div class="sr-only" aria-live="polite" x-text="liveStatus"></div>
</div>
