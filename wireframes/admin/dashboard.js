/* Dashboard wireframe. All numbers and names are invented sample data ("Contoh"). States: ?state=normal|empty|loading|error */
const STATE = new URLSearchParams(location.search).get('state') || 'normal'

const LEADS = [
  { name: 'Rani & Bagas', wa: '0812-3456-7801', date: '14 Feb 2027', city: 'Bandung', src: 'Instagram', status: 'gagal', at: '10 menit lalu' },
  { name: 'Putri Maharani', wa: '0857-1122-3344', date: '6 Mar 2027', city: 'Tangerang', src: 'TikTok', status: 'baru', at: '42 menit lalu' },
  { name: 'Dimas Prakoso', wa: '0813-9988-7766', date: '20 Jan 2027', city: 'Bekasi', src: 'Rekomendasi teman', status: 'baru', at: '2 jam lalu' },
  { name: 'Ayu Lestari', wa: '0821-5566-7788', date: '28 Des 2026', city: 'Jakarta', src: 'Undangan teman', status: 'dihubungi', at: 'Kemarin, 19.20' },
  { name: 'Fajar & Nisa', wa: '0896-1234-5678', date: '11 Apr 2027', city: 'Depok', src: 'Vendor partner', status: 'selesai', at: 'Kemarin, 14.05' },
]
const STATUS_LABEL = { baru: 'Baru', dihubungi: 'Dihubungi', selesai: 'Selesai', gagal: 'Gagal kirim' }
const chip = s => `<span class="chip ${s}">${STATUS_LABEL[s]}</span>`

function stats(empty) {
  const n = v => empty ? '0' : v
  return `<section class="stats" aria-label="Ringkasan">
    <div class="card stat"><span class="label">${icon('inbox')}Lead baru</span><span class="value">${n('12')}</span><span class="meta">${empty ? 'Belum ada lead masuk' : '7 hari terakhir · 3 hari ini'}</span><a class="stretch" href="#" data-todo><span class="sr-only">Lihat lead baru</span></a></div>
    <div class="card stat${empty ? '' : ' is-alert'}"><span class="label">${icon('alert')}Gagal kirim WhatsApp</span><span class="value">${n('3')}</span><span class="meta">${empty ? 'Semua pesan terkirim' : 'Perlu dikirim ulang'}</span><a class="stretch" href="#" data-todo><span class="sr-only">Lihat lead gagal kirim</span></a></div>
    <div class="card stat"><span class="label">${icon('calendar')}Kuota booking Desember</span><span class="value">${empty ? '–' : '18<small style="font-size:16px;color:var(--muted);font-weight:600"> / 30</small>'}</span><span class="meta">${empty ? 'Kuota bulan ini belum diatur' : '12 slot tersisa'}</span>${empty ? '' : '<div class="meter" aria-hidden="true"><i style="width:60%"></i></div>'}</div>
    <div class="card stat"><span class="label">${icon('megaphone')}Promo aktif</span><span class="value">${n('2')}</span><span class="meta">${empty ? 'Tidak ada promo yang tayang' : 'Announcement bar + popup booking'}</span></div>
  </section>`
}

function tasks(empty) {
  if (empty) return `<div class="empty"><span class="ico">${icon('checkcircle')}</span><b>Tidak ada yang perlu ditindaklanjuti</b><span>Lead gagal kirim akan muncul di sini.</span></div>`
  const failed = [
    { name: 'Rani & Bagas', why: 'Pesan pelanggan gagal · nomor tidak terdaftar di WhatsApp', at: '10 menit lalu' },
    { name: 'Hendra Wijaya', why: 'Pesan admin gagal · StarSender timeout', at: '3 jam lalu' },
    { name: 'Salsa & Rizky', why: 'Pesan pelanggan gagal · kuota perangkat habis', at: 'Kemarin' },
  ]
  return `<ul class="tasks">${failed.map(f => `<li>
    <span class="task-ico">${icon('alert')}</span>
    <span class="task-copy"><b>${f.name}</b><span>${f.why} · ${f.at}</span></span>
    <button class="btn btn-outline btn-sm" type="button" data-resend="${f.name}">${icon('refresh')}Kirim ulang</button>
  </li>`).join('')}</ul>`
}

function recent(empty) {
  if (empty) return `<div class="empty"><span class="ico">${icon('inbox')}</span><b>Belum ada lead</b><span>Lead dari form di situs akan tampil di sini.</span></div>`
  return `<div class="table-wrap"><table class="tbl stack">
    <thead><tr><th scope="col">Nama</th><th scope="col">Tanggal acara</th><th scope="col">Sumber</th><th scope="col">Status</th></tr></thead>
    <tbody>${LEADS.map(l => `<tr>
      <td class="who" data-k="who"><b><a href="#" data-todo>${l.name}</a></b><span>${l.city} · ${l.at}</span></td>
      <td class="num" data-k="date">${l.date}</td><td data-k="src">${l.src}</td><td data-k="status">${chip(l.status)}</td>
    </tr>`).join('')}</tbody></table></div>`
}

function promos(empty) {
  if (empty) return `<div class="empty"><span class="ico">${icon('megaphone')}</span><b>Tidak ada promo aktif</b><span>Atur announcement bar atau popup booking.</span></div>`
  return `<ul class="status-list">
    <li><b>Announcement bar</b><span class="chip selesai">Tayang</span><small>"Diskon akhir tahun 30%" · sampai 31 Des 2026, 23.59 WIB</small></li>
    <li><b>Popup booking slot</b><span class="chip selesai">Tayang</span><small>Hanya di beranda · sampai 5 Jan 2027, 23.59 WIB</small></li>
    <li><b>Kuota Januari 2027</b><span class="chip muted">Belum diatur</span><small>Isi kuota bulan depan agar popup bisa menampilkan sisa slot saat bulan ini penuh.</small></li>
  </ul>`
}

function shortcuts() {
  const s = [['plus', 'Tambah tema'], ['qr', 'Atur paket Bukutamu'], ['calendar', 'Atur kuota booking'], ['download', 'Export lead (CSV)']]
  return `<div class="shortcuts">${s.map(([i, l]) => `<a class="shortcut" href="#" data-todo>${icon(i)}${l}</a>`).join('')}</div>`
}

function loading() {
  const sk = (w, h) => `<span class="skel" style="width:${w};height:${h}px"></span>`
  return `<div class="page-head"><div>${sk('180px', 28)}<div style="height:8px"></div>${sk('260px', 14)}</div></div>
    <section class="stats" aria-hidden="true">${Array.from({ length: 4 }, () => `<div class="card stat">${sk('60%', 14)}${sk('40%', 30)}${sk('70%', 12)}</div>`).join('')}</section>
    <div class="dash-grid" aria-hidden="true"><div class="card card-body" style="display:grid;gap:14px">${Array.from({ length: 5 }, () => sk('100%', 20)).join('')}</div><div class="card card-body" style="display:grid;gap:14px">${Array.from({ length: 3 }, () => sk('100%', 20)).join('')}</div></div>
    <p class="sr-only" role="status">Memuat dashboard…</p>`
}

function render() {
  const el = document.getElementById('content')
  if (STATE === 'loading') { el.innerHTML = loading(); return }
  const empty = STATE === 'empty'
  el.innerHTML = `
    <div class="page-head">
      <div><h1>Selamat pagi, Admin</h1><p>Rabu, 23 Desember 2026 · Ringkasan situs dan lead. <span class="wf-tag">Contoh data</span></p></div>
      <a class="btn btn-primary" href="#" data-todo>${icon('inbox')}Buka semua lead</a>
    </div>
    ${STATE === 'error' ? `<div class="alert danger" role="alert" style="margin-bottom:20px">${icon('alert')}<div><b>Data dashboard gagal dimuat.</b> Periksa koneksi lalu coba lagi. <button class="btn btn-outline btn-sm" type="button" style="margin-left:8px" onclick="location.search='?state=normal'">Coba lagi</button></div></div>` : ''}
    ${stats(empty)}
    <div class="dash-grid">
      <div class="dash-col">
        <section class="card" aria-labelledby="t-tasks"><div class="card-head"><h2 id="t-tasks">Perlu tindakan</h2>${empty ? '' : '<span class="chip gagal">3 gagal kirim</span>'}</div>${tasks(empty)}</section>
        <section class="card" aria-labelledby="t-recent"><div class="card-head"><h2 id="t-recent">Lead terbaru</h2><a class="link" href="#" data-todo>Lihat semua</a></div>${recent(empty)}</section>
      </div>
      <div class="dash-col">
        <section class="card" aria-labelledby="t-promo"><div class="card-head"><h2 id="t-promo">Promo &amp; popup</h2><a class="link" href="#" data-todo>Kelola</a></div>${promos(empty)}</section>
        <section class="card" aria-labelledby="t-short"><div class="card-head"><h2 id="t-short">Pintasan</h2></div>${shortcuts()}</section>
      </div>
    </div>`
  el.querySelectorAll('[data-resend]').forEach(b => b.addEventListener('click', () => {
    b.disabled = true
    b.innerHTML = `${icon('refresh')}Mengirim…`
    setTimeout(() => { b.closest('li').remove(); toast(`Pesan untuk ${b.dataset.resend} terkirim ulang. Status lead kembali "Baru".`) }, 900)
  }))
}

const stateSelect = `<label>State <select onchange="location.search='?state='+this.value">${['normal', 'empty', 'loading', 'error'].map(s => `<option${s === STATE ? ' selected' : ''}>${s}</option>`).join('')}</select></label>`
mountShell({ active: 'dashboard', crumbs: ['Dashboard'], wfExtra: stateSelect, file: 'dashboard.html' })
if (STATE === 'empty') document.querySelectorAll('.side .count').forEach(c => c.remove())
render()
