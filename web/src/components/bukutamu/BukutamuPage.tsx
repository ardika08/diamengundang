import { BukutamuHero } from './BukutamuHero'
import { WhatsappCompare } from './WhatsappCompare'
import { FeatureShowcase } from './FeatureShowcase'
import { CheckinMethods } from './CheckinMethods'
import { BukutamuCta } from './BukutamuCta'
import { BukutamuPricing } from './BukutamuPricing'
import { GuestbookShowcase } from '../GuestbookShowcase'
import { BUKUTAMU_SHOWCASES } from '../../data/bukutamu-showcase'

export function BukutamuPage() {
  return <>
    <BukutamuHero />
    {BUKUTAMU_SHOWCASES.map(s => <FeatureShowcase key={s.id} data={s} />)}
    <WhatsappCompare />
    <GuestbookShowcase variant="page" />
    <CheckinMethods />
    <BukutamuPricing />
    <BukutamuCta />
  </>
}
