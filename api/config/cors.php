<?php

/*
| Only the public site and the admin CMS may call the API from a browser.
| Production: CORS_ALLOWED_ORIGINS=https://diamengundang.id,https://www.diamengundang.id,https://admin.diamengundang.id
*/
return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter(array_map('trim', explode(',', (string) env('CORS_ALLOWED_ORIGINS', 'http://127.0.0.1:5174,http://localhost:5174,http://127.0.0.1:5175,http://localhost:5175'))))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => ['Content-Disposition'],

    'max_age' => 600,

    // Admin uses cookies (Sanctum); the public lead form sends no credentials.
    'supports_credentials' => true,

];
