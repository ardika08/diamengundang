import type { LucideIcon } from 'lucide-react'
import { Heart, Images, MapPin, Music, Shirt, Timer } from 'lucide-react'

/**
 * Coordinates are hand-placed per breakpoint, never random, so the layout is
 * stable across reloads. `desktop`/`tablet` are percentages of the hero box
 * (the layer is inset 0, like wireframes/hub-diagram). Omit a breakpoint to
 * hide the label there.
 */
export type FloatPosition = { top?: string; bottom?: string; left?: string; right?: string }
export type HeroFeature = {
  label: string
  icon: LucideIcon
  delay: string
  duration: string
  desktop?: FloatPosition
  tablet?: FloatPosition
}

// Features the hub diagram does not already show (Musik, Google Maps, Countdown
// Timer, Love Story, Photo Gallery, Dresscode). Desktop 6, tablet 4, mobile 0.
export const heroFeatures: HeroFeature[] = [
  { label: 'Musik', icon: Music, delay: '-0.4s', duration: '3.6s',
    desktop: { top: '5.26%', left: '6.5%' }, tablet: { top: '6.5%', left: '4.5%' } },
  { label: 'Google Maps', icon: MapPin, delay: '-1.7s', duration: '4.1s',
    desktop: { top: '4%', left: '71%' }, tablet: { top: '3.8%', left: '22%' } },
  { label: 'Countdown Timer', icon: Timer, delay: '-2.6s', duration: '3.4s',
    desktop: { top: '86%', left: '5.5%' }, tablet: { top: '84.5%', left: '6%' } },
  { label: 'Love Story', icon: Heart, delay: '-1.1s', duration: '4.4s',
    desktop: { top: '4.6%', left: '46%' } },
  { label: 'Photo Gallery', icon: Images, delay: '-3.2s', duration: '3.8s',
    desktop: { top: '90.8%', left: '45%' }, tablet: { top: '92.2%', left: '62%' } },
  { label: 'Dresscode', icon: Shirt, delay: '-2.1s', duration: '4.7s',
    desktop: { top: '90%', left: '75%' } },
]
