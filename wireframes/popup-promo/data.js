window.PROMO = {
  start: '2026-12-01', end: '2026-12-31',
  dates: { before: '2026-11-30', inside: '2026-12-15', after: '2027-01-01' },
  samples: [
    { width: 1080, height: 1350, title: 'Diskon 50% semua tema', lines: ['Diskon', '50%', 'semua tema'], foot: 'Contoh materi promo. Bukan penawaran aktif.' },
    { width: 1080, height: 1080, title: 'Gratis Bukutamu Digital', lines: ['Gratis', 'Bukutamu', 'Digital'], foot: 'Contoh materi promo. Ketentuan belum ditetapkan.' },
    { width: 1080, height: 1920, title: 'Siapkan undangan untuk hari istimewamu', lines: ['Siapkan', 'undangan', 'untuk hari', 'istimewamu.'], foot: 'Contoh materi promo. Konsultasikan kebutuhanmu.' }
  ]
};
window.promoImage = function (index) {
  const s = PROMO.samples[index];
  const gap = index === 0 ? 175 : 140;
  const start = index === 2 ? 640 : 360;
  const text = s.lines.map((line, i) => `<text x="100" y="${start + i * gap}" font-size="${line === '50%' ? 220 : 110}" font-weight="800" fill="${i === 1 ? '#005EFF' : '#111318'}">${line}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s.width}" height="${s.height}" viewBox="0 0 ${s.width} ${s.height}"><rect width="1080" height="${s.height}" fill="#F8FAFC"/><text x="100" y="150" fill="#111318" font-size="44" font-family="Arial,sans-serif" font-weight="bold">diamengundang.</text><g font-family="Arial,sans-serif">${text}<path d="M100 ${s.height - 230}H980" stroke="#E5E7EB" stroke-width="3"/><text x="100" y="${s.height - 150}" font-size="27" fill="#475569">${s.foot}</text><text x="100" y="${s.height - 90}" font-size="27" fill="#64748B">GAMBAR CONTOH</text></g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
};
