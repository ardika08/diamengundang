/* Frame E — anatomy sheet markup (non-interactive specimens, generated from data). */
function anatomyHTML() {
  const t = THEMES[0] // Garden 001: Best Seller, sage/arch, Rp 149.000 dari Rp 249.000
  const mk = (n, x, y, light) => `<span class="mk${light ? ' light' : ''}" style="left:${x}px;top:${y}px">${n}</span>`
  const list = arr => `<ol class="anat-list">${arr.map(([title, body], i) => `<li><b>${i + 1}</b><span><strong>${title}.</strong> ${body}</span></li>`).join('')}</ol>`
  const tabSpec = (label, cls, sel) => `<div class="tabstate"><span class="tabstate-cap">${label}</span><span class="ktabs"><span class="ktab ${cls}${sel ? ' is-pill' : ''}"${sel ? ' aria-selected="true"' : ''}>Aesthetic <span class="ktab-count">12</span></span></span></div>`
  const sbIcon = (n, cls) => `<span class="${cls}">${svg(n, 1.9)}</span>`
  const sb = [
    ['0 ms', 'Klik: checkout_click terkirim; keranjang masuk dari kiri (halaman belum berpindah)', `${sbIcon('cart', 'sb-cart')}`],
    ['400 ms', 'Berhenti di tengah', `${sbIcon('cart', 'sb-cart')}`],
    ['800 ms', 'Tas biru (isi putih) jatuh melengkung ke keranjang; keranjang memantul', `${sbIcon('cart', 'sb-cart')}${sbIcon('bag', 'sb-bag')}`],
    ['1200 ms', 'Tas menyatu, keranjang bergerak ke kanan', `${sbIcon('cart', 'sb-cart')}${sbIcon('bag', 'sb-bag')}`],
    ['1600 ms', 'Keranjang keluar kanan', `${sbIcon('cart', 'sb-cart')}`],
    ['2200 ms', '“Thank You” + “Mengarahkan ke halaman checkout…” → ditahan ±0,5 dtk → location.assign (tab yang sama)', `<span class="sb-thanks">Thank You</span><span class="sb-sub">Mengarahkan ke halaman checkout…</span>`],
  ]
  const motionRows = [
    ['Indikator tab', 'Pill aktif geser via <code>translateX</code> (indikator terpisah); warna label crossfade', '280 ms', 'color 180 ms'],
    ['Ganti tab', 'Grid keluar fade 120 ms → kartu masuk fade-up 10 px, stagger 32 ms/kartu (maks 256 ms); min-height menahan tinggi', '300 ms', '120 ms'],
    ['Muat lebih banyak', 'Kartu baru saja: fade-up 10 px + stagger 32 ms (batch 3–4 kartu)', '300 ms', '—'],
    ['Modal buka (desktop)', 'Fade + <code>scale(.96 → 1)</code>, translateY 10 → 0', '240 ms', 'backdrop fade 240 ms'],
    ['Modal buka (sheet)', 'Slide-up <code>translateY(100% → 0)</code>', '320 ms', 'backdrop fade 240 ms'],
    ['Modal tutup', 'Desktop fade + <code>scale(1 → .97)</code> 190 ms; sheet slide-down 200 ms; baru <code>dialog.close()</code>', '190–200 ms', 'backdrop fade-out 190 ms'],
    ['Hover kartu', 'Cover lift <code>translateY(-4px)</code>, zoom <code>scale(1.03)</code>, nama → <code>#005EFF</code>', '220 / 320 ms', 'tetap'],
    ['Animasi checkout', 'Tab yang sama, navigasi setelah urutan. Cart #005EFF in 380 → bag #005EFF isi putih arc 360 (mulai 420) → bounce 260 (720) → bag merge 220 (900) → cart out 520 (1160) → Thank You 380 (1680, selesai 2060) → ditahan ±0,5–0,65 dtk → <code>location.assign</code>. Dipicu <code>finished</code> + safety 3,2 dtk', '±2,7 dtk (≤2,8)', 'reduced motion: tanpa animasi, Thank You statis ±600 ms lalu lanjut'],
  ]

  const cardMarks = mk(1, -10, 24) + mk(2, 294, 16) + mk(3, -10, 436) + mk(4, -10, 466) + mk(5, 256, 466) + mk(6, 298, 440, true)
  const cardNotes = [
    ['Badge “Best Seller”', 'Tinggi 24px (20px mobile), pill ink `#111318` radius 6px, teks putih 11px/700 uppercase, offset 12px (8px mobile) dari kiri-atas cover. Hanya dirender bila `best_seller = true`.'],
    ['Cover 3:4', 'Radius 14px (12px mobile), `object-fit: cover; object-position: top`, border halus via shadow 1px. Placeholder CSS di wireframe = “Cover contoh”; aset asli = screenshot situs undangan (lihat Data CMS).'],
    ['Nama tema', '17px/700 `#111318` (15px mobile), tracking -0.01em, line-height 1.35. Boleh 2 baris, tidak dipotong ellipsis. Saat hover/fokus berubah `#005EFF`.'],
    ['Harga diskon', 'Harga utama: 16px/800 `#111318` (15px mobile), tabular. Diambil dari `harga_diskon` CMS.'],
    ['Harga normal + chip diskon', 'Harga normal 13,5px/500 `#64748B` dicoret (12px mobile). Chip “-40%” (disetujui): tinggi 20px, radius 6px, bg `#E8F0FF`, teks `#004DD6` 11,5px/700 — dihitung otomatis dari selisih harga; “Hemat Rp …” tetap di modal (disetujui).'],
    ['Area info tanpa kotak', 'Gap 12px (8px mobile) dari cover, padding 2px; tidak ada border/kartu luar. Seluruh kartu adalah satu `<button>` (Enter/Space membuka modal).'],
  ]
  const emptyMock = `<div class="kempty"><span class="kempty-ico">${svg('inbox')}</span><p class="kempty-title">Belum ada tema di kategori ini.</p><p class="kempty-sub">Tema baru sedang disiapkan. Sementara itu, lihat kategori lain, ya.</p><span class="kempty-btn">Lihat kategori Aesthetic</span></div>`

  const fields = [
    ['nama', 'req', 'Wajib', 'Teks; tampil di kartu, modal, dan alt cover.'],
    ['kategori', 'req', 'Wajib', 'Enum: Aesthetic · Platinum · Exclusive. Satu tema hanya satu kategori.'],
    ['cover', 'req', 'Wajib', 'Gambar 3:4 (lihat panduan gambar di bawah).'],
    ['harga_normal', 'req', 'Wajib', 'Integer rupiah; ditampilkan dicoret.'],
    ['harga_diskon', 'req', 'Wajib', 'Integer rupiah; harga utama.'],
    ['best_seller', 'req', 'Wajib', 'Boolean; badge hanya tampil bila true.'],
    ['deskripsi', 'req', 'Wajib', '1–2 kalimat untuk modal (disarankan ≤ 160 karakter).'],
    ['fitur[]', 'req', 'Wajib', 'Array teks, 3–6 item, urut sesuai CMS.'],
    ['checkout_url', 'req', 'Wajib', 'URL bebas `http(s)`, mis. `https://app.diamengundang.id/checkout/motionart/?coupon=DISKON50`.'],
    ['demo_url', 'new', 'Baru · opsional', 'Disetujui (perlu ditambahkan ke PRD §6.5 saat implementasi): URL demo undangan, dibuka di tab baru. Kosong → tombol “Lihat Demo” tidak dirender (mis. Dusty Rose).'],
    ['urutan', 'req', 'Wajib', 'ASC di dalam kategori; menentukan urutan kartu.'],
  ]

  return `<div class="anat">
    <p class="anat-kicker">Anatomi kartu &amp; state · skala 1:1 (ukuran desktop)</p>
    <h3 class="anat-h">Satu kartu, satu tombol, satu modal.</h3>
    <p class="anat-sub">Kartu hanya memuat cover, nama, dan dua harga; detail lain hidup di modal (termasuk tombol “Lihat Demo”). Di bawah: anatomi kartu (cover masih placeholder CSS bertanda <b>Cover contoh</b>), state hover &amp; fokus, state tab, kategori kosong, skeleton, “Muat lebih banyak”, tabel motion, storyboard animasi checkout, dan field CMS.</p>

    <div class="anat-top">
      <div class="anat-col">
        <span class="state-pill"><i>01</i>Kartu — default (Best Seller)</span>
        <div class="anat-dim-w">310 px · lebar kartu desktop</div>
        <div class="anat-stage">${cardHTML(t, { tag: 'div', anat: true })}${cardMarks}<div class="anat-dim-h"><span>3:4 · 310 × 413 px</span></div></div>
        ${list(cardNotes)}
      </div>
      <div class="anat-col anat-stack">
        <div class="anat-state">
          <span class="state-pill"><i>02</i>Hover</span>
          ${cardHTML(t, { tag: 'div', anat: true, extra: 'is-hover' })}
          <p class="anat-note"><b>Hover (desktop, pointer halus):</b> cover naik <code>translateY(-4px)</code> + shadow lembut, cover zoom <code>scale(1.03)</code>, nama jadi <code>#005EFF</code>. Transisi 220ms / 320ms <code>--ease</code>. Di layar sentuh hover tidak aktif.</p>
        </div>
        <div class="anat-state">
          <span class="state-pill"><i>03</i>Fokus keyboard</span>
          ${cardHTML(t, { tag: 'div', anat: true, extra: 'is-focus' })}
          <p class="anat-note"><b>Fokus:</b> ring <code>2px #005EFF</code>, offset 4px, radius 16px. Kartu = <code>&lt;button&gt;</code>, jadi <b>Enter/Space</b> membuka modal tanpa handler tambahan; tidak ada lift saat fokus.</p>
        </div>
      </div>
      <div class="anat-col">
        <span class="state-pill"><i>04</i>Tab kategori — state</span>
        <div class="tabstates">
          ${tabSpec('Default (tidak aktif)', '', false)}
          ${tabSpec('Hover', 'is-hover', false)}
          ${tabSpec('Aktif (aria-selected)', '', true)}
          ${tabSpec('Fokus keyboard', 'is-focus', false)}
        </div>
        ${list([
          ['Struktur ARIA', '<code>role="tablist"</code> → <code>role="tab"</code> (<code>aria-selected</code>, <code>aria-controls</code>) → <code>role="tabpanel"</code> (<code>aria-labelledby</code>).'],
          ['Roving tabindex', 'Hanya tab aktif <code>tabindex="0"</code>; Tab masuk ke tab aktif lalu langsung ke grid.'],
          ['Panah & Home/End', '<b>←/→</b> pindah tab sekaligus mengaktifkan (aktivasi otomatis), fokus berputar; <b>Home/End</b> ke tab pertama/terakhir.'],
          ['Ganti tab', 'Filter data, reset jumlah tampil ke batch awal, fokus tetap di tab, indikator pill meluncur 280 ms, grid fade-out 120 ms lalu kartu fade-up ber-stagger. Di mobile: 3 kolom sejajar penuh (tanpa scroller), label 13px, chip 18px, tinggi tab 40px.'],
        ])}
        <span class="state-pill" style="margin-top:26px"><i>05</i>Kategori kosong</span>
        <div class="anat-empty">${emptyMock}</div>
        <p class="anat-note">Tampil di dalam panel (menggantikan grid) saat kategori belum punya tema aktif. Tombol sekunder “Lihat kategori Aesthetic” adalah usulan agar pengunjung tidak buntu; status tetap diumumkan lewat <code>role="status"</code>.</p>
      </div>
    </div>

    <div class="anat-mid">
      <div class="anat-col">
        <span class="state-pill"><i>06</i>Memuat — skeleton</span>
        <div class="anat-skelrow">${skelHTML()}${skelHTML()}</div>
        <p class="anat-note">Tampil saat data kategori pertama kali dimuat (8/6/6 kartu sesuai breakpoint). Shimmer 1.4s; saat reduced motion menjadi blok abu statis. Grid skeleton <code>aria-hidden="true"</code> + teks <code>sr-only</code> “Memuat tema…” (<code>role="status"</code>).</p>
      </div>
      <div class="anat-col" style="width:100%">
        <span class="state-pill"><i>07</i>“Muat lebih banyak” — state</span>
        <div class="anat-more">
          <div class="anat-more-row"><span class="tabstate-cap">Default</span><div class="anat-more-demo"><span class="kmore">Muat lebih banyak</span><span class="kstatus">Menampilkan <b>8</b> dari <b>12</b> tema</span></div></div>
          <div class="anat-more-row"><span class="tabstate-cap">Memuat</span><div class="anat-more-demo"><span class="kmore is-demo-loading" aria-busy="true">${svg('loader', 2, 'k-spin')}Memuat…</span><span class="kstatus">Menampilkan <b>8</b> dari <b>12</b> tema</span></div></div>
          <div class="anat-more-row"><span class="tabstate-cap">Semua termuat</span><div class="anat-more-demo"><span class="kmore" hidden>Muat lebih banyak</span><span class="kstatus">Menampilkan <b>12</b> dari <b>12</b> tema</span></div></div>
          <p class="anat-more-hint">Urutan: klik → tombol <code>disabled</code> + spinner + teks “Memuat…” + <code>aria-busy="true"</code> (jeda buatan ±450ms di wireframe; di produksi menunggu data batch berikutnya) → batch baru masuk. Setelah tema terakhir tampil, tombol <b>disembunyikan</b> (bukan sekadar disabled) dan fokus pindah ke kartu pertama batch terakhir bila tombol hilang. Tanpa pagination/nomor halaman.</p>
        </div>
      </div>
    </div>

    <div class="anat-motion">
      <div class="anat-motion-col">
        <span class="state-pill"><i>08</i>Motion &amp; transisi</span>
        <table class="motion-table">
          <thead><tr><th>Elemen</th><th>Perubahan</th><th>Durasi</th><th>Catatan</th></tr></thead>
          <tbody>${motionRows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody>
        </table>
        <p class="anat-note"><b>Aturan umum:</b> hanya <code>transform</code>/<code>opacity</code> (plus <code>min-height</code> grid saat ganti tab agar tidak melompat), easing bersama <code>cubic-bezier(.22,.61,.36,1)</code>. Semua durasi 120–320 ms, kecuali urutan checkout (±2,7 dtk termasuk transisi ke halaman checkout; bisa dibatalkan Esc/X/backdrop sebelum selesai). <b>Reduced motion</b> (toggle “Pratinjau reduced-motion” atau <code>prefers-reduced-motion</code>): semua transisi/animasi mati, state instan; checkout menampilkan “Thank You” statis ±600 ms lalu lanjut.</p>
      </div>
      <div class="anat-motion-col">
        <span class="state-pill"><i>09</i>Animasi checkout — storyboard 6 frame</span>
        <div class="sb-grid">${sb.map(([ms, cap, art], i) => `<div class="sb"><div class="sb-stage" data-step="${i}">${art}</div><p class="sb-cap"><b>${ms}</b>${cap}</p></div>`).join('')}</div>
        <div class="sb-actions">
          <button type="button" class="anat-replay" data-replay>Putar animasi checkout ${svg('right', 2.2)}</button>
          <p class="anat-note" style="margin-top:0"><b>Cara kerja (disetujui, revisi):</b> klik kiri biasa / Enter pada <code>&lt;a href="checkout_url"&gt;</code> (tanpa <code>target</code>) → <code>preventDefault()</code> → <code>checkout_click</code> dikirim <b>sekali, sebelum animasi</b> → overlay gradasi biru muda (#FFFFFF → #EEF5FF → #D9E8FF) dengan grid 44px, cahaya putih di tengah, garis jalan, dan garis kecepatan menutup modal: keranjang <code>ShoppingCart</code> #005EFF, tas <code>ShoppingBag</code> #005EFF isi putih (<code>fill:#fff</code>) agar tetap terbaca saat menumpuk keranjang → keranjang keluar kanan → “Thank You” 800 #111318 + “Mengarahkan ke halaman checkout…” → ditahan ±0,5–0,65 dtk → <code>location.assign(checkout_url)</code> di <b>tab yang sama</b> (±2,7 dtk, ≤2,8 dtk). Navigasi dipicu <code>finished</code> animasi terakhir + safety timeout 3,2 dtk; guard memastikan tepat sekali. Ctrl/Cmd/Shift/Alt/klik-tengah: perilaku link biasa, tanpa animasi. Klik ganda: tidak mengulang animasi maupun navigasi. Esc/X/backdrop selama animasi: membatalkan animasi <b>dan</b> navigasi, modal pulih. Reduced motion: tanpa animasi, “Thank You” statis ±600 ms lalu lanjut. Pengunjung tidak perlu klik apa pun setelah “Thank You”. <code>pageshow</code> dengan <code>persisted</code> (tombol Back/bfcache): overlay direset. Wireframe: <code>WIREFRAME</code> berpindah ke halaman checkout contoh; <code>?wireframe=0</code> menjalankan <code>location.assign</code> asli. Tombol di samping membuka modal Garden 001 dan memutar ulang animasi (tanpa <code>checkout_click</code>).</p>
        </div>
      </div>
    </div>

    <div class="anat-info-grid">
      <div class="anat-info"><h4>Ukuran &amp; tipografi</h4><ul>
        <li>Grid <b>4</b> kolom (≥1280) · <b>3</b> (768–1279) · <b>2</b> (&lt;768); gap kolom 24 / 20 / 12px, gap baris 32 / 28 / 24px.</li>
        <li>Kartu desktop <b>310px</b>, tablet 306,7px, mobile 169px (390) / 134px (320) / 358px (768). Cover 3:4. Mobile diuji 320–768px: tanpa overflow horizontal; sheet muat di tinggi 667 &amp; 844 (konten scroll, footer sticky); tombol footer ≥ 44px — di ≤ 339px ditumpuk penuh, Checkout di atas.</li>
        <li>Nama 17px/700 (15px mobile); harga utama 16px/800 (15px); coret 13,5px (12px); chip -40% 11,5px/700.</li>
        <li>Heading 48 / 40,8 / 32px, 800, tracking -0.035em; eyebrow 14px/600; lead 18 / 17,6 / 16px. Section 128 / 92 / 80px vertikal; padding 64 / 32 / 20px.</li>
      </ul></div>
      <div class="anat-info"><h4>Batch &amp; “Muat lebih banyak”</h4><ul>
        <li><b>Desktop (disetujui):</b> awal 8 kartu di 4 kolom (2 baris), +4 per klik → Aesthetic 8 → 12.</li>
        <li><b>Tablet:</b> awal 6 (2 baris), +3 per klik → 6 → 9 → 12.</li>
        <li><b>Mobile:</b> awal 6 (3 baris), +4 per klik → 6 → 10 → 12.</li>
        <li>Exclusive (5 tema) langsung tampil semua di semua breakpoint → tombol tidak muncul.</li>
        <li>Batch dihitung ulang saat tab diganti atau breakpoint berubah. Tanpa pagination.</li>
      </ul></div>
      <div class="anat-info"><h4>Modal, Demo &amp; checkout</h4><ul>
        <li><code>&lt;dialog&gt;</code> native <code>showModal()</code>: focus trap bawaan; <b>Esc</b>, backdrop, dan tombol X (44px) menutup; fokus kembali ke kartu pemicu. Buka: scale .96→1 + fade (desktop) / slide-up (sheet); tutup dianimasikan ≤ 200 ms sebelum <code>close()</code>.</li>
        <li>Desktop: dua kolom 400px + detail, lebar maks 980px, radius 20px. Mobile: <b>bottom sheet</b> lebar penuh, radius atas 20px, maks <code>100dvh − 24px</code>.</li>
        <li><b>Lihat Demo</b> (sekunder, outline <code>#111318</code>, tinggi sama Checkout): <code>&lt;a href="demo_url" target="_blank" rel="noopener noreferrer"&gt;</code> — tab baru, pengunjung tidak kehilangan posisi. Desktop: Demo kiri + Checkout kanan; sheet: Demo ±37% + Checkout lebih lebar, satu baris. Tanpa <code>demo_url</code> → tombol tidak dirender.</li>
        <li><b>Checkout Sekarang</b> (primer, biru): <code>&lt;a href="checkout_url"&gt;</code> <b>tanpa <code>target</code></b> — tab yang sama, setelah animasi. Klik kiri/Enter: <code>preventDefault()</code> → <code>checkout_click</code> sekali sebelum animasi → urutan keranjang ±2,3 dtk → “Thank You” + “Mengarahkan ke halaman checkout…” ditahan 0,4–0,6 dtk → <code>location.assign(checkout_url)</code> (total ±2,7 dtk, ≤2,8 dtk). Safari-safe karena bukan popup/tab baru. Trade-off: checkout tertunda ±2,3–2,8 dtk; mitigasi: <code>checkout_click</code> terkirim dulu, animasi bisa dibatalkan Esc/X/backdrop (navigasi ikut batal, modal pulih), perpindahan otomatis tanpa klik tambahan, dan <code>pageshow persisted</code> mereset overlay saat kembali via Back. Ctrl/Cmd/Shift/Alt/klik-tengah = link biasa tanpa animasi. Fallback tanpa JS: link tetap membuka checkout di tab yang sama. Wireframe: <code>WIREFRAME</code> berpindah ke halaman checkout contoh; <code>?wireframe=0</code> menjalankan <code>location.assign</code> asli.</li>
      </ul></div>
      <div class="anat-info"><h4>Aksesibilitas, analytics &amp; reduced motion</h4><ul>
        <li>Kartu <code>&lt;button aria-haspopup="dialog"&gt;</code>; nama aksesibel = nama + harga + badge. Cover placeholder <code>aria-hidden</code>; overlay animasi <code>aria-hidden</code>.</li>
        <li>Fokus: ring 2px <code>#005EFF</code>, offset 4px (kartu) / 2px (tombol, tab, link); target sentuh ≥ 44px.</li>
        <li><b>Klik Checkout</b> → <code>checkout_click</code> (GA4 + Meta Pixel): <code>theme_name</code>, <code>theme_category</code>, <code>value</code>, <code>currency: 'IDR'</code>, <code>coupon</code>; via <code>transport_type: 'beacon'</code>, dikirim <b>sekali, sebelum animasi &amp; sebelum navigasi tab yang sama</b> (PRD §12).</li>
        <li><b>Disetujui (perlu ditambahkan ke PRD §12 saat implementasi):</b> <code>demo_click</code> saat “Lihat Demo” diklik — parameter sama + <code>target: 'new_tab'</code>.</li>
        <li><b>Reduced motion:</b> tanpa lift, zoom, shimmer, spinner, transisi tab/kartu/modal; checkout → tanpa animasi, “Thank You” statis ±600 ms lalu <code>location.assign</code>. Ctrl/Cmd/Shift/Alt/klik-tengah pada Checkout = perilaku link biasa tanpa animasi; klik ganda tidak mengulang animasi maupun navigasi; <code>pageshow persisted</code> mereset overlay (kembali dari bfcache/Back ke katalog yang bisa dipakai).</li>
      </ul></div>
    </div>

    <div class="anat-cms">
      <h4><span>Data CMS</span> Tabel tema undangan — field per PRD §6.5 + disetujui: <code>demo_url</code> (tambahkan ke PRD saat implementasi)</h4>
      <div class="anat-fields">${fields.map(([k, cls, tag, d]) => `<div class="anat-field"><code>${k}</code><span class="anat-tag ${cls}">${tag}</span><span>${d}</span></div>`).join('')}</div>
      <div class="anat-cover-note">
        <p><b style="color:var(--heading);font-weight:600">Panduan gambar cover.</b> Rasio <b>3:4</b> portrait (screenshot situs undangan dipotong dari area hero, <code>object-position: top</code>). Lebar minimal <b>900px</b> (rekomendasi 1200×1600 px untuk layar 2×), format <b>WebP</b> kualitas 80 dengan fallback JPEG, target ≤ 150 KB. Sertakan <code>width</code>/<code>height</code> atau <code>aspect-ratio</code> untuk mencegah CLS; <code>loading="lazy"</code> untuk kartu setelah batch pertama; teks penting jangan di 12% tepi karena sudut cover dibulatkan 14px.</p>
        <p><b style="color:var(--heading);font-weight:600">Catatan wireframe.</b> Semua nama tema, pasangan, tanggal, harga, slug checkout, dan URL demo (<code>https://diamengundang.id/demo/&lt;slug&gt;</code>) di sini <b>dummy</b>; cover masih palet + teks serif CSS (tanpa foto stok/ornamen floral). Jika <code>harga_diskon</code> kosong atau ≥ <code>harga_normal</code> (usulan): harga normal menjadi harga utama tanpa coret dan tanpa chip. Jika <code>demo_url</code> kosong (contoh: Dusty Rose): tombol “Lihat Demo” disembunyikan dan Checkout mengisi penuh baris.</p>
      </div>
    </div>
  </div>`
}
