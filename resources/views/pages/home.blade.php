{{--
  Homepage `/`: section order per PRD 2.6.2 (12 sections).
--}}
@extends('layouts.public')

@section('title', 'Diamengundang: Undangan Website & Buku Tamu Digital')
@section('meta_description', 'Buat undangan website dan buku tamu digital untuk pernikahan Anda. Praktis, elegan, dan terpercaya. Hubungi kami hari ini.')
@section('og_title', 'Diamengundang: Undangan Website & Buku Tamu Digital')
@section('og_description', 'Buat undangan website dan buku tamu digital untuk pernikahan Anda. Praktis, elegan, dan terpercaya.')

@section('content')
    <div class="pb-20 md:pb-0">
    {{-- 1. Sticky header --}}
    <x-navigation.header active="home" loginLabel="Login Dashboard" />

    {{-- 2. Hero + lead form --}}
    <x-sections.hero :data="$content" />

    {{-- 3. Artist video testimonials (placeholder) --}}
    <x-sections.video-testimonials :testimonials="$content['artist_testimonials']" />

    {{-- 4. Featured Digital Guest Book (before theme catalog) --}}
    <x-sections.featured-guestbook :data="$content" />

    {{-- 5. Couple testimonials --}}
    <section class="bg-white">
        <div class="mx-auto max-w-[1200px] px-5 py-16 lg:px-8 lg:py-24">
            <x-sections.couple-testimonials :testimonials="$content['couple_testimonials']" />
        </div>
    </section>

    {{-- 6. Theme catalog --}}
    <x-sections.theme-catalog :categories="$content['theme_categories']" :catalog="$themeCatalog" :todo="$content['theme_todo']" />

    {{-- 7. Free trial --}}
    <x-sections.coba-gratis />

    {{-- 8. Features --}}
    <x-sections.features :features="$content['features']" />

    {{-- 9. How to order --}}
    <x-sections.order-steps :steps="$content['order_steps']" />

    {{-- 10. FAQ --}}
    <x-sections.faq :faqs="$content['faqs']" />

    {{-- 11. Footer --}}
    <x-navigation.footer active="home" />

    {{-- 12. Floating CTA (mobile only) --}}
    <x-navigation.floating-cta />

    {{-- Mobile menu overlay --}}
    <x-navigation.mobile-menu active="home" loginLabel="Login Dashboard" />
    </div>
@endsection
