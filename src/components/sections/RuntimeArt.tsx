import './RuntimeArt.css';

const CX = 260;
const TOPS = [120, 184, 248];
const T = 30;

const BOT = ['..1111..', '.111111.', '11.11.11', '11111111', '11.11.11', '.111111.', '..1111..', '.11..11.'];
const API = ['11....11', '1..11..1', '1.1..1.1', '..1..1..', '..1..1..', '1.1..1.1', '1..11..1', '11....11'];
const TIMER = ['..1111..', '.111111.', '11.1..11', '11.1..11', '11.111.1', '11....11', '.111111.', '..1111..'];

const pts = (a: number[][]) => a.map((p) => p.join(',')).join(' ');

function Sprite({ map, x, y, s = 5, cls }: { map: string[]; x: number; y: number; s?: number; cls: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
    <g className={`ra-sprite ${cls}`}>
      <rect className="ra-card-shadow" x={-6} y={-2} width={8 * s + 12} height={8 * s + 12} />
      <rect className="ra-card" x={-6} y={-6} width={8 * s + 12} height={8 * s + 12} />
      {map.flatMap((row, r) =>
        [...row].map((c, i) =>
          c === '1' ? <rect key={`${r}-${i}`} className="ra-px" x={i * s} y={r * s} width={s} height={s} /> : null,
        ),
      )}
    </g>
    </g>
  );
}

function Face({ side, y, idx }: { side: 'l' | 'r'; y: number; idx: number }) {
  const m = side === 'r' ? `matrix(1 -0.5 0 1 ${CX} ${y + 90})` : `matrix(1 0.5 0 1 ${CX - 90} ${y + 45})`;
  const tiles = [];
  for (let c = 0; c < 15; c++)
    for (let r = 0; r < 5; r++) {
      const v = (c * 7 + r * 13 + idx * 5 + (side === 'r' ? 3 : 0)) % 5;
      tiles.push(<rect key={`${c}-${r}`} className={`ra-t ra-t${v}-${side}`} x={c * 6} y={r * 6} width={6} height={6} />);
    }
  return (
    <g transform={m}>
      <rect className={`ra-face-${side}`} width={90} height={T} />
      {tiles}
      {side === 'r' && (
        <>
          <rect className="ra-slot" x={10} y={11} width={46} height={8} />
          {[0, 1, 2].map((k) => (
            <rect key={k} className="ra-led" style={{ ['--i' as string]: idx * 3 + k }} x={64 + k * 7} y={12} width={5} height={6} />
          ))}
        </>
      )}
      {side === 'l' && <rect className="ra-slot" x={12} y={11} width={30} height={8} />}
    </g>
  );
}

function Slab({ y, idx }: { y: number; idx: number }) {
  const top = pts([[CX, y], [CX + 90, y + 45], [CX, y + 90], [CX - 90, y + 45]]);
  const inner = pts([[CX, y + 12], [CX + 66, y + 45], [CX, y + 78], [CX - 66, y + 45]]);
  return (
    <g className="ra-slab" style={{ ['--s' as string]: idx }}>
      <Face side="l" y={y} idx={idx} />
      <Face side="r" y={y} idx={idx} />
      <polygon className="ra-top" points={top} />
      <polygon className="ra-top-in" points={inner} />
      <polygon className="ra-glow" points={top} />
    </g>
  );
}

const PATHS = [
  'M95 98 H150 V150 H208 L238 165',
  'M425 92 H370 V160 H320 L292 174',
  'M425 318 H360 V270 H316 L292 258',
];

export default function RuntimeArt() {
  const grid = [];
  for (let i = 0; i < 52; i++)
    for (let j = 0; j < 43; j++) if ((i * 31 + j * 17) % 11 === 0) grid.push(<rect key={`${i}-${j}`} className="ra-dot" x={i * 10} y={j * 10} width={2} height={2} />);
  return (
    <svg className="runtime-art" viewBox="0 0 520 430" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <g>{grid}</g>
      <ellipse className="ra-shadow" cx={CX} cy={372} rx={130} ry={26} />
      {PATHS.map((d, i) => (
        <g key={i}>
          <path className="ra-wire" d={d} />
          <path className="ra-pulse" d={d} pathLength={100} style={{ ['--p' as string]: i }} />
        </g>
      ))}
      {[...TOPS].reverse().map((y, k) => (
        <Slab key={y} y={y} idx={2 - k} />
      ))}
      <Sprite map={BOT} x={55} y={78} cls="ra-s0" />
      <Sprite map={API} x={405} y={72} cls="ra-s1" />
      <Sprite map={TIMER} x={405} y={298} cls="ra-s2" />
      <rect className="ra-spark" x={150} y={146} width={8} height={8} />
      <rect className="ra-spark ra-spark2" x={366} y={156} width={8} height={8} />
      <rect className="ra-spark ra-spark3" x={356} y={266} width={8} height={8} />
    </svg>
  );
}
