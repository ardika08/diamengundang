/* Frame D — anatomi section "Ulasan Google": ukuran, state, jumlah ulasan, sumber data, atribusi, CMS. */

const ANAT_BANDS = [
  ['Hero', 'putih'], ['Aktivitas', 'putih'], ['Testimoni', 'muted'], ['Katalog', 'putih'], ['Fitur', 'muted'],
  ['Bukutamu', 'putih'], ['Ulasan Google', 'muted baru'], ['FAQ', 'putih tukar'], ['Form lead', 'muted tukar'], ['Footer', 'cek'],
]

const ANAT_COUNTS = [
  ['3', 'Unggulan + 2 kartu → satu baris 2 kolom (sejajar).', 'Baris 1: R1, R3 + tile "Buka Google Maps" · Baris 2: R2 + tile "Tulis ulasan" + tile "Buka Google Maps". Tiap baris 3 item ×2 putaran (copy ≥ 1312px), 1 salinan loop <code>aria-hidden</code>.'],
  ['5', 'Unggulan + 4 kartu → dua baris 2 kolom penuh.', 'Baris 1: R1, R3, R5 (×2 putaran) · Baris 2: R2, R4 + tile "Tulis ulasan" (×2 putaran). Tile Maps tidak dipakai. Tidak ada kartu ulasan yang tampil dua kali penuh di layar 1312px. Di RM (tanpa animasi) tiap baris hanya menampilkan 3 item unik: R1, R3, R5 / R2, R4, tile Tulis ulasan.'],
  ['10', 'Unggulan + 9 kartu → 4 baris 2 kolom + kartu ke-10 melebar penuh (ganjil terakhir, teks maks. 68ch).', 'Baris 1: R1, R3, R5, R7, R9 · Baris 2: R2, R4, R6, R8, R10. Lima item per salinan (tanpa pengulangan di dalam salinan); hanya salinan kedua untuk loop yang <code>aria-hidden</code>.'],
]

const ANAT_FIELDS = [
  ['Places API · Place Details (server-side, Laravel)', '<code>rating</code>', 'Angka ringkasan (4,9) — Varian A & pil Varian B', 'Jangan hardcode; bulatkan 1 desimal, koma Indonesia'],
  ['', '<code>user_ratings_total</code>', '"dari 120+ ulasan" / "120+ ulasan"', 'Format "N+" hanya jika ≥ 100; selain itu "N"'],
  ['', '<code>reviews[]</code> (maks. 5 dari Google)', '<code>author_name</code>, <code>author_url</code>, <code>profile_photo_url</code>, <code>rating</code>, <code>relative_time_description</code>, <code>text</code>, <code>time</code>', 'Urutan dari Google; tanpa tag layanan (service kosong)'],
  ['', '<code>place_id</code> / <code>url</code>', 'Tautan "Lihat di Google Maps", "Baca ulasan", "Tulis ulasan"', '<code>writereview?placeid=…</code> untuk Tulis ulasan (konfirmasi)'],
  ['', 'API key', 'Disimpan di env server Laravel (mis. <code>GOOGLE_PLACES_API_KEY</code>)', 'Tidak pernah dikirim ke frontend/CMS; cache ±24 jam; <code>language=id</code>'],
  ['CMS kurasi (alternatif, maks. 10)', '<code>nama</code>, <code>kota</code>, <code>layanan</code>', 'Nama penulis, kota, tag "Undangan Website" / "Bukutamu Digital"', '<code>layanan</code> opsional; hanya dua nilai itu'],
  ['', '<code>rating</code>, <code>teks</code>, <code>waktu</code>', 'Bintang 1–5, isi ulasan (jangan diedit), waktu relatif / tanggal', 'Clamp visual boleh; teks lengkap lewat tautan'],
  ['', '<code>foto_url</code> (opsional)', 'Foto profil; kosong → avatar inisial', 'Inisial otomatis dari nama (maks. 2 huruf)'],
  ['', '<code>review_url</code> (wajib), <code>tampil</code>, <code>urutan</code>, <code>unggulan</code>', 'Tautan ke ulasan asli di Google Maps; kontrol tampil & kartu pull-quote', 'URL hanya http/https; tanpa URL asli item tidak dirender'],
]

function anatSpecimen(label, html, extra = '') {
  return `<div class="anat-specimen"><div class="anat-specimen-box${extra ? ' ' + extra : ''}">${html}</div><em>${label}</em></div>`
}

function anatomyHTML() {
  const bands = ANAT_BANDS.map(([n, s], i) => {
    const cls = s.includes('baru') ? ' is-new' : s.includes('tukar') ? ' is-flip' : s.includes('cek') ? ' is-check' : s === 'muted' ? ' is-muted' : ''
    return `${i ? '<span class="anat-arrow" aria-hidden="true">→</span>' : ''}<span class="anat-band${cls}"><b>${n}</b><small>${s}</small></span>`
  }).join('')
  const countRows = ANAT_COUNTS.map(r => `<tr><td><b>${r[0]} ulasan</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')
  const fieldRows = ANAT_FIELDS.map(r => `<tr><td>${r[0] ? '<b>' + r[0] + '</b>' : ''}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')
  const rPhoto = REVIEWS[2], rIni = REVIEWS[1], rLong = REVIEWS[3], rShort = REVIEWS[4]
  const cardLong = cardA(rLong, { wide: true }), cardIni = cardA(rIni), cardPhoto = cardA(rPhoto), cardShort = cardA(rShort)
  const pill = pillHTML(), tileMaps = tileB('maps', false), tileWrite = tileB('write', false)
  const featCard = cardA(REVIEWS[0], { feat: true })

  return `<div class="anat">
    <p class="anat-kicker">Frame D · Anatomi &amp; spesifikasi</p>
    <h3 class="anat-h">Ulasan Google — ukuran, state, gerak, sumber data &amp; atribusi</h3>
    <p class="anat-sub">Section baru <code>#ulasan</code> berlatar muted <code>#F8FAFC</code>, ditempatkan setelah Bukutamu Digital (putih) dan sebelum FAQ. Karena itu <b>FAQ dan form lead bertukar pita</b>: FAQ menjadi putih, form lead menjadi muted. Gaya mengikuti bahasa desain halaman (Plus Jakarta Sans 400–800, primary <code>#005EFF</code>, heading <code>#111318</code>, border <code>#E5E7EB</code>, bintang <code>#F59E0B</code>, easing <code>cubic-bezier(.22,.61,.36,1)</code>). Berbeda dari Testimoni Instagram (carousel 9:16 di dekat atas): tidak ada kartu video, tidak ada autoplay kartu — Varian A adalah dinding ulasan tenang, Varian B marquee horizontal dua baris.</p>
    <div class="anat-heights" data-heights><b>Tinggi section terukur (DOM):</b> <span>—</span></div>

    <div class="anat-warn">
      <b>Kejujuran data — wajib dibaca sebelum produksi.</b>
      <ul>
        <li><b>Semua ulasan di wireframe adalah placeholder.</b> Nama (Rani &amp; Dimas, Sinta Maharani, dst.), kota, waktu, foto, dan teks dikarang untuk contoh tata letak — bukan pelanggan nyata dan bukan ulasan asli.</li>
        <li><b>Angka "4,9", "120+ ulasan", dan grafik distribusi adalah contoh.</b> Selama wireframe, semuanya diberi chip <span class="ul-chip-ex">Contoh</span> + catatan kecil ".ul-demo-note" di atas header. Di produksi angka wajib berasal dari Google Business Profile (Place Details: <code>rating</code>, <code>user_ratings_total</code>) atau CMS; jangan pernah menuliskan rating sebagai fakta jika belum ada sumbernya.</li>
        <li><b>Jangan pakai label "Ulasan Terverifikasi".</b> Kita tidak bisa memverifikasi ulasan Google; gunakan atribusi <b>"Dari Google Maps"</b> + tautan ke ulasan asli.</li>
        <li><b>Penanda "G" netral</b> (kotak huruf G, bukan logo resmi) hanya untuk wireframe. Produksi wajib mengikuti Google Maps Platform / Google branding &amp; attribution guidelines: logo Google resmi (atau teks "Google" sesuai panduan), nama + foto penulis ditautkan ke profil Google penulis (<code>author_url</code>), dan tautan ke tempat di Google Maps.</li>
        <li><b>Teks ulasan tidak boleh diedit.</b> Clamp 5 baris (A) / 3 baris (B) hanya visual; "Baca selengkapnya" &amp; "Baca di Google Maps" membuka ulasan asli di tab baru.</li>
      </ul>
    </div>

    <h4 class="anat-h4">Urutan pita di landing <small>selang-seling putih / muted setelah section baru disisipkan</small></h4>
    <div class="anat-bands">${bands}</div>

    <div class="anat-grid2">
      <div class="anat-card">
        <h4>Header — copy usulan <span class="anat-tag new">usulan</span></h4>
        <div class="anat-quote"><b>Eyebrow</b><p>${COPY.eyebrow}</p></div>
        <div class="anat-quote"><b>H2</b><p>${COPY.h2.replace('Diamengundang.', '<span class="ul-acc">Diamengundang.</span>')}</p></div>
        <div class="anat-quote"><b>Lead</b><p>${COPY.lead}</p></div>
        <div class="anat-quote"><b>CTA</b><p>${COPY.ctaMapsShort} (primary, tab baru) · ${COPY.ctaWrite} (outline) · ${COPY.ctaMaps} (CTA bawah Varian B)</p></div>
        <ol class="anat-steps">
          <li><span><strong>Tanpa statistik karangan.</strong> Lead hanya menjelaskan isi section; satu-satunya angka (4,9 · 120+) ada di ringkasan/pil dan diberi chip Contoh.</span></li>
          <li><span><strong>Varian A:</strong> header dua kolom seperti section lain (h2 kiri, lead kanan). <strong>Varian B:</strong> header rata tengah + pil rating di bawah lead + CTA di bawah marquee.</span></li>
          <li><span><strong>Catatan wireframe</strong> <code>.ul-demo-note</code> ("Contoh ulasan — …") tampil di atas header selama data placeholder; dihapus di produksi.</span></li>
        </ol>
      </div>
      <div class="anat-card">
        <h4>Dua varian — perbedaan inti</h4>
        <div class="anat-vs">
          <div><span class="anat-tag new">A · rekomendasi</span><b>Ringkasan rating + dinding ulasan</b><p>Kiri: kartu ringkasan (angka 4,9, bintang, "dari 120+ ulasan", bar distribusi 5→1, tombol "Lihat di Google Maps" + "Tulis ulasan"). Kanan: 1 ulasan unggulan gaya pull-quote (teks 21px/600) + kartu lain dalam dinding 2 kolom yang tenang (tanpa gerak otomatis). Paling informatif, tidak meniru pola carousel, dan angka langsung terlihat.</p></div>
          <div><span class="anat-tag req">B · alternatif</span><b>Marquee dua baris</b><p>Pil rating di atas, dua baris kartu ringkas bergerak berlawanan arah (36 px/dtk, jeda saat hover/fokus/off-screen/tab tersembunyi), tepi memudar, CTA di bawah. Lebih ringkas secara vertikal; cocok jika ingin kesan "banyak ulasan".</p></div>
        </div>
        <p class="anat-note"><b>Kenapa A direkomendasikan:</b> halaman sudah punya carousel di Testimoni, jadi dinding statis A memberi ritme yang berbeda; ringkasan distribusi bintang memberi konteks kejujuran (termasuk bar 4★/3★), dan tidak ada gerak yang harus dijeda. Varian B tetap layak jika prioritasnya tinggi section lebih pendek.</p>
      </div>
    </div>

    <h4 class="anat-h4">Ukuran per breakpoint <small>desktop ≥1280 (frame 1440) · tablet 900–1279 (frame 1024) · mobile &lt;900 (frame 390; diuji 320–390); breakpoint layout memakai container query pada lebar section</small></h4>
    <div class="anat-table-wrap"><table class="anat-table">
      <colgroup><col style="width:20%"><col style="width:26.6%"><col style="width:26.6%"><col style="width:26.8%"></colgroup>
      <thead><tr><th>Properti</th><th>Desktop 1440</th><th>Tablet 1024</th><th>Mobile 390</th></tr></thead>
      <tbody>
        <tr><td>Section</td><td>Latar <code>#F8FAFC</code> · padding-y 128px · konten 1312px (<code>--pad: 64px</code>)</td><td>padding-y 96px · konten 960px (<code>--pad: 32px</code>)</td><td>padding-y 80px · konten 350px (<code>--pad: 20px</code>)</td></tr>
        <tr><td>Header</td><td>A: 2 kolom 1,06fr / 0,94fr, gap 56px; h2 48px/800/1.12/-0.035em; lead 18px/1.65; margin-bottom 40px. B: tengah, h2 maks. 22ch, lead maks. 58ch.</td><td>gap 40px; h2 40,8px; lead 17,6px; margin-bottom 34px.</td><td>1 kolom; h2 32px; lead 16px (12px di bawah h2); margin-bottom 24px.</td></tr>
        <tr><td>A · grid</td><td>Ringkasan <code>360px</code> + gap <code>28px</code> + dinding 2 kolom (tiap kartu ±452px, gap 20px).</td><td>Ringkasan <code>300px</code> + gap <code>20px</code> + dinding 2 kolom (±312px, gap 16px).</td><td>1 kolom: ringkasan di atas, lalu dinding 1 kolom (gap 12px). 620–899px: ringkasan melebar (isi 2 kolom: rating | distribusi), dinding tetap 2 kolom.</td></tr>
        <tr><td>A · ringkasan</td><td>Padding 24px · radius 24px · angka 4,9 64px/800 · bintang 22px · bar 8px · CTA tinggi 52px bertumpuk (gap 10px) · catatan 12px.</td><td>Padding 20px · radius 22px · angka 56px · CTA 48px.</td><td>Padding 18px · radius 20px · angka 56px · CTA 46px lebar penuh · blok penuh (di ≤619px).</td></tr>
        <tr><td>A · kartu</td><td>Padding 20px · radius 18px · avatar 42px · nama 15px/700 · meta 12,5px · bintang 15px + tag 22px · teks 14,5px/1.65 clamp 5 baris · tautan 12,5px.</td><td>Padding 18px · radius 16px · gap dinding 16px · kartu unggulan padding 22px, kutipan 19px.</td><td>Padding 16px · radius 16px · teks 14px · kutipan unggulan 17px/1.55 · tombol footer boleh turun baris.</td></tr>
        <tr><td>A · unggulan</td><td>Melebar 2 kolom · padding 26px 28px 22px · radius 22px · border <code>#D7E0EC</code> · avatar 52px · tanda kutip 34px (tint) · teks 21px/600/1.5 <code>#111318</code> · kaki: bintang + "Dari Google Maps" + "Baca di Google Maps".</td><td>Kutipan 19px/600; tetap melebar penuh di dinding 2 kolom.</td><td>Kutipan 17px; "Baca di Google Maps" turun ke baris sendiri.</td></tr>
        <tr><td>A · kartu ganjil terakhir</td><td>Jika sisa kartu setelah unggulan ganjil (10 ulasan → 9), kartu terakhir melebar penuh 2 kolom; teks maks. 68ch.</td><td>Sama (≥620px).</td><td>Tidak berlaku (1 kolom).</td></tr>
        <tr><td>B · pil rating</td><td>Tinggi ±60px (padding 8px + G 42px), radius 99px, putih + border, isi: G 42px · 4,9 20px/800 · bintang 17px · "dari 120+ ulasan" 14px · chip Contoh · garis 1×24px · "Buka Maps" pil tint 38px.</td><td>Sama; margin-top 20px dari lead.</td><td>Membungkus: radius 22px, padding 12px, margin-top 26px (ruang untuk chip); baris 1 (G, 4,9, bintang, jumlah) di tengah; chip "Contoh" menempel di tepi atas kanan pil; "Buka Maps" lebar penuh 42px di baris 2; garis pemisah disembunyikan.</td></tr>
        <tr><td>B · marquee</td><td>Kartu <code>318px</code> · gap 20px · 2 baris (gap 20px) · fade tepi 72px · kecepatan 36 px/dtk · clamp 3 baris.</td><td>Kartu <code>296px</code> · gap 16px · fade 48px · jarak atas 28px.</td><td>Kartu <code>272px</code> · gap 14px · fade 24px · jarak atas 24px · CTA bawah bertumpuk lebar penuh.</td></tr>
        <tr><td>B · CTA</td><td>Dua tombol sejajar di tengah, gap 12px, margin-top 32px: "Lihat semua ulasan di Google Maps" (primary, ikon panah miring) + "Tulis ulasan" (outline).</td><td>Tinggi 48px, margin-top 28px.</td><td>Tinggi 46px, lebar penuh, bertumpuk (gap 10px), margin-top 24px.</td></tr>
        <tr><td>Tombol &amp; fokus</td><td>Tinggi 52px · radius 12px · font 15,5px/600 · ikon 17px · primary <code>#005EFF</code> (hover <code>#004DD6</code>), outline <code>#111318</code> · fokus <code>outline 2px #005EFF</code> offset 2px · aktif <code>scale(.98)</code>.</td><td>Tinggi 48px, padding 18px, font 15px.</td><td>Tinggi 46px, padding 18px, font 15px.</td></tr>
      </tbody>
    </table></div>

    <div class="anat-grid2">
      <div class="anat-card">
        <h4>Anatomi kartu ulasan — state &amp; spesimen 1:1</h4>
        <div class="anat-spec-grid">
          ${anatSpecimen('Kartu unggulan (pull-quote, R1) — Varian A', featCard)}
          ${anatSpecimen('Kartu standar dengan foto profil (R3)', cardPhoto)}
          ${anatSpecimen('Tanpa foto → avatar inisial otomatis "SM" (R2)', cardIni)}
          ${anatSpecimen('Teks panjang (R4, 4★): clamp 5 baris + "Baca selengkapnya"; bintang 4 dari 5', cardLong)}
          ${anatSpecimen('Teks pendek + tag layanan (R5): footer tetap di dasar kartu', cardShort)}
        </div>
        <ul class="anat-list" style="margin-top:14px">
          <li><b>1</b><span><strong>Avatar 42px</strong> (52px unggulan, 36px Varian B): foto profil Google <code>object-fit: cover</code>; jika kosong → lingkaran tint <code>#E8F0FF</code> + inisial 2 huruf <code>#004DD6</code> 800. Dekoratif (<code>aria-hidden</code>) karena nama sudah tertulis.</span></li>
          <li><b>2</b><span><strong>Nama 15px/700</strong> <code>#111318</code> (h3 di dalam <code>&lt;li&gt;</code>), meta 12,5px <code>#64748B</code>: "Kota · waktu relatif". Tag layanan opsional (hanya data CMS) = pil tint 22px "Undangan Website" / "Bukutamu Digital".</span></li>
          <li><b>3</b><span><strong>Bintang</strong> 15px (17px unggulan, 13px Varian B), emas <code>#F59E0B</code>, trek abu <code>#DBE1E9</code>; 2 lapis agar rating 4,9 di ringkasan bisa terpotong 98%. Selalu <code>role="img" aria-label="Rating 5 dari 5"</code> (ringkasan: "Rating contoh 4,9 dari 5").</span></li>
          <li><b>4</b><span><strong>Teks</strong> 14,5px/1.65 <code>#475569</code>, clamp 5 baris (Varian B: 3 baris). JS mengukur <code>scrollHeight &gt; clientHeight</code> → kelas <code>.is-clamped.has-more</code> menampilkan tautan "Baca selengkapnya" (aria-label "Baca ulasan lengkap {nama} di Google Maps"). Tanpa JS / sebelum ukur: teks tampil penuh.</span></li>
          <li><b>5</b><span><strong>Kaki kartu</strong>: garis <code>#EEF1F5</code> / jarak 14px, kiri <code>[G] Dari Google Maps</code> 12,5px/600 muted, kanan tautan biru 12,5px/700 "Baca di Google Maps" + ikon panah miring 13px; aria-label "Baca ulasan {nama} di Google Maps (tab baru)". <code>margin-top: auto</code> agar sejajar antar kartu.</span></li>
          <li><b>6</b><span><strong>Kartu</strong>: putih, border 1px <code>#E5E7EB</code>, radius 18px (16px tablet/mobile), bayangan <code>0 16px 34px -34px rgba(17,19,24,.35)</code>. Hover (pointer halus): border <code>#CBD5E1</code>, naik 2px, bayangan sedikit kuat — 200ms. Fokus tautan: outline 2px <code>#005EFF</code> offset 2px.</span></li>
        </ul>
      </div>
      <div class="anat-card">
        <h4>Spesimen Varian B — pil, kartu ringkas, tile pengisi</h4>
        <div class="anat-specimen-box anat-pill-demo">${pill}</div>
        <div class="anat-b-row" style="--ulb-w:300px;--ulb-gap:14px;--ulb-fade:24px">
          ${anatSpecimen('Kartu B dengan foto (R5): clamp 3 baris', cardBFor('r5'))}
          ${anatSpecimen('Kartu B tanpa foto (R2)', cardBFor('r2'))}
          ${anatSpecimen('Tile "Buka Google Maps" (tint) — pengisi baris <3 ulasan', tileMaps)}
          ${anatSpecimen('Tile "Tulis ulasan" (gelap #111318)', tileWrite)}
        </div>
        <ul class="anat-list" style="margin-top:14px">
          <li><b>1</b><span><strong>Struktur baris:</strong> <code>.ulb-row</code> = dua <code>.ulb-copy</code> identik (flex, <code>padding-right</code> = gap); animasi <code>translate3d(0→-50%)</code> linear tanpa henti; baris 2 memakai <code>ulb-x-rev</code> (<code>-50%→0</code>). Durasi = jumlah item × (lebar kartu + gap) ÷ 36 px/dtk (mis. 6 item desktop = 56,3 dtk).</span></li>
          <li><b>2</b><span><strong>Salinan &amp; pengulangan:</strong> salinan kedua tiap baris <code>aria-hidden="true"</code> + <code>.ul-dup</code>; bila satu baris punya &lt;4 item, isi baris diulang 2 putaran agar lebar salinan ≥ lebar kontainer (1312px) sehingga tidak ada celah kosong; item putaran ke-2 dibungkus <code>.ul-dup</code> (ikut tersembunyi saat RM). Tile ajakan yang sudah tampil di baris lain tetap terlihat tetapi dibungkus <code>.ul-hid</code> (<code>aria-hidden</code> + <code>tabindex="-1"</code>). Pembaca layar hanya membaca tiap ulasan &amp; tile satu kali.</span></li>
          <li><b>3</b><span><strong>Pause:</strong> <code>.ulb-marquee.is-live .ulb-row</code> berjalan; <code>.is-live</code> dilepas saat keluar viewport (IntersectionObserver 8%), tab browser tersembunyi, tombol "Jeda marquee", atau RM. Hover di baris / fokus di dalam baris menjeda baris itu lewat CSS (<code>animation-play-state: paused</code>). Baris lain tetap berjalan.</span></li>
          <li><b>4</b><span><strong>Reduced motion:</strong> <code>animation: none</code>, semua <code>.ul-dup</code> disembunyikan (tidak ada duplikat di DOM visual), mask dihapus, baris menjadi <code>overflow-x: auto</code> dengan scrollbar tipis untuk geser manual. Diuji via tombol pratinjau (<code>body.rm</code>) dan <code>prefers-reduced-motion</code>.</span></li>
          <li><b>5</b><span><strong>Tile pengisi</strong> hanya muncul di Varian B saat satu baris punya &lt;3 ulasan (3–5 ulasan): tile bukan ulasan, tanpa bintang; tautan pertama yang terlihat diekspos, duplikatnya <code>aria-hidden</code> + <code>tabindex="-1"</code>.</span></li>
        </ul>
      </div>
    </div>

    <h4 class="anat-h4">Perilaku jumlah ulasan <small>kontrol 3 / 5 / 10 · API Google maks. 5 ulasan · CMS kurasi maks. 10 · jumlah 6–9 mengikuti aturan baris yang sama (6 → 3+3, 7 → 4+3, 8 → 4+4, 9 → 5+4)</small></h4>
    <div class="anat-table-wrap"><table class="anat-table">
      <colgroup><col style="width:12%"><col style="width:36%"><col style="width:52%"></colgroup>
      <thead><tr><th>Jumlah</th><th>Varian A — dinding</th><th>Varian B — marquee (pengulangan &amp; tile)</th></tr></thead>
      <tbody>${countRows}</tbody>
    </table></div>
    <p class="anat-note"><b>Catatan duplikasi Varian B:</b> dengan 5 ulasan (batas API), baris 2 hanya punya 2 ulasan (R2, R4) sehingga dilengkapi 1 tile ajakan dan diulang 2 putaran (6 item per salinan) — di layar 1312px tidak pernah tampil dua kartu ulasan yang sama secara penuh sekaligus; yang terlihat hanya kartu yang sama sedang keluar/masuk di tepi (kontinu, standar marquee). Dengan 3 ulasan, kedua baris memuat ketiga ulasan (baris 2 urutannya digeser) + tile; hanya berlaku sampai data asli ≥5 terkumpul. Jika tidak ingin tile ajakan di dalam marquee, alternatifnya: 5 ulasan → satu baris 3 + satu baris 2 tanpa tile dengan kartu lebih lebar (lebih repetitif) — lihat pertanyaan terbuka.</p>

    <h4 class="anat-h4">Sumber data &amp; pemetaan field <small>usulan — belum ada endpoint/Laravel di repo; Places API dipanggil server-side</small></h4>
    <div class="anat-table-wrap"><table class="anat-table">
      <colgroup><col style="width:19%"><col style="width:22%"><col style="width:32%"><col style="width:27%"></colgroup>
      <thead><tr><th>Sumber</th><th>Field</th><th>Dipakai untuk</th><th>Aturan</th></tr></thead>
      <tbody>${fieldRows}</tbody>
    </table></div>

    <div class="anat-grid3">
      <div class="anat-card">
        <h4>Aturan atribusi Google (produksi)</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Branding Google resmi.</strong> Ganti penanda "G" netral dengan logo Google resmi / teks "Google" sesuai Google Maps Platform branding guidelines; jangan mengubah warna atau proporsinya. Di wireframe: kotak "G" + teks "Google Maps" / "Dari Google Maps".</span></li>
          <li><b>2</b><span><strong>Atribusi penulis.</strong> Nama + foto penulis ditautkan ke profil Google (<code>author_url</code>); bila foto tidak ada, inisial tetap dengan tautan ke ulasan. Sertakan <code>rating</code>, teks, dan waktu relatif apa adanya.</span></li>
          <li><b>3</b><span><strong>Tautan tempat.</strong> Setiap tampilan menyertakan tautan ke tempat di Google Maps: pil "Buka Maps", kartu ringkasan "Lihat di Google Maps", CTA "Lihat semua ulasan di Google Maps", Varian B. Semua <code>target="_blank" rel="noopener noreferrer"</code> + label "(tab baru)".</span></li>
          <li><b>4</b><span><strong>Jangan mengedit atau memilah menyesatkan.</strong> Teks utuh di tautan; jangan hanya menampilkan 5★ lalu mengklaim "semua ulasan positif"; jangan menulis "Terverifikasi", "Terjamin", atau rating karangan.</span></li>
        </ul>
      </div>
      <div class="anat-card">
        <h4>Degradasi &amp; fallback</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>API gagal / kuota habis / key kosong:</strong> jangan render section (atau render ringkasan + CTA tanpa kartu) — jangan pernah menampilkan angka 0 atau kartu kosong. Cache respons ±24 jam di server; sajikan cache terakhir bila API gagal.</span></li>
          <li><b>2</b><span><strong>Ulasan &lt; 3:</strong> section disembunyikan sampai minimal 3 ulasan terkumpul; API Google umumnya mengembalikan 5 ulasan teratas bila tersedia.</span></li>
          <li><b>3</b><span><strong>Foto profil gagal dimuat:</strong> <code>onerror</code> → ganti ke avatar inisial (tanpa layout shift, ukuran tetap 1:1).</span></li>
          <li><b>4</b><span><strong>Teks panjang / tanpa spasi:</strong> <code>overflow-wrap: anywhere</code>; clamp + "Baca selengkapnya". Nama panjang: <code>overflow-wrap: anywhere</code> di kartu A, ellipsis 1 baris di kartu B.</span></li>
          <li><b>5</b><span><strong>Tanpa JS (produksi SSR):</strong> teks ulasan tampil penuh (tanpa clamp) atau di-clamp CSS dengan tautan "Baca di Google Maps" yang selalu ada di kaki kartu; marquee Varian B tidak kritis karena A direkomendasikan.</span></li>
        </ul>
      </div>
      <div class="anat-card">
        <h4>Aksesibilitas &amp; gerak</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Semantik:</strong> <code>&lt;section aria-labelledby&gt;</code> → h2; dinding Varian A = <code>&lt;ul role="list"&gt;</code> berisi <code>&lt;li&gt;</code> + <code>&lt;article&gt;</code> + h3 nama; kutipan unggulan memakai <code>&lt;blockquote&gt;</code>. Ringkasan = <code>&lt;aside&gt;</code> berlabel "(data contoh)".</span></li>
          <li><b>2</b><span><strong>Bintang:</strong> <code>role="img"</code> + <code>aria-label="Rating 5 dari 5"</code>; ikon di dalamnya <code>aria-hidden</code> karena SVG punya <code>aria-hidden="true"</code>.</span></li>
          <li><b>3</b><span><strong>Tautan deskriptif:</strong> "Baca ulasan Rani &amp; Dimas di Google Maps (tab baru)", bukan "Baca selengkapnya" tanpa konteks. Fokus terlihat 2px <code>#005EFF</code> offset 2px di semua tombol/tautan.</span></li>
          <li><b>4</b><span><strong>Kontras (AA):</strong> heading 18,6:1 · body 7,6:1 · muted 4,8:1 (di #F8FAFC 4,6:1) · primary 5,2:1 (di #F8FAFC 5,0:1) · tag <code>#004DD6</code> di <code>#E8F0FF</code> 6,0:1 · chip Contoh <code>#8A5300</code> di <code>#FFF7E6</code> 5,9:1 · putih di <code>#111318</code> 18,6:1. Teks bintang emas bersifat grafis (rating juga tertulis di aria-label &amp; angka).</span></li>
          <li><b>5</b><span><strong>Gerak:</strong> hanya transform/opacity; Varian A tanpa loop; Varian B linear 36 px/dtk, pause hover/fokus/off-screen/tab tersembunyi/tombol; RM = statis + scroll manual, tanpa salinan duplikat.</span></li>
        </ul>
      </div>
    </div>

    <div class="anat-grid2">
      <div class="anat-card">
        <h4>Kontrol wireframe &amp; URL</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Varian A / B</strong> — merender ulang frame A, B, C, dan D. Tombol "Jeda marquee" aktif hanya di Varian B (di A tidak ada yang berjalan).</span></li>
          <li><b>2</b><span><strong>Ulasan 3 / 5 / 10</strong> — memotong data placeholder di klien; ringkasan rating tidak berubah (mewakili profil).</span></li>
          <li><b>3</b><span><strong>Pratinjau reduced-motion</strong> — setara <code>prefers-reduced-motion: reduce</code> tanpa ubah OS.</span></li>
          <li><b>4</b><span><strong>URL:</strong> <code>?variant=a|b</code>, <code>?count=3|5|10</code>, <code>?rm=1</code>, <code>?pause=1</code>, <code>?frame=mobile&amp;w=360&amp;variant=b</code> (pratinjau mobile lebar asli 280–899px, tanpa chrome &amp; tanpa skala).</span></li>
        </ul>
      </div>
      <div class="anat-card">
        <h4>Catatan CMS &amp; pertanyaan terbuka</h4>
        <ul class="anat-list">
          <li><b>1</b><span><strong>Rekomendasi sumber:</strong> Places API (Place Details, 5 ulasan) untuk peluncuran pertama — otomatis &amp; kredibel; modul CMS opsional (maks. 10) untuk menandai <code>unggulan</code>, menambah <code>layanan</code>/<code>kota</code>, atau memilih ulasan terbaik. Header code-managed.</span></li>
          <li><b>2</b><span><strong>Place ID &amp; API key</strong> belum ada di repo — perlu dibuat di Google Cloud (Places API aktif, billing) dan disimpan di env Laravel; belum ada endpoint.</span></li>
          <li><b>3</b><span><strong>Pertanyaan terbuka:</strong> (a) sumber final Places API vs CMS kurasi? (b) apakah tile ajakan di dalam marquee Varian B disetujui, atau baris 2 cukup 2 ulasan? (c) "Tulis ulasan" ke form Google (<code>writereview?placeid=…</code>) atau profil Maps? (d) bolehkah memilih/menyorot ulasan tertentu sebagai unggulan? (e) bagian mana yang code-managed vs CMS? (f) konfirmasi pertukaran pita FAQ ↔ form lead dan warna footer.</span></li>
          <li><b>4</b><span><strong>Belum terverifikasi:</strong> tampilan dengan data Google asli (panjang teks, foto profil, nama bermarka), perilaku cache/kuota API, dan kepatuhan akhir terhadap panduan branding Google terbaru.</span></li>
        </ul>
      </div>
    </div>
  </div>`
}

/* Kartu B untuk spesimen Frame D (tanpa aria-hidden, id unik tidak diperlukan). */
function cardBFor(id) {
  return cardB(REVIEWS.find(r => r.id === id), false)
}
