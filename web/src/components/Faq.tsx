import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import { trackLeadClick } from '../lib/analytics'
import { getFaqs, type Faq as FaqItem } from '../data/faqs'

const FAQ_URL = '/#form-lead'

/** FAQPage structured data built from the same records as the visible accordion. */
function buildFaqJsonLd(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/**
 * Landing section #faq (white band, between muted #ulasan and muted #form-lead). Two columns on
 * desktop: sticky intro (5/12) + accordion (7/12). Stacked below 900px.
 *
 * Without the enhancement class every answer is expanded (base CSS = readable); the list ref adds
 * `.is-enhanced` on mount, which collapses closed items via grid-template-rows and removes them
 * from AT/focus with `aria-hidden` + `inert`. Native <button> inside <h3> handles Enter/Space.
 */
export function Faq() {
  const [items, setItems] = useState<FaqItem[] | null>(null)
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    let alive = true
    getFaqs('landing')
      .then(list => {
        if (!alive) return
        const sorted = [...list].sort((a, b) => a.order - b.order)
        setItems(sorted)
        setOpenIds(new Set(sorted.length > 0 ? [sorted[0].id] : []))
      })
      .catch(() => { if (alive) setItems([]) })
    return () => { alive = false }
  }, [])

  // FAQPage JSON-LD lives in <head> only while the landing FAQ is mounted with data (PRD §11).
  useEffect(() => {
    if (!items || items.length === 0) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.faqJsonld = 'true'
    script.textContent = JSON.stringify(buildFaqJsonLd(items)).replace(/</g, '\\u003c')
    document.head.appendChild(script)
    return () => { script.remove() }
  }, [items])

  const toggle = (id: string) => {
    setOpenIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <section id="faq" className="band band-white faq-section" tabIndex={-1} aria-labelledby="faq-title">
      <div className="container faq-grid">
        <div className="faq-intro">
          <p className="faq-eyebrow">FAQ</p>
          <h2 id="faq-title">Pertanyaan yang sering diajukan.</h2>
          <p className="faq-lead">Belum menemukan jawabannya? Tim kami siap membantu.</p>
          <Link className="faq-btn" to={FAQ_URL} onClick={() => trackLeadClick('faq')}>
            Konsultasi<ArrowRight size={17} className="faq-btn-ico" aria-hidden="true" />
          </Link>
        </div>

        <div className="faq-main">
          {items === null && <p className="faq-status" role="status">Memuat pertanyaan…</p>}
          {items && items.length === 0 && (
            <p className="faq-status">Pertanyaan yang sering diajukan sedang disiapkan.</p>
          )}
          {items && items.length > 0 && (
            <ul
              className="faq-list"
              role="list"
              // Added on mount, not during render: base CSS keeps every answer open if this never runs.
              ref={node => { node?.classList.add('is-enhanced') }}
            >
              {items.map(item => {
                const isOpen = openIds.has(item.id)
                const qId = `faq-q-${item.id}`
                const aId = `faq-a-${item.id}`
                return (
                  <li key={item.id} className={`faq-item${isOpen ? ' is-open' : ''}`} data-faq-id={item.id}>
                    <h3 className="faq-q">
                      <button
                        type="button"
                        id={qId}
                        className="faq-trigger"
                        aria-expanded={isOpen}
                        aria-controls={aId}
                        onClick={() => toggle(item.id)}
                      >
                        <span className="faq-question">{item.question}</span>
                        <span className="faq-ico" aria-hidden="true"><Plus size={18} /></span>
                      </button>
                    </h3>
                    <div
                      id={aId}
                      className="faq-panel"
                      role="region"
                      aria-labelledby={qId}
                      aria-hidden={isOpen ? undefined : true}
                      inert={isOpen ? undefined : true}
                    >
                      <div className="faq-panel-in">
                        <p className="faq-answer">{item.answer}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
