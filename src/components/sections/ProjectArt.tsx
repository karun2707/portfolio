import type { ArtKind } from "@/data/contributions";

/**
 * Custom conceptual illustrations — one per project. They visualise the *idea*
 * each README describes. They are NOT screenshots of the applications.
 */
const mono = { fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.04em" } as const;
const DIM = "#5c606b";
const LINE = "rgba(255,255,255,0.16)";
const SURF = "#161922";

function Label({ x, y, children, fill = DIM, anchor = "start" }: { x: number; y: number; children: string; fill?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} fill={fill} textAnchor={anchor} style={mono}>
      {children}
    </text>
  );
}

/* 01 — Learnix: 14 role apps orbiting one shared API */
function Learnix({ c }: { c: string }) {
  const cx = 300, cy = 215, R = 140;
  const nodes = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R * 0.82, i };
  });
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={R + 36} ry={(R + 36) * 0.82} fill="none" stroke={LINE} strokeDasharray="2 6" />
      <ellipse cx={cx} cy={cy} rx={R * 0.55} ry={R * 0.55 * 0.82} fill="none" stroke={LINE} />
      {nodes.map((n) => (
        <line key={n.i} x1={cx} y1={cy} x2={n.x} y2={n.y} stroke={c} strokeOpacity={0.35} className="flow-dash" style={{ animationDelay: `${n.i * 90}ms` }} />
      ))}
      {nodes.map((n) => (
        <g key={n.i} className="pulse-soft" style={{ animationDelay: `${n.i * 230}ms` }}>
          <rect x={n.x - 17} y={n.y - 12} width={34} height={24} rx={6} fill={SURF} stroke={c} strokeOpacity={0.7} />
          <rect x={n.x - 10} y={n.y - 4} width={20} height={3} rx={1.5} fill={c} fillOpacity={0.8} />
          <rect x={n.x - 10} y={n.y + 3} width={12} height={3} rx={1.5} fill={DIM} />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={38} fill={SURF} stroke={c} />
      <circle cx={cx} cy={cy} r={50} fill="none" stroke={c} strokeOpacity={0.25} />
      <Label x={cx} y={cy + 4} anchor="middle" fill="#f4f4f5">API</Label>
      <Label x={24} y={412}>14 role-specific apps · one shared API</Label>
    </>
  );
}

/* 02 — ven: resolve the whole graph before installing anything */
function Ven({ c }: { c: string }) {
  const N = [
    { x: 90, y: 110, t: "node 20" },
    { x: 90, y: 215, t: "express 4.18" },
    { x: 90, y: 320, t: "lodash 4.17" },
    { x: 330, y: 215, t: "axios ?" },
  ];
  return (
    <>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${N[i].x + 58} ${N[i].y} C 230 ${N[i].y}, 230 215, ${N[3].x - 52} 215`} fill="none" stroke={c} strokeOpacity={0.7} className="flow-dash" style={{ animationDelay: `${i * 200}ms` }} />
      ))}
      {N.map((n, i) => (
        <g key={i}>
          <rect x={n.x - (i === 3 ? 52 : 58)} y={n.y - 20} width={i === 3 ? 104 : 116} height={40} rx={10} fill={SURF} stroke={i === 3 ? c : LINE} />
          <Label x={n.x} y={n.y + 4} anchor="middle" fill="#f4f4f5">{n.t}</Label>
        </g>
      ))}
      {/* resolved output */}
      <path d="M 382 215 L 440 215" stroke={c} strokeWidth={1.5} markerEnd="" />
      <rect x={440} y={170} width={130} height={90} rx={12} fill={SURF} stroke={c} />
      <Label x={455} y={196} fill={c}>PRE-INSTALL CHECK</Label>
      <Label x={455} y={220} fill="#f4f4f5">compatible ✓</Label>
      <Label x={455} y={242}>explains why</Label>
      <rect x={300} y={92} width={130} height={36} rx={8} fill="none" stroke="#f0b35a" strokeOpacity={0.7} strokeDasharray="3 4" />
      <Label x={365} y={114} anchor="middle" fill="#f0b35a">conflict caught early</Label>
      <Label x={24} y={412}>Predict, then install — not the other way round</Label>
    </>
  );
}

/* 03 — HerbChain: custody chain, one signed QR handoff at a time */
function HerbChain({ c }: { c: string }) {
  const stations = ["Farmer", "Transport", "Lab", "Transport", "Maker", "Consumer"];
  const pts = stations.map((_, i) => ({ x: 50 + i * 100, y: 215 + Math.sin(i * 1.15) * 62 }));
  const qr = (x: number, y: number, seed: number) =>
    Array.from({ length: 25 }, (_, k) => ((k * 7 + seed * 13 + (k % 5) * seed) % 3 === 0 ? <rect key={k} x={x + (k % 5) * 4} y={y + Math.floor(k / 5) * 4} width={3} height={3} fill={c} /> : null));
  return (
    <>
      <path d={pts.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ")} fill="none" stroke={LINE} strokeWidth={1.2} />
      <path d={pts.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ")} fill="none" stroke={c} strokeOpacity={0.7} className="flow-dash" />
      {pts.slice(0, -1).map((p, i) => {
        const q = pts[i + 1];
        const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        return (
          <g key={i} transform={`translate(${mx - 10} ${my - 10 - 22})`}>
            <rect width={20} height={20} rx={3} fill={SURF} stroke={c} strokeOpacity={0.8} />
            <g transform="translate(0 0)">{qr(0, 0, i + 2)}</g>
          </g>
        );
      })}
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={14} fill={SURF} stroke={i === pts.length - 1 ? c : LINE} strokeWidth={i === pts.length - 1 ? 1.5 : 1} />
          <circle cx={p.x} cy={p.y} r={4} fill={c} className="pulse-soft" style={{ animationDelay: `${i * 300}ms` }} />
          <Label x={p.x} y={p.y + 36} anchor="middle" fill={i === pts.length - 1 ? "#f4f4f5" : DIM}>{stations[i]}</Label>
        </g>
      ))}
      <Label x={24} y={60} fill={c}>EACH ARROW = ONE AUTHENTICATED SCAN</Label>
      <Label x={24} y={412}>verify signature → retire old QR → transfer custody → mint next QR</Label>
    </>
  );
}

/* 04 — CrimeMatrix: connect people, places and records */
function CrimeMatrix({ c }: { c: string }) {
  const P = [
    [300, 215, "p"], [190, 130, "p"], [420, 120, "p"], [450, 250, "p"], [330, 330, "p"], [160, 290, "p"],
    [100, 190, "f"], [250, 60, "f"], [520, 180, "f"], [400, 370, "f"], [215, 380, "f"], [75, 330, "l"], [510, 330, "l"], [330, 70, "l"],
  ] as const;
  const E = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [1, 7], [2, 7], [2, 8], [3, 8], [3, 12], [4, 9], [4, 10], [5, 10], [5, 11], [5, 6], [2, 13], [7, 13]];
  return (
    <>
      {E.map(([a, b], i) => (
        <line key={i} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={i < 5 ? c : LINE} strokeOpacity={i < 5 ? 0.85 : 1} className={i < 5 ? "flow-dash" : ""} />
      ))}
      {P.map(([x, y, k], i) =>
        k === "p" ? (
          <circle key={i} cx={x} cy={y} r={i === 0 ? 20 : 12} fill={SURF} stroke={i < 6 ? c : LINE} strokeWidth={i === 0 ? 1.6 : 1} />
        ) : k === "f" ? (
          <rect key={i} x={x - 9} y={y - 11} width={18} height={22} rx={3} fill={SURF} stroke={LINE} />
        ) : (
          <rect key={i} x={x - 8} y={y - 8} width={16} height={16} rx={2} transform={`rotate(45 ${x} ${y})`} fill={SURF} stroke={LINE} />
        ),
      )}
      <circle cx={300} cy={215} r={34} fill="none" stroke={c} strokeOpacity={0.4} className="pulse-soft" />
      <Label x={300} y={219} anchor="middle" fill="#f4f4f5">linked</Label>
      <g transform="translate(24 396)">
        <circle cx={5} cy={-4} r={4} fill="none" stroke={c} />
        <Label x={16} y={0}>person</Label>
        <rect x={80} y={-10} width={9} height={11} rx={2} fill="none" stroke={DIM} />
        <Label x={96} y={0}>FIR record</Label>
        <rect x={180} y={-9} width={8} height={8} transform="rotate(45 184 -5)" fill="none" stroke={DIM} />
        <Label x={196} y={0}>place</Label>
      </g>
    </>
  );
}

/* 05 — ChronosDB: a disruption, compared recovery paths, one recommendation, proof */
function ChronosDB({ c }: { c: string }) {
  const paths = [
    { d: "M 120 215 C 200 215, 220 100, 330 100 S 430 120, 450 130", s: false },
    { d: "M 120 215 C 220 215, 260 215, 450 215", s: true },
    { d: "M 120 215 C 200 215, 220 330, 330 330 S 430 310, 450 300", s: false },
  ];
  return (
    <>
      <circle cx={90} cy={215} r={24} fill={SURF} stroke="#f0b35a" />
      <circle cx={90} cy={215} r={36} fill="none" stroke="#f0b35a" strokeOpacity={0.35} className="pulse-soft" />
      <Label x={90} y={219} anchor="middle" fill="#f0b35a">!</Label>
      <Label x={90} y={262} anchor="middle">disruption</Label>
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill="none" stroke={p.s ? c : LINE} strokeWidth={p.s ? 2.2 : 1.2} strokeDasharray={p.s ? undefined : "4 6"} />
      ))}
      {[130, 215, 300].map((y, i) => (
        <g key={i}>
          <circle cx={450} cy={y} r={7} fill={i === 1 ? c : SURF} stroke={i === 1 ? c : LINE} />
          <Label x={466} y={y + 4} fill={i === 1 ? "#f4f4f5" : DIM}>{["path A", "path B ← recommended", "path C"][i]}</Label>
        </g>
      ))}
      {/* constraint bars */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={250 + i * 28} y={355} width={18} height={[26, 40, 18][i]} transform={`translate(0 ${-[26, 40, 18][i] + 26})`} rx={3} fill={i === 1 ? c : "none"} stroke={i === 1 ? c : LINE} fillOpacity={0.35} />
      ))}
      <Label x={24} y={412}>constraints → one recommendation → the evidence behind every number</Label>
      <g transform="translate(470 360)">
        {[0, 1, 2].map((i) => (
          <rect key={i} x={0} y={i * 10} width={90 - i * 14} height={5} rx={2.5} fill={i === 0 ? c : DIM} fillOpacity={i === 0 ? 0.9 : 0.6} />
        ))}
      </g>
    </>
  );
}

/* 06 — Lumen: every claim is locked to a source quote or it is dropped */
function Lumen({ c }: { c: string }) {
  const rows = [
    { y: 90, w: 210, hl: false }, { y: 116, w: 240, hl: true }, { y: 142, w: 180, hl: false }, { y: 168, w: 225, hl: false },
    { y: 194, w: 200, hl: true }, { y: 220, w: 235, hl: false }, { y: 246, w: 160, hl: true }, { y: 272, w: 215, hl: false }, { y: 298, w: 190, hl: false },
  ];
  const claims = [
    { y: 112, from: 116, ok: true, t: "verified" },
    { y: 196, from: 194, ok: true, t: "verified" },
    { y: 280, from: 246, ok: false, t: "dropped · no source" },
  ];
  return (
    <>
      <rect x={48} y={58} width={286} height={282} rx={14} fill={SURF} stroke={LINE} />
      {rows.map((r, i) => (
        <g key={i}>
          {r.hl && <rect x={64} y={r.y - 6} width={r.w + 6} height={14} rx={4} fill={c} fillOpacity={0.18} stroke={c} strokeOpacity={0.5} />}
          <rect x={70} y={r.y - 2} width={r.w} height={5} rx={2.5} fill={r.hl ? c : DIM} fillOpacity={r.hl ? 0.9 : 0.45} />
        </g>
      ))}
      <rect x={64} y={64} width={262} height={22} rx={4} fill={c} fillOpacity={0.07}>
        <animate attributeName="y" values="64;316;64" dur="6s" repeatCount="indefinite" />
      </rect>
      {claims.map((cl, i) => (
        <g key={i}>
          <path d={`M 334 ${cl.from} C 380 ${cl.from}, 380 ${cl.y}, 420 ${cl.y}`} fill="none" stroke={cl.ok ? c : "#f0b35a"} strokeDasharray={cl.ok ? undefined : "3 5"} strokeOpacity={cl.ok ? 0.9 : 0.7} />
          <rect x={420} y={cl.y - 18} width={156} height={36} rx={9} fill={SURF} stroke={cl.ok ? c : "#f0b35a"} strokeOpacity={cl.ok ? 0.8 : 0.5} strokeDasharray={cl.ok ? undefined : "3 4"} />
          <rect x={432} y={cl.y - 7} width={70} height={4} rx={2} fill={DIM} />
          <rect x={432} y={cl.y + 3} width={44} height={4} rx={2} fill={DIM} fillOpacity={0.6} />
          <Label x={566} y={cl.y + 4} anchor="end" fill={cl.ok ? c : "#f0b35a"}>{cl.ok ? "✓" : "×"}</Label>
          <Label x={420} y={cl.y + 32} fill={cl.ok ? DIM : "#f0b35a"}>{cl.t}</Label>
        </g>
      ))}
      <Label x={24} y={412}>claim → exact source quote → separate verifier. No quote, no claim.</Label>
    </>
  );
}

const map = { learnix: Learnix, ven: Ven, herbchain: HerbChain, crimematrix: CrimeMatrix, chronosdb: ChronosDB, lumen: Lumen };

export default function ProjectArt({ kind, accent, title }: { kind: ArtKind; accent: string; title: string }) {
  const Art = map[kind];
  return (
    <svg viewBox="0 0 600 430" className="h-full w-full" role="img" aria-label={`Conceptual illustration of ${title}`}>
      <Art c={accent} />
    </svg>
  );
}
