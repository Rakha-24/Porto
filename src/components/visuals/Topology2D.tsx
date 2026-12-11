import type { ReactNode } from "react";
import type { Lang } from "../../i18n/content";

const labels = {
  id: {
    aria: "Diagram topologi: satu server inti dengan tiga node layanan, yaitu web, Docker, dan IoT.",
    container: "KONTAINER",
    map: "SKEMA LAYANAN",
  },
  en: {
    aria: "Topology diagram: one server core with three service nodes, web, Docker, and IoT.",
    container: "CONTAINER",
    map: "SERVICE MAP",
  },
} as const;

const ticks = Array.from({ length: 24 }, (_, index) => index * 15);

type NodeProps = {
  x: number;
  y: number;
  label: string;
  sub: string;
  accent?: boolean;
  children: ReactNode;
};

function Node({ x, y, label, sub, accent = false, children }: NodeProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="31" fill="var(--field)" stroke={accent ? "var(--accent)" : "var(--line-strong)"} />
      <circle r="22" fill="none" stroke="var(--line)" />
      <g
        fill="none"
        stroke={accent ? "var(--accent)" : "var(--ink)"}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </g>
      <text className="node-title" y="47" textAnchor="middle">
        {label}
      </text>
      <text className="node-label" y="61" textAnchor="middle">
        {sub}
      </text>
    </g>
  );
}

export default function Topology2D({ lang = "id" }: { lang?: Lang }) {
  const copy = labels[lang];
  return (
    <div className="topo">
      <svg
        viewBox="0 0 560 560"
        role="img"
        aria-label={copy.aria}
      >
        <g opacity="0.55" stroke="var(--line)" strokeWidth="1">
          <line x1="40" y1="280" x2="520" y2="280" strokeDasharray="2 7" />
          <line x1="280" y1="40" x2="280" y2="520" strokeDasharray="2 7" />
          <path d="M40 270v20M520 270v20M270 40h20M270 520h20" />
        </g>

        <g className="spin" opacity="0.7">
          <circle cx="280" cy="280" r="178" fill="none" stroke="var(--line)" strokeDasharray="1 6" />
          {ticks.map((angle) => {
            const radians = (angle * Math.PI) / 180;
            const long = angle % 90 === 0;
            const r1 = long ? 170 : 174;
            const r2 = 182;
            const round = (value: number) => Number(value.toFixed(2));
            return (
              <line
                key={angle}
                x1={round(280 + Math.cos(radians) * r1)}
                y1={round(280 + Math.sin(radians) * r1)}
                x2={round(280 + Math.cos(radians) * r2)}
                y2={round(280 + Math.sin(radians) * r2)}
                stroke={long ? "var(--line-strong)" : "var(--line)"}
              />
            );
          })}
        </g>

        <circle cx="280" cy="280" r="118" fill="none" stroke="var(--line)" opacity="0.6" />

        <g fill="none" stroke="var(--line-strong)" strokeWidth="1">
          <path className="flow" d="M280 270 C 340 240 375 215 408 192" />
          <path className="flow" d="M270 285 C 220 300 182 312 150 329" />
          <path className="flow" d="M286 292 C 300 345 316 392 330 427" />
        </g>

        <g>
          <rect x="250" y="211" width="60" height="138" rx="3" fill="var(--field)" stroke="var(--ink)" />
          <path d="M250 235h60" stroke="var(--line-strong)" />
          <path d="M250 245h60" stroke="var(--line)" />
          <path d="M258 253h44M258 261h44M258 269h44M258 277h44M258 285h44M258 293h44M258 301h31" stroke="var(--line)" />
          <rect x="262" y="319" width="7" height="7" fill="var(--accent)" />
          <rect x="274" y="319" width="7" height="7" fill="var(--line-strong)" />
          <rect x="286" y="319" width="7" height="7" fill="var(--line-strong)" />
          <path d="M250 329h60" stroke="var(--line-strong)" />
          <path d="M258 337h22" stroke="var(--line)" />
          <path d="M240 203h-8v12M320 203h8v12M240 357h-8v-12M320 357h8v-12" stroke="var(--line-strong)" fill="none" />
        </g>
        <text className="node-label" x="280" y="188" textAnchor="middle">
          CORE / CASAOS
        </text>

        <Node x={408} y={190} label="WEB" sub="PHP · UI">
          <path d="M-9 -5 -4 0 -9 5" />
          <path d="M9 -5 4 0 9 5" />
          <path d="M2 -6 -2 6" />
        </Node>

        <Node x={150} y={330} label="DOCKER" sub={copy.container}>
          <rect x="-9" y="-7" width="6" height="5" />
          <rect x="-2" y="-7" width="6" height="5" />
          <rect x="5" y="-7" width="5" height="5" />
          <rect x="-9" y="-1" width="6" height="5" />
          <rect x="-2" y="-1" width="6" height="5" />
          <path d="M-11 7h22M-11 7c0 4 4 5 6 5h8c5 0 8-3 9-8-3 1-5 0-6-2" />
        </Node>

        <Node x={330} y={430} label="IoT" sub="ESP32 · PI" accent>
          <circle cx="0" cy="3" r="2" fill="var(--accent)" stroke="none" />
          <path d="M-7 2a10 10 0 0 1 14 0" />
          <path d="M-13 -3a18 18 0 0 1 26 0" />
          <path d="M-19 -8a26 26 0 0 1 38 0" />
        </Node>

        <text className="node-label" x="40" y="52">{copy.map}</text>
      </svg>
    </div>
  );
}
