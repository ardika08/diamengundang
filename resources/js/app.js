// Mark that JS is active FIRST (before anything else). Enables `.js .reveal`
// animation only when JS runs; without JS content stays visible.
// The layout must NOT rely on an inline script for this.
document.documentElement.classList.add('js');

import Alpine from 'alpinejs';
import collapse from '@alpinejs/collapse';
import { normalizeWhatsApp } from './whatsapp';

window.Alpine = Alpine;

// Register plugins
if (Alpine.plugin) {
    Alpine.plugin(collapse);
}

// ============================================================
// Alpine stores & shared state
// ============================================================

Alpine.store('menu', {
    open: false,

    openMenu() {
        this.open = true;
        document.body.style.overflow = 'hidden';
        // this.$nextTick is not available on a store — use Alpine.nextTick
        Alpine.nextTick(() => {
            const closeBtn = document.querySelector('[data-mobile-menu-close]');
            if (closeBtn) closeBtn.focus();
        });
    },

    closeMenu() {
        this.open = false;
        document.body.style.overflow = '';
        // Return focus to the hamburger trigger after closing
        Alpine.nextTick(() => {
            const trigger = document.querySelector('[data-mobile-menu-trigger]');
            if (trigger) trigger.focus({ preventScroll: true });
        });
    },

    // Focus trap (simple): keep Tab within the open menu.
    trapFocus(event) {
        if (!this.open) return;
        const menu = document.getElementById('mobile-menu');
        if (!menu) return;
        const focusables = menu.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    },
});

// ============================================================
// Small site utilities (no heavy libraries)
// ============================================================

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// IntersectionObserver-based reveal (section + card reveal)
// `.js` is added to <html> at the TOP of this module, so `.reveal` is only
// hidden when JS is actually active. If app.js fails, content stays visible.
function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
        els.forEach((el) => el.classList.add('is-visible'));
        return;
    }
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => io.observe(el));
}

// Lazy-load Instagram embeds only when nearing the viewport (FR-02).
function initInstagramLazy() {
    const items = [...document.querySelectorAll('[data-instagram-url]')];
    if (!items.length) return;

    let embedScriptAdded = false;
    const loadEmbedScript = () => {
        if (embedScriptAdded) return;
        embedScriptAdded = true;
        if (!document.querySelector('#instagram-embed-script')) {
            const s = document.createElement('script');
            s.id = 'instagram-embed-script';
            s.async = true;
            s.src = 'https://www.instagram.com/embed.js';
            document.body.appendChild(s);
        }
        if (window.instgrm) window.instgrm.Embeds.process();
    };

    if (!('IntersectionObserver' in window)) {
        loadEmbedScript();
        return;
    }

    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('instagram-loaded');
                    io.unobserve(entry.target);
                }
            });
        },
        { rootMargin: '400px' }
    );
    // First visible item loads the script once
    const ioFirst = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    loadEmbedScript();
                    ioFirst.disconnect();
                }
            });
        },
        { rootMargin: '600px' }
    );
    items.forEach((el, i) => {
        if (i === 0) ioFirst.observe(el);
        io.observe(el);
    });
}

// Scroll-based header state (tiny shadow under sticky bar)
function initHeaderState() {
    const header = document.querySelector('[data-header]');
    if (!header) return;
    const onScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

// Floating mobile CTA — hide automatically when the lead form card is visible
function initFloatingCta() {
    const cta = document.querySelector('[data-floating-cta]');
    const formCard = document.querySelector('[data-lead-form-card]');
    if (!cta || !formCard || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
        ([entry]) => {
            cta.classList.toggle('is-hidden', entry.isIntersecting);
        },
        { threshold: 0.2 }
    );
    io.observe(formCard);
}

// "Hubungi Kami" / "Tanya Admin" / "Pilih Paket": scroll to #form then focus first field
function initScrollToForm() {
    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-scroll-to-form]');
        if (!trigger) return;
        e.preventDefault();
        const form = document.getElementById('form');
        if (!form) return;
        form.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        // Focus the Nama field explicitly (#nama) — generic queries could match
        // the visually-hidden honeypot or other non-focusable nodes. Wait for the
        // smooth scroll to (mostly) finish so the field ends up in the viewport.
        setTimeout(() => {
            const nama = form.querySelector('#nama');
            if (nama) nama.focus({ preventScroll: true });
        }, prefersReducedMotion ? 0 : 600);
    });
}

// ============================================================
// Theme catalog tabs (FR-04) — ARIA tabs + arrow-key navigation
// ============================================================

function themeTabs(config) {
    return {
        // Server-side rendered (SSR) catalog: Alpine only manages the active tab.
        count: config.count || 0,
        active: 0,

        init() {
            // DO NOT focus the active tab on load — that would scroll the page
            // to the catalog and steal focus from the hero (B1). focusTab is
            // only used by move() (keyboard navigation via @keydown directives).
        },

        setActive(i) {
            this.active = Math.max(0, Math.min(this.count - 1, i));
            // No focus move here — clicking a tab must not move focus.
        },

        move(dir) {
            this.setActive(this.active + dir);
            this.focusTab(this.active);
        },

        focusTab(i) {
            const nav = this.$refs.tablist;
            if (!nav || !nav.querySelectorAll) return;
            const btn = nav.querySelectorAll('[role="tab"]')[i];
            if (btn) btn.focus();
        },
    };
}

// ============================================================
// Couple testimonials slider (FR-03) — scroll-snap + prev/next
// ============================================================

function testimonialsSlider(config) {
    return {
        total: config.total || 0,
        track: null,
        canPrev: false,
        canNext: false,

        init() {
            // Alpine calls init() automatically. Grab the track from $refs
            // instead of an x-init argument (x-init was double-invoking init()).
            this.track = this.track || this.$refs.track;
            if (!this.track) return;
            this.$nextTick(() => this.update());
            this.track.addEventListener('scroll', () => this.update(), { passive: true });
            window.addEventListener('resize', () => this.update(), { passive: true });
        },

        perView() {
            const w = this.track ? this.track.clientWidth : 1000;
            if (w >= 1024) return 3;
            if (w >= 640) return 2;
            return 1;
        },

        update() {
            if (!this.track) return;
            const maxScroll = this.track.scrollWidth - this.track.clientWidth;
            this.canPrev = this.track.scrollLeft > 4;
            this.canNext = this.track.scrollLeft < maxScroll - 4;
        },

        // Scroll by one "page" (perView cards)
        step() {
            const card = this.track.querySelector('[role="listitem"]');
            if (!card) return 0;
            const gap = 20; // 5 * 4 = 20px (gap-5)
            const step = (card.getBoundingClientRect().width + gap) * this.perView();
            return step;
        },

        prev() {
            this.track.scrollBy({ left: -this.step(), behavior: 'smooth' });
        },

        next() {
            this.track.scrollBy({ left: this.step(), behavior: 'smooth' });
        },
    };
}

// ============================================================
// Lead form component (client-side UX only; backend not built yet)
// ============================================================

function leadForm(config) {
    return {
        ui: 'form', // 'form' | 'submitting' | 'success' | 'failed'
        sourcePage: config.sourcePage,
        isDemo: config.isDemo,
        sources: config.sources,
        today: config.today,
        honeypot: '',
        fields: {
            nama: '',
            whatsapp: '',
            tanggal_acara: '',
            kota: '',
            sumber: '',
            sumber_lainnya: '',
        },
        errors: {},
        selectedPackageSlug: '',
        selectedPackageName: '',
        submitted: false,
        liveStatus: '',

        get showLainnya() {
            return this.fields.sumber === 'Lainnya';
        },

        init() {
            // Package selection is handled Alpine-natively: the "Pilih Paket"
            // button dispatches a `select-package` event with { name, slug },
            // and the root #form element listens with @select-package.window.
            // (No manual document listener / CustomEvent needed.)
        },

        selectPackage(name, slug) {
            this.selectedPackageName = name;
            this.selectedPackageSlug = slug || '';
            this.liveStatus = 'Paket terpilih: ' + name;
        },

        clearPackage() {
            this.selectedPackageName = '';
            this.selectedPackageSlug = '';
            this.liveStatus = 'Paket dihapus';
        },

        fieldClass(name) {
            const base =
                'w-full rounded-[10px] border bg-white px-4 py-3 text-base text-text transition-colors duration-150 placeholder:text-text-muted focus:outline-none focus:ring-2';
            const ok = 'border-border focus:border-primary focus:ring-primary-light';
            const err = 'border-danger focus:border-danger focus:ring-danger/20';
            return base + ' ' + (this.errors[name] ? err : ok);
        },

        validateField(name) {
            const value = (this.fields[name] || '').trim();
            const errors = { ...this.errors };
            delete errors[name];

            if (name === 'nama') {
                if (!value) errors.nama = 'Nama wajib diisi.';
                else if (value.length < 2) errors.nama = 'Nama minimal 2 karakter.';
                else if (value.length > 100) errors.nama = 'Nama maksimal 100 karakter.';
            }

            if (name === 'whatsapp') {
                if (!value) {
                    errors.whatsapp = 'Nomor WhatsApp wajib diisi.';
                } else if (!normalizeWhatsApp(value)) {
                    errors.whatsapp = 'Nomor WhatsApp tidak valid. Gunakan format 08xx, +62 8xx, atau 62 8xx.';
                }
            }

            if (name === 'tanggal_acara') {
                if (!value) {
                    errors.tanggal_acara = 'Tanggal acara wajib diisi.';
                } else if (value < this.today) {
                    errors.tanggal_acara = 'Tanggal acara harus hari ini atau setelahnya.';
                }
            }

            if (name === 'kota') {
                if (!value) errors.kota = 'Kota asal wajib diisi.';
                else if (value.length < 2) errors.kota = 'Kota asal minimal 2 karakter.';
                else if (value.length > 100) errors.kota = 'Kota asal maksimal 100 karakter.';
            }

            if (name === 'sumber') {
                if (!value) errors.sumber = 'Pilih sumber informasi terlebih dahulu.';
                else if (value === 'Lainnya' && !this.fields.sumber_lainnya.trim()) {
                    // handled separately below
                }
            }

            if (name === 'sumber_lainnya') {
                if (this.showLainnya && !value) errors.sumber_lainnya = 'Tuliskan sumber informasi Anda.';
            }

            this.errors = errors;
        },

        validateAll() {
            ['nama', 'whatsapp', 'tanggal_acara', 'kota', 'sumber'].forEach((f) =>
                this.validateField(f)
            );
            if (this.showLainnya) this.validateField('sumber_lainnya');
            return Object.keys(this.errors).length === 0;
        },

        async submit() {
            if (this.ui === 'submitting') return; // prevent double submit

            if (!this.validateAll()) {
                this.liveStatus = 'Terdapat kesalahan pada isian form.';
                return;
            }

            // Honeypot filled → pretend success without storing (FR-13 client hint)
            if (this.honeypot) {
                this.ui = 'success';
                this.liveStatus = 'Form berhasil dikirim.';
                return;
            }

            this.ui = 'submitting';
            this.liveStatus = 'Mengirim data...';

            // Demo mode: skip the network call entirely, show success after a
            // short delay so the submitting state is visible (~600ms).
            if (this.isDemo) {
                setTimeout(() => {
                    this.ui = 'success';
                    this.liveStatus = 'Data berhasil dikirim [mode demo].';
                }, 600);
                return;
            }

            const payload = {
                nama: this.fields.nama.trim(),
                whatsapp: this.fields.whatsapp.trim(),
                tanggal_acara: this.fields.tanggal_acara,
                kota: this.fields.kota.trim(),
                sumber: this.fields.sumber,
                sumber_lainnya: this.fields.sumber_lainnya.trim(),
                source_page: this.sourcePage,
                package: this.selectedPackageSlug,
                website: this.honeypot,
            };

            try {
                const token = document.querySelector('input[name="_token"]')?.value;
                const resp = await fetch('/lead', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': token || '',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    body: JSON.stringify(payload),
                });

                if (resp.ok) {
                    this.ui = 'success';
                    this.liveStatus = 'Data berhasil dikirim.';
                } else {
                    // Backend route not ready yet (404/405) → failure state
                    this.ui = 'failed';
                    this.liveStatus = 'Pengiriman gagal. Silakan coba lagi.';
                }
            } catch (err) {
                this.ui = 'failed';
                this.liveStatus = 'Pengiriman gagal. Silakan coba lagi.';
            }
        },
    };
}

// ============================================================
// Register Alpine components (MUST happen before Alpine.start()).
// Alpine.data registers components by name; as of Alpine 3.x the
// recommended place is the alpine:init event. Blade then uses
// `x-data="leadForm({ ... })"` and Alpine passes its arguments.
// ============================================================

document.addEventListener('alpine:init', () => {
    Alpine.data('leadForm', leadForm);
    Alpine.data('themeTabs', themeTabs);
    Alpine.data('testimonialsSlider', testimonialsSlider);
});

// Small site utilities that need the DOM (not Alpine-related)
document.addEventListener('DOMContentLoaded', () => {
    initReveal();
    initInstagramLazy();
    initHeaderState();
    initFloatingCta();
    initScrollToForm();
});

Alpine.start();
