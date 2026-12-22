const query = new URLSearchParams(location.search);
const $ = id => document.getElementById(id);
const embedded = query.has('embed');
const frame = query.get('frame') || 'desktop';
if (embedded) renderDemo(); else renderShell();
function renderShell() {
  if (frame === 'mobile') document.body.classList.add('solo');
  if (frame === 'anatomi') { $('demo').hidden = true; $('controls')?.remove(); document.querySelector('.controls').hidden = true; }
  $('variant').value = query.get('variant') === 'b' ? 'b' : 'a';
  $('sample').value = query.get('sample') || '0';
  const width = frame === 'mobile' ? Math.max(320, Math.min(600, Number(query.get('w')) || 390)) : frame === 'tablet' ? 1024 : 1440;
  const height = frame === 'mobile' ? innerHeight : 800;
  $('frame-title').textContent = `${frame === 'mobile' ? 'Mobile' : frame === 'tablet' ? 'Tablet' : 'Desktop'} · ${width}`;
  $('frame-tag').textContent = frame === 'mobile' ? 'C' : frame === 'tablet' ? 'B' : 'A';
  const preview = $('preview'); preview.width = width; preview.height = height;
  preview.src = `index.html?embed=1&variant=${$('variant').value}&sample=${$('sample').value}`;
  function fit() {
    const scale = Math.min(1, document.querySelector('.frame-wrap').clientWidth / width);
    preview.style.transform = `scale(${scale})`;
    document.querySelector('.frame-wrap').style.height = `${height * scale}px`;
    document.querySelector('.frame-wrap').style.width = `${width}px`;
  }
  fit(); addEventListener('resize', fit);
  function config() { preview.contentWindow.postMessage({ kind: 'config', variant: $('variant').value, sample: +$('sample').value, active: $('active').value === 'on', schedule: $('schedule').value, rm: $('motion').checked, busy: $('busy').checked }, '*'); }
  for (const id of ['variant','sample','active','schedule','motion','busy']) $(id).addEventListener('change', config);
  preview.addEventListener('load', config);
  $('trigger').onclick = () => preview.contentWindow.postMessage({kind:'trigger'}, '*');
  $('reload').onclick = () => { preview.src = preview.src; };
  addEventListener('message', e => { if (e.source === preview.contentWindow && e.data.kind === 'status') $('status').textContent = e.data.text; });
}
function renderDemo() {
  document.body.className = 'mock';
  document.body.innerHTML = `<div id="page-content"><nav aria-label="Halaman contoh"><span class="brand">diamengundang.</span><a href="#form-lead">Konsultasi</a></nav><main><section><p class="demo-notice">Halaman contoh untuk menguji scroll. Bukan halaman produksi.</p><h1>Undangan digital untuk momen istimewamu.</h1><p>Pilih tema undangan dan siapkan penerimaan tamu dalam satu tempat.</p><a href="#katalog">Lihat koleksi tema</a><div class="placeholder" aria-hidden="true"><div class="block"></div><div class="block"></div><div class="block"></div></div></section><section id="katalog"><h2>Koleksi tema</h2><p>Area katalog contoh. Terus gulir untuk mencoba pemicu popup.</p><div class="placeholder" aria-hidden="true"><div class="block"></div><div class="block"></div><div class="block"></div></div></section><section><h2>Bukutamu Digital</h2><p>Area fitur contoh.</p><div class="placeholder" aria-hidden="true"><div class="block"></div><div class="block"></div><div class="block"></div></div></section><section id="form-lead"><h2 id="form-title" tabindex="-1">Konsultasikan kebutuhanmu.</h2><p>Form contoh. Isian tidak disimpan atau dikirim.</p><label>Nama<input id="lead-name" autocomplete="off"></label><label>Nomor WhatsApp<input type="tel" autocomplete="off"></label></section></main><footer>diamengundang. · Halaman contoh</footer></div><div id="announce" class="sr" aria-live="polite"></div><div id="layer" class="promo-layer" hidden><div id="popup" class="promo-card" role="dialog" aria-modal="true" aria-labelledby="promo-title"><div class="handle" aria-hidden="true"></div><h2 id="promo-title" class="sr"></h2><div class="promo-art"><img id="promo-image" width="1080" height="1350" alt=""></div><button id="close" class="close" aria-label="Tutup promo">×</button><div class="promo-actions"><a id="promo-cta" class="cta" href="/#form-lead">Konsultasi Sekarang</a><button id="later" class="later">Nanti saja</button></div></div></div>`;
  const cfg = { variant: query.get('variant') || 'a', sample: +(query.get('sample') || 0), active: true, schedule: 'inside', rm:false, busy:false };
  let used = false, reached = false, state = 'closed', previous = null, timer, savedPadding = '', savedOverflow = '';
  window.promoEvents = [];
  const layer = $('layer'), card = $('popup'), content = $('page-content');
  const reduced = () => cfg.rm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function event(name) { window.promoEvents.push({event:name}); window.dispatchEvent(new CustomEvent(name)); }
  function depth() { const total = document.documentElement.scrollHeight - innerHeight; return total > 0 ? scrollY / total : 0; }
  function report() { parent.postMessage({ kind:'status', text:`${state} · Scroll ${Math.round(depth()*100)}% · ${window.promoEvents.map(e=>e.event).join(', ') || 'Belum ada event'}` }, '*'); }
  function eligible() { const now = PROMO.dates[cfg.schedule]; return cfg.active && now >= PROMO.start && now <= PROMO.end; }
  function formVisible() { const r = $('form-lead').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }
  function blocked() { return cfg.busy || !!document.querySelector('dialog[open]') || $('form-lead').contains(document.activeElement) || formVisible(); }
  function apply() {
    const s = PROMO.samples[cfg.sample];
    $('promo-image').src = promoImage(cfg.sample); $('promo-image').alt = `${s.title}. Gambar contoh, bukan penawaran aktif.`;
    $('promo-title').textContent = $('promo-image').alt;
    layer.classList.toggle('variant-b', cfg.variant === 'b');
    card.setAttribute('aria-modal', String(cfg.variant === 'a'));
    document.body.classList.toggle('rm', cfg.rm);
  }
  function unlock() { content.inert = false; document.body.style.overflow = savedOverflow; document.body.style.paddingRight = savedPadding; }
  function attempt() {
    if (used || !reached || !eligible()) { report(); return; }
    if (blocked()) { state = 'deferred'; report(); return; }
    used = true; previous = document.activeElement; state = 'opening'; layer.hidden = false;
    if (cfg.variant === 'a') {
      savedPadding = document.body.style.paddingRight; savedOverflow = document.body.style.overflow;
      const gap = innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = `${gap}px`; document.body.style.overflow = 'hidden'; content.inert = true;
      $('close').focus({preventScroll:true});
    } else $('announce').textContent = 'Promo tersedia. Gunakan tombol Konsultasi Sekarang atau Tutup promo.';
    layer.getBoundingClientRect(); layer.classList.add('shown'); event('promo_popup_view'); report();
    clearTimeout(timer); timer = setTimeout(() => { state = 'open'; report(); }, reduced() ? 0 : 220);
  }
  function close(go = false) {
    if (layer.hidden || state === 'closing') return;
    state = 'closing'; layer.classList.remove('shown'); report(); clearTimeout(timer);
    timer = setTimeout(() => {
      layer.hidden = true; state = 'closed'; if (cfg.variant === 'a') unlock();
      if (go) {
        history.replaceState(null, '', '#form-lead');
        $('form-title').focus({preventScroll:true});
        $('form-title').scrollIntoView({behavior: reduced() ? 'instant' : 'smooth', block:'start'});
      } else if (cfg.variant === 'a' || card.contains(document.activeElement)) previous?.focus({preventScroll:true});
      report();
    }, reduced() ? 0 : 220);
  }
  $('close').onclick = () => close(); $('later').onclick = () => close();
  layer.onclick = e => { if (e.target === layer && cfg.variant === 'a') close(); };
  $('promo-cta').onclick = e => { e.preventDefault(); event('promo_popup_cta_click'); close(true); };
  document.addEventListener('keydown', e => {
    if (layer.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab' && cfg.variant === 'a') {
      const buttons = [$('close'), $('promo-cta'), $('later')];
      if (e.shiftKey && document.activeElement === buttons[0]) { e.preventDefault(); buttons[2].focus(); }
      else if (!e.shiftKey && document.activeElement === buttons[2]) { e.preventDefault(); buttons[0].focus(); }
    }
  });
  addEventListener('scroll', () => { if (depth() >= .3) reached = true; attempt(); }, {passive:true});
  document.addEventListener('focusout', () => setTimeout(attempt, 0));
  addEventListener('message', e => {
    if (e.source !== parent) return;
    if (e.data.kind === 'config') {
      if (!layer.hidden) { clearTimeout(timer); layer.hidden = true; layer.classList.remove('shown'); if(cfg.variant === 'a') unlock(); previous?.focus({preventScroll:true}); state = 'closed'; }
      Object.assign(cfg, e.data); apply(); attempt();
    }
    if (e.data.kind === 'trigger') { window.scrollTo(0, Math.ceil((document.documentElement.scrollHeight-innerHeight)*.3)); }
  });
  window.promoDemo = { trigger: () => { reached = true; attempt(); }, getState: () => state, config: cfg };
  apply(); report();
}
