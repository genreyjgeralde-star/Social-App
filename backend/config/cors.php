<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'http://localhost:8081',
        'http://localhost:8080',
        'http://192.168.100.15:8081',
        'exp://192.168.100.15:8081',
        'http://127.0.0.1:8081',
    ],

    'allowed_origins_patterns' => [
        '^https?://192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$',
        '^exp://192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => ['*'],

    'max_age' => 0,

    'supports_credentials' => true,

];