import { ShoppingBag, ShoppingCart } from 'lucide-react'

// Presentational overlay only. Visibility, reduced-motion state and the "done" state are driven by ThemeModal.
export function CheckoutOverlay({ visible, rm, done }: { visible: boolean; rm: boolean; done: boolean }) {
  const className = `km-play${rm ? ' is-rm' : ''}${done ? ' is-done' : ''}`
  return <div className={className} hidden={!visible} aria-hidden={visible && done ? undefined : true}>
    <div className="kp-scene">
      <span className="kp-cart"><ShoppingCart size={80} strokeWidth={1.8} aria-hidden="true" /></span>
      <span className="kp-bag"><ShoppingBag size={46} strokeWidth={2} aria-hidden="true" /></span>
      <div className="kp-thanks">
        <strong>Thank You</strong>
        <p className="kp-sub">Mengarahkan ke halaman checkout…</p>
      </div>
    </div>
  </div>
}
