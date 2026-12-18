"use client";

import { useEffect, useState } from "react";
import { stages } from "@/data/infrastructure";
import { toneBg, toneText } from "./tones";

const STEP_MS = 1100;
const IDLE = -1;

export function PipelinePanel() {
  const [selected, setSelected] = useState(0);
  // Index of the running stage; equal to stages.length when the run has finished.
  const [running, setRunning] = useState(IDLE);
  const active = running > IDLE && running < stages.length;
  const finished = running === stages.length;

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => {
      setRunning(running + 1);
      if (running + 1 < stages.length) setSelected(running + 1);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [active, running]);

  const start = () => {
    setSelected(0);
    setRunning(0);
  };
  const stage = stages[selected];

  return (
    <div className="device rounded-3xl p-5 md:p-9">
      <div className="mb-9 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-lg text-sm text-muted">
          Solid lights mark steps I have set up. Hollow lights complete the picture of a full pipeline.
        </p>
        <button
          type="button"
          onClick={start}
          disabled={active}
          className="min-h-12 rounded-full bg-network px-6 font-semibold text-navy transition-colors hover:bg-ink disabled:bg-muted"
        >
          {active ? "Deploying" : finished ? "Run again" : "Run a deployment"}
        </button>
      </div>

      <ol className="grid gap-2 md:grid-cols-7 md:gap-0">
        {stages.map(({ id, name, tone, built }, i) => {
          const done = running > i;
          const now = running === i;
          return (
            <li key={id} className="relative">
              {i > 0 && (
                <span aria-hidden className="absolute right-1/2 top-[1.4rem] hidden h-1 w-full overflow-hidden rounded-full bg-track md:block">
                  <span
                    className={`block h-full origin-left bg-network transition-transform duration-700 ${running >= i ? "scale-x-100" : "scale-x-0"}`}
                  />
                </span>
              )}
              <button
                type="button"
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
                className={`relative z-10 flex min-h-12 w-full items-center gap-4 rounded-xl text-left text-sm font-medium transition-colors md:flex-col md:gap-3 md:text-center ${
                  selected === i ? toneText[tone] : "text-ink/80 hover:text-ink"
                }`}
              >
                <span className="well grid size-12 shrink-0 place-items-center rounded-full">
                  <span
                    className={`size-3.5 rounded-full border-2 transition-colors ${
                      done || now ? "border-network bg-network" : built ? `border-transparent ${toneBg[tone]}` : "border-muted"
                    } ${now ? "motion-safe:animate-pulse" : ""}`}
                  />
                </span>
                {name}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-9 grid gap-5 md:grid-cols-2">
        <div className="min-h-32">
          <h3 className={`text-2xl font-medium ${toneText[stage.tone]}`}>{stage.name}</h3>
          <p className="mt-2">{stage.text}</p>
        </div>
        <div className="well rounded-xl p-5 font-mono text-[13px] leading-relaxed">
          <p className="text-muted">Example output</p>
          <ol aria-live="polite" className="mt-2 min-h-40">
            {running === IDLE && <li className="text-muted">Waiting for a run.</li>}
            {stages.slice(0, Math.max(0, running)).map(({ id, name, log }) => (
              <li key={id}>
                <span className="text-network">{name}</span> {log}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
