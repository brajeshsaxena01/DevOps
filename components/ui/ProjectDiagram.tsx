import { Fragment } from "react";
import type { Project } from "@/data/types";
import { Tilt } from "./Tilt";
import { toneBg } from "./tones";

/** Small architecture drawing: columns of devices joined by a data cable. */
export function ProjectDiagram({ diagram }: { diagram: Project["diagram"] }) {
  return (
    <Tilt strength={6}>
      <div className="well flex flex-col items-stretch rounded-2xl p-5 md:flex-row md:items-center md:p-8">
        {diagram.map((column, i) => (
          <Fragment key={column[0].name}>
            {i > 0 && (
              <svg
                aria-hidden
                viewBox="0 0 40 4"
                preserveAspectRatio="none"
                className="my-5 h-1 w-10 shrink-0 rotate-90 self-center text-network md:mx-1 md:my-0 md:w-auto md:min-w-6 md:flex-1 md:rotate-0"
              >
                <path d="M0 2H40" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
                <path d="M0 2H40" stroke="currentColor" strokeWidth="3" className={`packets ${column[0].feedsBack ? "[animation-direction:reverse]" : ""}`} />
              </svg>
            )}
            <ul className="grid gap-5 md:w-40 md:shrink-0 lg:w-48">
              {column.map(({ name, note, tone }) => (
                <li key={name} className="device rounded-lg px-4 py-3">
                  <span className="flex items-center gap-2.5 text-sm font-medium leading-tight">
                    <span aria-hidden className={`size-2 shrink-0 rounded-full ${tone ? toneBg[tone] : "bg-ink"}`} />
                    {name}
                  </span>
                  {note && <span className="mt-1 block pl-[1.15rem] text-xs text-muted">{note}</span>}
                </li>
              ))}
            </ul>
          </Fragment>
        ))}
      </div>
    </Tilt>
  );
}
