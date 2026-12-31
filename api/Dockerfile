# Build context: repository root. No runtime secrets at build time.
FROM php:8.3-fpm-bookworm AS base
RUN apt-get update && apt-get install -y --no-install-recommends \
    nginx supervisor libicu-dev libonig-dev libzip-dev libpng-dev libjpeg62-turbo-dev libfreetype6-dev libwebp-dev libxml2-dev unzip \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j2 pdo_mysql mbstring intl zip gd pcntl opcache dom \
    && rm -rf /var/lib/apt/lists/* /etc/nginx/sites-enabled/default
WORKDIR /var/www/html

FROM base AS build
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
COPY api/composer.json api/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --no-progress
COPY api/ ./
RUN composer dump-autoload --no-dev --no-scripts --classmap-authoritative \
    && mkdir -p storage/app/public storage/app/private storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && php artisan package:discover --ansi

# CI-only stage, never used as production runtime.
FROM build AS test
RUN apt-get update && apt-get install -y --no-install-recommends libsqlite3-dev \
    && docker-php-ext-install pdo_sqlite \
    && rm -rf /var/lib/apt/lists/* \
    && composer install --no-scripts --prefer-dist --no-interaction --no-progress \
    && php artisan package:discover --ansi

FROM base AS runtime
COPY --from=build /var/www/html /var/www/html
COPY deploy/api/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/api/supervisord.conf /etc/supervisor/conf.d/app.conf
COPY deploy/api/php.ini /usr/local/etc/php/conf.d/zz-production.ini
COPY deploy/api/fpm.conf /usr/local/etc/php-fpm.d/zz-production.conf
COPY deploy/api/entrypoint.sh /usr/local/bin/app-entrypoint
RUN chmod 755 /usr/local/bin/app-entrypoint \
    && chown -R www-data:www-data storage bootstrap/cache \
    && ln -s /var/www/html/storage/app/public public/storage
ENV APP_ENV=production APP_DEBUG=false LOG_CHANNEL=stderr QUEUE_CONNECTION=database DB_QUEUE_RETRY_AFTER=120
EXPOSE 8080
STOPSIGNAL SIGTERM
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD php -r 'exit(@file_get_contents("http://127.0.0.1:8080/up") === false ? 1 : 0);'
ENTRYPOINT ["app-entrypoint"]
CMD ["supervisord", "-n", "-c", "/etc/supervisor/conf.d/app.conf"]
