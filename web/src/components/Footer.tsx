import { useMemo, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Mail, MapPin } from 'lucide-react'
import { FOOTER_DATA, footerFromCms, formatCopyright, type FooterContactKind } from '../data/footer'
import { trackLeadClick } from '../lib/analytics'
import { isHiddenAnchor, useSiteContent, useSiteContentSettled } from '../lib/site-content'

// lucide-react ships no brand icons, so the Instagram, TikTok and WhatsApp glyphs are inlined.
function InstagramGlyph() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
}
function TikTokGlyph() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
}
function WhatsAppGlyph() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" /></svg>
}

const CONTACT_ICONS: Record<FooterContactKind, ReactNode> = {
  whatsapp: <WhatsAppGlyph />,
  email: <Mail size={18} strokeWidth={2} aria-hidden="true" />,
  address: <MapPin size={18} strokeWidth={2} aria-hidden="true" />,
}

/**
 * Site footer: rendered once in the app shell after <main> (white band, 1px top border separating
 * it from the muted #form-lead). Anchor links ("/#faq") are router links, so RouteFocus scrolls to
 * the section after navigating back to "/" from other routes.
 */
export function Footer() {
  const content = useSiteContent()
  const settled = useSiteContentSettled()
  const cms = content?.footer
  const data = useMemo(() => {
    const base = cms ? footerFromCms(cms) : FOOTER_DATA
    // Drop links to landing sections that are hidden for lack of CMS data (e.g. no testimonials yet).
    const groups = base.groups.map(g => ({ ...g, links: g.links.filter(l => !isHiddenAnchor(l.to, content, settled)) })).filter(g => g.links.length > 0)
    return { ...base, groups }
  }, [cms, content, settled])
  const { wordmark, tagline, contacts, socials, groups, copyright, backToTopLabel } = data

  const scrollToTop = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    document.getElementById('utama')?.focus({ preventScroll: true })
  }

  return (
    <footer className="site-footer" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">Footer</h2>
      <div className="container">
        <div className="ft-main">
          <div className="ft-brand">
            <Link className="ft-wordmark" to="/" aria-label="Diamengundang, beranda">{wordmark}<span aria-hidden="true">.</span></Link>
            <p className="ft-tagline">{tagline}</p>

            <address className="ft-contact" aria-label="Kontak Diamengundang">
              <ul role="list">
                {contacts.map(contact => (
                  <li key={contact.id}>
                    <a
                      className="ft-contact-link"
                      href={contact.href}
                      {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      <span className="ft-ico" aria-hidden="true">{CONTACT_ICONS[contact.id]}</span>
                      <span className="ft-contact-text">{contact.label}</span>
                      {contact.external && <span className="sr-only"> (tab baru)</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </address>

            <ul className="ft-social" role="list" aria-label="Sosial media Diamengundang">
              {socials.map(social => (
                <li key={social.id}>
                  <a
                    className="ft-social-link"
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} (tab baru)`}
                  >
                    {social.id === 'instagram' ? <InstagramGlyph /> : <TikTokGlyph />}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav className="ft-nav" aria-label="Tautan footer">
            {groups.map(group => (
              <div className="ft-col" key={group.id}>
                <h3 className="ft-col-title" id={`ft-col-${group.id}`}>{group.title}</h3>
                <ul role="list" aria-labelledby={`ft-col-${group.id}`}>
                  {group.links.map(link => (
                    <li key={`${link.to}|${link.label}`}>
                      {/^(https?:|mailto:)/.test(link.to) ? (
                        <a className="ft-link" href={link.to} {...(link.to.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                          {link.label}
                          {!link.to.startsWith('mailto:') && <span className="sr-only"> (tab baru)</span>}
                        </a>
                      ) : (
                      <Link
                        className="ft-link"
                        to={link.to}
                        onClick={() => { if (link.leadSource) trackLeadClick(link.leadSource) }}
                      >
                        {link.label}
                      </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="ft-bottom">
          <p className="ft-copy">{formatCopyright(copyright)}</p>
          <a className="ft-top" href="#utama" onClick={scrollToTop}>
            {backToTopLabel}<ArrowUp size={16} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
