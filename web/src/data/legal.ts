/**
 * Static legal pages (PRD §5.1 / §6.7: Kebijakan Privasi & Syarat dan Ketentuan are code-managed,
 * not CMS content). Both documents are honest DRAFTS based only on facts known in this project;
 * anything the business has not decided yet is marked "[Perlu diisi: ...]" for review before launch.
 */
export const LEGAL_DRAFT_NOTICE = 'Draf — teks ini perlu ditinjau dan disetujui Diamengundang sebelum situs dirilis.'

export type LegalSlug = 'privacy-policy' | 'terms-and-conditions'

export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }

export type LegalSection = {
  id: string
  heading: string
  blocks: LegalBlock[]
}

export type LegalDoc = {
  slug: LegalSlug
  title: string
  updatedIso: string
  updatedLabel: string
  intro: string[]
  sections: LegalSection[]
  related: { label: string; to: LegalSlug }
}

const CONTACT_BLOCKS: LegalBlock[] = [
  { type: 'p', text: 'WhatsApp: 0859-2454-0663 (https://wa.me/6285924540663).' },
  { type: 'p', text: 'Email: diamengundang@gmail.com.' },
  { type: 'p', text: 'Alamat: Jl. Kediri Raya No. 2, Uwung Jaya, Cibodas, Kota Tangerang, Banten, Indonesia.' },
]

export const LEGAL_DOCS: Record<LegalSlug, LegalDoc> = {
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Kebijakan Privasi',
    updatedIso: '2026-12-22',
    updatedLabel: '22 Desember 2026',
    intro: [
      'Kebijakan Privasi ini menjelaskan data apa yang dikumpulkan situs Diamengundang, untuk apa data itu dipakai, dan pihak lain yang terlibat dalam pengelolaannya.',
      'Halaman ini masih berupa draf. Bagian yang belum diputuskan ditandai dengan [Perlu diisi: ...] dan belum boleh dianggap sebagai kebijakan final.',
    ],
    sections: [
      {
        id: 'data-dikumpulkan',
        heading: 'Data yang dikumpulkan',
        blocks: [
          { type: 'p', text: 'Formulir konsultasi di halaman utama meminta lima data: nama, nomor WhatsApp, tanggal acara, kota asal, dan sumber informasi (jawaban atas pertanyaan "Tahu Diamengundang dari mana?"). Jika kamu memilih "Lainnya", kamu juga mengisi kolom "Sumber lainnya".' },
          { type: 'p', text: 'Formulir menampilkan keterangan bahwa admin akan menghubungi kamu melalui WhatsApp. Tidak ada checkbox persetujuan tambahan di formulir.' },
          { type: 'p', text: 'Kami juga dapat menerima data yang kamu kirim sendiri saat menghubungi kontak resmi Diamengundang melalui WhatsApp, email, atau media sosial.' },
          { type: 'p', text: 'Situs memakai Google Analytics 4 dan Meta Pixel untuk mengukur kunjungan dan interaksi, misalnya halaman yang dibuka dan tombol yang diklik.' },
        ],
      },
      {
        id: 'penggunaan-data',
        heading: 'Cara data digunakan',
        blocks: [
          {
            type: 'ul',
            items: [
              'Menghubungi kamu melalui WhatsApp untuk menindaklanjuti permintaan layanan Undangan Digital atau Bukutamu Digital.',
              'Mengirim ringkasan lead ke admin Diamengundang: nama, nomor WhatsApp, tanggal acara, kota asal, sumber informasi, dan waktu pengiriman.',
              'Mengirim pesan WhatsApp melalui penyedia layanan StarSender dari akun resmi Diamengundang.',
              'Memahami cara pengunjung memakai situs melalui data analytics. Event analytics tidak pernah membawa nama, nomor WhatsApp, atau kota.',
            ],
          },
          { type: 'p', text: '[Perlu diisi: dasar hukum atau alasan pemrosesan data menurut peninjauan hukum Diamengundang]' },
        ],
      },
      {
        id: 'penyimpanan',
        heading: 'Penyimpanan dan penghapusan',
        blocks: [
          { type: 'p', text: 'Data lead disimpan tanpa batas waktu sampai admin Diamengundang menghapusnya secara manual melalui panel admin.' },
          { type: 'p', text: '[Perlu diisi: masa simpan data analytics dan log server]' },
        ],
      },
      {
        id: 'pihak-lain',
        heading: 'Pihak lain yang terlibat',
        blocks: [
          { type: 'p', text: 'Data dapat diproses oleh layanan berikut sebatas fungsinya masing-masing:' },
          {
            type: 'ul',
            items: [
              'StarSender, untuk mengirim pesan WhatsApp kepada kamu dan ke admin.',
              'Google Analytics 4 dan Meta Pixel, untuk statistik kunjungan dan interaksi situs.',
              'Google Maps, untuk menampilkan ulasan Google pada bagian "Ulasan Google". Data ulasan diambil oleh server Diamengundang, bukan langsung oleh browser.',
              'Instagram, hanya saat kamu menekan tombol putar video testimoni. Sebelum itu, skrip embed Instagram tidak dimuat.',
              'Payment gateway di halaman checkout, untuk memproses pembayaran. Metode yang tersedia, termasuk QRIS, tampil di halaman pembayaran.',
            ],
          },
          { type: 'p', text: '[Perlu diisi: daftar lengkap penerima data dan lokasi penyimpanan data di luar Indonesia, bila ada]' },
        ],
      },
      {
        id: 'cookie',
        heading: 'Cookie dan teknologi pelacakan',
        blocks: [
          { type: 'p', text: 'Google Analytics 4 dan Meta Pixel dapat memakai cookie atau identifier sejenis untuk mengenali kunjungan.' },
          { type: 'p', text: '[Perlu diisi: rincian cookie yang dipakai, cara menolak cookie, dan ketentuan banner persetujuan bila diperlukan]' },
        ],
      },
      {
        id: 'keamanan',
        heading: 'Keamanan data',
        blocks: [
          { type: 'p', text: 'Situs dan panel admin diakses melalui HTTPS. Panel admin hanya dapat diakses setelah login.' },
          { type: 'p', text: '[Perlu diisi: langkah pengamanan data dan prosedur penanganan kebocoran atau insiden data]' },
        ],
      },
      {
        id: 'permintaan-data',
        heading: 'Permintaan terkait data pribadi',
        blocks: [
          { type: 'p', text: '[Perlu diisi: prosedur permintaan akses, koreksi, dan penghapusan data, termasuk batas waktu tanggapan]' },
          { type: 'p', text: 'Untuk pertanyaan tentang data pribadi, hubungi kontak di bagian akhir halaman ini.' },
        ],
      },
      {
        id: 'perubahan',
        heading: 'Perubahan kebijakan',
        blocks: [
          { type: 'p', text: '[Perlu diisi: ketentuan pemberitahuan bila kebijakan ini berubah]' },
        ],
      },
      {
        id: 'kontak',
        heading: 'Kontak',
        blocks: CONTACT_BLOCKS,
      },
    ],
    related: { label: 'Syarat & Ketentuan', to: 'terms-and-conditions' },
  },

  'terms-and-conditions': {
    slug: 'terms-and-conditions',
    title: 'Syarat & Ketentuan',
    updatedIso: '2026-12-22',
    updatedLabel: '22 Desember 2026',
    intro: [
      'Syarat & Ketentuan ini mengatur pemakaian layanan Undangan Digital dan Bukutamu Digital dari Diamengundang.',
      'Halaman ini masih berupa draf. Bagian yang belum diputuskan ditandai dengan [Perlu diisi: ...] dan belum boleh dianggap sebagai syarat final.',
    ],
    sections: [
      {
        id: 'layanan',
        heading: 'Layanan yang disediakan',
        blocks: [
          { type: 'p', text: 'Diamengundang menyediakan dua layanan: Undangan Digital (undangan pernikahan berbasis website) dan Bukutamu Digital (pencatatan tamu di lokasi acara).' },
          { type: 'p', text: 'Tema, paket, harga, dan tautan checkout yang tampil di situs mengikuti data yang tersedia saat ini.' },
        ],
      },
      {
        id: 'pembayaran',
        heading: 'Pembayaran dan pembuatan pesanan',
        blocks: [
          { type: 'p', text: 'Pembelian dilakukan melalui tombol checkout yang membuka halaman checkout. Pembayaran diproses melalui payment gateway; metode yang tersedia, termasuk QRIS, tampil di halaman pembayaran.' },
          { type: 'p', text: 'Setelah pembayaran berhasil, kamu membuat undangan sendiri (self-service) dengan mengisi data mempelai dan detail acara.' },
          { type: 'p', text: '[Perlu diisi: ketentuan pembatalan, pengembalian dana, dan penanganan pembayaran yang gagal atau ganda]' },
        ],
      },
      {
        id: 'undangan',
        heading: 'Ketentuan Undangan Digital',
        blocks: [
          {
            type: 'ul',
            items: [
              'Kategori tema: Aesthetic (tanpa foto mempelai), Platinum (memakai foto tanpa animasi), dan Exclusive (memakai foto sekaligus animasi). Satu tema hanya berada pada satu kategori.',
              'Revisi: isi undangan dapat diubah sepuasnya, kapan saja, sampai hari acara.',
              'Ganti tema: tema dapat diganti setelah membeli hanya dengan tema lain dalam kategori yang sama.',
              'Warna dan ornamen: warna, ornamen, dan elemen desain tema tidak dapat diubah sendiri. Tampilan khusus dapat dipesan melalui admin sebagai paket custom desain.',
              'Galeri foto: khusus kategori Platinum dan Exclusive, tersedia unggahan hingga 25 foto, termasuk foto profil mempelai. Kategori Aesthetic tidak memakai foto mempelai.',
              'Jumlah tamu undangan tidak dibatasi.',
              'Masa aktif: undangan tetap aktif selama layanan Diamengundang beroperasi.',
            ],
          },
          { type: 'p', text: '[Perlu diisi: harga, cakupan, dan ketentuan paket custom desain]' },
        ],
      },
      {
        id: 'bukutamu',
        heading: 'Ketentuan Bukutamu Digital',
        blocks: [
          { type: 'p', text: 'Bukutamu Digital cukup dijalankan dari ponsel untuk memindai QR code tamu di lokasi acara.' },
          { type: 'p', text: 'Tersedia paket lengkap dengan petugas dan perangkat dari tim Diamengundang bila kamu tidak ingin menjalankannya sendiri.' },
          { type: 'p', text: '[Perlu diisi: rincian paket, harga, cakupan petugas dan perangkat, serta masa berlaku layanan Bukutamu Digital]' },
        ],
      },
      {
        id: 'konten-pengguna',
        heading: 'Konten yang kamu masukkan',
        blocks: [
          { type: 'p', text: '[Perlu diisi: ketentuan tentang data, foto, dan konten yang diunggah ke undangan atau Bukutamu Digital]' },
        ],
      },
      {
        id: 'ketersediaan',
        heading: 'Ketersediaan dan batas tanggung jawab',
        blocks: [
          { type: 'p', text: 'Undangan tetap aktif selama layanan Diamengundang beroperasi.' },
          { type: 'p', text: '[Perlu diisi: ketentuan ketersediaan layanan, pemeliharaan, dan batas tanggung jawab]' },
        ],
      },
      {
        id: 'perubahan-syarat',
        heading: 'Perubahan Syarat & Ketentuan',
        blocks: [
          { type: 'p', text: '[Perlu diisi: ketentuan pemberitahuan bila syarat dan ketentuan ini berubah]' },
        ],
      },
      {
        id: 'hukum',
        heading: 'Hukum yang berlaku',
        blocks: [
          { type: 'p', text: '[Perlu diisi: hukum yang berlaku dan cara penyelesaian sengketa]' },
        ],
      },
      {
        id: 'kontak',
        heading: 'Kontak',
        blocks: CONTACT_BLOCKS,
      },
    ],
    related: { label: 'Kebijakan Privasi', to: 'privacy-policy' },
  },
}
