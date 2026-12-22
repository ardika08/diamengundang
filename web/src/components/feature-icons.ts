import { createElement } from 'react'
import { BookHeart, CalendarClock, CircleDot, Gift, Heart, Images, MapPin, Music, QrCode, Send, Shirt, type LucideIcon } from 'lucide-react'

// Code whitelist for CMS icon names (PRD §5.4). Unknown or missing names fall back to a neutral icon.
const FEATURE_ICONS: Record<string, LucideIcon> = {
  heart: Heart,
  calendar: CalendarClock,
  qr: QrCode,
  pin: MapPin,
  music: Music,
  images: Images,
  book: BookHeart,
  gift: Gift,
  shirt: Shirt,
  send: Send,
}

export function resolveFeatureIcon(name: string): LucideIcon {
  const key = name.trim().toLowerCase()
  return Object.prototype.hasOwnProperty.call(FEATURE_ICONS, key) ? FEATURE_ICONS[key] : CircleDot
}

export function FeatureIcon({ name, size = 20 }: { name: string; size?: number }) {
  return createElement(resolveFeatureIcon(name), { size, strokeWidth: 1.9, 'aria-hidden': true })
}
