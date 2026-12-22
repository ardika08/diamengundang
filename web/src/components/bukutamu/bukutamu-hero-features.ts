import { Camera, Gift, LayoutDashboard, MessageCircle, Presentation, QrCode } from 'lucide-react'
import type { HeroFeature } from '../hero-features'

/**
 * Floating labels of the /bukutamu hero. Same system as the landing hero (hero-features.ts), but the layer covers
 * only the centered copy block (.bkh-head), not the slider. Labels sit beside the narrow rows (eyebrow, first
 * heading line, CTA row) and stay out of the wide rows (second heading line, lead). Desktop >=1280 all 6,
 * tablet 900-1279 the 4 with `tablet` coords, <900 none. Titles = feature titles in data/guestbook-features.ts.
 */
export const bukutamuHeroFeatures: HeroFeature[] = [
  { label: 'QR Code Check-in', icon: QrCode, delay: '-0.6s', duration: '3.8s',
    desktop: { top: '-2%', left: '11%' }, tablet: { top: '-4%', left: '1%' } },
  { label: 'Layar Sapa', icon: Presentation, delay: '-1.9s', duration: '4.2s',
    desktop: { top: '-1%', right: '13%' }, tablet: { top: '-4%', right: '3%' } },
  { label: 'Dashboard', icon: LayoutDashboard, delay: '-2.8s', duration: '3.5s',
    desktop: { top: '21%', left: '1%' } },
  { label: 'WhatsApp Official', icon: MessageCircle, delay: '-1.2s', duration: '4.5s',
    desktop: { top: '20%', right: '0%' } },
  { label: 'Selfie Check-in', icon: Camera, delay: '-3.1s', duration: '3.7s',
    desktop: { bottom: '2%', left: '7%' }, tablet: { bottom: '2%', left: '2%' } },
  { label: 'Souvenir Management', icon: Gift, delay: '-2.3s', duration: '4.6s',
    desktop: { bottom: '3%', right: '5%' }, tablet: { bottom: '2%', right: '0%' } },
]
