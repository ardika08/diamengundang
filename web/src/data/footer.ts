import { GOOGLE_MAPS_URL } from './google-reviews'

/**
 * Footer seed content. Footer is CMS-managed per PRD §5.4 (logo, kontak, sosial media, tautan,
 * copyright, urutan); this file is the seed until the CMS exists.
 */
export type FooterLink = {
  label: string
  /** Route path ("/tema") or landing anchor ("/#faq"); anchors navigate to "/" from other routes. */
  to: string
  /** Analytics source when the link is a lead CTA. */
  leadSource?: 'footer'
}

export type FooterLinkGroup = {
  id: string
  title: string
  links: FooterLink[]
}

export type FooterContactKind = 'whatsapp' | 'email' | 'address'

export type FooterContact = {
  id: FooterContactKind
  label: string
  href: string
  /** Opens in a new tab (WhatsApp, Google Maps); `mailto:` opens the mail client in place. */
  external: boolean
}

export type FooterSocial = {
  id: 'instagram' | 'tiktok'
  label: string
  href: string
}

export type FooterData = {
  wordmark: string
  tagline: string
  contacts: FooterContact[]
  socials: FooterSocial[]
  groups: FooterLinkGroup[]
  /** Template with a `{year}` placeholder filled at render time via `formatCopyright`. */
  copyright: string
  backToTopLabel: string
}

export const FOOTER_DATA: FooterData = {
  wordmark: 'diamengundang',
  tagline: 'Undangan website dan bukutamu digital untuk hari istimewamu.',
  contacts: [
    { id: 'whatsapp', label: '0859-2454-0663', href: 'https://wa.me/6285924540663', external: true },
    { id: 'email', label: 'diamengundang@gmail.com', href: 'mailto:diamengundang@gmail.com', external: false },
    {
      id: 'address',
      label: 'Jl. Kediri Raya No. 2, Uwung Jaya, Cibodas, Kota Tangerang, Banten, Indonesia',
      href: GOOGLE_MAPS_URL,
      external: true,
    },
  ],
  socials: [
    { id: 'instagram', label: 'Instagram Diamengundang', href: 'https://www.instagram.com/diamengundang/' },
    { id: 'tiktok', label: 'TikTok Diamengundang', href: 'https://www.tiktok.com/@diamengundang' },
  ],
  groups: [
    {
      id: 'produk',
      title: 'Produk',
      links: [
        { label: 'Undangan Digital', to: '/tema' },
        { label: 'Bukutamu Digital', to: '/bukutamu' },
      ],
    },
    {
      id: 'jelajahi',
      title: 'Jelajahi',
      links: [
        { label: 'Testimoni', to: '/#testimoni' },
        { label: 'Katalog', to: '/#katalog' },
        { label: 'FAQ', to: '/#faq' },
        { label: 'Konsultasi', to: '/#form-lead', leadSource: 'footer' },
      ],
    },
    {
      id: 'legal',
      title: 'Legal',
      links: [
        { label: 'Kebijakan Privasi', to: '/privacy-policy' },
        { label: 'Syarat & Ketentuan', to: '/terms-and-conditions' },
      ],
    },
  ],
  copyright: 'Copyright ©{year} All rights reserved | Diamengundang',
  backToTopLabel: 'Ke atas',
}

/** Fills the `{year}` placeholder with the current year (or a supplied one for tests). */
export function formatCopyright(template: string, year: number = new Date().getFullYear()): string {
  return template.replace('{year}', String(year))
}
