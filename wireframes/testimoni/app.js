/* Wireframe Section Testimoni — data & render. Placeholder data: no real Instagram embeds yet. */
const ICON = {
  ig: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
  play: '<path d="M7 4.6v14.8L20 12z" fill="currentColor" stroke="none"/>',
  left: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  upRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  comment: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a.5.5 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  save: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
}
const svg = (n, sw = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`

// Placeholder data — semua nama, handle, dan kutipan dummy; ganti dengan data CMS + izin pemilik konten.
const CARDS = {
  6: [
    { state: 'facade', handle: '@namaartis', name: 'Nadia & Raka', quote: 'Undangannya cantik, tamu gampang membukanya.' },
    { state: 'loaded', handle: '@namaartis', name: 'Diandra & Bayu', quote: 'Buku tamu digitalnya bikin acara lebih rapi.' },
    { state: 'facade', handle: '@namaartis', name: 'Salsa & Arga', quote: 'Fitur RSVP membantu kami menghitung tamu.' },
    { state: 'facade', handle: '@namaartis', name: 'Kirana & Dimas', quote: 'Tampilannya elegan di semua perangkat.' },
    { state: 'fallback', handle: '@namaartis', name: 'Intan & Reza', quote: 'Semua informasi acara ada dalam satu tautan.' },
    { state: 'facade', handle: '@namaartis', name: 'Alya & Fajar', quote: 'Tamu cukup buka satu tautan untuk semuanya.' },
  ],
  3: [
    { state: 'facade', handle: '@namaartis', name: 'Nadia & Raka', quote: 'Undangannya cantik, tamu gampang membukanya.' },
    { state: 'loaded', handle: '@namaartis', name: 'Diandra & Bayu', quote: 'Buku tamu digitalnya bikin acara lebih rapi.' },
    { state: 'fallback', handle: '@namaartis', name: 'Intan & Reza', quote: 'Semua informasi acara ada dalam satu tautan.' },
  ],
}
const STATE_LABEL = { facade: 'pratinjau video (facade)', loaded: 'embed Instagram termuat', fallback: 'embed gagal dimuat, tautan ke Instagram' }

function poster(c, i) {
  return `<div class="poster">
    <span class="poster-art" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="poster-mark" aria-hidden="true">”</span>
    <div class="poster-scrim-top"></div>
    <div class="poster-top"><span class="chip-handle">${svg('ig', 2)}${c.handle}</span><span class="chip-reel">Reel</span></div>
    <span class="play" aria-hidden="true">${svg('play')}</span>
    <div class="poster-scrim"></div>
    <div class="poster-bottom"><p class="p-name">${c.name}</p><p class="p-quote">“${c.quote}”</p></div>
  </div>`
}
function embedMock(c) {
  return `<div class="embed">
    <div class="ig-head"><span class="ig-avatar"></span><span class="ig-meta"><b>${c.handle}</b><i></i></span><span class="ig-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
    <div class="ig-media"><div class="ig-media-box"><span class="pl">${svg('play')}</span><b>iframe embed Instagram (embed.js)</b><span>Video 9:16 · tanpa autoplay</span></div></div>
    <div class="ig-foot">
      <div class="ig-actions" aria-hidden="true">${svg('heart')}${svg('comment')}${svg('send')}<span class="sp"></span>${svg('save')}</div>
      <span class="ig-likebar" aria-hidden="true"></span>
      <div class="ig-cap" aria-hidden="true"><i></i><i></i></div>
    </div>
  </div>`
}
function fallbackBody(c) {
  return `<div class="fb">
    <span class="chip-handle">${svg('ig', 2)}${c.handle}</span>
    <div class="fb-body">
      <span class="fb-ico" aria-hidden="true">${svg('alert')}</span>
      <p class="fb-title">Embed tidak dapat dimuat</p>
      <p class="fb-sub">Postingan mungkin dihapus, dibatasi, atau embed Instagram berubah.</p>
      <a class="fb-link" href="https://www.instagram.com/" data-placeholder-link>Buka di Instagram ${svg('upRight', 2.2)}</a>
    </div>
    <p class="fb-name">${c.name}</p>
  </div>`
}
function cardHTML(c, i, total, opts = {}) {
  const inner = c.state === 'facade' ? poster(c, i) : c.state === 'loaded' ? embedMock(c) : fallbackBody(c)
  const cls = `tst-card is-${c.state} tone-${i % 3}`
  if (opts.anat) return `<article class="${cls}"><div class="card-in">${inner}</div></article>`
  return `<article class="${cls}" tabindex="0" role="group" aria-roledescription="slide" aria-label="${i + 1} dari ${total}: ${c.handle}, ${STATE_LABEL[c.state]}"><div class="card-in">${inner}</div></article>`
}

function contextTop(mode) {
  const items = [
    ['a', 'Nadia &amp; Raka', 'Aesthetic'], ['p', 'Diandra &amp; Bayu', 'Platinum'], ['x', 'Salsa &amp; Arga', 'Exclusive'],
  ].map(([k, n, t]) => `<span class="ctx-item"><em class="${k}"></em><b>${n}</b><span>·</span><span>${t}</span></span>`).join('')
  return `<div class="ctx-ticker" aria-hidden="true"><span class="ctx-lab"><i></i>Aktivitas terkini</span>${items}</div>`
}
function contextBottom() {
  return `<div class="ctx-next" aria-hidden="true"><p class="eyebrow">Berikutnya — Katalog</p><h3>Pilih tema undanganmu.</h3><p>Section katalog (di luar wireframe ini): background putih, heading 800.</p></div>`
}

function section(mode, cards) {
  const total = cards.length
  const cardEls = cards.map((c, i) => cardHTML(c, i, total)).join('')
  return `<section class="tst" aria-label="Testimoni">
    <div class="tst-layout">
      <div class="tst-head">
        <p class="tst-eyebrow">Testimoni</p>
        <h2>Dipercaya pasangan &amp; artis untuk hari istimewa mereka.</h2>
        <p class="tst-lead">Tonton cerita mereka langsung dari Instagram — geser untuk melihat yang lain.</p>
      </div>
      <div class="tst-carousel" role="region" aria-roledescription="carousel" aria-label="Testimoni video Instagram">
        <div class="tst-track" tabindex="0" aria-label="Daftar testimoni, geser horizontal atau gunakan panah kiri dan kanan">${cardEls}</div>
      </div>
      <div class="tst-foot">
        <div class="tst-controls">
          <button type="button" class="ctl" data-prev aria-label="Testimoni sebelumnya">${svg('left', 2)}</button>
          <button type="button" class="ctl" data-next aria-label="Testimoni berikutnya">${svg('right', 2)}</button>
          <span class="tst-pos" aria-hidden="true"><b data-cur>01</b> / <span data-total>${String(total).padStart(2, '0')}</span></span>
          <span class="prog" aria-hidden="true"><i data-bar></i></span>
        </div>
        <a class="tst-ig" href="https://www.instagram.com/" data-placeholder-link>Lihat di Instagram ${svg('right', 2)}</a>
      </div>
    </div>
  </section>`
}
function page(mode, cards) {
  return `<div class="page mode-${mode}">${contextTop(mode)}${section(mode, cards)}${contextBottom()}</div>`
}
function anatomy() {
  const pre = (title, idx) => `<span class="state-pill"><i>${idx}</i>${title}</span>`
  const facade = CARDS[6][0], loaded = CARDS[6][1], fb = CARDS[6][4]
  const FAC = [['chip', 'Chip handle', 'Tinggi 28px, radius 999px, offset kiri-atas 14px; teks 12px/600 #111318; ikon Instagram 14px.'],
    ['reel', 'Tag “Reel”', 'Tinggi 24px, radius 6px, kanan-atas 14px; 11px/600 uppercase; latar ink 55% + border putih 24%.'],
    ['play', 'Tombol play (facade)', 'Lingkaran putih 56px, ikon #005EFF 22px, halo putih 16%. Di produksi seluruh poster adalah satu <code>&lt;button&gt;</code> (Enter/Space memuat embed).'],
    ['scrim', 'Scrim overlay', 'Bawah: 60% tinggi, ink 0 → .52 → .90. Atas: 80px, ink .42 → 0. Menjaga teks putih tetap ≥ 4.5:1.'],
    ['name', 'Nama / pasangan', '15px/700, putih, tracking -.01em; padding kartu 16px. Field CMS opsional.'],
    ['quote', 'Kutipan satu baris', '13px/400, rgba(255,255,255,.86), line-height 1.5; membungkus maksimal 2 baris. Field CMS opsional.']]
  const LOA = [['head', 'Header embed', 'Avatar 32px, handle 13px/700, bar meta abu-abu — dirender oleh iframe Instagram asli, bukan HTML kita.'],
    ['media', 'Area media', 'Iframe embed Instagram (rasio 9:16, lebar 100%). Placeholder abu-abu di wireframe. Tanpa autoplay; pengguna menekan play di embed.'],
    ['act', 'Footer aksi', 'Ikon like / komentar / kirim / simpan milik embed; tingginya mengikuti iframe.'],
    ['cap', 'Caption & likes', 'Konten milik embed; jangan dipakai sebagai satu-satunya sumber overlay — pakai field caption CMS (lihat Data CMS).']]
  const FAL = ['Border dashed 1px #CBD5E1, latar putih, radius 16px; chip handle & nama tetap tampil agar kartu tidak terlihat rusak.',
    'Ikon alert 52px dalam kotak radius 14px; judul 15px/700 #111318; penjelasan 13px #64748B (maks 24ch).',
    'Tombol <strong>“Buka di Instagram ↗”</strong>: outline #111318, tinggi 44px, radius 12px, 14px/600; <code>href</code> = URL sumber dari CMS.',
    'Tampil saat <code>embed.js</code> gagal/diblokir, postingan dihapus, atau waktu muat habis; URL sumber selalu tersimpan di database (PRD §16).']
  const mk = (n, x, y, light) => `<span class="mk${light ? ' light' : ''}" style="left:${x}px;top:${y}px">${n}</span>`
  const list = arr => `<ol class="anat-list">${arr.map(([id, t, d], i) => `<li><b>${i + 1}</b><span><strong>${t}.</strong> ${d}</span></li>`).join('')}</ol>`
  const stage = (card, marks, wLabel) => `<div class="anat-dim-w">${wLabel}</div><div class="anat-stage">${card}${marks}<div class="anat-dim-h"><span>526 px · rasio 9:16</span></div></div>`
  return `<div class="anat">
    <p class="anat-kicker">Anatomi kartu · skala 1:1 (ukuran desktop)</p>
    <h3 class="anat-h">Satu kartu, tiga state.</h3>
    <p class="anat-sub">Kartu selalu 9:16 dan menjadi satu-satunya tempat embed Instagram hidup. Facade menjaga halaman tetap ringan; embed asli hanya dimuat saat dibutuhkan; fallback memastikan video tetap bisa dibuka walau embed Instagram rusak.</p>
    <div class="anat-states">
      <div class="anat-col">${pre('Facade — default', '01', facade)}
        ${stage(cardHTML(facade, 0, 6, { anat: true }), mk(1, 114, 42) + mk(2, 232, 44) + mk(3, 184, 198) + mk(4, -10, 236, true) + mk(5, -10, 458) + mk(6, -10, 492), '296 px')}
        ${list(FAC)}
      </div>
      <div class="anat-col">${pre('Embed termuat', '02', loaded)}
        ${stage(cardHTML(loaded, 1, 6, { anat: true }), mk(1, 146, 30) + mk(2, 160, 236) + mk(3, -10, 466) + mk(4, -10, 502), '296 px')}
        ${list(LOA)}
      </div>
      <div class="anat-col">${pre('Fallback — gagal muat', '03', fb)}
        ${stage(cardHTML(fb, 4, 6, { anat: true }), mk(1, 116, 42) + mk(2, 176, 104) + mk(3, 262, 196) + mk(4, 250, 300, true) + mk(5, -10, 498), '296 px')}
        <ul class="anat-list">${FAL.map((t, i) => `<li><b>${i + 1}</b><span>${t}</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="anat-info-grid">
      <div class="anat-info"><h4>Ukuran &amp; tipografi</h4><ul>
        <li>Kartu <b>296×526</b> (desktop) · <b>250×444</b> (tablet) · <b>280×498</b> (mobile); rasio 9:16, radius 16px.</li>
        <li>Gap 20px (desktop/tablet), 16px (mobile). Kolom kiri 364px / 288px; gap 40 / 24px.</li>
        <li>Heading <b>48px</b> (40,8 / 32), 800, tracking -0.035em; lead 18px (17,6 / 16); eyebrow 14px/600 #005EFF.</li>
        <li>Kontrol bulat 44px; indikator 14px/600 tabular; progress 64×3px; link IG tinggi 44px.</li>
      </ul></div>
      <div class="anat-info"><h4>State &amp; pemuatan embed</h4><ul>
        <li><b>Facade</b> (default): poster placeholder + play; belum ada iframe atau script Instagram di halaman.</li>
        <li><b>Memuat</b>: klik → <code>embed.js</code> dimuat lazy (IntersectionObserver ±400px atau saat klik pertama), lalu iframe menggantikan facade; skeleton statis saat menunggu.</li>
        <li><b>Loaded</b>: iframe Instagram asli mengisi kartu; video tidak autoplay.</li>
        <li><b>Fallback</b>: embed gagal/diblokir → kartu fallback + tautan sumber (PRD §16).</li>
      </ul></div>
      <div class="anat-info"><h4>Perilaku carousel</h4><ul>
        <li>Maks <b>6</b> aktif, urutan dari CMS; 6 kartu = 1.876px konten di desktop.</li>
        <li>Prev/next menggeser <b>1 kartu</b> (stride = lebar kartu + gap); target dihitung dari indeks; nonaktif di ujung.</li>
        <li>Indikator = kartu paling kiri (<code>01 / 06</code>); progress = porsi konten terlihat (mulai ±50% di desktop, 100% di ujung).</li>
        <li><b>Fits</b> (kartu ≤ kapasitas, mis. 3 kartu di desktop): kontrol, indikator, progress disembunyikan; padding kanan dilepas; track <code>overflow:hidden</code>.</li>
        <li>0 testimoni aktif → section tidak dirender sama sekali.</li>
      </ul></div>
      <div class="anat-info"><h4>Aksesibilitas &amp; reduced motion</h4><ul>
        <li>Wrapper <code>role="region"</code> + <code>aria-roledescription="carousel"</code> + <code>aria-label</code>.</li>
        <li>Track <code>tabindex="0"</code>; panah ←/→ menggeser 1 kartu; scrollbar native disembunyikan visual, tetap bisa swipe/trackpad.</li>
        <li>Kartu <code>role="group"</code> + <code>aria-roledescription="slide"</code> + label <code>“2 dari 6”</code>.</li>
        <li>Fokus: ring 2px #005EFF, offset 3px (kartu) / 2px (tombol, link); target sentuh ≥ 44px.</li>
        <li>Reduced motion: <code>behavior:'auto'</code>, transisi progress mati; snap tetap; tanpa gerak otomatis.</li>
      </ul></div>
    </div>
    <div class="anat-cms">
      <h4><span>Data CMS</span> Tabel <code>testimonials</code> — field &amp; catatan</h4>
      <div class="anat-fields">
        <div class="anat-field"><code>instagram_url</code><span class="anat-tag req">Wajib</span><span>URL post/reel — sumber embed + tautan fallback.</span></div>
        <div class="anat-field"><code>urutan</code><span class="anat-tag req">Wajib</span><span>ASC; admin mengatur; 6 aktif pertama yang tampil.</span></div>
        <div class="anat-field"><code>aktif</code><span class="anat-tag req">Wajib</span><span>Boolean; maksimum 6 kartu tampil.</span></div>
        <div class="anat-field"><code>handle</code><span class="anat-tag opt">Opsional</span><span>Chip overlay; default diturunkan dari URL.</span></div>
        <div class="anat-field"><code>nama</code><span class="anat-tag opt">Opsional</span><span>Mis. “Nadia &amp; Raka” untuk overlay bawah.</span></div>
        <div class="anat-field"><code>kutipan</code><span class="anat-tag new">Usulan</span><span>1 kalimat pendek (maks 2 baris) untuk overlay.</span></div>
      </div>
      <p><b style="color:var(--heading);font-weight:600">Kenapa caption manual?</b> Tanpa field opsional, overlay bergantung pada Instagram oEmbed yang butuh token server-side (Laravel) dan bisa gagal atau kena rate limit. Menyimpan <code>nama</code> + <code>kutipan</code> di CMS membuat overlay tetap tampil saat embed gagal. Jika kosong, overlay hanya menampilkan handle. Semua nama, handle, dan kutipan di wireframe ini dummy — nama asli butuh izin (PRD §16).</p>
    </div>
  </div>`
}

/* ---------- Carousel: scroll-snap native + kontrol ---------- */
const prefersReduce = () => document.body.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches

function bindCarousel(root) {
  const track = root.querySelector('.tst-track')
  const prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]')
  const cur = root.querySelector('[data-cur]'), bar = root.querySelector('[data-bar]')
  const cards = [...track.querySelectorAll('.tst-card')], total = cards.length
  let raf = 0
  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth)
  const stride = () => total > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth
  const update = () => {
    const m = maxScroll(), sl = track.scrollLeft, st = Math.max(1, stride())
    prev.disabled = sl <= 1
    next.disabled = sl >= m - 1
    cur.textContent = String(Math.min(total, Math.round(sl / st) + 1)).padStart(2, '0')
    const seen = m > 0 ? (sl + track.clientWidth) / track.scrollWidth : 1
    bar.style.transform = `scaleX(${Math.max(0.04, Math.min(1, seen)).toFixed(4)})`
  }
  const go = dir => {
    const st = stride(), m = maxScroll()
    const target = dir > 0 ? Math.min(m, Math.ceil((track.scrollLeft + 2) / st) * st) : Math.max(0, Math.floor((track.scrollLeft - 2) / st) * st)
    track.scrollTo({ left: target, behavior: prefersReduce() ? 'auto' : 'smooth' })
  }
  prev.addEventListener('click', () => go(-1))
  next.addEventListener('click', () => go(1))
  track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update) }, { passive: true })
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
  })
  // Fits = jumlah kartu muat di track (tanpa padding kanan bleed): kontrol disembunyikan, track tidak digulir.
  root._fit = () => {
    root.classList.add('fits')
    if (track.scrollWidth > track.clientWidth + 1) root.classList.remove('fits')
    update()
  }
  root._fit()
}

/* ---------- Render, fit frames, chrome ---------- */
let cardCount = 6
function fitFrames() {
  document.querySelectorAll('.wf-scale').forEach(el => {
    const first = el.firstElementChild; if (!first) return
    const w = first.offsetWidth
    el.style.width = w + 'px'
    const s = Math.min(1, el.parentElement.clientWidth / w)
    el.style.transform = `scale(${s})`
    el.parentElement.style.height = (el.offsetHeight * s) + 'px'
  })
}
function render() {
  document.querySelectorAll('.wf-scale').forEach(el => {
    const f = el.dataset.frame
    el.innerHTML = f === 'anatomi' ? anatomy() : page(f, CARDS[cardCount])
  })
  document.querySelectorAll('.tst-layout').forEach(bindCarousel)
  fitFrames()
  requestAnimationFrame(() => { document.querySelectorAll('.tst-layout').forEach(r => r._fit && r._fit()); fitFrames() })
}
document.addEventListener('click', e => { if (e.target.closest('[data-placeholder-link]')) e.preventDefault() })
document.querySelectorAll('[data-count]').forEach(btn => btn.addEventListener('click', () => {
  cardCount = +btn.dataset.count
  document.querySelectorAll('[data-count]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
  render()
}))
const rmBtn = document.getElementById('btn-rm')
rmBtn.addEventListener('click', () => {
  const on = rmBtn.getAttribute('aria-pressed') !== 'true'
  rmBtn.setAttribute('aria-pressed', String(on))
  document.body.classList.toggle('rm', on)
})
addEventListener('resize', fitFrames)
render()
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { document.querySelectorAll('.tst-layout').forEach(r => r._fit && r._fit()); fitFrames() })
