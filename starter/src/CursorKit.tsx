import { interpolate, spring } from "remotion";

// Shared kit untuk serial OWASP — diekstrak dari Idor.tsx v8 (tema PUTIH).
// Episode baru cukup import dari sini, jangan duplikasi helper lagi.

// TEMA TERANG (standar series sejak IDOR v7): putih bersih kayak web toko beneran
export const BG = "#FAFAF9";
export const BG2 = "#F5F5F4";
export const RED = "#EF4444";
export const ORANGE = "#F97316";
export const AMBER = "#D97706";
export const GREEN = "#16A34A";
export const CYAN = "#0891B2";
export const WHITE = "#FEF2F2";
export const INK = "#1C1917";
export const MUTED = "#57534E";
export const CARD = "#FFFFFF";
export const CARD2 = "#FFF7ED";
export const CODE_BG = "#F5F5F4";

export const rand = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------- kursor mouse kayak screen recording ---------- */
export type Pt = { f: number; x: number; y: number };
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeInOut = (t: number) => {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
};
export const pathPos = (f: number, keys: Pt[]): { x: number; y: number } => {
  if (f <= keys[0].f) return { x: keys[0].x, y: keys[0].y };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f >= a.f && f <= b.f) {
      const t = easeInOut((f - a.f) / Math.max(1, b.f - a.f));
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last.x, y: last.y };
};
export const pathY = (f: number, keys: { f: number; v: number }[]): number => {
  if (f <= keys[0].f) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f >= a.f && f <= b.f) {
      const t = easeInOut((f - a.f) / Math.max(1, b.f - a.f));
      return a.v + (b.v - a.v) * t;
    }
  }
  return keys[keys.length - 1].v;
};

export const Cursor = ({ x, y, down }: { x: number; y: number; down: boolean }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      zIndex: 60,
      transform: `translate(-3px, -2px) scale(${down ? 0.78 : 1})`,
      filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.7))",
      pointerEvents: "none",
    }}
  >
    <svg width="36" height="36" viewBox="0 0 24 24">
      <path
        d="M4 2 L4 20 L8.6 15.6 L11.2 21.2 L13.7 20 L11.2 14.6 L17.2 14.6 Z"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const ClickRipples = ({ f, clicks }: { f: number; clicks: { f: number; x: number; y: number }[] }) => (
  <>
    {clicks.map((c, i) => {
      const p = (f - c.f) / 18;
      if (p < 0 || p > 1) return null;
      const size = 12 + 52 * p;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: c.x - size / 2,
            top: c.y - size / 2,
            width: size,
            height: size,
            borderRadius: "50%",
            border: `3px solid rgba(239,68,68,${0.9 * (1 - p)})`,
            zIndex: 59,
            pointerEvents: "none",
          }}
        />
      );
    })}
  </>
);

/* ---------- latar hidup ---------- */

export function Particles({
  frame,
  cx,
  cy,
  W,
  H,
}: {
  frame: number;
  cx: number;
  cy: number;
  W: number;
  H: number;
}) {
  return (
    <>
      {Array.from({ length: 64 }, (_, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        const speed = 0.003 + rand(i + 50) * 0.006;
        const angle = (i / 64) * Math.PI * 2 + frame * speed * dir;
        const radius = 150 + rand(i) * Math.max(W, H) * 0.55;
        const drift = Math.sin(frame / 25 + i) * 14;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius * 0.55 + drift;
        const size = 2 + rand(i + 100) * 5;
        const twinkle = 0.2 + 0.6 * Math.abs(Math.sin(frame / 12 + i * 1.7));
        const col =
          i % 4 === 0 ? RED : i % 4 === 1 ? ORANGE : i % 4 === 2 ? AMBER : CYAN;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: col,
              opacity: twinkle,
              boxShadow: `0 0 10px ${col}`,
            }}
          />
        );
      })}
    </>
  );
}

export function GlowBlobs({
  frame,
  W,
  H,
}: {
  frame: number;
  W: number;
  H: number;
}) {
  const x1 = W * 0.15 + Math.sin(frame / 70) * 130;
  const y1 = H * 0.15 + Math.cos(frame / 90) * 70;
  const x2 = W * 0.75 + Math.cos(frame / 80) * 120;
  const y2 = H * 0.65 + Math.sin(frame / 60) * 80;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x1,
          top: y1,
          width: 420,
          height: 420,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${RED}40 0%, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x2,
          top: y2,
          width: 460,
          height: 460,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${ORANGE}33 0%, transparent 65%)`,
        }}
      />
    </>
  );
}

export function BgGrid() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage:
          "linear-gradient(rgba(249,115,22,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.10) 1px, transparent 1px)",
        backgroundSize: "54px 54px",
      }}
    />
  );
}

export function Chip({
  text,
  color,
  top,
  left,
  fontSize = 30,
  delay = 0,
  f,
  fps,
}: {
  text: string;
  color: string;
  top: number;
  left: number;
  fontSize?: number;
  delay?: number;
  f: number;
  fps: number;
}) {
  const s = spring({ frame: f - delay, fps, config: { damping: 6 } });
  const scale = interpolate(s, [0, 1], [0.4, 1]);
  const bob = Math.sin(f / 30) * 3;
  return (
    <div
      style={{
        position: "absolute",
        top: top + bob,
        left,
        transform: `scale(${scale})`,
        transformOrigin: "left center",
        backgroundColor: "#FFFFFF",
        border: `3px solid ${color}`,
        color,
        fontWeight: 900,
        fontSize,
        letterSpacing: 2,
        padding: "8px 20px",
        borderRadius: 999,
        boxShadow: `0 0 22px ${color}66`,
        whiteSpace: "nowrap",
        opacity: interpolate(s, [0, 1], [0, 1]),
        zIndex: 6,
      }}
    >
      {text}
    </div>
  );
}

export function ProgressBar({ frame, scene, total, scenes = 3 }: { frame: number; scene: number; total: number; scenes?: number }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        bottom: 0,
        width: 1080,
        height: 10,
        backgroundColor: "rgba(0,0,0,0.08)",
        zIndex: 8,
      }}
    >
      <div
        style={{
          width: `${(frame / total) * 100}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${RED}, ${ORANGE})`,
          boxShadow: `0 0 14px ${RED}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 16,
          bottom: 16,
          color: INK,
          fontWeight: 900,
          fontSize: 20,
          textShadow: "0 2px 8px rgba(255,255,255,0.9)",
        }}
      >
        {scene} / {scenes}
      </div>
    </div>
  );
}

/* ---------- komponen utama (vertikal saja) ---------- */
