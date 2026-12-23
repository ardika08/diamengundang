import { useMemo } from 'react'
import { Pricing, type PricingMode, type PricingPlan } from '../ui/pricing'
import { trackGuestbookPackageClick } from '../../lib/analytics'
import { CMS_ENABLED, useSiteContent, useWaNumber } from '../../lib/site-content'
import { GUESTBOOK_PACKAGES, PRICING_COPY, PRICING_IS_PLACEHOLDER, effectivePrice, type GuestbookPackage, type UsherMode } from '../../data/bukutamu-pricing'
import './bukutamu-pricing.css'

const MODE: Record<PricingMode, UsherMode> = { a: 'tanpa', b: 'pakai' }

const toPlans = (list: GuestbookPackage[]): PricingPlan[] => list.map(p => ({
  id: p.id, name: p.name, description: p.description, features: p.features, isPopular: p.isPopular, price: effectivePrice(p.price),
}))

/**
 * /bukutamu "Harga" (#harga), between Cara Check-in and the closing CTA.
 * CMS on: packages from Admin › Paket Bukutamu; the section renders only when BOTH usher modes have at least one package
 * (the switch needs two lists). CMS off: the local sample, shown in dev with a "Contoh" note, never in production.
 */
export function BukutamuPricing() {
  const content = useSiteContent()
  const waNumber = useWaNumber()
  const source = CMS_ENABLED ? content?.packages : GUESTBOOK_PACKAGES
  const placeholder = !CMS_ENABLED && PRICING_IS_PLACEHOLDER
  const plans = useMemo<Record<PricingMode, PricingPlan[]> | null>(
    () => (source ? { a: toPlans(source.tanpa ?? []), b: toPlans(source.pakai ?? []) } : null),
    [source],
  )

  if (placeholder && import.meta.env.PROD) return null
  if (!plans || !plans.a.length || !plans.b.length) return null

  const waHref = (plan: PricingPlan, mode: PricingMode) => {
    const text = `Halo Diamengundang, saya tertarik dengan paket Bukutamu Digital ${plan.name} (${PRICING_COPY.toggle[MODE[mode]]}).`
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`
  }

  return (
    <section id="harga" className="band bkp-section" aria-labelledby="bkp-title">
      <div className="container">
        <div className="bkp-head">
          <p className="bkp-eyebrow">{PRICING_COPY.eyebrow}</p>
          <h2 id="bkp-title">{PRICING_COPY.title}</h2>
          <p className="bkp-lead">{PRICING_COPY.lead}</p>
          {placeholder && <p className="bkp-note" role="note"><span className="bkp-chip">Contoh</span>{PRICING_COPY.placeholderNote}</p>}
        </div>
        <Pricing
          plans={plans}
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
