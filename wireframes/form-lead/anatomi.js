/* Frame D — anatomi section "CTA & Form Lead" + galeri semua state (dipanggil dari app.js).
   Semua spesifikasi di sini adalah usulan implementasi untuk React (web/) dan backend Laravel yang belum ada. */

const ANAT_BANDS = [
  ['Hero', 'putih'], ['Aktivitas', 'putih'], ['Testimoni', 'muted'], ['Katalog', 'putih'], ['Fitur', 'muted'],
  ['Bukutamu', 'putih'], ['Ulasan Google', 'muted'], ['FAQ', 'putih'], ['Form lead', 'muted baru'], ['Footer', 'putih cek'],
]

const ANAT_FIELDS = [
  ['Nama', '<code>name="nama" type="text" autocomplete="name" maxlength="80"</code>', 'Wajib. Trim + spasi ganda dirapatkan; 2–80 karakter.', '“Nama wajib diisi.” · “Nama minimal 2 karakter.” · “Nama maksimal 80 karakter.”'],
  ['Nomor WhatsApp', '<code>name="whatsapp" type="tel" inputmode="numeric" autocomplete="tel" maxlength="20"</code>', 'Wajib. Pemisah dibuang; awalan <code>+62</code>/<code>62</code> → <code>08</code>; valid bila <code>^08\\d{8,12}$</code> (10–14 digit).', '“Nomor WhatsApp wajib diisi.” · “…hanya boleh berisi angka.” · “…harus diawali 08.” · “…harus 10–14 digit.”'],
  ['Tanggal acara', '<code>name="tanggal" type="date" autocomplete="off" min="{hari ini lokal}"</code>', 'Wajib. Format <code>YYYY-MM-DD</code>; tidak boleh sebelum hari ini (tanggal lokal perangkat, bukan UTC).', '“Tanggal acara wajib diisi.” · “Format tanggal acara tidak dikenali.” · “Tanggal acara tidak boleh sebelum hari ini.”'],
  ['Kota asal', '<code>name="kota" type="text" autocomplete="address-level2" maxlength="60"</code>', 'Wajib. Trim; 2–60 karakter.', '“Kota asal wajib diisi.” · “Kota asal minimal 2 karakter.” · “Kota asal maksimal 60 karakter.”'],
  ['Tahu Diamengundang dari mana?', '<code>name="sumber" &lt;select&gt;</code> — opsi: Rekomendasi teman, Instagram, TikTok, Undangan teman, Vendor partner, Lainnya', 'Wajib. Harus salah satu dari 6 opsi (nilai: <code>teman</code>, <code>instagram</code>, <code>tiktok</code>, <code>undangan-teman</code>, <code>vendor</code>, <code>lainnya</code>).', '“Pilih salah satu sumber terlebih dahulu.” · “Pilihan sumber tidak dikenali.”'],
  ['Sumber lainnya', '<code>name="lainnya" type="text" autocomplete="off" maxlength="80"</code>', 'Hanya tampil dan wajib bila <code>sumber = "lainnya"</code>; 2–80 karakter. Saat tersembunyi: <code>hidden</code>, error dibersihkan, nilai diabaikan.', '“Sumber lainnya wajib diisi.” · “Sumber lainnya minimal 2 karakter.” · “Sumber lainnya maksimal 80 karakter.”'],
  ['Honeypot', '<code>name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true"</code>', 'Tersembunyi visual (clip 1×1 px), tidak wajib, tidak bisa difokus. Terisi → submit diblokir diam-diam (lihat kartu honeypot).', '— (tidak ada pesan; bot melihat sukses palsu)'],
]

const ANAT_PHONE = [
  ['0812 3456 7890', '081234567890', 'Valid', 'ok'],
  ['0812-3456-7890', '081234567890', 'Valid', 'ok'],
  ['6281234567890', '081234567890', 'Valid — dikonversi dari 62 + catatan kecil', 'ok'],
  ['+62 812-3456-7890', '081234567890', 'Valid — dikonversi dari +62 + catatan kecil', 'ok'],
  ['81234567890', '81234567890', 'Error: “Nomor WhatsApp harus diawali 08.”', 'err'],
  ['0812', '0812', 'Error: “Nomor WhatsApp harus 10–14 digit.”', 'err'],
  ['0812abc', '0812abc', 'Error: “Nomor WhatsApp hanya boleh berisi angka.”', 'err'],
  ['+81 80 1234 5678', '+818012345678', 'Error: “Nomor WhatsApp harus diawali 08.”', 'err'],
]

const ANAT_STATES = [
  ['Default', 'Belum disentuh', 'Placeholder contoh + teks bantuan; tidak ada error.', 'Tanpa <code>aria-invalid</code>; <code>aria-describedby</code> hanya ke hint.'],
  ['Fokus', 'Klik / Tab ke field', 'Border <code>#005EFF</code> + outline 2px offset 1px; label tetap terlihat di atas input.', 'Ring fokus biru; ikon chevron select tidak menangkap klik.'],
  ['Terisi', 'Blur setelah mengetik', 'Nilai tampil; nomor WhatsApp dinormalisasi. Bila dikonversi dari 62/+62 → catatan biru “Disesuaikan otomatis ke format 08: …”.', 'Catatan <code>aria-live="polite"</code>, ikut di <code>aria-describedby</code>.'],
  ['Error', 'Blur atau submit', 'Border + ikon + teks <code>#B42318</code> 13px/600 di bawah field. Submit gagal → ringkasan <code>role="alert"</code> di atas form berisi tautan ke tiap field.', '<code>aria-invalid="true"</code>; <code>aria-describedby</code> + id error; fokus pindah ke field tidak valid pertama (Nama).'],
  ['“Lainnya” terbuka', 'Select = Lainnya', 'Field “Sumber lainnya” muncul (atribut <code>hidden</code> dilepas) dan menjadi wajib. Ganti ke opsi lain → tersembunyi lagi, error dibersihkan.', 'Nilai diabaikan saat tersembunyi; fokus tetap di select saat reveal.'],
  ['Mengirim', 'Submit valid', 'Tombol <code>disabled</code>, spinner berputar, label “Mengirim…”, <code>aria-busy="true"</code> di form. Klik ganda diabaikan. (Wireframe: jeda palsu 900 ms.)', 'Field tidak dikunci; data tetap di DOM.'],
  ['Error server', 'Respons gagal / jaringan', 'Banner <code>role="alert"</code> di atas field: “Data belum terkirim. Coba lagi sebentar lagi.” + “Isianmu masih tersimpan di form ini.” + tombol “Coba lagi”.', 'Fokus pindah ke banner; “Coba lagi” mengulang submit dengan data yang sama; <code>lead_form_submit</code> tidak dikirim.'],
  ['Sukses', 'Respons sukses', 'Form diganti panel sukses: ikon centang, teks PRD persis (“…menghubungi Anda melalui WhatsApp.”), ringkasan data, tombol “Kirim data lain”.', 'Panel <code>role="status"</code> + <code>tabindex="-1"</code> difokuskan; “Kirim data lain” mereset form dan fokus ke Nama.'],
  ['Honeypot terisi', 'Bot mengisi field website', 'Diblokir diam-diam: panel sukses palsu tampil tanpa request, tanpa loading, tanpa event analytics. Server wajib memeriksa ulang.', 'Tidak ada pesan error yang memberi tahu bot.'],
]

function anatSpecimen(label, html, cls = '') {
  return `<div class="anat-specimen${cls ? ' ' + cls : ''}"><div class="anat-specimen-box">${html}</div><em>${label}</em></div>`
}

function anatomyHTML() {
  const bands = ANAT_BANDS.map(([n, s], i) => {
    const cls = s.includes('baru') ? ' is-new' : s.includes('muted') ? ' is-muted' : s.includes('cek') ? ' is-flip' : ''
    return `${i ? '<span class="anat-arrow" aria-hidden="true">→</span>' : ''}<span class="anat-band${cls}"><b>${n}</b><small>${s}</small></span>`
  }).join('')
  const fieldRows = ANAT_FIELDS.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')
  const phoneRows = ANAT_PHONE.map(r => `<tr><td><code>${esc(r[0])}</code></td><td><code>${esc(r[1])}</code></td><td><span class="anat-tag ${r[3]}">${r[3] === 'ok' ? 'valid' : 'error'}</span> ${esc(r[2].replace(/^Valid — /, '').replace(/^Error: /, ''))}</td></tr>`).join('')
  const stateRows = ANAT_STATES.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')

  return `<div class="anat">
    <p class="anat-kicker">Frame D · Anatomi &amp; spesifikasi</p>
    <h3 class="anat-h">Form lead — field, validasi, state, analytics &amp; tanggung jawab backend</h3>
    <p class="anat-sub">Section <code>#form-lead</code> adalah pita muted <code>#F8FAFC</code> setelah FAQ (putih) dan sebelum footer (putih). Semua CTA halaman mengarah ke sini. Wireframe ini memakai token halaman (Plus Jakarta Sans 400–800, primary <code>#005EFF</code>, heading <code>#111318</code>, border <code>#E5E7EB</code>, radius input/tombol 12px, easing <code>cubic-bezier(.22,.61,.36,1)</code>). Tidak ada gradient dekoratif, glassmorphism, ornamen, CAPTCHA, atau checkbox persetujuan.</p>
    <div class="anat-heights" data-heights><b>Tinggi section terukur (DOM):</b> <span>—</span></div>

    <div class="anat-warn">
      <b>Kontrak PRD — jangan diubah saat implementasi</b>
      <ul>
        <li><b>Field persis §6.1:</b> Nama, Nomor WhatsApp, Tanggal acara, Kota asal, Tahu Diamengundang dari mana?, Sumber lainnya (wajib bila “Lainnya”). Jangan menambah email, pilihan produk, atau field lain di luar PRD.</li>
        <li><b>Pesan sukses persis:</b> <span class="anat-quote is-exact" style="display:inline;padding:2px 6px">${COPY.success}</span> — kata <b>“Anda”</b> dipertahankan walau seluruh copy lain memakai “kamu”.</li>
        <li><b>Tanpa CAPTCHA</b> (MVP) dan <b>tanpa checkbox persetujuan</b>; cukup satu baris info bahwa admin menghubungi lewat WhatsApp (PRD §10).</li>
        <li><b>Honeypot + rate limit</b> di endpoint lead; validasi di frontend <i>dan</i> server (PRD §6.1, §10).</li>
        <li><b>Lead disimpan sebelum request StarSender</b>; kunci API StarSender hanya di env server, tidak pernah di frontend/CMS (PRD §6.2, §9.7).</li>
      </ul>
    </div>

    <h4 class="anat-h4">Urutan pita di landing <small>form lead memakai pita muted agar FAQ (putih) dan footer (putih) tetap berselang-seling</small></h4>
    <div class="anat-bands">${bands}</div>

    <div class="anat-grid2">
      <div class="anat-card">
        <h4>Copy usulan <span class="anat-tag new">usulan</span></h4>
        <div class="anat-quote"><b>Eyebrow</b><p>${esc(COPY.eyebrow)}</p></div>
        <div class="anat-quote"><b>H2</b><p>${esc(COPY.h2)}</p></div>
        <div class="anat-quote"><b>Lead</b><p>${esc(COPY.lead)}</p></div>
        <div class="anat-quote"><b>Tombol utama</b><p>${esc(COPY.submit)} → saat mengirim: “${esc(COPY.sending)}” · tombol sekunder di panel sukses: “${esc(COPY.successAgain)}”</p></div>
        <div class="anat-quote"><b>Baris info (pengganti checkbox)</b><p>${esc(COPY.info)}</p></div>
        <div class="anat-quote"><b>Poin jaminan (Varian A)</b><p>${POINTS.map(p => esc(p.title) + ' — ' + esc(p.desc)).join('<br>')}</p></div>
        <div class="anat-quote"><b>Poin kompak (Varian B)</b><p>${POINTS_SHORT.map(esc).join(' · ')}</p></div>
        <div class="anat-quote"><b>Linimasa — ${esc(COPY.stepsTitle)}</b><p>${STEPS.map(s => s.n + '. ' + esc(s.title) + ' — ' + esc(s.desc)).join('<br>')}</p></div>
        <ol class="anat-steps">
          <li><span><strong>Klaim hanya dari fakta yang sudah disetujui:</strong> “5–10 menit setelah pembayaran” dan “revisi sepuasnya sampai hari acara” berasal dari jawaban FAQ seed; “admin menghubungi lewat WhatsApp” dari PRD §4.1/§6.2.</span></li>
          <li><span><strong>Tidak ada angka karangan</strong> (jumlah klien, rating, diskon) dan tidak ada “tanpa batas” untuk galeri.</span></li>
          <li><span><strong>Nada:</strong> “kamu” di seluruh section, kecuali pesan sukses PRD yang memakai “Anda”.</span></li>
        </ol>
      </div>
      <div class="anat-card">
        <h4>Dua varian — perbedaan inti</h4>
        <div class="anat-vs">
          <div><span class="anat-tag new">A · rekomendasi</span><b>Dua kolom: argumen di kiri, form di kanan</b><p>Kiri (688px di 1440): eyebrow, h2 48px, lead, 3 poin jaminan berikon, dan linimasa 3 langkah. Kanan: kartu form putih 560px; Nama + WhatsApp dan Tanggal + Kota berpasangan 2 kolom (kartu ≥ 480px), select & “Lainnya” penuh. Di 1024 kolom kiri ±486px dan kartu ±442px (field 1 kolom). Di &lt;900: heading singkat → form → poin &amp; linimasa.</p></div>
          <div><span class="anat-tag req">B · alternatif</span><b>Satu kartu di tengah</b><p>Heading rata tengah di atas, kartu form 640px di tengah (padding 36px, radius 24px), 3 poin jaminan kompak (ikon + satu baris) di dalam kartu tepat di bawah tombol, linimasa 3 kolom di bawah kartu. Lebih fokus dan pendek secara vertikal.</p></div>
        </div>
        <p class="anat-note"><b>Kenapa A direkomendasikan:</b> section ini adalah tujuan semua CTA, jadi form perlu terlihat langsung di kanan tanpa scroll sambil argumen kepercayaan (cepat jadi, revisi, dibalas admin) tetap terbaca di layar yang sama. Di mobile urutan dibalik: form naik lebih dulu setelah heading singkat agar cepat dijangkau, poin jaminan menyusul di bawah.</p>
      </div>
    </div>

    <h4 class="anat-h4">Ukuran per breakpoint <small>desktop ≥1280 (frame 1440) · tablet 900–1279 (frame 1024) · mobile &lt;900 (frame 390; diuji 320–390); layout memakai container query pada lebar section</small></h4>
    <div class="anat-table-wrap"><table class="anat-table">
      <colgroup><col style="width:17%"><col style="width:28%"><col style="width:27.5%"><col style="width:27.5%"></colgroup>
      <thead><tr><th>Properti</th><th>Desktop 1440</th><th>Tablet 1024</th><th>Mobile 390</th></tr></thead>
      <tbody>
        <tr><td>Section</td><td>Latar <code>#F8FAFC</code> · padding-y 128px · konten 1312px (<code>--pad: 64px</code>)</td><td>padding-y 96px · konten 960px (<code>--pad: 32px</code>)</td><td>padding-y 80px · konten 350px (<code>--pad: 20px</code>; ≤359px jadi 16px)</td></tr>
        <tr><td>Varian A · grid</td><td>2 kolom <code>1fr / 560px</code>, gap 64px; area: head + extra di kiri, form di kanan</td><td>2 kolom <code>1fr / 46%</code> (kiri ±486px, kartu ±442px), gap 32px</td><td>1 kolom: head → form (margin-top 24px) → extra (margin-top 28px)</td></tr>
        <tr><td>Heading</td><td>Eyebrow 14px/600 biru · h2 48px/800/1.12/-0.035em · lead 18px/1.65 maks. 47ch</td><td>h2 40,8px · lead 17,6px; margin-top lead 16px</td><td>h2 32px · lead 16px; margin-top lead 12px</td></tr>
        <tr><td>Varian B · kartu</td><td>Kartu <code>min(640px, 100%)</code> di tengah, margin-top 36px, padding 36px, radius 24px; head maks. 760px rata tengah</td><td>Kartu 640px, padding 32px, margin-top 32px</td><td>Kartu penuh, padding 20px (16px di ≤359px), radius 18px; head rata kiri</td></tr>
        <tr><td>Kartu form</td><td>Putih, border 1px <code>#E5E7EB</code>, radius 20px, padding 32px, bayangan <code>0 24px 48px -42px rgba(17,19,24,.4)</code></td><td>Padding 24px, radius 18px</td><td>Padding 20px, radius 18px</td></tr>
        <tr><td>Field</td><td>Tinggi 48px · padding 0 14px · radius 12px · font 16px/500 · border 1,5px <code>#8492A6</code> · label 14px/600 di atas · gap baris 16px. Kartu ≥ 480px: 2 kolom (Nama | WhatsApp, Tanggal | Kota)</td><td>1 kolom; label &amp; font sama</td><td>1 kolom; tinggi 48px, font 16px (mencegah zoom iOS)</td></tr>
        <tr><td>Teks bantuan &amp; error</td><td>Hint 12,5px muted · catatan konversi 12,5px/600 <code>#004DD6</code> · error 13px/600 <code>#B42318</code> + ikon 15px</td><td>Sama</td><td>Sama; teks membungkus, tidak terpotong</td></tr>
        <tr><td>Tombol “Kirim data”</td><td>Lebar penuh kartu · tinggi 52px · radius 12px · font 16px/600 · ikon panah 18px · primary <code>#005EFF</code> (hover <code>#004DD6</code>)</td><td>Tinggi 52px</td><td>Tinggi 52px, lebar penuh</td></tr>
        <tr><td>Poin jaminan</td><td>A: 3 baris, ikon 40px dalam kotak tint radius 10px, judul 15,5px/700, desk 14px. B: 3 kolom kompak di dalam kartu, ikon 28px, teks 12,5px/600</td><td>A: ikon 36px, judul 15px. B: tetap 3 kolom kompak</td><td>A: 3 baris penuh. B: 1 kolom baris ikon + teks 13px</td></tr>
        <tr><td>Linimasa</td><td>A: 3 kolom di kolom kiri, nomor 28px, judul 14px/700, desk 13px muted. B: 3 kolom di bawah kartu, maks. 780px, judul rata tengah</td><td>A: daftar vertikal (nomor di kiri). B: tetap 3 kolom</td><td>A &amp; B: daftar vertikal</td></tr>
      </tbody>
    </table></div>

    <h4 class="anat-h4">Field — tipe, atribut HTML &amp; aturan validasi <small>urutan error pertama = urutan field; semua kontrol memakai <code>&lt;label for&gt;</code>, <code>required</code>, <code>aria-required="true"</code></small></h4>
    <div class="anat-table-wrap"><table class="anat-table">
      <colgroup><col style="width:13%"><col style="width:27%"><col style="width:29%"><col style="width:31%"></colgroup>
      <thead><tr><th>Field</th><th>Atribut</th><th>Aturan validasi</th><th>Pesan error (usulan)</th></tr></thead>
      <tbody>${fieldRows}</tbody>
    </table></div>

    <div class="anat-grid2">
      <div class="anat-card">
        <h4>Keputusan normalisasi nomor WhatsApp <span class="anat-tag new">dipilih</span></h4>
        <p class="anat-note" style="margin-top:0">Saat blur dan sebelum validasi submit: buang spasi, <code>-</code>, <code>.</code>, <code>(</code>, <code>)</code>. Bila hasilnya diawali <code>+62</code> atau <code>62</code>, <b>konversi otomatis ke <code>08</code></b> dan tulis ulang nilai input, lalu tampilkan catatan kecil di bawah field. Nomor yang setelah konversi tetap tidak diawali <code>08</code> ditolak. Alasan: pengguna Indonesia sering menyalin nomor dari kontak dalam format <code>+62</code>/<code>62</code>; menolaknya hanya menambah friksi tanpa manfaat keamanan. Aturan yang sama wajib diterapkan ulang di server.</p>
        <div class="anat-table-wrap" style="margin-top:12px"><table class="anat-table">
          <colgroup><col style="width:28%"><col style="width:24%"><col style="width:48%"></colgroup>
          <thead><tr><th>Diketik pengguna</th><th>Nilai setelah blur</th><th>Hasil</th></tr></thead>
          <tbody>${phoneRows}</tbody>
        </table></div>
        <p class="anat-arrow-note">Keputusan alternatif yang tidak dipilih: menolak semua awalan <code>+62</code>/<code>62</code> dengan pesan “harus diawali 08”. Bisa diganti bila pemilik produk lebih suka aturan ketat PRD tanpa konversi.</p>
      </div>
      <div class="anat-card">
        <h4>Honeypot, keamanan &amp; analytics</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Honeypot:</strong> input teks <code>name="website"</code> di dalam wrapper <code>aria-hidden="true"</code>, <code>tabindex="-1"</code>, <code>autocomplete="off"</code>, disembunyikan dengan <code>clip-path: inset(50%)</code> (bukan <code>display:none</code>). Tidak pernah difokus atau diumumkan pembaca layar.</span></li>
          <li><b>2</b><span><strong>Bila terisi:</strong> submit diblokir diam-diam — wireframe menampilkan panel sukses palsu tanpa jeda, tanpa request, tanpa <code>lead_form_start</code>/<code>lead_form_submit</code>. Di produksi server tetap wajib menolak (atau membuang) request dengan <code>website</code> tidak kosong, plus rate limit per IP di endpoint lead.</span></li>
          <li><b>3</b><span><strong><code>lead_form_start</code></strong> — dipicu sekali per instance form pada <code>input</code>/<code>change</code> pertama di field mana pun (bukan honeypot). Parameter usulan: <code>{ form_variant, frame }</code>.</span></li>
          <li><b>4</b><span><strong><code>lead_form_submit</code></strong> — hanya setelah respons sukses dari server. Tidak dikirim saat validasi gagal, error server, atau honeypot. Parameter usulan: <code>{ form_variant, frame, sumber }</code>.</span></li>
          <li><b>5</b><span><strong>GA4 + Meta Pixel:</strong> <code>gtag('event', nama, params)</code> dan <code>fbq('trackCustom', nama, params)</code>; keduanya dibungkus guard sehingga tidak melempar error bila tidak terpasang. <code>lead_cta_click</code> tetap milik CTA yang menuju <code>#form-lead</code> (navbar, hero, FAQ, Bukutamu, popup), bukan komponen form.</span></li>
          <li><b>6</b><span><strong>Privasi:</strong> tanpa checkbox persetujuan; data hanya untuk dihubungi via WhatsApp. Lead disimpan sampai admin menghapus manual; halaman Kebijakan Privasi ditautkan dari footer (PRD §10).</span></li>
        </ul>
        <h4 style="margin-top:16px">Log event wireframe (live)</h4>
        <ol class="anat-eventlog" data-eventlog aria-live="polite"><li class="is-empty">Belum ada event. Mulai isi field di Frame A, B, atau C.</li></ol>
      </div>
    </div>

    <h4 class="anat-h4">State form <small>semua state di bawah punya spesimen 1:1 di tombol “Tampilkan semua state”</small></h4>
    <div class="anat-table-wrap"><table class="anat-table">
      <colgroup><col style="width:12%"><col style="width:14%"><col style="width:40%"><col style="width:34%"></colgroup>
      <thead><tr><th>State</th><th>Pemicu</th><th>Tampilan</th><th>Fokus &amp; ARIA</th></tr></thead>
      <tbody>${stateRows}</tbody>
    </table></div>

    <h4 class="anat-h4">Yang wajib dilakukan backend — PRD §6.2 <small>belum ada endpoint/Laravel di repo; ini urutan kontrak yang harus dipenuhi</small></h4>
    <div class="anat-flow">
      <div><b>1 · Validasi server</b>Aturan sama dengan tabel field + cek honeypot + rate limit endpoint lead. Tolak dengan 422 berisi error per field; jangan percaya normalisasi klien.</div>
      <div class="is-key"><b>2 · Simpan lead dulu</b>INSERT ke tabel <code>leads</code> (nama, whatsapp, tanggal_acara, kota, sumber, sumber_lainnya, status <code>baru</code>, waktu submit) <b>sebelum</b> request StarSender.</div>
      <div><b>3 · Kirim via StarSender</b>Pesan pelanggan (template PRD §6.2) + notifikasi admin (nama, WA, tanggal, kota, sumber, waktu submit). API key hanya di env server; queue direkomendasikan.</div>
      <div class="is-ok"><b>4 · Respons &amp; kegagalan</b>Lead tersimpan → 2xx → frontend tampil sukses + <code>lead_form_submit</code>. StarSender gagal → lead tetap tersimpan, status <code>gagal kirim</code>, alasan disimpan per pesan di <code>lead_message_logs</code>, admin kirim ulang dari CMS.</div>
    </div>
    <p class="anat-note"><b>Error server di frontend</b> (“Data belum terkirim. Coba lagi sebentar lagi.”) dipakai ketika lead <i>gagal diproses server</i> (5xx, timeout, jaringan putus, atau 422 tak terduga) — bukan ketika StarSender gagal setelah lead tersimpan. Pada kasus StarSender gagal, pengunjung tetap melihat pesan sukses dan admin menindaklanjuti lewat CMS.</p>

    <div class="anat-grid2">
      <div class="anat-card">
        <h4>Aksesibilitas &amp; keyboard</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Form nyata:</strong> <code>&lt;form novalidate&gt;</code> (validasi bawaan browser dimatikan agar pesan Indonesia &amp; ringkasan error konsisten), tiap kontrol punya <code>&lt;label for&gt;</code> yang selalu terlihat, <code>required</code> + <code>aria-required="true"</code>, <code>autocomplete</code> <code>name</code>/<code>tel</code>/<code>address-level2</code>.</span></li>
          <li><b>2</b><span><strong>Urutan Tab:</strong> Nama → WhatsApp → Tanggal acara → Kota asal → Sumber → (Sumber lainnya bila muncul) → Kirim data → (setelah sukses) Kirim data lain. Honeypot tidak pernah masuk urutan Tab. Enter di field mengirim form.</span></li>
          <li><b>3</b><span><strong>Validasi:</strong> blur + submit; field yang belum disentuh tidak divalidasi per ketikan. Setelah error muncul atau ringkasan tampil, pesan mengikuti ketikan secara live. Ringkasan error <code>role="alert"</code> + tautan yang memindahkan fokus ke field; field pertama tidak valid otomatis difokuskan.</span></li>
          <li><b>4</b><span><strong>Fokus terkelola:</strong> submit gagal → field tidak valid pertama; error server → banner <code>role="alert"</code>; sukses → panel <code>role="status"</code>; “Kirim data lain” → Nama. Fokus terlihat 2px <code>#005EFF</code> di semua kontrol, tautan, dan tombol.</span></li>
          <li><b>5</b><span><strong>Kontras (AA):</strong> error <code>#B42318</code> di <code>#FEF3F2</code> ≈ 6,0:1 · teks error di putih ≈ 6,6:1 · border field <code>#8492A6</code> di putih ≈ 3,2:1 (komponen UI) · hint muted di putih 4,8:1 · putih di <code>#005EFF</code> 5,2:1 · heading 18,6:1.</span></li>
          <li><b>6</b><span><strong>Reduced motion:</strong> transisi, putaran spinner, dan animasi masuk ikon sukses/banner dimatikan; state akhir langsung tampil. Diuji via tombol pratinjau (<code>body.rm</code>) dan <code>prefers-reduced-motion</code>.</span></li>
        </ul>
      </div>
      <div class="anat-card">
        <h4>Kontrol wireframe, URL, pertanyaan terbuka &amp; yang belum terverifikasi</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Varian A / B</strong> — merender ulang Frame A–C (form kembali ke state awal). <strong>Simulasi hasil: Sukses / Error server</strong> — menentukan respons submit berikutnya. <strong>Pratinjau reduced-motion</strong> — setara <code>prefers-reduced-motion: reduce</code>. <strong>Tampilkan semua state</strong> — membuka Frame E.</span></li>
          <li><b>2</b><span><strong>URL:</strong> <code>?variant=a|b</code>, <code>?simulate=error</code>, <code>?rm=1</code>, <code>?states=1</code>, <code>?frame=mobile&amp;w=360&amp;variant=a|b</code> (pratinjau mobile lebar asli 280–899px, tanpa chrome &amp; tanpa skala).</span></li>
          <li><b>3</b><span><strong>Pertanyaan terbuka:</strong> (a) apakah <code>+62</code>/<code>62</code> boleh dikonversi otomatis (dipilih di wireframe) atau harus ditolak? (b) perlukah field opsional “tanggal belum tahu” — tidak ditambahkan karena di luar PRD §6.1? (c) setelah sukses, perlukah tautan tambahan ke katalog <code>/tema</code>? (d) apakah copy h2/lead/poin jaminan disetujui sebagai copy final atau dikelola CMS? (e) nilai parameter analytics final dan apakah <code>sumber</code> dikirim sebagai label atau kode?</span></li>
          <li><b>4</b><span><strong>Belum terverifikasi:</strong> pengiriman nyata ke Laravel/StarSender (endpoint belum ada), rate limit server, efektivitas honeypot terhadap bot nyata, perilaku pembaca layar nyata (NVDA/VoiceOver), dan format tampilan input <code>type="date"</code> di berbagai browser/perangkat.</span></li>
        </ul>
      </div>
    </div>
  </div>`
}

/* ---------- Frame E: galeri semua state (spesimen statis 1:1) ---------- */
function statesHTML() {
  const f = (uid, key, o = {}) => fieldHTML(FIELDS.find(x => x.key === key), Object.assign({ uid }, o))
  const mini = inner => `<div class="anat-mini"><div class="lf-fields">${inner}</div></div>`
  const sample = { nama: 'Rani', whatsapp: '081234567890', tanggal: '2027-01-16', kota: 'Bandung', sumber: 'instagram', lainnya: '' }
  const errs = { nama: MSG.namaRequired, whatsapp: MSG.waPrefix, tanggal: MSG.tglPast, kota: MSG.kotaRequired, sumber: MSG.sumberRequired }
  const loadingBtn = `<p class="lf-info">${svg('chat', 1.9)}<span>${COPY.info}</span></p>
    <button class="lf-submit is-loading" type="button" disabled><span class="lf-spinner" aria-hidden="true"></span><span>${COPY.sending}</span>${svg('arrow', 2.2, 'lf-submit-ico')}</button>`
  const done = successHTML('sp9', sample)
  return `<div class="anat lf-states">
    <p class="anat-kicker">Frame E · Semua state</p>
    <h3 class="anat-h">State field, tombol, error &amp; sukses — spesimen 1:1</h3>
    <p class="anat-sub">Spesimen statis untuk perbandingan visual. Form yang bisa diisi ada di Frame A–C; kontrol “Simulasi hasil” di atas menentukan respons submit berikutnya. Label dan pesan di bawah ini adalah teks asli yang dipakai form.</p>
    <h4 class="anat-h4">Field &amp; select</h4>
    <div class="anat-spec-grid is-3">
      ${anatSpecimen('<b>Default</b> — belum disentuh: placeholder + hint, tanpa error', mini(f('sp1', 'nama') + f('sp1', 'whatsapp')))}
      ${anatSpecimen('<b>Fokus</b> — border #005EFF + outline 2px offset 1px', mini(f('sp2', 'nama', { value: 'Rani', focus: true })))}
      ${anatSpecimen('<b>Terisi + konversi</b> — 62/+62 → 08 dan catatan kecil <code>aria-live</code>', mini(f('sp3', 'nama', { value: 'Rani' }) + f('sp3', 'whatsapp', { value: '081234567890', note: MSG.waConverted + '081234567890' })))}
      ${anatSpecimen('<b>Error awalan</b> — “812…” ditolak: harus diawali 08', mini(f('sp4', 'whatsapp', { value: '81234567890', error: MSG.waPrefix })))}
      ${anatSpecimen('<b>Error tanggal</b> — tanggal sebelum hari ini ditolak', mini(f('sp5', 'tanggal', { value: '2020-01-01', error: MSG.tglPast })))}
      ${anatSpecimen('<b>“Lainnya” terbuka</b> — field Sumber lainnya muncul dan jadi wajib', mini(f('sp6', 'sumber', { value: 'lainnya' }) + f('sp6', 'lainnya', { reveal: true })))}
    </div>
    <h4 class="anat-h4">Ringkasan error saat submit gagal</h4>
    <div class="anat-spec-grid">
      ${anatSpecimen('<b>Ringkasan error</b> <code>role="alert"</code> di atas form + tautan ke tiap field; fokus pindah ke field tidak valid pertama (Nama). Lima error untuk submit kosong: Nama, Nomor WhatsApp, Tanggal acara, Kota asal, sumber. Di bawahnya field menampilkan border, ikon, dan teks error yang sama.', `<div class="anat-mini">${summaryHTML('sp10', errs)}<div class="lf-fields">${f('sp10', 'nama', { error: MSG.namaRequired })}${f('sp10', 'whatsapp', { value: '81234567890', error: MSG.waPrefix })}${f('sp10', 'tanggal', { value: '2020-01-01', error: MSG.tglPast })}${f('sp10', 'kota', { error: MSG.kotaRequired })}${f('sp10', 'sumber', { error: MSG.sumberRequired })}</div></div>`, 'is-wide')}
    </div>
    <h4 class="anat-h4">Tombol, error server &amp; sukses</h4>
    <div class="anat-spec-grid is-3">
      ${anatSpecimen('<b>Mengirim…</b> — tombol disabled + spinner + <code>aria-busy="true"</code>', `<div class="anat-mini">${loadingBtn}</div>`)}
      ${anatSpecimen('<b>Error server</b> — banner <code>role="alert"</code> + “Coba lagi”; isian tetap utuh', `<div class="anat-mini">${bannerHTML('sp8')}${f('sp8', 'nama', { value: 'Rani' })}</div>`)}
      ${anatSpecimen('<b>Sukses</b> — form diganti panel <code>role="status"</code>; teks PRD persis + ringkasan data + “Kirim data lain”', `<div class="anat-mini">${done}</div>`)}
    </div>
    <p class="anat-note"><b>Honeypot terisi:</b> tidak punya tampilan berbeda — bot melihat panel sukses yang sama seperti di atas, tetapi tidak ada request yang dikirim dan tidak ada event analytics yang dicatat (lihat log event di Frame D).</p>
  </div>`
}
