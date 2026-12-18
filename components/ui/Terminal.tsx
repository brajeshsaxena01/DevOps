import type { CSSProperties } from "react";
import { terminal } from "@/data/tour";

const START = 0.8;
const PER_CHARACTER = 0.055;
const PAUSE = 0.55;

/** Typing is pure CSS, so the text is in the page without JavaScript and with reduced motion. */
export function Terminal({ className = "" }: { className?: string }) {
  let clock = START;
  const lines = terminal.map(({ command, output }) => {
    const start = clock;
    const duration = command.length * PER_CHARACTER;
    clock += duration + PAUSE;
    return { command, output, start, duration };
  });

  return (
    <dl className={`rounded-xl border border-line bg-graphite/80 p-5 font-mono text-[13px] leading-relaxed backdrop-blur-md ${className}`}>
      {lines.map(({ command, output, start, duration }) => (
        <div key={command} className="not-first:mt-2">
          <dt>
            <span aria-hidden className="text-network">$ </span>
            <span
              className="terminal-type"
              style={{ "--n": command.length, "--d": `${duration}s`, "--at": `${start}s` } as CSSProperties}
            >
              {command}
            </span>
          </dt>
          <dd className="terminal-output text-muted" style={{ "--at": `${start + duration + 0.15}s` } as CSSProperties}>
            {output}
          </dd>
        </div>
      ))}
    </dl>
  );
}
