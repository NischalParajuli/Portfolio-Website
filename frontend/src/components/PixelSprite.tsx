// An original little developer and laptop, drawn one character per pixel.
const ART = [
  '....hhhhhh....',
  '...hhhhhhhh...',
  '...hssssssh...',
  '...sseesees...',
  '...ssssssss...',
  '....ssmmss....',
  '.....ssss.....',
  '...aaaaaaaa...',
  '..aaaaaaaaaa..',
  '..aallllllaa..',
  '..sallLLllas..',
  '...llllllll...',
  '.bbbbbbbbbbbb.',
]

const COLORS: Record<string, string> = {
  h: '#3b2a20',
  s: '#e0a878',
  e: '#1a1a1a',
  m: '#a65f4b',
  a: 'var(--accent)',
  l: '#8b93a7',
  L: '#f4f4f5',
  b: 'var(--border)',
}

export default function PixelSprite() {
  return (
    <svg className="sprite" viewBox={`0 0 ${ART[0].length} ${ART.length}`} shapeRendering="crispEdges" aria-hidden="true">
      {ART.flatMap((row, y) =>
        [...row].map((key, x) =>
          key === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={COLORS[key]} />,
        ),
      )}
    </svg>
  )
}
