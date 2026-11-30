const OUTLINE = '#8A6A3A';

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <path
      transform={`translate(${String(x)} ${String(y)}) scale(${String(scale)})`}
      d="M0 40 Q-4 18 22 18 Q30 -8 60 2 Q88 -14 106 12 Q140 10 138 40 Z"
      fill="#FFFFFF"
      fillOpacity="0.75"
    />
  );
}

function Tree({ x, y, scale, leaf }: { x: number; y: number; scale: number; leaf: string }) {
  return (
    <g opacity="0.6" transform={`translate(${String(x)} ${String(y)}) scale(${String(scale)})`}>
      <path d="M-5 0 L-3 -60 H3 L6 0 Z" fill="#BFA57C" />
      <circle cx="-22" cy="-72" r="27" fill={leaf} />
      <circle cx="22" cy="-70" r="28" fill={leaf} />
      <circle cx="0" cy="-98" r="32" fill={leaf} />
      <circle cx="-8" cy="-104" r="16" fill="#FFFFFF" fillOpacity="0.16" />
    </g>
  );
}

/** Ruche en bois à cadres : pieds, corps, hausse et toit. */
function Hive({ x, y, scale, body }: { x: number; y: number; scale: number; body: string }) {
  return (
    <g
      opacity="0.6"
      transform={`translate(${String(x)} ${String(y)}) scale(${String(scale)})`}
      stroke={OUTLINE}
      strokeOpacity="0.45"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M-32 0 V-12 H-24 V0 Z M24 0 V-12 H32 V0 Z" fill="#CDB084" />
      <rect x="-40" y="-18" width="80" height="7" fill="#D9BE93" />
      <rect x="-36" y="-62" width="72" height="44" fill={body} />
      <rect x="-36" y="-88" width="72" height="26" fill={body} />
      <rect x="-42" y="-99" width="84" height="11" rx="2" fill="#E6E9E4" />
      <rect
        x="-9"
        y="-80"
        width="18"
        height="5"
        rx="2.5"
        fill={OUTLINE}
        fillOpacity="0.4"
        stroke="none"
      />
      <rect
        x="-18"
        y="-25"
        width="36"
        height="6"
        rx="2"
        fill={OUTLINE}
        fillOpacity="0.65"
        stroke="none"
      />
    </g>
  );
}

/** Petites fleurs des champs : position et couleur. */
const WILDFLOWERS: readonly (readonly [x: number, y: number, color: string])[] = [
  [60, 850, '#FFFFFF'],
  [130, 875, '#F0CB6B'],
  [215, 845, '#D3BFE6'],
  [300, 880, '#FFFFFF'],
  [385, 855, '#F1B9B5'],
  [470, 882, '#F0CB6B'],
  [555, 860, '#FFFFFF'],
  [640, 880, '#D3BFE6'],
  [715, 858, '#F0CB6B'],
  [800, 884, '#FFFFFF'],
  [880, 862, '#F1B9B5'],
  [960, 882, '#D3BFE6'],
  [1040, 862, '#FFFFFF'],
  [1125, 884, '#F0CB6B'],
  [1210, 858, '#D3BFE6'],
  [1290, 880, '#FFFFFF'],
  [1375, 855, '#F1B9B5'],
];

/**
 * Décor du fond : un rucher dans la campagne (dessin original).
 * Teintes volontairement claires, pour que les textes restent lisibles par-dessus.
 */
export function ApiaryLandscape() {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="apiary-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D5EBF3" />
          <stop offset="0.45" stopColor="#F1F6E6" />
          <stop offset="0.7" stopColor="#FCF1D2" />
        </linearGradient>
        <radialGradient id="apiary-sun">
          <stop offset="0" stopColor="#FFE39A" stopOpacity="0.95" />
          <stop offset="0.28" stopColor="#FFE6A6" stopOpacity="0.6" />
          <stop offset="1" stopColor="#FFEFC4" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1440" height="900" fill="url(#apiary-sky)" />
      <circle className="living-sun" cx="800" cy="330" r="330" fill="url(#apiary-sun)" />
      <g className="living-clouds">
        <Cloud x={90} y={245} scale={1.1} />
        <Cloud x={430} y={330} scale={0.7} />
        <Cloud x={620} y={225} scale={1} />
        <Cloud x={960} y={310} scale={0.8} />
        <Cloud x={1200} y={235} scale={1.2} />
      </g>

      {/* Collines lointaines et lisière */}
      <path d="M0 610 Q220 490 470 575 T930 560 T1440 540 V900 H0 Z" fill="#DDECD3" />
      <path d="M0 660 Q260 570 560 640 T1080 620 T1440 640 V900 H0 Z" fill="#D5E8C5" />
      <Tree x={90} y={665} scale={0.8} leaf="#B9D6A4" />
      <Tree x={165} y={650} scale={0.6} leaf="#C3DDAF" />
      <Tree x={530} y={645} scale={0.55} leaf="#BFDAAA" />
      <Tree x={590} y={652} scale={0.75} leaf="#B9D6A4" />
      <Tree x={960} y={638} scale={0.6} leaf="#C3DDAF" />
      <Tree x={1300} y={640} scale={0.95} leaf="#B9D6A4" />
      <Tree x={1390} y={645} scale={0.7} leaf="#BFDAAA" />

      {/* Le rucher */}
      <path d="M0 760 Q300 690 640 735 T1200 715 T1440 740 V900 H0 Z" fill="#CCE3B4" />
      <Hive x={225} y={825} scale={0.65} body="#F3E0B4" />
      <Hive x={325} y={832} scale={0.65} body="#CFE3E6" />
      <Hive x={425} y={838} scale={0.65} body="#F6D999" />
      <Hive x={640} y={835} scale={0.7} body="#F6D999" />
      <Hive x={750} y={840} scale={0.7} body="#DDE8CF" />
      <Hive x={860} y={838} scale={0.7} body="#F3E0B4" />
      <Hive x={1060} y={830} scale={0.75} body="#CFE3E6" />
      <Hive x={1170} y={834} scale={0.75} body="#F6D999" />
      <Hive x={1280} y={840} scale={0.75} body="#F3E0B4" />

      {/* Pré fleuri au premier plan */}
      <path d="M0 835 Q260 800 560 832 T1100 826 T1440 830 V900 H0 Z" fill="#C3DEA6" />
      {WILDFLOWERS.map(([x, y, color]) => (
        <g key={x} transform={`translate(${String(x)} ${String(y)})`}>
          <path d="M0 0 V24" stroke="#93B878" strokeWidth="2" />
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle key={angle} cy="-6" r="5" fill={color} transform={`rotate(${String(angle)})`} />
          ))}
          <circle r="3.6" fill="#DDA63F" />
        </g>
      ))}
    </svg>
  );
}
