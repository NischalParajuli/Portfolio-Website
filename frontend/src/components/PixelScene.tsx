// Original pixel art: a developer at a desk by a night window. Units are pixels on an 80 x 60 grid.
type Block = [x: number, y: number, width: number, height: number, color: string]

// A stepped mountain: each row is two pixels wider than the one above.
const peak = (x: number, top: number, bottom: number, color: string, snow: number): Block[] =>
  Array.from({ length: bottom - top }, (_, row) => [x - row, top + row, 2 + row * 2, 1, row < snow ? '#e8ecf8' : color])

const STARS: [number, number][] = [[10, 7], [17, 12], [25, 6], [33, 10], [44, 7], [50, 14], [61, 17], [68, 8], [14, 19]]

const BLOCKS: Block[] = [
  // window
  [4, 2, 72, 36, 'var(--border)'],
  [6, 4, 68, 32, '#1b2150'],
  [62, 7, 6, 8, '#f6e7a1'],
  [61, 8, 8, 6, '#f6e7a1'],
  ...STARS.map(([x, y]): Block => [x, y, 1, 1, '#e8ecf8']),
  ...peak(22, 20, 36, '#3b4178', 4),
  ...peak(56, 18, 36, '#333a6c', 5),
  ...peak(39, 25, 36, '#4a518c', 3),
  [39, 4, 2, 32, 'var(--border)'],
  // monitor
  [25, 27, 30, 20, '#565a78'],
  [27, 29, 26, 16, '#0e1220'],
  [29, 31, 8, 1, 'var(--accent)'],
  [39, 31, 6, 1, '#8ab4f8'],
  [31, 34, 12, 1, '#e8ecf8'],
  [31, 37, 6, 1, '#f2a65a'],
  [39, 37, 10, 1, 'var(--accent)'],
  [29, 40, 4, 1, '#8ab4f8'],
  [35, 40, 9, 1, '#e8ecf8'],
  [37, 47, 6, 3, '#565a78'],
  // desk
  [2, 50, 76, 3, '#a06b45'],
  [2, 53, 76, 1, '#6e472e'],
  [7, 54, 3, 6, '#6e472e'],
  [70, 54, 3, 6, '#6e472e'],
  // mug and steam
  [61, 44, 6, 6, '#e8ecf8'],
  [67, 45, 2, 1, '#e8ecf8'],
  [68, 46, 1, 2, '#e8ecf8'],
  [67, 48, 2, 1, '#e8ecf8'],
  [62, 40, 1, 2, 'var(--muted)'],
  [64, 38, 1, 3, 'var(--muted)'],
  // plant
  [11, 44, 8, 6, '#c4663f'],
  [10, 43, 10, 2, '#d97b52'],
  [14, 34, 2, 9, '#2f8f4e'],
  [10, 36, 4, 3, '#4cbb6c'],
  [16, 33, 4, 3, '#4cbb6c'],
  [9, 40, 5, 2, '#2f8f4e'],
  [16, 39, 5, 2, '#2f8f4e'],
  // developer, seen from behind
  [35, 37, 10, 9, '#3b2a20'],
  [34, 39, 12, 5, '#3b2a20'],
  [33, 41, 1, 3, '#e0a878'],
  [46, 41, 1, 3, '#e0a878'],
  [32, 46, 16, 12, 'var(--accent)'],
  [30, 48, 20, 10, 'var(--accent)'],
  // chair
  [33, 51, 14, 9, '#2b2e44'],
  [35, 53, 10, 1, '#565a78'],
]

export default function PixelScene() {
  return (
    <svg className="scene" viewBox="0 0 80 60" shapeRendering="crispEdges" aria-hidden="true">
      {BLOCKS.map(([x, y, width, height, color], i) => (
        <rect key={i} x={x} y={y} width={width} height={height} fill={color} />
      ))}
    </svg>
  )
}
