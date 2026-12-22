/** "Sebelum": a paper guestbook page, decorative (aria-hidden by the parent). Sizes use cqw so it scales with the frame. */
const ROWS = [
  { name: 'Rani Wijaya', addr: 'Jl. Melati 4', sig: 'M2 14 C8 1 13 24 19 9 S30 3 36 13 S48 19 56 8', struck: false },
  { name: 'Bagas Pratama', addr: 'Perum Cendana', sig: 'M2 10 C10 18 14 2 22 10 S34 20 40 8 S52 4 58 12', struck: false },
  { name: 'Sinta Dew', addr: 'Jl. Kenari', sig: '', struck: true },
  { name: 'Sinta Dewi', addr: 'Jl. Kenari 12', sig: 'M2 12 C6 4 10 20 16 12 S26 6 30 14 S44 16 54 6', struck: false },
  { name: 'Fajar Nugroho', addr: 'Cibodas', sig: 'M2 8 C12 16 16 0 26 8 S38 18 46 10 S54 6 60 14', struck: false },
  { name: 'Dewi Lestari', addr: 'Karawaci', sig: 'M2 15 C7 3 14 19 21 7 S31 17 38 9 S50 5 58 13', struck: false },
]

export function PaperGuestbookMock() {
  return (
    <div className="bkh-mock bkh-paper">
      <span className="bkh-paper-margin" />
      <div className="bkh-paper-title">
        <b>Buku Tamu</b>
        <span>Pernikahan Sari &amp; Bima</span>
      </div>
      <div className="bkh-paper-head">
        <span>No</span><span>Nama</span><span>Alamat</span><span>Tanda tangan</span>
      </div>
      <ol className="bkh-paper-rows">
        {ROWS.map((row, index) => (
          <li key={row.name} className={row.struck ? 'is-struck' : undefined}>
            <span className="bkh-paper-no">{index + 1}</span>
            <span className="bkh-paper-name">{row.name}</span>
            <span className="bkh-paper-addr">{row.addr}</span>
            <svg className="bkh-paper-sig" viewBox="0 0 62 24" preserveAspectRatio="xMinYMid meet" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" focusable="false">
              {row.struck ? <path d="M1 12 L60 11 M1 15 L58 9 M4 6 L56 18" strokeWidth="1.1" /> : <path d={row.sig} />}
            </svg>
          </li>
        ))}
      </ol>
      <span className="bkh-paper-smudge" />
    </div>
  )
}
