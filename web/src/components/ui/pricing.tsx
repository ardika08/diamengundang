import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Check, Star } from 'lucide-react'
import NumberFlow from '@number-flow/react'
import confetti from 'canvas-confetti'
import { cn } from '../../lib/utils'

/**
 * Adapted third-party pricing block (originally Next.js + shadcn, monthly/annual switch).
 * Changes: relative imports (no `@/` alias), `motion/react` instead of `framer-motion`, a native
 * role="switch" button instead of shadcn Switch/Label, two generic modes that each have their OWN plan list
 * (cards are keyed by position, so prices animate between modes), IDR prices with strike-through + percent chip,
 * external links instead of next/link, project colour tokens, stacked cards <768px, and reduced motion =
 * the static end state (no spring, no confetti).
 * Colour utilities on <a>/<button> use the `!` suffix: the site's unlayered `a, button { color: inherit }`
 * resets beat layered Tailwind utilities.
 */
export type PricingMode = 'a' | 'b'
export type PricingPrice = { main: number; strike: number | null; percent: number }

export interface PricingPlan {
  id: string
  name: string
  description: string
  features: string[]
  isPopular: boolean
  price: PricingPrice
}

interface PricingProps {
  plans: Record<PricingMode, PricingPlan[]>
  /** Labels of the two modes; the switch is "on" for mode `b`. */
  modes: Record<PricingMode, string>
  /** Small line under each price, per mode. */
  modeNote: Record<PricingMode, string>
  buttonText: string
  popularText?: string
  hrefFor: (plan: PricingPlan, mode: PricingMode) => string
  onPlanClick?: (plan: PricingPlan, mode: PricingMode) => void
  className?: string
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const sync = () => setMatches(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [query])
  return matches
}

export function Pricing({ plans, modes, modeNote, buttonText, popularText = 'Terlaris', hrefFor, onPlanClick, className }: PricingProps) {
  const [mode, setMode] = useState<PricingMode>('a')
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const reduced = useReducedMotion()
  const switchRef = useRef<HTMLButtonElement>(null)
  const list = plans[mode]
  // Original "fanned" desktop layout: only meaningful for exactly 3 plans.
  const fan = isDesktop && list.length === 3

  const choose = (next: PricingMode) => {
    if (next === mode) return
    setMode(next)
    if (next !== 'b' || reduced || !switchRef.current) return
    const r = switchRef.current.getBoundingClientRect()
    confetti({
      particleCount: 50, spread: 60, ticks: 200, gravity: 1.2, decay: 0.94, startVelocity: 30, shapes: ['circle'],
      origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
      colors: ['#005EFF', '#60A5FA', '#BFDBFE', '#111318'],
      disableForReducedMotion: true,
    })
  }

  return (
    <div className={className}>
      <div className="mb-12 flex items-center justify-center gap-3 text-[15px] font-semibold">
        <button type="button" className={cn('min-h-11 cursor-pointer px-1 transition-colors', mode === 'a' ? 'text-heading!' : 'text-muted!')} onClick={() => choose('a')}>{modes.a}</button>
        <button
          ref={switchRef} type="button" role="switch" aria-checked={mode === 'b'} aria-label={modes.b}
          onClick={() => choose(mode === 'a' ? 'b' : 'a')}
          className={cn('relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary', mode === 'b' ? 'bg-primary' : 'bg-[#CBD5E1]')}
        >
          <span className={cn('absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform duration-200', mode === 'b' && 'translate-x-5')} />
        </button>
        <button type="button" className={cn('min-h-11 cursor-pointer px-1 transition-colors', mode === 'b' ? 'text-primary!' : 'text-muted!')} onClick={() => choose('b')}>{modes.b}</button>
      </div>

      <ul role="list" className="pricing-track mx-auto grid max-w-[440px] grid-cols-1 items-stretch gap-4 md:max-w-none md:grid-cols-3">
        {list.map((plan, index) => {
          const side = fan && !plan.isPopular
          return (
            <motion.li
              key={index}
              data-plan={plan.id}
              initial={reduced ? false : { y: 40 }}
              whileInView={{
                y: fan && plan.isPopular ? -20 : 0,
                x: side ? (index === 0 ? 30 : index === 2 ? -30 : 0) : 0,
                scale: side ? 0.94 : 1,
              }}
              viewport={{ once: true, amount: 0.2 }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 100, damping: 30, delay: 0.2 + index * 0.08 }}
              className={cn(
                'pricing-card relative flex flex-col rounded-2xl border bg-white p-6 text-center',
                plan.isPopular ? 'z-10 border-2 border-primary shadow-[0_24px_48px_-28px_rgba(0,94,255,.55)]' : 'z-0 border-border',
                side && index === 0 && 'origin-right',
                side && index === 2 && 'origin-left',
              )}
            >
              {plan.isPopular && (
                <div className="absolute top-0 right-0 flex items-center gap-1 rounded-tr-[14px] rounded-bl-xl bg-primary px-2 py-0.5 text-[13px] font-semibold text-white">
                  <Star className="size-3.5 fill-current" aria-hidden="true" />{popularText}
                </div>
              )}
              <h3 className="text-base font-bold text-heading">{plan.name}</h3>
              <p className="mt-1 min-h-10 text-[13px] leading-5 text-muted">{plan.description}</p>

              <div className="mt-4 flex min-h-6 items-center justify-center gap-2">
                {plan.price.strike !== null && <>
                  <s className="text-[13px] text-muted tabular-nums">Rp{plan.price.strike.toLocaleString('id-ID')}</s>
                  <span className="rounded-full bg-[#EAF1FF] px-2 py-0.5 text-[12px] font-bold text-primary">-{plan.price.percent}%</span>
                </>}
              </div>
              <p className="pricing-price mt-1 flex items-baseline justify-center gap-1 text-heading" data-price={plan.price.main}>
                <span className="text-base font-bold">Rp</span>
                <NumberFlow value={plan.price.main} locales="id-ID" format={{ maximumFractionDigits: 0 }} transformTiming={{ duration: 500, easing: 'ease-out' }} className="text-[36px] leading-none font-extrabold tracking-tight tabular-nums md:text-[30px] lg:text-[36px]" />
              </p>
              <p className="mt-1 text-[12px] leading-5 text-muted">{modeNote[mode]}</p>

              <ul role="list" className="mt-5 flex flex-1 flex-col gap-2 border-t border-border pt-5 text-left text-[14px] leading-5 text-body">
                {plan.features.map(feature => (
                  <li key={feature} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2.6} aria-hidden="true" />{feature}</li>
                ))}
              </ul>

              <a
                href={hrefFor(plan, mode)} target="_blank" rel="noopener noreferrer"
                onClick={() => onPlanClick?.(plan, mode)}
                className={cn(
                  'mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full border px-3 text-[15px] font-semibold whitespace-nowrap transition-colors duration-200',
                  'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary',
                  plan.isPopular ? 'border-primary bg-primary text-white! hover:bg-primary-hover' : 'border-border bg-white text-heading! hover:border-primary hover:bg-primary hover:text-white!',
                )}
              >
                {buttonText}<span className="sr-only"> paket {plan.name} (tab baru)</span>
              </a>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}
