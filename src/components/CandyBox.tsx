import { memo } from 'react';
// A drawing for the landing hero only. It shows no results.
type Kind =
  | 'red_strawberry'
  | 'yellow_lemon'
  | 'orange_slice'
  | 'white_cherry'
  | 'white_strawberry'
  | 'blue_pineapple'
  | 'empty_wrapper';

const CELLS: (Kind | null)[] = [
  'red_strawberry', 'red_strawberry', 'white_cherry', 'yellow_lemon',
  'orange_slice', 'white_strawberry', null, 'blue_pineapple',
  'orange_slice', 'yellow_lemon', 'blue_pineapple', 'white_cherry',
  'white_strawberry', 'red_strawberry', null, 'yellow_lemon',
];

const CELL = 85;
const ORIGIN = 30;
const SIZE = 400;
// Candies sit loosely in the tray, so each position gets a small fixed nudge and turn.
const nudge = (i: number) => ({ dx: ((i * 37) % 9) - 4, dy: ((i * 53) % 9) - 4, rot: ((i * 71) % 50) - 25 });

function spotXY(i: number) {
  const { dx, dy } = nudge(i);
  return { x: ORIGIN + CELL / 2 + (i % 4) * CELL + dx, y: ORIGIN + CELL / 2 + Math.floor(i / 4) * CELL + dy };
}

function Twist({ c }: { c: string }) {
  return (
    <>
      <path d="M-18 0 L-34 -11 Q-30 0 -34 11 Z" fill={c} />
      <path d="M18 0 L34 -11 Q30 0 34 11 Z" fill={c} />
    </>
  );
}
const Shine = () => <ellipse cx={-7} cy={-9} rx={7} ry={3} fill="#fff" opacity={0.35} />;

function Candy({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'red_strawberry':
      return (
        <g>
          <Twist c="#A81B2C" />
          <ellipse rx={21} ry={18} fill="#D7263D" />
          {[[-8, -2], [0, 4], [7, -4], [-3, 10], [9, 7], [-11, 7]].map(([x, y]) => (
            <ellipse key={`${x}${y}`} cx={x} cy={y} rx={1.4} ry={2} fill="#F7D66B" />
          ))}
          <path d="M-5 -15 L0 -10 L5 -15 L0 -12 Z" fill="#3D8B3D" />
          <Shine />
        </g>
      );
    case 'yellow_lemon':
      return (
        <g>
          <Twist c="#C9A80F" />
          <ellipse rx={21} ry={16} fill="#F2D22E" />
          <ellipse cx={-21} rx={3} ry={2.5} fill="#E0BE18" />
          <ellipse cx={21} rx={3} ry={2.5} fill="#E0BE18" />
          <Shine />
        </g>
      );
    case 'orange_slice':
      return (
        <g>
          <Twist c="#C4621A" />
          <circle r={19} fill="#F28C28" />
          <circle r={15} fill="#F7A955" />
          <path d="M0 -15 V15 M-15 0 H15 M-10.6 -10.6 L10.6 10.6 M10.6 -10.6 L-10.6 10.6" stroke="#FCE3C4" strokeWidth={1.6} />
          <circle r={2.5} fill="#FCE3C4" />
        </g>
      );
    case 'white_cherry':
      return (
        <g>
          <Twist c="#D3CABB" />
          <ellipse rx={21} ry={17} fill="#F4F0E8" stroke="#DDD5C6" strokeWidth={1.5} />
          <path d="M-5 3 Q-1 -9 4 -11 M5 4 Q4 -6 4 -11" fill="none" stroke="#4B7A2A" strokeWidth={1.5} />
          <circle cx={-5} cy={5} r={4.8} fill="#C21F32" />
          <circle cx={5.5} cy={6} r={4.8} fill="#C21F32" />
        </g>
      );
    case 'white_strawberry':
      return (
        <g>
          <Twist c="#D3CABB" />
          <ellipse rx={21} ry={17} fill="#F6EEE4" stroke="#DDD5C6" strokeWidth={1.5} />
          <path d="M0 11 C -12 3 -10 -8 0 -7 C 10 -8 12 3 0 11 Z" fill="#F3D3CF" />
          {[[-3, -2], [3, -1], [0, 4], [-5, 3], [5, 4]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={0.9} fill="#C21F32" />
          ))}
          <path d="M-4 -8 L0 -5 L4 -8" fill="none" stroke="#3D8B3D" strokeWidth={1.6} />
        </g>
      );
    case 'blue_pineapple':
      return (
        <g>
          <Twist c="#1F4FA8" />
          <ellipse rx={20} ry={17} fill="#2F6FD6" />
          <path
            d="M-14 -6 L-2 6 M-8 -12 L8 4 M0 -15 L14 -1 M-16 4 L-8 12 M-14 6 L0 -8 M-6 12 L10 -4 M4 12 L15 1"
            stroke="#7FA6EE"
            strokeWidth={1.3}
          />
          <path d="M-4 -16 L0 -22 L4 -16" fill="#3D8B3D" />
          <Shine />
        </g>
      );
    case 'empty_wrapper':
      return (
        <g>
          <polygon points="-30,-6 -16,-15 -3,-10 9,-17 24,-9 31,3 16,12 3,8 -9,15 -26,9" fill="#C7CBD1" stroke="#A3A9B2" strokeWidth={1.2} />
          <path d="M-16 -15 L-9 15 M9 -17 L3 8 M-22 -2 L24 -2" stroke="#ECEEF1" strokeWidth={1.2} fill="none" />
        </g>
      );
  }
}

export const CandyBox = memo(function CandyBox() {
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Illustration of a tray of candies" preserveAspectRatio="xMidYMid slice">
      <rect x={4} y={4} width={392} height={392} rx={16} fill="#151514" />
      <rect x={10} y={10} width={380} height={380} rx={12} fill="none" stroke="#B8935A" strokeWidth={1.2} opacity={0.8} />
      <rect x={ORIGIN} y={ORIGIN} width={340} height={340} rx={5} fill="#DCCBA7" />
      <rect x={ORIGIN + 4} y={ORIGIN + 4} width={332} height={332} rx={3} fill="none" stroke="#CDBA92" strokeWidth={1} />
      {CELLS.map((c, i) => {
        if (!c) return null;
        const { x, y } = spotXY(i);
        const { rot } = nudge(i);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <ellipse cx={2} cy={4} rx={30} ry={18} fill="#000" opacity={0.12} />
            <Candy kind={c} />
          </g>
        );
      })}
      <text x={200} y={384} textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontSize={7.5} letterSpacing={2.4} fill="#B8935A">
        CANDY BOX WATCH
      </text>
    </svg>
  );
});
