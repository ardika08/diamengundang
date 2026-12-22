const SIZE = 13

function finder(r: number, c: number) {
  const spots: Array<[number, number]> = [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]]
  for (const [ox, oy] of spots) {
    const x = c - ox, y = r - oy
    if (x >= 0 && x < 7 && y >= 0 && y < 7) return x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4) ? 1 : 0
  }
  return null
}

const CELLS: Array<[number, number]> = []
for (let r = 0; r < SIZE; r++) {
  for (let c = 0; c < SIZE; c++) {
    const f = finder(r, c)
    if (f !== null ? f === 1 : (r * 7 + c * 13 + r * c) % 5 < 2) CELLS.push([c, r])
  }
}

/** Deterministic decorative pattern: finder squares + hashed cells. NOT a scannable code. */
export function QrArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${SIZE} ${SIZE}`} shapeRendering="crispEdges" focusable="false" aria-hidden="true">
      {CELLS.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
    </svg>
  )
}
