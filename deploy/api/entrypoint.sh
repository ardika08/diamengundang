#!/bin/sh
set -eu
cd /var/www/html
# One-off CLI tasks bypass server startup; supply same runtime env and volume.
if [ "${1:-}" != "supervisord" ]; then
    exec "$@"
fi
: "${APP_KEY:?APP_KEY runtime secret is required}"
: "${DB_HOST:?DB_HOST is required}"
: "${DB_DATABASE:?DB_DATABASE is required}"
: "${DB_USERNAME:?DB_USERNAME is required}"
: "${DB_PASSWORD:?DB_PASSWORD runtime secret is required}"
[ "${APP_ENV:-}" = production ] || { printf '%s\n' 'APP_ENV must be production' >&2; exit 1; }
[ "${APP_DEBUG:-false}" = false ] || { printf '%s\n' 'APP_DEBUG must be false' >&2; exit 1; }
[ "${QUEUE_CONNECTION:-}" = database ] || { printf '%s\n' 'QUEUE_CONNECTION must be database' >&2; exit 1; }
mkdir -p storage/app/public storage/app/private storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
# Mount volume owned by www-data (uid 33); no recursive traversal on each restart.
chown www-data:www-data storage/app/public storage/app/private storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
php artisan config:cache
php artisan route:cache
chown -R www-data:www-data bootstrap/cache
exec "$@"
