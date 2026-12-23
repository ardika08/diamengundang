<?php

return [
    // Admin CMS origin; the password reset link points here (admin/README.md).
    'admin_url' => rtrim(env('ADMIN_URL', 'http://127.0.0.1:5175'), '/'),

    // Initial value of both WhatsApp numbers in site_settings (the number the site uses today).
    'default_whatsapp' => env('DEFAULT_WHATSAPP', '085924540663'),

    // Times shown to people (admin message, export) are WIB.
    'timezone' => 'Asia/Jakarta',
];
