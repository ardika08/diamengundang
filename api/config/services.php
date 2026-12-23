<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    // PRD §6.2 / §9.7: WhatsApp via StarSender. Device API key from the StarSender dashboard (menu Device); server env only.
    'starsender' => [
        'key' => env('STARSENDER_API_KEY', ''),
        'url' => env('STARSENDER_API_URL', 'https://api.starsender.online/api/send'),
        'timeout' => (int) env('STARSENDER_TIMEOUT', 15),
    ],

    // PRD §9.7: "Ulasan Google" via Places API (New). Key + Place ID in server env only; empty = the site shows its Maps fallback.
    'google_places' => [
        'key' => env('GOOGLE_PLACES_API_KEY', ''),
        'place_id' => env('GOOGLE_PLACE_ID', ''),
        'maps_url' => env('GOOGLE_MAPS_URL', 'https://maps.app.goo.gl/mjH8eWLpWKMVzvxi8'),
        'cache_hours' => (int) env('GOOGLE_REVIEWS_CACHE_HOURS', 6),
    ],

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];
