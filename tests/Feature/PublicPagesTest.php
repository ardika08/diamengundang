<?php

namespace Tests\Feature;

use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    public function test_homepage_returns_200_with_expected_markup(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('<html lang="id"', false);
        // Exactly one H1
        $this->assertSame(1, substr_count($response->getContent(), '<h1'));
        // PRD FR-09 / T12: no direct WhatsApp links in HTML
        $response->assertDontSee('wa.me', false);
        $response->assertDontSee('api.whatsapp.com', false);
        $response->assertDontSee('wa.link', false);
        // Affiliate/Tutorial are hidden until their URL is configured — no "(segera)"
        $response->assertDontSee('(segera)', false);
    }

    public function test_bukutamu_returns_200_with_expected_content(): void
    {
        $response = $this->get('/bukutamu');

        $response->assertOk();
        $response->assertSee('Buku Tamu Digital, Bebas Drama.', false);
        // Exactly one H1
        $this->assertSame(1, substr_count($response->getContent(), '<h1'));
        $response->assertDontSee('wa.me', false);
        $response->assertDontSee('api.whatsapp.com', false);
        $response->assertDontSee('wa.link', false);
        // Affiliate/Tutorial are hidden until their URL is configured — no "(segera)"
        $response->assertDontSee('(segera)', false);
    }

    public function test_bukutamu_header_cta_links_to_local_form(): void
    {
        // The /bukutamu header "Hubungi Kami" must scroll to the form on the
        // SAME page (#form), not to the home page.
        $response = $this->get('/bukutamu');

        $response->assertOk();
        $this->assertStringContainsString('Hubungi Kami', $response->getContent());
        // Header CTA is an anchor to the local #form hash
        $this->assertMatchesRegularExpression(
            '/href="#form"[^>]*>Hubungi/', $response->getContent()
        );
        // Home-page form href must not appear anywhere on /bukutamu
        $this->assertDoesNotMatchRegularExpression(
            '/href="[^"]*\/#form"/', $response->getContent()
        );
    }

    public function test_bukutamu_trailing_slash_works(): void
    {
        $response = $this->get('/bukutamu/');

        $response->assertOk();
    }

    public function test_bukutamu_package_selection_uses_alpine_dispatch(): void
    {
        // "Pilih Paket" must dispatch an Alpine select-package event (name/slug),
        // and the lead form root must listen via @select-package.window.
        $response = $this->get('/bukutamu');

        $response->assertOk();
        $this->assertStringContainsString(
            "@select-package.window=\"selectPackage(\$event.detail.name, \$event.detail.slug)\"",
            $response->getContent()
        );
        $this->assertStringContainsString(
            "\$dispatch('select-package', {",
            $response->getContent()
        );
        $this->assertStringContainsString('Pilih Paket', $response->getContent());
    }

    public function test_theme_catalog_has_no_empty_href_links(): void
    {
        // Theme cards must not render empty links (href="") when demo/checkout
        // URLs are not configured — they are gated behind server-side @if.
        $response = $this->get('/');

        $response->assertOk();
        $this->assertDoesNotMatchRegularExpression('/href=""/', $response->getContent());
        // The disabled "Lihat Demo" fallback button is present instead
        $this->assertStringContainsString('Lihat Demo', $response->getContent());
    }

    public function test_lead_form_has_exactly_five_visible_fields_and_hidden_inside_form(): void
    {
        // The lead form must have exactly 5 named visible fields (+ conditional
        // sumber_lainnya), and honeypot + hidden inputs must live inside <form>.
        $response = $this->get('/');

        $response->assertOk();
        $html = $response->getContent();

        // 5 mandatory fields are present with the right names
        foreach (['nama', 'whatsapp', 'tanggal_acara', 'kota', 'sumber'] as $name) {
            $this->assertStringContainsString('name="' . $name . '"', $html);
        }

        // Honeypot is INSIDE the form (its <input name="website"> appears
        // between the open <form ...> and the closing </form>).
        $formStart = strpos($html, '<form');
        $formEnd = strpos($html, '</form>');
        $this->assertNotFalse($formStart);
        $this->assertNotFalse($formEnd);
        $this->assertLessThan($formEnd, strpos($html, 'name="website"', $formStart));
        $this->assertLessThan($formEnd, strpos($html, 'name="source_page"', $formStart));
        $this->assertLessThan($formEnd, strpos($html, 'name="package"', $formStart));
    }

    public function test_homepage_renders_theme_catalog_ssr_with_placeholder_marker(): void
    {
        // Proof of SSR catalog: theme name + price are present in the server
        // response (not only in Alpine data), plus the provisional-name badge.
        $response = $this->get('/');

        $response->assertOk();
        $html = $response->getContent();

        $this->assertStringContainsString('Aesthetic 01', $html);
        $this->assertStringContainsString('Rp 99.000', $html);
        $this->assertStringContainsString('Nama sementara', $html);
        $this->assertStringContainsString('data-scroll-to-form', $html);
        $this->assertDoesNotMatchRegularExpression('/data-scroll-target/', $html);
    }

    public function test_footer_has_no_tel_or_mailto_links(): void
    {
        // Contact details must be plain text, never tel:/mailto: links (FR-09).
        $response = $this->get('/');

        $response->assertOk();
        $this->assertDoesNotMatchRegularExpression('/href="tel:/', $response->getContent());
        $this->assertDoesNotMatchRegularExpression('/href="mailto:/', $response->getContent());
    }

    public function test_featured_guestbook_appears_before_theme_catalog(): void
    {
        // Featured Digital Guest Book must appear BEFORE #tema.
        $response = $this->get('/');

        $response->assertOk();
        $html = $response->getContent();
        $this->assertLessThan(
            strpos($html, 'id="tema"'),
            strpos($html, 'Layanan Unggulan')
        );
    }

    public function test_bukutamu_form_is_in_hero_before_packages(): void
    {
        // /bukutamu: the lead form (id="form") must appear BEFORE id="paket"
        // (form now lives in the hero, per owner decision / PRD 2.6.3).
        $response = $this->get('/bukutamu');

        $response->assertOk();
        $html = $response->getContent();
        $this->assertLessThan(
            strpos($html, 'id="paket"'),
            strpos($html, 'id="form"')
        );
    }

    public function test_demo_mode_not_active_in_testing_environment(): void
    {
        // The demo=success flag must only apply on the local env — in testing
        // it must NOT produce the demo success state in the rendered x-data.
        $response = $this->get('/?demo=success');

        $response->assertOk();
        $this->assertStringContainsString('isDemo: false', $response->getContent());
        $this->assertStringNotContainsString('isDemo: true', $response->getContent());
    }

    public function test_homepage_has_main_skip_link_and_no_deprecated_markup(): void
    {
        $response = $this->get('/');
        $response->assertOk();
        $html = $response->getContent();

        $this->assertStringContainsString('<main id="konten"', $html);
        $this->assertStringContainsString('Lewati ke konten', $html);
        $this->assertSame(1, substr_count($html, '<main'));
        // Old droplet logo icon path removed (R-23): wordmark text only
        $this->assertStringNotContainsString('M12 3c3.8 6.5', $html);
        $this->assertStringNotContainsString('bg-gradient', $html);
        $this->assertStringNotContainsString('backdrop-blur', $html);
        // R-02: no em dash anywhere in the rendered page
        $this->assertStringNotContainsString('—', $html);
    }

    public function test_bukutamu_has_main_skip_link_and_no_deprecated_markup(): void
    {
        $response = $this->get('/bukutamu');
        $response->assertOk();
        $html = $response->getContent();

        $this->assertStringContainsString('<main id="konten"', $html);
        $this->assertStringContainsString('Lewati ke konten', $html);
        $this->assertSame(1, substr_count($html, '<main'));
        $this->assertStringNotContainsString('M12 3c3.8 6.5', $html);
        $this->assertStringNotContainsString('bg-gradient', $html);
        $this->assertStringNotContainsString('backdrop-blur', $html);
        $this->assertStringNotContainsString('—', $html);
    }

    public function test_css_tokens_meet_wcag_aa_values(): void
    {
        $css = file_get_contents(base_path('resources/css/app.css'));

        $this->assertStringContainsString('--color-text-muted: #636D7E', $css);
        $this->assertStringContainsString('--color-success: #166534', $css);
        $this->assertStringContainsString('--color-warning: #92580A', $css);
        $this->assertStringContainsString('--color-border-strong: #7E8AA3', $css);
    }

    public function test_touch_targets_meet_min_size_classes(): void
    {
        // R-03: theme-card action buttons and footer quick links must carry
        // min-h-11 so the touch target reaches 44px even before padding.
        $response = $this->get('/');
        $response->assertOk();
        $html = $response->getContent();

        // Theme-card action buttons carry min-h-11 (touch target >= 44px).
        $this->assertGreaterThan(0, substr_count($html, 'min-h-11 flex-1'));
        $this->assertStringContainsString('Tanya Admin', $html);
        // Footer quick links and logo links carry inline-flex min-h-11.
        $this->assertStringContainsString('min-h-11 items-center', $html);
    }

    public function test_mobile_menu_uses_focus_trap_and_escape_close(): void
    {
        // Bug 2/Bug 3: focus trap via @alpinejs/focus (x-trap.inert.noscroll)
        // and Escape-at-window to close regardless of where focus sits.
        $html = $this->get('/')->getContent();

        $this->assertStringContainsString(
            'x-trap.inert.noscroll="$store.menu.open"',
            $html
        );
        $this->assertStringContainsString(
            '@keydown.escape.window="$store.menu.open && $store.menu.closeMenu()"',
            $html
        );
    }

    public function test_app_js_registers_focus_plugin_and_scroll_instant(): void
    {
        $js = file_get_contents(base_path('resources/js/app.js'));

        // Bug 2: the @alpinejs/focus plugin is registered before Alpine.start().
        $this->assertStringContainsString("@alpinejs/focus", $js);
        $this->assertStringContainsString('Alpine.plugin(focus);', $js);

        // Bug 1: long-distance scroll uses 'instant' behavior (and 'smooth'
        // otherwise); never 'auto' which inherits CSS smooth scroll.
        $this->assertStringContainsString("'instant' : 'smooth'", $js);
        $this->assertStringNotContainsString("'auto' : 'smooth'", $js);
    }
}
