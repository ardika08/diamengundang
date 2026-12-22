/* Frame D — anatomi section "Bukutamu Digital": ukuran, state, motion, bingkai + slot gambar, catatan CMS. */

const ANAT_MOTION = [
  ['01', 'Dashboard', 'f-bar (batang grafik, stagger 70ms) + f-row (4 aktivitas, stagger 230ms)', 'data-cnt ×3 (Hadir 0→96, Belum hadir 0→32, Souvenir 0→84; 1,3 dtk)', '0–2,4 dtk; state akhir menetap s.d. 6 dtk'],
  ['02', 'QR Code Check-in', 'f-sweep (garis pindai 0,25–1,15 dtk) → f-pop centang (1,25 dtk) → f-row kartu tamu baru (1,6 dtk) → f-fade catatan', '—', 'selesai ±2,5 dtk'],
  ['03', 'Selfie Check-in', 'f-flash (kilat 0,9 dtk) + f-ring (tombol rana) → f-thumb foto baru (1,35 dtk) → f-fade catatan', '—', 'selesai ±2,3 dtk'],
  ['04', 'Layar Sapa', 'f-tv-a / f-tv-b / f-tv-c — tiga nama + meja bergantian (0–1,8 / 1,9–3,8 / 3,9–6 dtk)', '—', 'penuh 6 dtk (sinkron dengan giliran)'],
  ['05', 'Souvenir Management', 'f-row baris Rani (1,9 dtk) → f-swap-out chip "Belum diambil" (2,25 dtk) → f-pop chip "Souvenir diambil" (2,4 dtk)', 'data-cnt Sudah diambil 84→85, Sisa stok 44→43 (2,3 dtk, 0,5 dtk)', 'selesai ±2,8 dtk'],
  ['06', 'Laporan Export', 'f-btn-press PDF (0,9 dtk) → f-row file .pdf (1,3 dtk) → f-btn-press Excel (2,7 dtk) → f-row file .xlsx (3,1 dtk)', '—', 'selesai ±3,5 dtk'],
  ['07', 'Doorprize', 'f-dz-win (kartu pemenang, 3,4 dtk) + f-dz-pop chip (3,65 dtk) + f-dz-tick (3,8 dtk)', 'Nama diacak tiap ±70ms mulai 0 dtk; pemenang "Rani Wijaya" dikunci di 3,4 dtk', 'undian 3,4 dtk; pemenang menetap 2,6 dtk'],
  ['08', 'WhatsApp Official', 'f-wa-typing (indikator mengetik, 0,15–1,2 dtk) → f-row bubble undangan (0,9 dtk) → f-sent (centang tunggal) → f-wa-read (centang ganda biru, 2,0 dtk)', 'Nama tamu + tautan personal berganti tiap giliran: Rani Wijaya → Bagas Pratama → Sinta Dewi', 'selesai ±2,4 dtk; ponsel tamu'],
  ['09', 'Table Management', 'f-row tamu baru Fajar di Meja 1 (1,7 dtk) → f-tc-on kartu target (2,3 dtk) → f-tc-fill bar progres (2,3 dtk) → f-pop centang check-in Sinta di Meja 12 (3,6 dtk)', 'data-cnt Meja 1 6→7, 60→70% terisi, chip 5→6 check-in (2,3 dtk, 0,5 dtk)', 'selesai ±4,1 dtk'],
  ['10', 'Portal Usher', 'f-type (nama diketik 0,15–0,93 dtk) → f-wait (skeleton) → f-row kartu hasil (1,4 dtk) → f-btn/f-help keluar (2,7 dtk) → f-row "Check-in berhasil" + Meja 7 (2,9 dtk) → f-row daftar "Check-in terbaru" (3,3 dtk)', '—', 'selesai ±3,8 dtk'],
]

function anatomyHTML() {
  const specTab = (cls, num, title, ic, note) => `<div class="anat-spec"><span class="bt-tab ${cls}"><span class="bt-num">${num}</span><span class="bt-ico">${svg(ic)}</span><span class="bt-tit">${title}</span><span class="bt-prog" aria-hidden="true"><i></i></span></span><em>${note}</em></div>`
  const motionRows = ANAT_MOTION.map(r => `<tr><td><b>${r[0]} ${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')
  return `<div class="anat">
    <p class="anat-kicker">Frame D · Anatomi &amp; spesifikasi</p>
    <h3 class="anat-h">Bukutamu Digital — ukuran, state, motion, bingkai, CMS</h3>
    <p class="anat-sub">Section putih <code>#FFFFFF</code> di antara Fitur (<code>#F8FAFC</code>) dan FAQ; header dua kolom di atas, rail 10 tab bernomor di kiri, panel demo (bingkai perangkat) + kartu caption di kanan. Skala 1:1 ukuran desktop. Token: Plus Jakarta Sans 400–800, primary <code>#005EFF</code>, tint <code>#E8F0FF</code>, border <code>#E5E7EB</code>, radius kartu 24px, easing <code>cubic-bezier(.22,.61,.36,1)</code>.</p>
    <div class="anat-heights" data-heights><b>Tinggi section terukur (DOM):</b> <span>Desktop 1440 <code>—</code></span><span>Tablet 1024 <code>—</code></span><span>Mobile 390 · C1 <code>—</code></span></div>

    <div class="anat-grid2">
      <div class="anat-card">
        <h4>Header — copy <span class="anat-tag new">disetujui</span></h4>
        <div class="anat-quote"><b>Eyebrow (disetujui)</b><p>${COPY.eyebrow}</p></div>
        <div class="anat-quote"><b>H2 (disetujui)</b><p>${COPY.h2}</p></div>
        <div class="anat-quote"><b>Lead (disetujui)</b><p>${COPY.lead}</p></div>
        <div class="anat-quote"><b>CTA (disetujui)</b><p>${COPY.cta1} → <code>/bukutamu</code> (primary) &nbsp;·&nbsp; ${COPY.cta2} → <code>/#form-lead</code> (secondary)</p></div>
        <ol class="anat-steps">
          <li><span><strong>Header</strong> code-managed. Tanpa angka statistik/klaim; 10 fitur persis, tidak ada "dan lainnya".</span></li>
          <li><span><strong>Rail kiri</strong> = <code>role="tablist"</code>; setiap tab <code>role="tab"</code> + ikon + nomor; tab aktif biru penuh + garis progres 2px.</span></li>
          <li><span><strong>Panggung</strong> = <code>tabpanel</code> berisi bingkai perangkat; demo dekoratif disembunyikan dari pembaca layar (<code>aria-hidden</code>).</span></li>
          <li><span><strong>Caption</strong> di bawah panggung = deskripsi aksesibel (eyebrow, judul, deskripsi, chip "Tersedia", langkah <code>0X / 10</code>).</span></li>
        </ol>
      </div>
      <div class="anat-card">
        <h4>Pilihan bingkai demo <span class="anat-tag new">rekomendasi</span></h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Laptop 16:10 — 5 fitur admin</strong> (Dashboard, Souvenir, Laporan, Doorprize, Table Management). Butuh sidebar + tabel/side panel/kartu; konteks kerja panitia. Lebar maks. 640px, layar 16:10, dasar laptop statis.</span></li>
          <li><b>2</b><span><strong>TV 16:9 — Layar Sapa.</strong> Fiturnya memang layar di lokasi; rasio TV membuat teks nama besar terbaca dan membedakan momen "tamu tiba". Layar memakai satuan <code>cqw</code> agar skala proporsional.</span></li>
          <li><b>3</b><span><strong>Ponsel 9:19,5 — QR Check-in, Selfie Check-in, WhatsApp Official, Portal Usher.</strong> WhatsApp Official menampilkan ponsel <em>tamu</em> yang menerima undangan dari akun resmi Diamengundang (bukan aplikasi panitia). Bingkai 208×388px tetap sama di semua breakpoint sehingga tinggi panggung stabil.</span></li>
        </ul>
        <p class="anat-note"><b>Kenapa tidak satu bingkai?</b> Tiga perangkat mengikuti konteks tiap fitur (meja panitia, layar venue, ponsel di pintu) dan membuat panel tidak monoton. Tidak perlu aset tambahan karena semuanya HTML/CSS, bukan tangkapan layar. Jika tim memilih satu bingkai konsisten (mis. semua laptop), cukup ubah kolom <code>device</code> di <code>FEATURES</code>; demo ponsel tetap bisa dipasang di layar laptop.</p>
        <div class="anat-frame-spec">
          <div><span>Laptop (layar)</span><b>rasio 16:10 · lebar maks. 640px · radius 16px · bezel 7px</b></div>
          <div><span>TV (layar)</span><b>rasio 16:9 · lebar maks. 640px · bezel 8px · penyangga 44×13px</b></div>
          <div><span>Ponsel (layar)</span><b>208×388px · radius 34/27px · notch 54×5px</b></div>
          <div><span>Tinggi panggung min.</span><b>432px desktop/tablet · 424px mobile (tanpa geser saat ganti fitur)</b></div>
        </div>
      </div>
    </div>

    <h4 class="anat-h4">Ukuran per breakpoint <small>desktop ≥1280 · tablet 768–1279 (frame 1024) · mobile &lt;768 (frame 390; diuji 320–390)</small></h4>
    <div class="anat-table-wrap"><table class="anat-table">
      <colgroup><col style="width:24%"><col style="width:25.3%"><col style="width:25.3%"><col style="width:25.4%"></colgroup>
      <thead><tr><th>Properti</th><th>Desktop 1440</th><th>Tablet 1024</th><th>Mobile 390 — C1 dipilih</th></tr></thead>
      <tbody>
        <tr><td>Lebar page / padding-x</td><td>1440px · <code>--pad: 64px</code></td><td>1024px · <code>--pad: 32px</code></td><td>390px · <code>--pad: 20px</code></td></tr>
        <tr><td>Padding-y section</td><td><code>--sec-y: 128px</code></td><td><code>96px</code></td><td><code>80px</code> (C2 pembanding: hanya bawah, 0 atas)</td></tr>
        <tr><td>H2 / lead</td><td>48px / 18px · grid 2 kolom (1,06fr / 0,94fr), gap 56px</td><td>40,8px / 17,6px · gap 40px</td><td>32px / 16px · 1 kolom; lead 12px di bawah h2</td></tr>
        <tr><td>CTA</td><td>Tinggi 52px, radius 12px, 2 tombol sejajar (gap 12px)</td><td>Tinggi 48px, padding 20px</td><td>Tinggi 46px, tiap tombol lebar penuh (gap 10px)</td></tr>
        <tr><td>Grid konten</td><td>Rail <code>400px</code> + gap <code>48px</code> + panel <code>1fr</code></td><td>Rail <code>336px</code> + gap <code>28px</code> + panel</td><td>C1: chip scroll di atas panel; C2 (pembanding): akordeon 1 kolom (gap 10px)</td></tr>
        <tr><td>Kartu panggung</td><td>Radius 24px · padding 20px · bayangan <code>0 26px 50px -42px</code></td><td>Radius 22px · padding 16px</td><td>Radius 20px (C2: 0) · padding 12px</td></tr>
        <tr><td>Area demo</td><td>Radius 18px · padding 22px · latar <code>#F8FAFC</code> · min-tinggi 432px</td><td>Radius 16px · padding 18px · min-tinggi 432px</td><td>Radius 14px · padding 12px · min-tinggi 424px (C2: 0 + 6px)</td></tr>
        <tr><td>Tab / item</td><td>Tinggi min. 56px · ikon 34px · judul 15px · radius 14px · gap 6px</td><td>Tinggi min. 52px · ikon 32px · judul 14,5px</td><td>C1 chip pil tinggi 44px (ikon 28px, judul 13px, gap 8px) · C2 baris tinggi ±54px (ikon 32px)</td></tr>
        <tr><td>Caption</td><td>Eyebrow 12,5px · judul 24px · deskripsi 14,5px · padding atas 18px</td><td>Judul 22px · deskripsi 14px</td><td>Judul 20px · deskripsi 14px; chip + langkah turun ke baris sendiri</td></tr>
        <tr><td>Bingkai perangkat</td><td>Laptop/TV maks. 640px (layar ±626px) · ponsel 208×388px</td><td>Laptop/TV ±546px · ponsel 208×388px</td><td>≤620px: sidebar aplikasi disembunyikan, layar laptop/TV mengikuti isi, kartu meja 1 per layar · ponsel tetap 208×388px</td></tr>
      </tbody>
    </table></div>

    <div class="anat-grid2">
      <div class="anat-card">
        <h4>State rail, fokus &amp; caption</h4>
        <div class="anat-row anat-row-2">
          ${specTab('', '01', 'Dashboard', 'dash', 'Default')}
          ${specTab('is-hover', '02', 'QR Code Check-in', 'qr', 'Hover (pointer halus)')}
          ${specTab('is-active', '03', 'Selfie Check-in', 'camera', 'Aktif + progres')}
          ${specTab('is-focus', '04', 'Layar Sapa', 'presentation', 'Fokus keyboard')}
        </div>
        <div class="anat-row" style="margin-top:14px">
          <div class="anat-chiprow" style="flex:1 1 200px"><span class="bt-avail"><i></i>Tersedia</span><span class="bt-step"><b>03</b> / 10</span><span class="anat-tag new">baru</span><span class="anat-tag req">sudah ada</span></div>
        </div>
        <div class="anat-cap" style="margin-top:12px">
          <div class="bt-cap"><div class="bt-cap-main"><p class="bt-cap-eye">03 · Check-in</p><h5 class="bt-cap-title">Selfie Check-in</h5><p class="bt-cap-desc">Tamu berfoto saat datang, fotonya tersimpan di daftar hadir.</p></div><div class="bt-cap-side"><span class="bt-avail"><i></i>Tersedia</span><span class="bt-step"><b>03</b> / 10</span></div></div>
        </div>
        <p class="anat-note"><b>State:</b> default (judul + ikon abu), hover (latar <code>#F8FAFC</code>), aktif (isi <code>#005EFF</code>, teks putih, ikon di tint putih 16%, garis progres putih 2px di dasar tab), fokus (<code>outline 2px #005EFF</code>, offset 2px), jeda/RM (progres disembunyikan, state akhir statis). Caption berganti dengan fade 240ms; demo masuk dengan crossfade + geser 10px, 280ms.</p>
      </div>
      <div class="anat-card">
        <h4>Slot gambar (tangkapan layar) — pengganti demo HTML</h4>
        <div class="anat-tvrow">
          <div class="anat-dev"><div class="anat-slot anat-slot-lap">img 16:10<br>1280×800</div><span><b>Laptop</b>16:10 · slot 1280×800</span></div>
          <div class="anat-dev"><div class="anat-slot anat-slot-tv">img 16:9<br>1280×720</div><span><b>TV</b>16:9 · slot 1280×720</span></div>
          <div class="anat-dev"><div class="anat-slot anat-slot-ph">img<br>9:19,5<br>416×776</div><span><b>Ponsel</b>9:19,5 · 416×776</span></div>
        </div>
        <ul class="anat-list" style="margin-top:14px">
          <li><b>1</b><span>Produksi: ganti isi <code>.dev-scr</code> / <code>.dev-pscr</code> / <code>.dev-tvs</code> dengan <code>&lt;img class="dev-shot" width height src alt loading="lazy" decoding="async"&gt;</code>; <code>position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:top center</code>. Rasio layar sudah dikunci CSS (<code>aspect-ratio</code> / tinggi tetap), jadi tidak ada CLS; <code>width</code>/<code>height</code> wajib diisi.</span></li>
          <li><b>2</b><span>Aset 2×: laptop <code>1280×800</code> (WebP), TV <code>1280×720</code>, ponsel <code>416×776</code>. Tangkapan layar ponsel memuat seluruh layar (termasuk header aplikasi internal) karena bingkai perangkat tetap digambar CSS. Teks di dalam gambar harus ≥10px pada ukuran tampil.</span></li>
          <li><b>3</b><span>Selama aset belum ada, demo HTML/CSS ini yang tampil (tanpa gambar kosong). Field CMS <code>screenshot</code> opsional: jika kosong → demo HTML; jika terisi → <code>&lt;img&gt;</code> di slot yang sama dan animasi demo tidak dirender.</span></li>
        </ul>
      </div>
    </div>

    <h4 class="anat-h4">Motion per demo <small>semua transisi memakai transform/opacity; durasi &amp; delay dalam milidetik; satu giliran = 6000 ms</small></h4>
    <div class="anat-table-wrap"><table class="anat-table">
      <colgroup><col style="width:15%"><col style="width:37%"><col style="width:28%"><col style="width:20%"></colgroup>
      <thead><tr><th>Fitur</th><th>Animasi CSS (sekali jalan, <code>fill: both</code>)</th><th>Elemen JS (disinkron ke jam autoplay)</th><th>Selesai / catatan</th></tr></thead>
      <tbody>${motionRows}</tbody>
    </table></div>
    <p class="anat-note"><b>Cara kerja:</b> keadaan dasar CSS setiap demo adalah keadaan <em>akhir</em> yang lengkap. Animasi hanya berjalan bila frame ber-autoplay aktif dan punya kelas <code>.is-running</code>; begitu section di-hover, difokus, keluar layar, tab browser tersembunyi, atau dijeda, kelas dilepas → <code>animation-play-state: paused</code> dan jam JS berhenti, lalu lanjut dari sisa waktu. Saat giliran habis, panel diisi ulang (animasi mulai dari nol). Reduced motion &amp; akordeon C2 (<code>data-autoplay="0"</code>) memakai <code>animation: none</code> → frame final statis.</p>

    <div class="anat-grid3">
      <div class="anat-card">
        <h4>Aturan autoplay &amp; interaksi</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Giliran 6000ms</strong>, urut 01→10 lalu kembali ke 01. Garis progres = <code>elapsed / 6000</code>.</span></li>
          <li><b>2</b><span><strong>Berhenti (beku):</strong> <code>pointerenter</code> mouse di dalam <code>&lt;section&gt;</code>; <code>focusin</code> di dalam section sampai fokus keluar; IntersectionObserver &lt; 12% terlihat; <code>document.hidden</code>; tombol "Jeda autoplay".</span></li>
          <li><b>3</b><span><strong>Lanjut otomatis</strong> dari sisa waktu saat kursor/fokus keluar, section kembali terlihat, atau tab tampil lagi (tanpa reset).</span></li>
          <li><b>4</b><span><strong>Klik/ketuk tab</strong> memilih segera + reset timer ke 0 pada fitur itu. Keyboard: panah ↓/→ berikutnya, ↑/← sebelumnya, Home/End; roving tabindex (<code>0</code> pada aktif, <code>-1</code> sisanya).</span></li>
          <li><b>5</b><span><strong>C1 dipilih untuk produksi mobile:</strong> chip scroll horizontal + satu demo ber-autoplay; chip aktif digeser ke tengah daftar. <strong>C2 tidak dipilih</strong> — tetap digambar di frame C sebagai pembanding statis (tanpa autoplay).</span></li>
          <li><b>6</b><span><strong>Reduced motion</strong> (<code>prefers-reduced-motion</code> atau tombol pratinjau): autoplay mati, semua animasi/transisi <code>none</code>, garis progres disembunyikan, frame final tampil.</span></li>
        </ul>
      </div>
      <div class="anat-card">
        <h4>Kontrol wireframe &amp; URL</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Jeda / Lanjutkan autoplay</strong> — menghentikan jam semua frame sekaligus.</span></li>
          <li><b>2</b><span><strong>Pratinjau reduced-motion</strong> — mensimulasikan <code>prefers-reduced-motion: reduce</code> tanpa ubah setelan OS.</span></li>
          <li><b>3</b><span><strong>Ke fitur 01–10</strong> — memilih fitur yang sama di frame A, B, C1 dan membuka item C2.</span></li>
          <li><b>4</b><span><code>?rm=1</code>, <code>?pause=1</code> untuk memulai dalam keadaan itu.</span></li>
          <li><b>5</b><span><code>?frame=mobile&amp;w=360&amp;opt=c1</code> atau <code>&amp;opt=c2</code> — pratinjau mobile lebar asli (280–899px), tanpa chrome &amp; tanpa skala.</span></li>
        </ul>
      </div>
      <div class="anat-card">
        <h4>Catatan CMS <span class="anat-tag new">usulan</span></h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Header — code-managed.</strong> Eyebrow, h2, lead, dan dua CTA dikunci di kode (sama seperti hero/navbar) agar pesan utama tidak berubah tanpa review; seluruh copy header sudah disetujui.</span></li>
          <li><b>2</b><span><strong>Daftar fitur — modul CMS <code>bukutamu_features</code> (opsional) dengan kunci stabil.</strong> Kolom: <code>key</code> (dashboard, qr, selfie, layar, souvenir, laporan, doorprize, wa, table, usher), <code>urutan</code>, <code>aktif</code>, <code>title</code>, <code>desc</code>, <code>tag</code>, <code>screenshot</code> (opsional). Ikon, perangkat, dan demo terikat ke <code>key</code> di kode — mirip pola <code>fitur_key</code>. Jika <code>key</code> tidak dikenal, item tidak dirender.</span></li>
          <li><b>3</b><span><strong>Alternatif tanpa CMS:</strong> seluruh 10 item code-managed di <code>data.js</code>; paling cepat diluncurkan, perubahan copy lewat rilis. Rekomendasi: mulai code-managed, siapkan modul CMS dengan kunci stabil di atas — struktur data wireframe sudah memisahkan <code>key</code> dari teks.</span></li>
          <li><b>4</b><span><strong>Angka &amp; nama di demo</strong> adalah placeholder (Rani Wijaya, Bagas Pratama, Sinta Dewi, Fajar Nugroho, Dewi Lestari, dan nama tamu lain di kartu Meja; 128 tamu, 96 hadir) — bukan data/klaim nyata. Di produksi, demo boleh tetap statis sebagai ilustrasi atau mengambil agregat nyata tanpa menampilkan data pribadi tamu.</span></li>
          <li><b>5</b><span><strong>Chip "Tersedia"</strong> = fitur sudah tersedia di paket Bukutamu (bukan "segera hadir"); jika ada fitur yang belum tersedia, sediakan varian chip netral (<code>#F1F5F9</code>, teks <code>#64748B</code>).</span></li>
          <li><b>6</b><span><strong>WhatsApp Official:</strong> pesan dikirim Diamengundang atas nama pasangan dari akun WhatsApp resmi miliknya sendiri; demo menampilkan ponsel tamu yang menerima pesan. UI chat generik dengan palet sendiri — tanpa logo, nama, atau warna WhatsApp. Nama tampilan "Diamengundang Official" dan tautan <code>diamengundang.id/&lt;pasangan&gt;/&lt;tamu&gt;</code> adalah contoh yang perlu dikonfirmasi.</span></li>
        </ul>
      </div>
    </div>

    <p class="anat-note"><b>Status copy &amp; keputusan:</b> <span class="anat-tag new">disetujui</span> eyebrow, h2, lead, 10 judul + deskripsi fitur, dan label CTA. <b>Mobile:</b> C1 dipilih; C2 tidak dipilih (tetap di frame C sebagai pembanding). <b>Pertanyaan terbuka:</b> (a) apakah C2 dihapus total dari produksi, (b) apakah chip status perlu varian "Belum tersedia", (c) aset tangkapan layar final per fitur, (d) nama tampilan akun resmi &amp; format tautan undangan personal, (e) apakah autoplay boleh berjalan bersamaan di beberapa section pada satu halaman (di wireframe tiap frame berjalan sendiri; di produksi hanya satu section).</p>
  </div>`
}
