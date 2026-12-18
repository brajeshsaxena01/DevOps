"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { parts, type ScenarioId, scenarios } from "@/data/infrastructure";
import type { Tone } from "@/data/types";
import { toneBg, toneText } from "./tones";

type ServerState = "running" | "busy" | "failed" | "starting" | "empty";
type Servers = { a1: ServerState; a2: ServerState; b1: ServerState; b2: ServerState };

function serversFor(scenario: ScenarioId, reacted: boolean): Servers {
  if (scenario === "failure") return { a1: "running", a2: "empty", b1: "failed", b2: reacted ? "running" : "starting" };
  if (scenario === "peak") {
    return reacted
      ? { a1: "running", a2: "running", b1: "running", b2: "running" }
      : { a1: "busy", a2: "starting", b1: "busy", b2: "starting" };
  }
  return { a1: "running", a2: "empty", b1: "running", b2: "empty" };
}

const stateLabel: Record<ServerState, string> = {
  running: "serving",
  busy: "high load",
  failed: "failed",
  starting: "starting",
  empty: "free slot",
};

const strokes: Record<Tone, string> = {
  network: "var(--color-network)",
  cloud: "var(--color-cloud)",
  automation: "var(--color-automation)",
};

type Line = {
  from: string;
  to: string;
  tone: Tone;
  live: boolean;
  /** Drawn only where the two parts sit side by side; stacked layouts have no clear route for it. */
  wideOnly?: boolean;
};

function linesFor(servers: Servers): Line[] {
  const serving = (...states: ServerState[]) => states.some((state) => state === "running" || state === "busy");
  const lines: Line[] = [
    { from: "users", to: "dns", tone: "network", live: false },
    { from: "users", to: "api", tone: "network", live: true },
    { from: "api", to: "igw", tone: "network", live: true },
    { from: "igw", to: "alb", tone: "network", live: true },
    { from: "private", to: "cw", tone: "automation", live: true, wideOnly: true },
    { from: "private", to: "s3", tone: "cloud", live: false, wideOnly: true },
  ];
  if (serving(servers.a1, servers.a2)) lines.push({ from: "alb", to: "zone-a", tone: "network", live: true });
  if (serving(servers.b1, servers.b2)) lines.push({ from: "alb", to: "zone-b", tone: "network", live: true });
  return lines;
}

type Box = { x: number; y: number; w: number; h: number };

const areSideways = (a: Box, b: Box) => b.x > a.x + a.w || a.x > b.x + b.w;

/** A smooth path between the facing edges of two boxes. */
function pathBetween(a: Box, b: Box) {
  const clamp = (value: number, box: Box) => Math.min(Math.max(value, box.x + 12), box.x + box.w - 12);
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2;
  const by = b.y + b.h / 2;
  if (areSideways(a, b)) {
    const [x1, x2] = bx > ax ? [a.x + a.w, b.x] : [a.x, b.x + b.w];
    const mid = (x1 + x2) / 2;
    return `M${x1} ${ay} C${mid} ${ay} ${mid} ${by} ${x2} ${by}`;
  }
  const [y1, y2] = by > ay ? [a.y + a.h, b.y] : [a.y, b.y + b.h];
  const x = clamp(clamp(ax, b), a);
  return `M${x} ${y1} V${y2}`;
}

/** Stacked layouts: leaves the left edge, runs down the margin and turns into the target, clear of everything between. */
function pathDownMargin(a: Box, b: Box) {
  const lane = Math.min(a.x, b.x) - 8;
  const ay = a.y + a.h / 2;
  const by = b.y + b.h / 2;
  return `M${a.x} ${ay} Q${lane} ${ay} ${lane} ${ay + 8} V${by - 8} Q${lane} ${by} ${b.x} ${by}`;
}

/** Draws the connections over the diagram by measuring where its parts ended up. */
function Connections({ lines }: { lines: Line[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<(Line & { d: string })[]>([]);

  useLayoutEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    const measure = () => {
      const origin = root.getBoundingClientRect();
      const box = (id: string): Box | null => {
        const rect = root.querySelector(`[data-part="${id}"]`)?.getBoundingClientRect();
        return rect ? { x: rect.x - origin.x, y: rect.y - origin.y, w: rect.width, h: rect.height } : null;
      };
      setPaths(
        lines.flatMap((line) => {
          const from = box(line.from);
          const to = box(line.to);
          if (!from || !to || (line.wideOnly && !areSideways(from, to))) return [];
          const stacked = line.to.startsWith("zone-") && !areSideways(from, to);
          return [{ ...line, d: stacked ? pathDownMargin(from, to) : pathBetween(from, to) }];
        }),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [lines]);

  return (
    <svg ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
      {paths.map(({ from, to, tone, live, d }) => (
        <g key={`${from}-${to}`} stroke={strokes[tone]} strokeLinecap="round">
          <path d={d} strokeOpacity={live ? 0.35 : 0.5} strokeWidth="1.5" strokeDasharray={live ? undefined : "2 6"} />
          {live && <path d={d} strokeWidth="3" className="packets" />}
        </g>
      ))}
    </svg>
  );
}

function Zone({ title, id, className = "", children }: { title: string; id?: string; className?: string; children: ReactNode }) {
  return (
    <div data-part={id} className={`rounded-2xl border p-4 max-[374px]:p-2.5 ${className}`}>
      <p className="mb-4 text-xs text-muted">{title}</p>
      {children}
    </div>
  );
}

export function ArchitectureDiagram() {
  const [scenario, setScenario] = useState<ScenarioId>("normal");
  const [reacted, setReacted] = useState(false);
  const [selected, setSelected] = useState("alb");
  const [lines, setLines] = useState(() => linesFor(serversFor("normal", false)));
  const servers = serversFor(scenario, reacted);

  useEffect(() => {
    setLines(linesFor(serversFor(scenario, reacted)));
    if (scenario === "normal" || reacted) return;
    const timer = setTimeout(() => setReacted(true), 3800);
    return () => clearTimeout(timer);
  }, [scenario, reacted]);

  const choose = (id: ScenarioId) => {
    setScenario(id);
    setReacted(false);
  };

  const part = (id: string, slot?: keyof Servers) => {
    const { name, tone } = parts[id];
    const state = slot && servers[slot];
    const active = selected === id;
    const light =
      state === "failed" ? "bg-danger" : state === "starting" || state === "busy" ? "bg-cloud" : state === "empty" ? "bg-ink/30" : toneBg[tone];
    return (
      <button
        key={slot ?? id}
        type="button"
        data-part={slot ?? id}
        aria-pressed={active}
        onClick={() => setSelected(id)}
        onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(id)}
        onFocus={() => setSelected(id)}
        className={`relative z-10 flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm max-[374px]:gap-2 max-[374px]:px-2 max-[374px]:text-[13px] font-medium transition-[opacity,color] duration-500 ${
          state === "empty" ? "border border-dashed border-ink/30 text-muted" : "device"
        } ${active ? toneText[tone] : ""}`}
      >
        <span aria-hidden className={`size-2 shrink-0 rounded-full ${light}`} />
        <span className="leading-tight">
          {name}
          {state && <span className="block text-xs font-normal text-muted">{stateLabel[state]}</span>}
        </span>
      </button>
    );
  };

  const current = scenarios.find(({ id }) => id === scenario) ?? scenarios[0];
  const detail = parts[selected];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        <div role="group" aria-label="Try a situation" className="flex flex-wrap gap-2">
          {scenarios.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={scenario === id}
              onClick={() => choose(id)}
              className="min-h-11 rounded-full border border-line px-4 text-sm text-muted transition-colors hover:text-ink aria-pressed:border-network aria-pressed:bg-network/10 aria-pressed:text-ink"
            >
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="min-h-12 max-w-xl text-sm sm:min-h-0">
          {reacted && current.later ? current.later : current.text}
        </p>
      </div>

      <div className="well relative grid gap-8 rounded-3xl p-4 max-[374px]:p-2.5 md:p-8 lg:grid-cols-[10.5rem_1fr_10.5rem] lg:gap-12">
        <Connections lines={lines} />

        <div className="grid content-center gap-8 max-lg:grid-cols-2 max-lg:gap-x-4">
          {part("dns")}
          <div className="max-lg:order-first">{part("users")}</div>
          <div className="grid gap-3 max-lg:col-span-2 max-lg:grid-cols-2 max-lg:gap-4">
            {part("api")}
            <div className="lg:ml-5">{part("waf")}</div>
          </div>
        </div>

        <Zone title="VPC" className="border-cloud/60">
          <div className="grid gap-8 md:grid-cols-[1fr_1.35fr] md:gap-x-12">
            <div className="grid content-start gap-8">
              {part("igw")}
              <Zone title="Public subnets" className="border-network/50 bg-network/[0.06]">
                <div className="grid gap-5 max-md:grid-cols-2 max-md:gap-3">
                  {part("alb")}
                  {part("nat")}
                </div>
              </Zone>
            </div>
            <Zone id="private" title="Private subnets" className="border-automation/50 bg-automation/[0.07]">
              <div className="grid gap-5">
                {part("asg")}
                <Zone id="zone-a" title="Availability zone A" className="border-dashed border-line">
                  <div className="grid grid-cols-2 gap-3">
                    {part("ec2", "a1")}
                    {part("ec2", "a2")}
                  </div>
                </Zone>
                <Zone id="zone-b" title="Availability zone B" className="border-dashed border-line">
                  <div className="grid grid-cols-2 gap-3">
                    {part("ec2", "b1")}
                    {part("ec2", "b2")}
                  </div>
                </Zone>
              </div>
            </Zone>
            <div className="grid grid-cols-2 gap-4 md:col-span-2">
              {part("rt")}
              {part("sg")}
            </div>
          </div>
        </Zone>

        <div className="grid content-center gap-8 max-lg:grid-cols-2 max-lg:gap-4">
          {part("cw")}
          {part("s3")}
        </div>
      </div>

      <div aria-live="polite" className="mt-6 grid min-h-28 gap-x-10 gap-y-3 md:grid-cols-[14rem_1fr_1fr]">
        <p className={`font-display text-2xl font-medium ${toneText[detail.tone]}`}>{detail.name}</p>
        <p>{detail.purpose}</p>
        {detail.mine && (
          <p className="text-muted">
            <span className="block text-sm font-medium text-ink">My work with it</span>
            {detail.mine}
          </p>
        )}
      </div>
    </div>
  );
}
