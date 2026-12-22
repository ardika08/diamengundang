import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ThemeCatalog } from './ThemeCatalog'
import { CustomDesignCta } from './CustomDesignCta'

// /tema: h1 + honest lead + page variant of the catalog + custom design CTA. No fitur/FAQ sections (owner decision).
export function TemaPage() {
  return <>
    <section className="tema-intro" aria-labelledby="tema-title">
      <div className="container">
        <Link className="tema-back" to="/"><ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />Kembali ke beranda</Link>
        <h1 id="tema-title">Undangan Digital</h1>
        <p className="lead-text">Pilih tema undangan digital yang paling cocok dengan gaya acaramu. Daftar tema dan harga masih berupa contoh sampai katalog resmi tersedia.</p>
      </div>
    </section>
    <ThemeCatalog variant="page" />
    <CustomDesignCta />
  </>
}
