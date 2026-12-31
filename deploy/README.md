# Persiapan produksi Diamengundang

Status: artefak persiapan, bukan izin deploy. Pemilik menyetujui commit, push hanya branch `chore/production-deploy-prep`, draft PR ke `main`, dan CI GitHub-hosted standar pada repo publik. Belum build Docker penuh / install dependencies / uji runtime di VPS. Deploy, merge main, migrasi, publishing, perubahan DNS dan panggilan provider tetap tidak diizinkan.

## Topologi dan batas scope

- Tiga host HTTPS terpisah: web `diamengundang.id`, admin `admin.diamengundang.id`, API `api.diamengundang.id`. Ini target akhir, bukan instruksi cutover. Apex saat ini masih di VPS lain: biarkan tetap.
- Coolify merutekan masing-masing service ke port internal **8080**, TLS di proxy. Tidak ada host port, domain label otomatis, DB baru, Redis, scheduler atau registry publishing pada artefak ini.
- API: nginx + PHP 8.3 FPM + satu worker Supervisor dalam satu container. Root hanya untuk bootstrap/master; FPM dan queue memakai www-data. FPM maksimum 3 child, ondemand. Bukan immutable/read-only-root image.
- Gunakan DB **diamengundang-db MySQL 8.4.13 yang sudah ada**, limit 512 MB. Verifikasi hostname internal, nama schema, user aplikasi least-privilege, jaringan Coolify dari inventaris aktual; nama resource belum tentu nama DNS container. Jangan publish 3306. Backup DB R2 dilaporkan sukses oleh pemilik, bukan diuji oleh konfigurasi ini.
- Jangan menyentuh KasirPro, Autofillstock, proxy global, atau service existing.
- Referensi `deploy/compose.yaml`: context `..` dari folder deploy (root repo). Untuk Dockerfile application terpisah di Coolify: base directory `/`, Dockerfile `/web/Dockerfile`, `/admin/Dockerfile`, `/api/Dockerfile`; bukan context subfolder. `.dockerignore` root yang efektif; ignore subfolder disertakan sebagai dokumentasi perlindungan context lokal.
- Compose hanya referensi opt-in, bukan perintah deploy. Jika Coolify menyalin Compose ke lokasi lain, pastikan path context dibetulkan sesuai checkout repo. Hubungkan ke external network aktual yang sama dengan DB. Gunakan nama project stabil `diamengundang` agar nama volume tidak berubah.

## Build: hanya nilai publik

```sh
docker build -f web/Dockerfile --build-arg VITE_API_URL=https://api.example.invalid -t diamengundang-web:review .
docker build -f admin/Dockerfile --build-arg VITE_ADMIN_API_URL=https://api.example.invalid -t diamengundang-admin:review .
docker build -f api/Dockerfile --target runtime -t diamengundang-api:review .
```

Perintah di atas untuk runner build terpisah setelah izin, **jangan jalankan di VPS kecil ini**. Ganti `example.invalid` dengan host rehearsal/produksi yang disetujui. URL berupa origin HTTPS tanpa `/api` atau trailing slash. `VITE_*` terlihat publik di bundle; bukan tempat secret. Kedua arg wajib nonkosong. Jangan set `VITE_LEAD_ENDPOINT` kecuali override sengaja direview. Ganti API origin berarti rebuild frontend, bukan ubah env runtime.

PHP dependencies memakai lockfile, production `--no-dev`; scripts Composer tidak dijalankan otomatis. `package:discover` dijalankan eksplisit tanpa DB/kunci. Build tidak menjalankan migrasi, seeding, generate APP_KEY, download media/music, atau panggilan WhatsApp. Base image memakai tag major/minor yang bisa berubah; pin digest hasil review sebelum release immutable.

## Runtime env (Coolify, bukan build env)

Masukkan rahasia melalui UI/secret store privat, bukan chat/repo/arg CLI. Jangan cetak hasil `docker compose config` berisi secret; gunakan `config --quiet`.

| Env | Nilai/aturan |
| --- | --- |
| `APP_ENV`, `APP_DEBUG` | `production`, `false` |
| `APP_KEY` | kunci Laravel valid, dibuat sekali secara privat dan dibackup; jangan rotasi saat redeploy |
| `APP_URL` | `https://api.<domain>` |
| `ADMIN_URL` | `https://admin.<domain>`; link reset password |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT` | `mysql`, hostname internal existing DB, `3306` |
| `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | schema/user aplikasi existing; password runtime secret |
| `SESSION_DRIVER`, `CACHE_STORE` | `database`, `database` |
| `SESSION_DOMAIN` | parent domain bersama, mis. `.diamengundang.id` |
| `SESSION_SECURE_COOKIE`, `SESSION_SAME_SITE` | `true`, `lax` |
| `SANCTUM_STATEFUL_DOMAINS` | hostname admin tanpa scheme, mis. `admin.diamengundang.id` |
| `CORS_ALLOWED_ORIGINS` | exact origins HTTPS web/admin (tambahkan www hanya jika digunakan), dipisah koma; jangan `*` |
| `QUEUE_CONNECTION`, `DB_QUEUE_RETRY_AFTER` | `database`, `120` |
| `LOG_CHANNEL`, `LOG_LEVEL` | `stderr`, `warning`; atur rotasi log container di platform |
| `STARSENDER_API_KEY`, `STARSENDER_TIMEOUT` | runtime secret; `15` detik; kosong selama rehearsal |
| `GOOGLE_PLACES_API_KEY`, `GOOGLE_PLACE_ID` | opsional runtime, kosong berarti fallback Maps |
| `MAIL_*` | SMTP Mailketing dari pemilik; `MAIL_SCHEME=smtp` + 587 (STARTTLS) atau `smtps` + 465 sesuai provider |

Untuk rehearsal gunakan parent domain berbeda/terisolasi agar cookie produksi tidak tertimpa. API/admin harus sibling same-site untuk Sanctum. `MAIL_MAILER=log` hanya sementara: reset email tidak terkirim dan token reset masuk log, maka batasi akses log; sebelum rilis atur SMTP valid. `.env` lokal sengaja tidak masuk image. Jangan mount/cache `bootstrap/cache` lintas release karena menyimpan config runtime termasuk secret. Startup membuat config/route cache dari env container baru; env berubah harus recreate container, bukan sekadar `queue:restart`.

### Gate proxy/IP sebelum publik

Nginx API mengatur HTTPS FastCGI secara tetap karena hanya boleh diakses melalui TLS proxy; port tidak dipublish. **Source repo belum mengonfigurasi trusted proxies.** Tanpa konfigurasi client IP, rate limit Laravel akan melihat IP proxy dan menggabungkan pengunjung. Sebelum membuka publik, tentukan IP/CIDR proxy aktual lalu review konfigurasi trusted proxy Laravel atau nginx real-IP dengan allowlist tepat, bukan percaya `X-Forwarded-For` dari semua sumber. Gate ini belum diselesaikan di branch infra karena IP jaringan belum tersedia. Uji HTTPS URL generation, cookie Secure, serta dua client IP berbeda dan spoofed XFF.

## Upload persisten dan backup

Mount named volume **`uploads` ke `/var/www/html/storage/app/public`**; public symlink image `/var/www/html/public/storage` mengarah ke lokasi tersebut. Jangan mount seluruh `/var/www/html` atau `/public`, karena akan menutupi source/symlink. Coolify Dockerfile app harus ditambah persistent storage pada target sama secara eksplisit; Dockerfile saja tidak membuat persistence aman.

UID/GID www-data Debian = **33:33**. Startup menyesuaikan direktori mount saja, bukan seluruh isi. Pada restore, operator harus memulihkan pemilik file 33:33 serta mode direktori 755/file 644 (atau lebih ketat sesuai akses nginx), bukan chmod 777. Upload melewati batas PHP 4M/nginx 8M; validasi aplikasi tetap membatasi 512KB–2MB. File PHP tidak dieksekusi dari upload.

Backup R2 database **tidak mencakup volume upload**. Tambah backup volume terpisah, retensi, enkripsi, dan uji restore privat pasangan DB+upload dari titik waktu konsisten. Tidak menjalankan backup atau restore pada task ini. Jangan `docker compose down -v`, prune volume, atau ganti nama project pada redeploy. Uji persistence dengan gambar sintetis: upload melalui admin, cek MIME/byte pada URL API `/storage/...`, recreate container tanpa hapus volume, cek byte sama. HTTP 200 saja bukan bukti.

## Inisialisasi, setelah persetujuan deploy tersendiri

1. Verifikasi backup, DB benar-benar tujuan baru, volume, env, network, build, TLS, dan gate proxy di atas. Jangan pakai kredensial produksi di CI.
2. Jalankan one-off image API dengan env/network/volume yang sama, command `php artisan migrate --force`. Entrypoint CLI tidak menyalakan worker. Gunakan task/pre-deploy Coolify terotorisasi, bukan memulai server+queue sebelum schema siap. Jangan `migrate:fresh` atau auto-migrate tiap startup.
3. Bila pemilik menyetujui konten dasar, jalankan `php artisan db:seed --class=ContentSeeder --force` saja. Jangan SampleDataSeeder/demo. Buat admin melalui `php artisan admin:create <email-pemilik>` dan prompt password interaktif privat.
4. Mulai service API lalu frontend. API health `/up`; static `/healthz`. `/up` bukan bukti DB, queue, upload, SMTP, atau integrasi provider sehat.
5. Periksa `supervisorctl -c /etc/supervisor/conf.d/app.conf status`: php-fpm/nginx/queue harus RUNNING. Worker satu proses, `--tries=1 --max-time=3600 --timeout=60`; autorestart termasuk exit normal. Timeout 60 < retry_after 120, stopwaitsecs 75, grace container 90 detik. Jangan kurangi grace Coolify ke default 10 detik. Jangan tambah worker/replica tanpa review.
6. Verifikasi DB/migrasi, login admin+CSRF/CORS lintas host, session Secure, GET public content, reset email di sandbox yang disetujui, CRUD dan upload persistence. Tidak kirim lead/test WhatsApp dengan key nyata. Kegagalan StarSender butuh resend admin manual; jangan menjalankan bulk `queue:retry` atau retry otomatis. Setelah crash, pengiriman dapat ambigu: audit per-channel logs sebelum resend.
7. Buka domain/cutover DNS hanya setelah persetujuan eksplisit terpisah. Apex saat ini tetap menuju VPS lama sampai izin itu diberikan.

Rollback: simpan image/tag release sebelumnya dan snapshot sebelum migrasi. Rollback image hanya jika schema kompatibel; jangan otomatis rollback migrasi atau restore DB yang menghapus write baru. Rekonsiliasi write dan upload sebelum rollback data. Volume tetap dipakai lintas release.

## CI dan pemeriksaan

`.github/workflows/deployment-checks.yml` memakai `pull_request` dengan base `main` serta `workflow_dispatch`, permissions `contents: read`, tanpa push trigger, deploy, registry login, atau publishing. Runner hanya GitHub-hosted standar `ubuntu-latest` pada repo publik, bukan runner berbayar/self-hosted. Frontend lint/typecheck lalu image build. API image test memakai PHP 8.3 + SQLite; PHPUnit dan Pint berjalan dengan `--network none` serta tanpa key provider. Build image production + `nginx -t`/`php-fpm -t`. Ini belum mencakup MySQL 8.4 runtime, browser E2E atau TLS.

Draft PR ke `main` memicu pemeriksaan PR tanpa merge. Workflow manual baru umumnya harus tersedia di default branch GitHub sebelum tombol dispatch muncul; gunakan event PR, jangan mengubah main untuk mengatasi gate ini. Menambahkan workflow bukan bukti CI sudah sukses. Catat URL run dan kesimpulan aktual setelah pemeriksaan selesai.

Kontrak trigger diuji RED/GREEN: ubah test lebih dulu agar meminta PR ke `main` + manual; workflow manual-only harus gagal. Setelah trigger diperbarui, jalankan ulang tiga contract test. Test juga melarang push trigger, pull_request_target, publishing, akses secrets dan self-hosted runner.

Pemeriksaan murah lokal:

```sh
python3 deploy/tests/test_config.py
sh -n deploy/api/entrypoint.sh
git diff --check
```

VPS 2 CPU/3.6GB RAM, available sekitar 1.7GB, disk sekitar 13GB: jangan full build/dependency install di host ini. Compose memberi API 768MB + frontend 96MB masing-masing, DB existing 512MB terpisah; batas ini awal, bukan hasil load test. Gunakan runner build terpisah dan atur retensi image/log per aplikasi, bukan prune global. Full build, feature suite, MySQL integration, restore upload, queue restart dan browser E2E masih harus lulus sebelum produksi.
