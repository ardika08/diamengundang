import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ThemeCatalog } from './ThemeCatalog'
import { CustomDesignCta } from './CustomDesignCta'
import { CMS_ENABLED, useSiteContent } from '../lib/site-content'

const TITLE = 'Undangan Digital'
// Without the CMS the catalog is local sample data, so the lead says so; with the CMS it matches the CMS default.
const LEAD = CMS_ENABLED
  ? 'Pilih tema undangan digital yang paling cocok dengan gaya acaramu.'
  : 'Pilih tema undangan digital yang paling cocok dengan gaya acaramu. Daftar tema dan harga masih berupa contoh sampai katalog resmi tersedia.'

/** Wraps the first occurrence of `highlight` in the blue mark. */
function marked(line: string, highlight: string) {
  const i = highlight ? line.indexOf(highlight) : -1
  if (i < 0) return line
  return <>{line.slice(0, i)}<span className="hero-mark">{highlight}</span>{line.slice(i + highlight.length)}</>
}

// /tema: h1 + honest lead + page variant of the catalog + custom design CTA. No fitur/FAQ sections (owner decision).
// Heading/lead come from Admin › Halaman Produk › Tema once the bundle is in (the code copy equals the CMS default).
export function TemaPage() {
  const page = useSiteContent()?.pages.tema
  const highlight = page?.heroHighlight ?? ''
  return <>
    <section className="tema-intro" aria-labelledby="tema-title">
      <div className="container">
        <Link className="tema-back" to="/"><ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />Kembali ke beranda</Link>
        <h1 id="tema-title">
          {marked(page?.heroTitle ?? TITLE, highlight)}
          {page?.heroTitleLine2 && <><br />{marked(page.heroTitleLine2, highlight)}</>}
        </h1>
        <p className="lead-text">{page?.heroSubtitle ?? LEAD}</p>
      </div>
    </section>
    <ThemeCatalog variant="page" />
    <CustomDesignCta />
  </>
}
