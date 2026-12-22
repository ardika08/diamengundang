/* Wireframe "Ulasan Google" — render frame A/B/C (Varian A/B), clamp teks, marquee live/pause, kontrol, URL params.
   URL: ?variant=a|b  ?count=3|5|10  ?rm=1  ?pause=1  ?frame=mobile&w=360&variant=b
   Prinsip gerak: Varian A statis (hanya transisi hover/fokus). Varian B = marquee CSS; hanya berjalan saat
   .ulb-marquee.is-live (terlihat + tab tampil + tidak dijeda + bukan RM); hover/fokus menjeda lewat CSS.
   RM = tanpa animasi, salinan berulang disembunyikan, baris bisa digeser manual. */

const Q = new URLSearchParams(location.search)
const RM_MQ = matchMedia('(prefers-reduced-motion: reduce)')
const state = {
  variant: Q.get('variant') === 'b' ? 'b' : 'a',
  count: [3, 5, 10].includes(+Q.get('count')) ? +Q.get('count') : 5,
  rm: Q.get('rm') === '1',
  paused: Q.get('pause') === '1',
  solo: Q.get('frame') === 'mobile',
  w: Math.max(280, Math.min(899, parseInt(Q.get('w'), 10) || 390)),
}
const isRM = () => state.rm || RM_MQ.matches
const marquees = []
let IO = null

/* Lebar kartu & gap per mode (harus sama dengan varian-b.css) + kecepatan marquee px/dtk */
const MARQ = { desktop: { w: 318, g: 20 }, tablet: { w: 296, g: 16 }, mobile: { w: 272, g: 14 } }
const MARQ_SPEED = 36

/* ---------- Potongan markup ---------- */
function noteHTML() {
  return `<p class="ul-demo-note">${svg('info', 2)}${COPY.note}</p>`
}
function headHTML(uid) {
  const h2 = COPY.h2.replace('Diamengundang.', '<span class="ul-acc">Diamengundang.</span>')
  return `<header class="ul-head">
    <div><p class="ul-eyebrow">${COPY.eyebrow}</p><h2 id="${uid}">${h2}</h2></div>
    <p class="ul-lead">${COPY.lead}</p>
  </header>`
}
function ctxHTML() {
  return {
    prev: `<div class="ctx ctx-prev" aria-hidden="true"><span>Sebelumnya — Bukutamu Digital</span><b>Penerimaan tamu yang rapi, dari pintu masuk sampai laporan.</b></div>`,
    next: `<div class="ctx ctx-next" aria-hidden="true"><span>Berikutnya — FAQ</span><b>Pertanyaan yang sering diajukan.</b></div>`,
  }
}

/* Ringkasan rating (Varian A). Semua angka contoh; teks aksesibel menyebut "contoh". */
function summaryHTML() {
  const rows = distRows().map(d => `<li><span class="uls-dl">${d.star}${svg('star', 1.6)}</span><span class="uls-bar" aria-hidden="true"><i style="width:${d.pct.toFixed(1)}%"></i></span><span class="uls-dv">${d.label}</span></li>`).join('')
  const avgAria = `Rating contoh ${fmt1(META.average)} dari 5`
  return `<aside class="ula-sum" aria-label="Ringkasan rating Google Maps (data contoh)">
    <div class="uls-top">${gMark('lg')}<div class="uls-top-t"><b>Google Maps</b><span>Ringkasan rating</span></div><span class="ul-chip-ex">Contoh</span></div>
    <div class="uls-score">
      <div class="uls-num" aria-hidden="true">${fmt1(META.average)}</div>
      <div class="uls-score-r">${starsHTML(META.average, 'lg', avgAria)}<p>dari <b>${META.totalLabel} ulasan</b></p></div>
    </div>
    <ul class="uls-dist" aria-label="Distribusi bintang (contoh, dari ${META.total} ulasan)">${rows}</ul>
    <div class="uls-ctas">
      <a class="ul-btn ul-btn-primary" href="${META.placeUrl}" target="_blank" rel="noopener noreferrer" aria-label="${COPY.ctaMapsShort} (tab baru)">${COPY.ctaMapsShort}${svg('arrowUp', 2.2, 'ico-move')}</a>
      <a class="ul-btn ul-btn-ghost" href="${META.writeUrl}" target="_blank" rel="noopener noreferrer" aria-label="${COPY.ctaWrite} di Google Maps (tab baru)">${svg('pen', 2)}${COPY.ctaWrite}</a>
    </div>
    <p class="uls-foot">${svg('info', 2)}<span>Angka &amp; ulasan di atas adalah <b>contoh</b> untuk wireframe. Di produksi, rating dan jumlah ulasan diambil dari profil Google Bisnis Diamengundang.</span></p>
  </aside>`
}

/* Kartu ulasan Varian A (dinding) */
function cardA(r, opts = {}) {
  const { feat = false, wide = false } = opts
  if (feat) {
    return `<article class="ulc is-feat" data-rid="${r.id}">
      <div class="ulc-head">${avatarHTML(r, 'lg')}<div class="ulc-who"><h3 class="ulc-name">${esc(r.name)}</h3><p class="ulc-meta">${esc(r.city)} · ${esc(r.time)}</p></div>${serviceTag(r)}</div>
      <blockquote class="ulf-quote"><span class="ulf-mark" aria-hidden="true">${svg('quote', 1.9)}</span><p>&ldquo;${esc(r.text)}&rdquo;</p></blockquote>
      <div class="ulf-bot">${starsHTML(r.rating, 'md', `Rating ${r.rating} dari 5`)}<span class="ulc-src">${gMark('sm')}${COPY.attribution}</span><a class="ulc-link" href="${r.url}" target="_blank" rel="noopener noreferrer" aria-label="Baca ulasan ${esc(r.name)} di Google Maps (tab baru)">${COPY.reviewLink}${svg('arrowUp', 2.2)}</a></div>
    </article>`
  }
  return `<article class="ulc${wide ? ' is-wide-last' : ''}" data-rid="${r.id}">
    <div class="ulc-head">${avatarHTML(r)}<div class="ulc-who"><h3 class="ulc-name">${esc(r.name)}</h3><p class="ulc-meta">${esc(r.city)} · ${esc(r.time)}</p></div></div>
    <div class="ulc-rate">${starsHTML(r.rating, 'sm', `Rating ${r.rating} dari 5`)}${serviceTag(r)}</div>
    <p class="ulc-text">${esc(r.text)}</p>
    <a class="ulc-more" href="${r.url}" target="_blank" rel="noopener noreferrer" aria-label="${COPY.moreAria} ${esc(r.name)} di Google Maps (tab baru)">${COPY.more}${svg('arrowUp', 2.3)}</a>
    <div class="ulc-foot"><span class="ulc-src">${gMark('sm')}${COPY.attribution}</span><a class="ulc-link" href="${r.url}" target="_blank" rel="noopener noreferrer" aria-label="Baca ulasan ${esc(r.name)} di Google Maps (tab baru)">${COPY.reviewLink}${svg('arrowUp', 2.2)}</a></div>
  </article>`
}
function wallHTML(list) {
  const [feat, ...rest] = list
  const items = rest.map((r, i) => `<li${i === rest.length - 1 && rest.length % 2 === 1 ? ' class="is-wide-last"' : ''}>${cardA(r, { wide: i === rest.length - 1 && rest.length % 2 === 1 })}</li>`).join('')
  return `<ul class="ula-wall" role="list" aria-label="Ulasan contoh dari Google Maps">
    <li class="is-feat">${cardA(feat, { feat: true })}</li>${items}
  </ul>`
}
function sectionA(list, mode) {
  const uid = `ul-title-a-${mode}`
  return `<section class="ul ul-a ul-frame" data-variant="a" aria-labelledby="${uid}">
    <div class="ul-in">${noteHTML()}${headHTML(uid)}
      <div class="ula-grid">${summaryHTML()}${wallHTML(list)}</div>
    </div>
  </section>`
}

/* ---------- Varian B: pil rating + marquee dua baris ---------- */
function pillHTML() {
  return `<div class="ulb-pill">
    <div class="ulb-pill-a">${gMark('lg')}<span class="ulb-pill-rate" role="img" aria-label="Rating contoh ${fmt1(META.average)} dari 5"><b aria-hidden="true">${fmt1(META.average)}</b>${starsHTML(META.average, 'md')}</span><span class="ulb-pill-cnt">dari <b>${META.totalLabel} ulasan</b></span><span class="ul-chip-ex">Contoh</span></div>
    <span class="ulb-sep" aria-hidden="true"></span>
    <div class="ulb-pill-b"><a class="ulb-pill-link" href="${META.placeUrl}" target="_blank" rel="noopener noreferrer" aria-label="Buka Google Maps (tab baru)">Buka Maps${svg('arrowUp', 2.3)}</a></div>
  </div>`
}
function cardB(r, hidden) {
  const t = hidden ? ' tabindex="-1"' : ''
  return `<article class="ulb-card ulc" data-rid="${r.id}">
    <div class="ulc-head">${avatarHTML(r)}<div class="ulc-who"><h3 class="ulc-name">${esc(r.name)}</h3><p class="ulc-meta">${esc(r.city)} · ${esc(r.time)}</p></div></div>
    <div class="ulc-rate">${starsHTML(r.rating, 'xs', `Rating ${r.rating} dari 5`)}${serviceTag(r)}</div>
    <p class="ulc-text">${esc(r.text)}</p>
    <a class="ulc-more" href="${r.url}" target="_blank" rel="noopener noreferrer"${t} aria-label="${COPY.moreAria} ${esc(r.name)} di Google Maps (tab baru)">${COPY.more}${svg('arrowUp', 2.4)}</a>
    <div class="ulc-foot"><span class="ulc-src">${gMark('sm')}${COPY.attribution}</span><a class="ulc-link" href="${r.url}" target="_blank" rel="noopener noreferrer"${t} aria-label="Baca ulasan ${esc(r.name)} di Google Maps (tab baru)">${COPY.reviewLink}${svg('arrowUp', 2.2)}</a></div>
  </article>`
}
function tileB(kind, hidden) {
  const t = hidden ? ' tabindex="-1"' : ''
  if (kind === 'maps') {
    return `<div class="ulb-tile" data-tile="maps">${gMark('lg')}<b>Semua ulasan ada di Google Maps.</b><p>Baca seluruh ulasan pasangan lain langsung dari profil kami.</p><a class="ulb-tile-link" href="${META.placeUrl}" target="_blank" rel="noopener noreferrer"${t} aria-label="Lihat semua ulasan di Google Maps (tab baru)">Buka Google Maps${svg('arrowUp', 2.4)}</a></div>`
  }
  return `<div class="ulb-tile is-dark" data-tile="write">${gMark('lg')}<b>Pernah memakai Diamengundang?</b><p>Ceritakan pengalamanmu di Google Maps — membantu pasangan lain memilih.</p><a class="ulb-tile-link" href="${META.writeUrl}" target="_blank" rel="noopener noreferrer"${t} aria-label="Tulis ulasan di Google Maps (tab baru)">Tulis ulasan${svg('arrowUp', 2.4)}</a></div>`
}
/* Bagi ulasan ke 2 baris (genap | ganjil). Baris dengan <3 ulasan dilengkapi tile ajakan agar kartu
   ulasan tidak berulang. Tiap baris diulang 2 putaran bila item <4 (copy ≥ lebar kontainer), lalu
   seluruh salinan kedua aria-hidden + tabindex -1. Ulasan & tile hanya diekspos sekali ke pembaca layar. */
function marqueeHTML(list, mode) {
  const { w, g } = MARQ[mode]
  const wp = w + g
  const rows = [[], []]
  list.forEach((r, i) => rows[i % 2].push({ type: 'rev', r }))
  const pools = [['maps', 'write'], ['write', 'maps']]
  const shownTiles = new Set()
  let html = ''
  rows.forEach((items, ri) => {
    let ti = 0
    while (items.length < 3) items.push({ type: 'tile', kind: pools[ri][ti++ % 2] })
    const m = items.length
    const k = m >= 4 ? 1 : 2
    const seq = []
    for (let c = 0; c < k; c++) for (const it of items) seq.push(it)
    const dur = ((seq.length * wp) / MARQ_SPEED).toFixed(1) + 's'
    const copy = hidden => seq.map((it, idx) => {
      const rmHide = idx >= m            // putaran ulang di dalam salinan: disembunyikan juga saat RM
      let hid = hidden || rmHide         // disembunyikan dari pembaca layar + tidak bisa difokus
      if (it.type === 'tile') {
        if (!hid && !shownTiles.has(it.kind)) shownTiles.add(it.kind)
        else hid = true                  // tile yang sudah diekspos di baris lain: tetap terlihat, tapi aria-hidden
      }
      const inner = it.type === 'rev' ? cardB(it.r, hid) : tileB(it.kind, hid)
      if (rmHide) return `<div class="ul-dup" aria-hidden="true">${inner}</div>`
      return hid ? `<div class="ul-hid" aria-hidden="true">${inner}</div>` : inner
    }).join('')
    html += `<div class="ulb-row${ri === 1 ? ' is-rev' : ''}" data-row="${ri + 1}" style="--dur:${dur}">
      <div class="ulb-copy">${copy(false)}</div>
      <div class="ulb-copy ul-dup" aria-hidden="true">${copy(true)}</div>
    </div>`
  })
  return html
}
function sectionB(list, mode) {
  const uid = `ul-title-b-${mode}`
  return `<section class="ul ul-b ul-frame" data-variant="b" aria-labelledby="${uid}">
    <div class="ul-in">${noteHTML()}${headHTML(uid)}${pillHTML()}
      <div class="ulb-marquee" data-marquee>${marqueeHTML(list, mode)}</div>
      <div class="ulb-ctas">
        <a class="ul-btn ul-btn-primary" href="${META.placeUrl}" target="_blank" rel="noopener noreferrer" aria-label="${COPY.ctaMaps} (tab baru)">${COPY.ctaMaps}${svg('arrowUp', 2.2, 'ico-move')}</a>
        <a class="ul-btn ul-btn-ghost" href="${META.writeUrl}" target="_blank" rel="noopener noreferrer" aria-label="${COPY.ctaWrite} di Google Maps (tab baru)">${svg('pen', 2)}${COPY.ctaWrite}</a>
      </div>
    </div>
  </section>`
}

function pageHTML(mode) {
  const vw = mode === 'desktop' ? 1440 : mode === 'tablet' ? 1024 : 390
  const list = reviewCount(state.count)
  const { prev, next } = ctxHTML()
  const body = state.variant === 'a' ? sectionA(list, mode) : sectionB(list, mode)
  return `<div class="page mode-${mode} variant-${state.variant}" style="--vw:${vw}px">${prev}${body}${next}</div>`
}

/* ---------- Clamp teks panjang: ukur setelah render, tampilkan "Baca selengkapnya" bila terpotong ---------- */
function measureClamp() {
  document.querySelectorAll('.ulc:not(.is-feat)').forEach(card => {
    const t = card.querySelector('.ulc-text'); if (!t) return
    card.classList.add('is-clamped')
    const over = t.scrollHeight > t.clientHeight + 1
    card.classList.toggle('has-more', over)
  })
}

/* ---------- Marquee: live hanya saat terlihat, tab tampil, tidak dijeda, bukan RM ---------- */
function updateMarquees() {
  const rm = isRM()
  marquees.forEach(m => {
    const live = m.inView && !document.hidden && !state.paused && !rm
    m.el.classList.toggle('is-live', live)
    m.el.classList.toggle('is-rm', rm)
  })
}
function initMarquees() {
  marquees.length = 0
  if (IO) IO.disconnect()
  IO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { const m = marquees.find(x => x.el === en.target); if (m) m.inView = en.isIntersecting })
    updateMarquees()
  }, { threshold: 0.08 }) : null
  document.querySelectorAll('.ulb-marquee').forEach(el => {
    const m = { el, inView: !IO }
    marquees.push(m)
    if (IO) IO.observe(el)
  })
  updateMarquees()
}

/* ---------- Frame scaling & ukur tinggi ---------- */
function fitFrames() {
  if (document.body.classList.contains('wf-solo')) return
  document.querySelectorAll('.wf-scale').forEach(el => {
    const inner = el.querySelector('.page, .anat'); if (!inner) return
    const w = inner.offsetWidth || 1
    el.style.width = w + 'px'
    const s = Math.min(1, el.parentElement.clientWidth / w)
    el.style.transform = `scale(${s})`
    el.parentElement.style.height = (el.offsetHeight * s) + 'px'
  })
}
function measureHeights() {
  const box = document.querySelector('[data-heights]'); if (!box) return
  const h = sel => { const el = document.querySelector(sel); return el ? Math.round(el.offsetHeight) : 0 }
  const d = h('[data-frame="desktop"] .ul'), t = h('[data-frame="tablet"] .ul'), m = h('[data-frame="mobile"] .ul')
  box.innerHTML = `<b>Tinggi section terukur (DOM):</b> <span>Varian ${state.variant.toUpperCase()} · Desktop 1440 <code>${d} px</code></span><span>Tablet 1024 <code>${t} px</code></span><span>Mobile 390 <code>${m} px</code></span><span>Jumlah ulasan <code>${state.count}</code></span>`
  document.body.dataset.h = `${state.variant}:${state.count}:${d}/${t}/${m}`
}

/* ---------- Chrome & render ---------- */
const variantBtns = [...document.querySelectorAll('[data-set-variant]')]
const countBtns = [...document.querySelectorAll('[data-set-count]')]
const rmBtn = document.getElementById('btn-rm')
const pauseBtn = document.getElementById('btn-pause')

function updateChrome() {
  variantBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setVariant === state.variant)))
  countBtns.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.setCount === state.count)))
  rmBtn.setAttribute('aria-pressed', String(state.rm))
  pauseBtn.setAttribute('aria-pressed', String(state.paused))
  pauseBtn.disabled = state.variant !== 'b'
  pauseBtn.textContent = state.paused ? 'Lanjutkan marquee' : 'Jeda marquee'
  pauseBtn.title = state.variant === 'b' ? '' : 'Marquee hanya ada di Varian B'
  document.body.classList.toggle('rm', isRM())
  document.body.classList.toggle('paused', state.paused)
  document.body.dataset.variant = state.variant
  document.body.dataset.count = String(state.count)
}

function render() {
  document.querySelectorAll('[data-frame="desktop"], [data-frame="tablet"], [data-frame="mobile"]').forEach(el => { el.innerHTML = pageHTML(el.dataset.frame) })
  const anat = document.querySelector('[data-frame="anatomi"]'); if (anat) anat.innerHTML = anatomyHTML()
  if (state.solo) document.querySelectorAll('#sec-c .page').forEach(p => p.style.setProperty('--vw', state.w + 'px'))
  updateChrome()
  initMarquees()
  measureClamp()
  fitFrames()
  requestAnimationFrame(() => { measureClamp(); fitFrames(); measureHeights(); fitFrames() })
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureClamp(); fitFrames(); measureHeights(); fitFrames() })
}

variantBtns.forEach(b => b.addEventListener('click', () => { state.variant = b.dataset.setVariant; render() }))
countBtns.forEach(b => b.addEventListener('click', () => { state.count = +b.dataset.setCount; render() }))
rmBtn.addEventListener('click', () => { state.rm = !state.rm; updateChrome(); updateMarquees() })
pauseBtn.addEventListener('click', () => { state.paused = !state.paused; updateChrome(); updateMarquees() })
RM_MQ.addEventListener && RM_MQ.addEventListener('change', () => { updateChrome(); updateMarquees() })
document.addEventListener('visibilitychange', updateMarquees)
addEventListener('resize', () => { fitFrames(); measureClamp() })
if (state.solo) {
  document.body.classList.add('wf-solo', 'solo-' + state.variant)
  document.querySelector('#sec-c .wf-frame').style.width = state.w + 'px'
  document.querySelectorAll('#sec-c .ctx').forEach(c => { c.style.setProperty('--vw', state.w + 'px') })
}
render()
