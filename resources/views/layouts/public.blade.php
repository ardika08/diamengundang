<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title>@yield('title', 'Diamengundang: Undangan Website & Buku Tamu Digital')</title>
    <meta name="description" content="@yield('meta_description', 'Buat undangan website dan buku tamu digital untuk pernikahan Anda. Praktis, elegan, dan terpercaya.')">
    <meta name="author" content="Diamengundang">
    <meta name="robots" content="index, follow">
    <meta name="theme-color" content="#1F41BB">

    <!-- Open Graph -->
    <meta property="og:title" content="@yield('og_title', 'Diamengundang: Undangan Website & Buku Tamu Digital')">
    <meta property="og:description" content="@yield('og_description')">
    <meta property="og:type" content="website">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta property="og:site_name" content="Diamengundang">

    <!-- Canonical -->
    <link rel="canonical" href="{{ url()->current() }}">

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="bg-white text-[color:var(--color-text)] font-sans antialiased">

    <a href="#konten" class="skip-link">Lewati ke konten</a>

    <main id="konten">
        @yield('content')
    </main>

    @stack('scripts')
</body>
</html>
