/**
 * Comparison images of the /bukutamu hero. Owner images are not ready yet: while `before`/`after` are null the
 * slider shows the decorative CSS mocks (paper guestbook vs Bukutamu Digital). Put both files in `src/assets/`,
 * import them here, and give the real pixel size (same aspect for both, ideally 16:10, at least 2080px wide).
 */
export type CompareImage = { src: string; alt: string; width: number; height: number }

export const bukutamuCompare: {
  before: CompareImage | null
  after: CompareImage | null
  /** Chips on the slider and its accessible name; update them to match the real images. */
  labels: { label: string; before: string; after: string; valueText: string }
  /** Title in the browser-window bar above the slider. */
  windowTitle: string
} = {
  before: null,
  after: null,
  labels: {
    label: 'Perbandingan buku tamu kertas dan Bukutamu Digital',
    before: 'Buku tamu kertas',
    after: 'Bukutamu Digital',
    valueText: '{value}% buku tamu kertas',
  },
  windowTitle: 'Bukutamu Digital',
}
