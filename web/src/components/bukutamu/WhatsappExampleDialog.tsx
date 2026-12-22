import { useEffect, useRef } from 'react'
import { CheckCheck, X } from 'lucide-react'
import type { WhatsappKind } from '../../data/bukutamu-whatsapp'
import { QrArt } from './QrArt'
import './bukutamu-whatsapp-dialog.css'

type Props = { kind: WhatsappKind; opener: HTMLElement; onClosed: () => void }

export function WhatsappExampleDialog({ kind, opener, onClosed }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const official = kind === 'official'
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const root = document.documentElement
    const ownsLock = !root.classList.contains('kmodal-open')
    if (ownsLock) {
      root.style.setProperty('--kmodal-scrollbar', `${Math.max(0, innerWidth - root.clientWidth)}px`)
      root.classList.add('kmodal-open')
    }
    dialog.showModal()
    dialog.querySelector<HTMLButtonElement>('.bkw-close')?.focus()
    return () => {
      dialog.close()
      if (ownsLock) {
        root.classList.remove('kmodal-open')
        root.style.removeProperty('--kmodal-scrollbar')
      }
      if (opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [opener])
  return <dialog ref={ref} className={`bkw-dialog bkw-dialog-${kind}`} aria-labelledby="bkw-dialog-title" aria-describedby="bkw-dialog-note" onClose={event => { if (!event.currentTarget.open) onClosed() }} onCancel={event => { event.preventDefault(); onClosed() }} onClick={event => {
    if (event.target !== event.currentTarget) return
    const box = event.currentTarget.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClosed()
  }}>
    <header className="bkw-dialog-head">
      <h2 id="bkw-dialog-title">Contoh pesan WhatsApp {official ? 'Official' : 'Manual'}</h2>
      <button className="bkw-close" type="button" aria-label="Tutup contoh pesan" onClick={onClosed}><X size={20} aria-hidden="true" /></button>
      <p id="bkw-dialog-note">Ilustrasi, bukan tampilan aplikasi asli.</p>
    </header>
    <div className="bkw-phone" role="img" aria-label={official
      ? 'Contoh percakapan: Diamengundang mengirim undangan Sari & Bima kepada Rani Wijaya beserta QR Check-in pribadi dan pilihan Hadir atau Tidak hadir. Rani memilih Hadir, lalu menerima konfirmasi.'
      : 'Contoh percakapan: Rani Wijaya menerima pesan undangan Sari & Bima dari nomor pribadi Bima, berupa teks biasa tanpa QR dan tombol konfirmasi.'}>
      <div aria-hidden="true">
        <div className="bkw-phone-top"><span className="bkw-avatar">{official ? 'D' : 'B'}</span><div><strong>{official ? 'Diamengundang' : 'Bima'}</strong><small>{official ? 'Akun resmi' : 'Nomor pribadi'}</small></div></div>
        <div className="bkw-chat">
          <span className="bkw-chat-day">Contoh percakapan</span>
          {!official && <div className="bkw-typing">Mengetik<span>…</span></div>}
          <div className="bkw-bubble bkw-invitation">
            <p>Halo Rani Wijaya,</p>
            <p>Kami mengundangmu untuk hadir di pernikahan <strong>Sari &amp; Bima.</strong></p>
            <p>Detail undangan:<br /><span className="bkw-sample-url">diamengundang.id/contoh/sari-bima</span></p>
          </div>
          {!official && <p className="bkw-plain-note">Pesan teks biasa, tanpa QR dan tombol konfirmasi.</p>}
          {official && <>
            <div className="bkw-bubble bkw-qr-card"><QrArt className="bkw-qr" /><strong>QR Check-in · Rani Wijaya</strong><small>Tunjukkan saat tiba di lokasi acara.</small></div>
            <div className="bkw-sim-actions"><span className="bkw-sim-hadir">Hadir<span className="bkw-tap" /></span><span>Tidak hadir</span></div>
            <div className="bkw-bubble bkw-guest">Hadir<CheckCheck size={14} /></div>
            <div className="bkw-bubble bkw-confirmation bkw-auto-reply">Terima kasih, konfirmasi kehadiranmu sudah tercatat.</div>
            <p className="bkw-forward-note">Pesan ini tidak bisa diteruskan.</p>
          </>}
        </div>
      </div>
    </div>
  </dialog>
}
