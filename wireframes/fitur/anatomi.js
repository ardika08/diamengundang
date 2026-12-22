/* Frame D — anatomi, state, motion, pemetaan CMS, dan perilaku jumlah fitur (statis, skala 1:1 desktop). */
function anatomyHTML(list, st) {
  const v = st.variant === 'b' ? 'B' : 'A'
  const blk = (c, r, t, s, cls = '') => `<div class="ag-b ${cls}" style="grid-column:span ${c};grid-row:span ${r}"><b>${t}</b><span>${s}</span></div>`
  const gridSpec = `<div class="ag">${blk(7, 2, 'RSVP &amp; Ucapan', '7 kol × 2 baris · mini-UI')}${blk(5, 2, 'Countdown Timer', '5 kol × 2 baris · mini-UI')}${blk(6, 2, 'QR Check-in', '6 kol × 2 baris · mini-UI')}${blk(3, 1, 'Tile ikon', '3 × 1')}${blk(3, 1, 'Tile ikon', '3 × 1')}${blk(3, 1, 'Tile ikon', '3 × 1')}${blk(3, 1, 'Tile ikon', '3 × 1')}${blk(4, 1, 'Tile ikon', '4 × 1')}${blk(4, 1, 'Tile ikon', '4 × 1')}${blk(4, 1, 'Tile ikon', '4 × 1')}</div>`

  const states = `<div class="anat-demo">
    <div class="st"><div class="tile tile-S"><span class="t-ico">${svg('music')}</span><h3>Default</h3><p>Latar putih, border 1px #E5E7EB, radius 16px, tanpa shadow.</p></div><span class="st-cap">Default · tile ikon</span></div>
    <div class="st"><div class="tile tile-S is-hover"><span class="t-ico">${svg('images')}</span><h3>Hover</h3><p>Naik 2px, border #CBD5E1, shadow sangat halus (hanya pointer halus).</p></div><span class="st-cap">:hover · 220ms</span></div>
    <div class="st"><div class="vb-item is-active"><h3><button type="button" class="vb-tab is-focus" tabindex="-1" aria-selected="true"><span class="vb-num">02</span><span class="vb-ico">${svg('calendar')}</span><span class="vb-tt"><span class="vb-title">Fokus keyboard</span><span class="vb-desc">Ring 2px #005EFF, offset 2px; panah atas/bawah memindah tab.</span></span><span class="vb-arrow">${svg('arrow', 2)}</span></button></h3></div><span class="st-cap">Varian B · :focus-visible</span></div>
    <div class="st"><div class="vb-item"><h3><button type="button" class="vb-tab is-focus-off" tabindex="-1"><span class="vb-num">03</span><span class="vb-ico">${svg('pin')}</span><span class="vb-tt"><span class="vb-title">Jeda / reduced motion</span><span class="vb-desc">Semua animasi mati; RSVP di keadaan akhir (Hadir 129, 3 ucapan), countdown diam.</span></span></button></h3></div><span class="st-cap">Varian B · item non-aktif</span></div>
  </div>`

  const motion = [
    ['Entrance tile', 'fade-up 14px → 0, opacity 0 → 1', '560ms, --ease, stagger 55ms (maks 8 langkah)', 'Sekali saat section masuk viewport (IntersectionObserver); hanya transform/opacity.'],
    ['RSVP &amp; Ucapan', 'track ucapan bergeser 38px + angka hadir 128 → 129 → 130 (bump 3px)', '560ms geser · 420ms bump · siklus 3,4 dtk', 'Hanya saat section terlihat; berhenti saat jeda/reduced motion; RM = keadaan akhir (130, Rani/Dewi/Fajar).'],
    ['Countdown Timer', 'digit detik berganti + flip halus 3px/opacity', 'update 1 dtk · flip 360ms', 'Hanya saat terlihat; angka tetap saat jeda/RM (dihitung sekali).'],
    ['QR Check-in', 'garis scan turun-naik → QR meredup → centang membesar → nama tamu masuk; nama berganti tiap putaran', '4,4 dtk, infinite, --ease', 'paused sampai section terlihat; jeda membekukan; RM = keadaan akhir (centang + nama tercatat).'],
    ['Musik (Varian B)', '9 bar equalizer: scaleY(.4) → 1', '1,25–1,9 dtk per bar, infinite', 'Hanya di pratinjau aktif saat terlihat; mati saat jeda/RM.'],
    ['Hover tile', 'translateY(-2px), border #CBD5E1, shadow halus', '220ms', 'Hanya (hover:hover) and (pointer:fine); bukan di layar sentuh.'],
    ['Varian B tab / akordeon', 'latar + border 200ms, deskripsi fade 300ms, panah geser 4px, plus rotate 45° (240ms)', '200–300ms', 'Hanya warna/opacity/transform; tinggi panel mengikuti isi (tanpa animasi tinggi).'],
    ['Reduced motion', 'tidak ada animasi/transisi berjalan', '—', 'Toggle chrome, prefers-reduced-motion, atau ?rm=1. Tanpa kelas .js-motion, tile langsung tampil (final) — aman bila JS gagal.'],
  ]
  const motionRows = motion.map(([a, b, c, d]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td><td>${d}</td></tr>`).join('')

  const cms = [
    ['ikon', 'Wajib', 'Nama ikon Lucide (whitelist kode, mis. <code>heart</code>, <code>calendar-clock</code>, <code>map-pin</code>). Ikon tak dikenal → ikon fallback netral, bukan emoji.'],
    ['judul', 'Wajib', 'Menjadi <code>&lt;h3&gt;</code> di dalam tile / tombol daftar. Tetap dipakai walau fitur punya mini-UI.'],
    ['deskripsi', 'Wajib', 'Teks pendek 1–2 baris (disarankan ≤ 70 karakter). Di tile ikon tampil penuh; di Varian B tampil saat item aktif.'],
    ['urutan', 'Wajib', 'Urutan CMS. Fitur dengan kunci mini-UI dikenal (maks 3) diangkat ke slot besar sesuai urutannya; sisanya mengikuti urutan CMS.'],
    ['<code>fitur_key</code> <span class="anat-tag new">Usulan</span>', 'Opsional', 'Kunci stabil untuk mencocokkan mini-UI/pratinjau milik kode: <code>rsvp</code>, <code>countdown</code>, <code>qr</code> (mini-UI), <code>musik</code>, <code>galeri</code>, <code>love</code>, <code>gift</code>, <code>dresscode</code>, <code>wa</code>, <code>maps</code>, <code>live</code>, <code>bukutamu</code> (pratinjau Varian B). Kosong/tak dikenal → tile ikon + pratinjau generik.'],
  ]
  const cmsRows = cms.map(([f, t, d]) => `<tr><td><code>${f}</code></td><td><span class="anat-tag ${t === 'Wajib' ? 'req' : 'new'}">${t}</span></td><td>${d}</td></tr>`).join('')

  const planner = [
    ['4', '[RSVP 7×2 | Countdown 5×2] · [QR Check-in 12×2 horizontal] · [Maps 12×1 strip]', '5 baris', 'Tanpa lubang: QR Check-in melebar penuh (teks kiri, scan kanan), satu tile ikon menjadi strip.'],
    ['6', '[RSVP 7×2 | Countdown 5×2] · [QR 6×2 | Maps 6×1 + Musik 3×1 + Galeri 3×1]', '4 baris', 'Tiga tile ikon mengisi 6 kolom di kanan QR (1 lebar + 2 setengah).'],
    ['10', '[RSVP 7×2 | Countdown 5×2] · [QR 6×2 | Maps, Musik / Galeri, Love (3×1)] · [Gift 4 | Dresscode 4 | WA 4]', '5 baris', 'Default: 4 tile ikon di kanan QR, sisa 3 menjadi baris 3 kolom.'],
    ['12', '[RSVP 7×2 | Countdown 5×2] · [QR 6×2 | Maps, Musik / Galeri, Love] · [Gift 4 | Dresscode 4 | WA 4] · [Live 6 | Buku Tamu 6]', '6 baris', 'Sisa 5 tile ikon: 3 + 2 lebar.'],
    ['Lainnya', 'Tile mini-UI (0–3) diangkat ke slot besar; tile ikon dipaket 4 per baris; sisa 3 → 3×4 kol, sisa 2 → 2×6 kol, sisa 1 → strip 12 kol.', 'otomatis', '1–3 fitur: satu tile besar horizontal + tile ikon; 0 fitur: section tidak dirender; >12 fitur: tile ikon tambahan dengan aturan paket yang sama.'],
  ]
  const plannerRows = planner.map(([n, l, r, d]) => `<tr><td><b>${n} fitur</b></td><td>${l}</td><td>${r}</td><td>${d}</td></tr>`).join('')

  return `<div class="anat">
    <p class="anat-kicker">Anatomi · skala 1:1 desktop · Varian ${v} · ${st.count} fitur</p>
    <h3 class="anat-h">Bento yang tumbuh mengikuti jumlah fitur.</h3>
    <p class="anat-sub">Varian A (rekomendasi) memakai grid 12 kolom dengan tiga tile besar bermini-UI untuk fitur yang kuncinya dikenal kode, sisanya tile ikon. Tidak ada deret kartu seragam: ukuran tile, isi, dan ritmenya berbeda, tetapi setiap baris selalu penuh 12 kolom untuk jumlah fitur berapa pun.</p>
    <div class="anat-heights" data-heights></div>

    <div class="anat-grid2">
      <div class="anat-card"><h4>Grid desktop — 1312px konten (1440 − 2×64)</h4>${gridSpec}
        <ul class="anat-list">
          <li><b>1</b><span><strong>Kolom &amp; baris.</strong> 12 kolom <code>minmax(0,1fr)</code>; tinggi baris <b>164px</b>; gap <b>20px</b> (tablet 16px). Tile besar = 2 baris (348px).</span></li>
          <li><b>2</b><span><strong>Tile.</strong> Latar putih, border 1px <code>#E5E7EB</code>, radius 16px, padding 18px (besar 22/24px). Ikon 38px dalam chip 38px radius 10px, latar <code>#E8F0FF</code>, ikon <code>#005EFF</code>.</span></li>
          <li><b>3</b><span><strong>Tipe.</strong> H2 48 / 40,8 / 32px, 800, -0.035em; lead 18 / 17,6 / 16px; eyebrow 14px/600 <code>#005EFF</code>. H3 tile ikon 16px/700; H3 tile besar 19px/700; deskripsi 13,5px <code>#64748B</code> (kontras 4,76:1 di putih).</span></li>
          <li><b>4</b><span><strong>Section.</strong> Latar <code>#F8FAFC</code>, padding vertikal 128 / 96 / 80px, header → grid 36px (mobile 24px).</span></li>
        </ul>
      </div>
      <div class="anat-card"><h4>Varian B — daftar + pratinjau / akordeon</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Desktop.</strong> Dua kolom: daftar maks 720px (rata kiri header) + ponsel 340px (rata kanan konten), jarak antar kolom fleksibel. Baris daftar tinggi 60–84px; item aktif putih + border + shadow halus, deskripsi muncul, panah biru.</span></li>
          <li><b>2</b><span><strong>Ponsel.</strong> Bingkai 340×586px (layar 564px), radius 44/34px, border 1px <code>#111318</code>. Tablet: 300×540px, daftar kolom kiri menyempit.</span></li>
          <li><b>3</b><span><strong>Semantik.</strong> Desktop/tablet: <code>role="tablist"</code> vertikal, tiap <code>&lt;h3&gt;</code> berisi <code>role="tab"</code> (roving tabindex, <kbd>↑</kbd>/<kbd>↓</kbd>/<kbd>Home</kbd>/<kbd>End</kbd>, aktivasi mengikuti fokus), satu <code>role="tabpanel"</code> <code>tabindex="0"</code>. Mobile: tombol <code>aria-expanded</code> + <code>aria-controls</code>, panel <code>role="region"</code>, satu terbuka; <kbd>↑</kbd>/<kbd>↓</kbd> memindah fokus.</span></li>
          <li><b>4</b><span><strong>Pratinjau.</strong> Isi layar = potongan undangan (nama "Sekar &amp; Bima", tanggal) + komponen fitur. Semua dekoratif (<code>aria-hidden</code>); teks fitur tetap di deskripsi. Fitur tanpa pratinjau khusus memakai kartu generik.</span></li>
        </ul>
      </div>
    </div>

    <h4 class="anat-h4">State &amp; fokus</h4>
    ${states}

    <h4 class="anat-h4">Motion (hanya transform/opacity · satu easing <code>cubic-bezier(.22,.61,.36,1)</code>)</h4>
    <div class="anat-table-wrap"><table class="anat-table"><thead><tr><th>Elemen</th><th>Gerak</th><th>Durasi</th><th>Aturan</th></tr></thead><tbody>${motionRows}</tbody></table></div>

    <h4 class="anat-h4">Pemetaan data CMS → tile</h4>
    <div class="anat-table-wrap"><table class="anat-table"><thead><tr><th>Field</th><th>Status</th><th>Pemakaian di section</th></tr></thead><tbody>${cmsRows}</tbody></table></div>
    <p class="anat-note"><b>Kenapa butuh <code>fitur_key</code>?</b> CMS hanya menyimpan ikon, judul, deskripsi, dan urutan, sedangkan mini-UI (RSVP, Countdown, QR Check-in) dan pratinjau Varian B adalah kode. Kunci stabil memisahkan konten (CMS) dari visual (kode): admin bebas mengubah judul/deskripsi/urutan, dan bila kunci tidak dikenal section tetap utuh sebagai tile ikon. Ikon juga dipetakan lewat whitelist Lucide di kode. Header section (eyebrow, h2, lead) statis di kode seperti Testimoni &amp; Katalog.</p>

    <h4 class="anat-h4">Perilaku jumlah fitur (Varian A, desktop 12 kolom)</h4>
    <div class="anat-table-wrap"><table class="anat-table"><thead><tr><th>Jumlah</th><th>Susunan baris</th><th>Tinggi grid</th><th>Catatan</th></tr></thead><tbody>${plannerRows}</tbody></table></div>
    <p class="anat-note"><b>Mobile (&lt;768px).</b> Tile besar (RSVP, Countdown, QR Check-in) selalu selebar penuh satu kolom; tile ikon 2 kolom dengan tinggi mengikuti isi; bila jumlah tile ikon ganjil, tile terakhir menjadi strip selebar penuh. Tidak ada grid hole di 4, 6, 10, maupun 12 fitur. Nama tamu, nomor rekening, gedung, dan tanggal di semua pratinjau adalah placeholder buatan.</p>
  </div>`
}
