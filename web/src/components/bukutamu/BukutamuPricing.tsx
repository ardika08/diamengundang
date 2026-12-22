import { Pricing, type PricingMode, type PricingPlan } from '../ui/pricing'
import { ADMIN_WHATSAPP } from '../../lib/booking'
import { trackGuestbookPackageClick } from '../../lib/analytics'
import { GUESTBOOK_PACKAGES, PRICING_COPY, PRICING_IS_PLACEHOLDER, effectivePrice, type UsherMode } from '../../data/bukutamu-pricing'
import './bukutamu-pricing.css'

const MODE: Record<PricingMode, UsherMode> = { a: 'tanpa', b: 'pakai' }

const toPlans = (mode: UsherMode): PricingPlan[] => GUESTBOOK_PACKAGES[mode].map(p => ({
  id: p.id, name: p.name, description: p.description, features: p.features, isPopular: p.isPopular, price: effectivePrice(p.price),
}))
const PLANS: Record<PricingMode, PricingPlan[]> = { a: toPlans('tanpa'), b: toPlans('pakai') }

function waHref(plan: PricingPlan, mode: PricingMode) {
  const text = `Halo Diamengundang, saya tertarik dengan paket Bukutamu Digital ${plan.name} (${PRICING_COPY.toggle[MODE[mode]]}).`
  return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(text)}`
}

/** /bukutamu "Harga" (#harga), between Cara Check-in and the closing CTA. Placeholder data never ships. */
export function BukutamuPricing() {
  if (PRICING_IS_PLACEHOLDER && import.meta.env.PROD) return null
  return (
    <section id="harga" className="band bkp-section" aria-labelledby="bkp-title">
      <div className="container">
        <div className="bkp-head">
          <p className="bkp-eyebrow">{PRICING_COPY.eyebrow}</p>
          <h2 id="bkp-title">{PRICING_COPY.title}</h2>
          <p className="bkp-lead">{PRICING_COPY.lead}</p>
          {PRICING_IS_PLACEHOLDER && <p className="bkp-note" role="note"><span className="bkp-chip">Contoh</span>{PRICING_COPY.placeholderNote}</p>}
        </div>
        <Pricing
          plans={PLANS}
          modes={{ a: PRICING_COPY.toggle.tanpa, b: PRICING_COPY.toggle.pakai }}
          modeNote={{ a: PRICING_COPY.modeNote.tanpa, b: PRICING_COPY.modeNote.pakai }}
          buttonText={PRICING_COPY.cta}
          hrefFor={waHref}
          onPlanClick={(plan, mode) => trackGuestbookPackageClick({ id: plan.id, name: plan.name, usher: MODE[mode], price: plan.price.main })}
        />
      </div>
    </section>
  )
}
