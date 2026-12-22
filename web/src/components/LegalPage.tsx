import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { LEGAL_DOCS, LEGAL_DRAFT_NOTICE, type LegalSlug } from '../data/legal'

// "[Perlu diisi: …]" markers are split out so unfilled decisions stand out while the text stays identical.
function RichText({ text }: { text: string }) {
  return <>{text.split(/(\[Perlu diisi:[^\]]+\])/g).map((part, index) => (
    part.startsWith('[Perlu diisi:')
      ? <mark key={index} className="legal-tbd">{part}</mark>
      : part
  ))}</>
}

/** Static legal document page (/privacy-policy, /terms-and-conditions): readable single column, draft notice first. */
export function LegalPage({ slug }: { slug: LegalSlug }) {
  const doc = LEGAL_DOCS[slug]
  return (
    <article className="legal-page" aria-labelledby="legal-title">
      <div className="container">
        <div className="legal-wrap">
          <Link className="tema-back legal-back" to="/"><ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />Kembali ke beranda</Link>
          <header className="legal-head">
            <p className="eyebrow legal-eyebrow">Legal</p>
            <h1 id="legal-title">{doc.title}</h1>
            <p className="legal-updated">Terakhir diperbarui: <time dateTime={doc.updatedIso}>{doc.updatedLabel}</time></p>
          </header>

          <p className="legal-draft" role="note">{LEGAL_DRAFT_NOTICE}</p>

          {doc.intro.map((text, index) => <p key={index} className="legal-p"><RichText text={text} /></p>)}

          {doc.sections.map(section => (
            <section key={section.id} className="legal-sec" aria-labelledby={`legal-${section.id}`}>
              <h2 id={`legal-${section.id}`}>{section.heading}</h2>
              {section.blocks.map((block, index) => block.type === 'ul'
                ? <ul key={index} className="legal-list">{block.items.map((item, itemIndex) => <li key={itemIndex}><RichText text={item} /></li>)}</ul>
                : <p key={index} className="legal-p"><RichText text={block.text} /></p>)}
            </section>
          ))}

          <nav className="legal-more" aria-label="Dokumen legal lainnya">
            <Link to={`/${doc.related.to}`}>{doc.related.label}<ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" /></Link>
          </nav>
        </div>
      </div>
    </article>
  )
}
