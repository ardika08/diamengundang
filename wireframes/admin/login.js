/* Auth wireframe (PRD §4.4, §9.6): login, lupa password, reset password. No request is ever sent.
   States: ?state=login|error|loading|logout|forgot|forgot-error|sent|reset|reset-error|reset-done|expired */
const STATE = new URLSearchParams(location.search).get('state') || 'login'
const go = s => { location.search = `?state=${s}` }
const err = (id, msg) => `<span class="err" id="${id}">${icon('alert')}${msg}</span>`

function pwField({ id, label, invalid, errMsg, auto = 'current-password', hint = '' }) {
  return `<label class="field" for="${id}"><span>${label}</span>
    <span class="input${invalid ? ' is-invalid' : ''}">${icon('lock')}<input id="${id}" type="password" autocomplete="${auto}" required${invalid ? ` aria-invalid="true" aria-describedby="${id}-err"` : hint ? ` aria-describedby="${id}-hint"` : ''}>
      <button class="pw-toggle" type="button" aria-label="Tampilkan password" aria-pressed="false" data-pw="${id}">${icon('eye')}</button></span>
    ${invalid ? err(`${id}-err`, errMsg) : hint ? `<span class="hint" id="${id}-hint">${hint}</span>` : ''}</label>`
}

const VIEWS = {
  login: () => `
    <div><h1>Masuk ke Admin</h1><p style="margin-top:6px;color:var(--muted)">Pakai email dan password akun admin Diamengundang.</p></div>
    ${STATE === 'logout' ? `<div class="alert ok" role="status">${icon('checkcircle')}Kamu sudah keluar.</div>` : ''}
    ${STATE === 'error' ? `<div class="alert danger" role="alert">${icon('alert')}<span>Email atau password salah. Periksa lagi, atau atur ulang password.</span></div>` : ''}
    <form class="auth-card" style="gap:16px" novalidate data-form="login">
      <label class="field" for="email"><span>Email</span><span class="input">${icon('mail')}<input id="email" type="email" autocomplete="username" value="${STATE === 'error' ? 'admin@diamengundang.id' : ''}" required></span></label>
      ${/* One generic banner on failure; never say which field was wrong (no account enumeration). */ pwField({ id: 'password', label: 'Password' })}
      <div class="row"><label class="check"><input type="checkbox">Ingat saya</label><a href="?state=forgot">Lupa password?</a></div>
      <button class="btn btn-primary btn-lg" type="submit"${STATE === 'loading' ? ' disabled aria-busy="true"' : ''}>${STATE === 'loading' ? '<span class="spinner" aria-hidden="true"></span>Memeriksa…' : 'Masuk'}</button>
    </form>`,
  forgot: () => `
    <a class="auth-back" href="?state=login">${icon('arrowleft')}Kembali ke login</a>
    <div><h1>Lupa password</h1><p style="margin-top:6px;color:var(--muted)">Masukkan email akun admin. Kami kirim tautan untuk membuat password baru.</p></div>
    <form class="auth-card" style="gap:16px" novalidate data-form="forgot">
      <label class="field" for="email"><span>Email</span><span class="input${STATE === 'forgot-error' ? ' is-invalid' : ''}">${icon('mail')}<input id="email" type="email" autocomplete="username" value="${STATE === 'forgot-error' ? 'admin@diamengundang' : ''}" required${STATE === 'forgot-error' ? ' aria-invalid="true" aria-describedby="email-err"' : ''}></span>
        ${STATE === 'forgot-error' ? err('email-err', 'Format email belum benar.') : ''}</label>
      <button class="btn btn-primary btn-lg" type="submit">Kirim tautan reset</button>
    </form>`,
  // Same message whether or not the email exists (no account enumeration).
  sent: () => `
    <div class="empty" style="padding:0;justify-items:start;text-align:left"><span class="ico" style="background:var(--primary-soft);color:var(--primary)">${icon('mail')}</span></div>
    <div><h1>Cek email kamu</h1><p style="margin-top:6px;color:var(--muted)">Kalau email tersebut terdaftar sebagai admin, tautan reset password sudah dikirim. Tautan berlaku 60 menit. Cek juga folder spam.</p></div>
    <button class="btn btn-outline btn-lg" type="button" data-resend-mail>Kirim ulang tautan</button>
    <a class="auth-back" href="?state=login">${icon('arrowleft')}Kembali ke login</a>`,
  reset: () => `
    <div><h1>Buat password baru</h1><p style="margin-top:6px;color:var(--muted)">Untuk akun <b style="color:var(--heading)">admin@diamengundang.id</b>.</p></div>
    <form class="auth-card" style="gap:16px" novalidate data-form="reset">
      ${pwField({ id: 'pw1', label: 'Password baru', auto: 'new-password', hint: 'Minimal 8 karakter.', invalid: STATE === 'reset-error', errMsg: 'Minimal 8 karakter.' })}
      ${pwField({ id: 'pw2', label: 'Ulangi password baru', auto: 'new-password', invalid: STATE === 'reset-error', errMsg: 'Password tidak sama.' })}
      <button class="btn btn-primary btn-lg" type="submit">Simpan password</button>
    </form>`,
  done: () => `
    <div class="empty" style="padding:0;justify-items:start;text-align:left"><span class="ico" style="background:var(--ok-soft);color:var(--ok)">${icon('checkcircle')}</span></div>
    <div><h1>Password diperbarui</h1><p style="margin-top:6px;color:var(--muted)">Silakan masuk dengan password baru.</p></div>
    <a class="btn btn-primary btn-lg" href="?state=login">Ke halaman login</a>`,
  expired: () => `
    <div class="empty" style="padding:0;justify-items:start;text-align:left"><span class="ico" style="background:var(--warn-soft);color:var(--warn)">${icon('alert')}</span></div>
    <div><h1>Tautan sudah tidak berlaku</h1><p style="margin-top:6px;color:var(--muted)">Tautan reset hanya bisa dipakai sekali dan berlaku 60 menit. Minta tautan baru.</p></div>
    <a class="btn btn-primary btn-lg" href="?state=forgot">Minta tautan baru</a>`,
}
const VIEW_OF = { login: 'login', error: 'login', loading: 'login', logout: 'login', forgot: 'forgot', 'forgot-error': 'forgot', sent: 'sent', reset: 'reset', 'reset-error': 'reset', 'reset-done': 'done', expired: 'expired' }

const states = Object.keys(VIEW_OF)
document.body.insertAdjacentHTML('afterbegin', wfBar('login.html', `<label>State <select onchange="location.search='?state='+this.value">${states.map(s => `<option${s === STATE ? ' selected' : ''}>${s}</option>`).join('')}</select></label>`))

const root = document.getElementById('content')
root.innerHTML = `<div class="auth-card"><span class="wordmark" style="display:none">diamengundang<i>.</i></span>${VIEWS[VIEW_OF[STATE] ?? 'login']()}</div>`
if (matchMedia('(max-width: 1023.98px)').matches) root.querySelector('.wordmark').style.display = 'block'

root.querySelectorAll('[data-pw]').forEach(b => b.addEventListener('click', () => {
  const input = document.getElementById(b.dataset.pw)
  const show = input.type === 'password'
  input.type = show ? 'text' : 'password'
  b.setAttribute('aria-pressed', String(show))
  b.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password')
  b.innerHTML = icon(show ? 'eyeoff' : 'eye')
}))
root.querySelector('[data-form="login"]')?.addEventListener('submit', e => { e.preventDefault(); go('loading'); })
if (STATE === 'loading') setTimeout(() => { location.href = 'dashboard.html' }, 1100)
root.querySelector('[data-form="forgot"]')?.addEventListener('submit', e => { e.preventDefault(); go('sent') })
root.querySelector('[data-form="reset"]')?.addEventListener('submit', e => { e.preventDefault(); go('reset-done') })
root.querySelector('[data-resend-mail]')?.addEventListener('click', e => { e.currentTarget.disabled = true; e.currentTarget.textContent = 'Tautan dikirim ulang · tunggu 60 detik'; toast('Tautan reset dikirim ulang.') })
