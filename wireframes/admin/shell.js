/* Shared shell for the admin wireframe: icons, sidebar, header, wireframe bar, toast. No API, no storage. */
const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C21.97 6.01 17.46 2 12 2z"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  video: '<path d="m22 8-6 4 6 4V8z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  footer: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v3l2 1"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  chevdown: '<path d="m6 9 6 6 6-6"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  arrowleft: '<path d="m12 19-7-7 7-7M19 12H5"/>',
  arrowright: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkcircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4 12 14.01l-3-3"/>',
  wa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
}
const icon = (name, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] ?? ''}</svg>`

/* `file` = built wireframe page; entries without a file show a "menyusul" toast. */
const NAV = [
  { group: null, items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', file: 'dashboard.html' },
    { key: 'leads', label: 'Leads', icon: 'inbox', count: 3 },
  ] },
  { group: 'Katalog', items: [
    { key: 'themes', label: 'Tema Undangan', icon: 'palette' },
    { key: 'packages', label: 'Paket Bukutamu', icon: 'qr' },
  ] },
  { group: 'Konten', items: [
    { key: 'activity', label: 'Aktivitas Terkini', icon: 'activity' },
    { key: 'testimonials', label: 'Testimoni', icon: 'video' },
    { key: 'features', label: 'Fitur', icon: 'sparkles' },
    { key: 'faq', label: 'FAQ', icon: 'help' },
    { key: 'footer', label: 'Footer', icon: 'footer' },
    { key: 'pages', label: 'Halaman Produk', icon: 'file' },
  ] },
  { group: 'Promo', items: [
    { key: 'announcement', label: 'Announcement Bar', icon: 'megaphone' },
    { key: 'popup', label: 'Popup Booking', icon: 'calendar' },
  ] },
]

const WF_PAGES = [
  ['index.html', 'Daftar'], ['login.html', 'Login'], ['dashboard.html', 'Dashboard'],
]

function wfBar(current, extra = '') {
  const links = WF_PAGES.map(([f, l]) => `<a href="${f}"${f === current ? ' aria-current="page"' : ''}>${l}</a>`).join('')
  return `<div class="wf-bar" role="region" aria-label="Kontrol wireframe"><strong>Admin CMS · wireframe</strong>${links}${extra}</div>`
}

function navItem(it, active) {
  const href = it.file ?? '#'
  const cur = it.key === active ? ' aria-current="page"' : ''
  const todo = it.file ? '' : ' data-todo'
  const count = it.count ? `<span class="count" aria-label="${it.count} perlu tindakan">${it.count}</span>` : ''
  return `<a class="nav-item" href="${href}"${cur}${todo}>${icon(it.icon)}<span>${it.label}</span>${count}</a>`
}

function sidebar(active) {
  const groups = NAV.map(g => `<div class="nav-group">${g.group ? `<p class="nav-label">${g.group}</p>` : ''}${g.items.map(it => navItem(it, active)).join('')}</div>`).join('')
  return `<aside class="side" id="side" aria-label="Navigasi admin">
    <div class="side-brand"><span class="wordmark">diamengundang<i>.</i></span><span class="side-badge">Admin</span></div>
    <nav class="side-nav">${groups}</nav>
    <div class="side-foot">${navItem({ key: 'settings', label: 'Pengaturan', icon: 'settings' }, active)}</div>
  </aside>`
}

function header(crumbs) {
  const trail = crumbs.map((c, i) => i === crumbs.length - 1 ? `<b>${c}</b>` : `<span>${c}</span>${icon('chevron')}`).join('')
  return `<header class="head">
    <button class="btn btn-ghost btn-icon head-menu" type="button" aria-label="Buka menu" aria-controls="side" aria-expanded="false" data-nav-toggle>${icon('menu')}</button>
    <nav class="crumb" aria-label="Breadcrumb">${trail}</nav>
    <div class="head-actions">
      <a class="btn btn-outline btn-sm btn-view-site" href="../../web/" data-todo>${icon('external')}<span>Lihat situs</span></a>
      <div class="acct">
        <button class="acct-btn" type="button" aria-haspopup="menu" aria-expanded="false" data-acct>
          <span class="avatar" aria-hidden="true">DM</span><span class="acct-name">Admin</span>${icon('chevdown')}
        </button>
        <div class="acct-menu" role="menu" hidden>
          <p>Masuk sebagai <b>admin@diamengundang.id</b></p>
          <a role="menuitem" href="#" data-todo>${icon('settings')}Pengaturan</a>
          <a role="menuitem" href="login.html?state=logout">${icon('logout')}Keluar</a>
        </div>
      </div>
    </div>
  </header>`
}

function toast(msg) {
  let t = document.querySelector('.toast')
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t) }
  t.innerHTML = `${icon('checkcircle')}<span>${msg}</span>`
  t.hidden = false
  clearTimeout(toast.timer)
  toast.timer = setTimeout(() => { t.hidden = true }, 2600)
}

/** Mounts the admin shell around `#content`. */
function mountShell({ active, crumbs, wfExtra = '', file }) {
  const content = document.getElementById('content')
  const app = document.createElement('div')
  app.className = 'app'
  app.innerHTML = `${sidebar(active)}<div class="scrim" data-nav-close></div><div class="main">${header(crumbs)}</div>`
  app.querySelector('.main').append(content)
  document.body.prepend(app)
  document.body.insertAdjacentHTML('afterbegin', wfBar(file, wfExtra))
  wireShell(app)
}

function wireShell(app) {
  const toggle = app.querySelector('[data-nav-toggle]')
  const setNav = open => { app.classList.toggle('nav-open', open); toggle?.setAttribute('aria-expanded', String(open)); if (open) app.querySelector('.side a')?.focus() }
  toggle?.addEventListener('click', () => setNav(!app.classList.contains('nav-open')))
  app.querySelector('[data-nav-close]')?.addEventListener('click', () => setNav(false))
  const acct = app.querySelector('[data-acct]')
  const menu = app.querySelector('.acct-menu')
  acct?.addEventListener('click', () => { const open = menu.hidden; menu.hidden = !open; acct.setAttribute('aria-expanded', String(open)) })
  document.addEventListener('click', e => { if (menu && !menu.hidden && !e.target.closest('.acct')) { menu.hidden = true; acct.setAttribute('aria-expanded', 'false') } })
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return
    if (app.classList.contains('nav-open')) { setNav(false); toggle.focus() }
    if (menu && !menu.hidden) { menu.hidden = true; acct.setAttribute('aria-expanded', 'false'); acct.focus() }
  })
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-todo]')
    if (!a) return
    e.preventDefault()
    toast('Wireframe halaman ini menyusul.')
  })
}
