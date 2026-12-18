"use client";

import { type CSSProperties, useState } from "react";
import type { Skill, Tone } from "@/data/types";
import { SkillIcon } from "./SkillIcon";
import { Tilt } from "./Tilt";
import { toneText } from "./tones";

export type SkillKey = Skill & { group: string; tone: Tone; projects: string[] };

const ALL = "All";

/** The tool's own brand colour, washed over the surface it sits on. */
const brandGlow = (brand: string, strong: boolean): CSSProperties => ({
  backgroundImage: `radial-gradient(120% 90% at 50% 110%, color-mix(in srgb, ${brand} ${strong ? 60 : 32}%, transparent), transparent 72%), var(--device)`,
  borderColor: strong ? brand : undefined,
});

export function SkillBoard({ skills, groups }: { skills: SkillKey[]; groups: string[] }) {
  const [group, setGroup] = useState(ALL);
  const [selected, setSelected] = useState(skills[0]);
  const shown = group === ALL ? skills : skills.filter((skill) => skill.group === group);

  const chooseGroup = (next: string) => {
    setGroup(next);
    const first = skills.find((skill) => skill.group === next);
    if (first) setSelected(first);
  };

  return (
    <div>
      <div role="group" aria-label="Show skills by area" className="mb-10 flex flex-wrap gap-2">
        {[ALL, ...groups].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={group === name}
            onClick={() => chooseGroup(name)}
            className="min-h-11 rounded-full border border-line bg-graphite/60 px-4 text-sm font-medium text-ink transition-colors hover:border-network aria-pressed:border-network aria-pressed:bg-network aria-pressed:text-navy"
          >
            {name}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
        <div
          aria-live="polite"
          className="device sticky top-20 z-20 order-first flex min-h-44 flex-col rounded-2xl p-5 lg:top-28 lg:order-last lg:min-h-72 lg:self-start lg:p-6"
          style={brandGlow(selected.brand, false)}
        >
          <div className="flex items-center gap-4">
            <SkillIcon name={selected.icon} className="size-14 lg:size-16" />
            <div>
              <p className={`text-sm font-medium ${toneText[selected.tone]}`}>{selected.group}</p>
              <p className="mt-1 font-display text-2xl font-medium leading-tight">{selected.name}</p>
            </div>
          </div>
          <p className="mt-3 lg:mt-5 lg:text-lg">{selected.use}</p>
          {selected.projects.length > 0 && (
            <div className="mt-auto pt-3 text-sm lg:pt-6">
              <p className="font-semibold">Used in</p>
              <ul className="mt-1 space-y-1">
                {selected.projects.map((project) => (
                  <li key={project}>{project}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <Tilt strength={9} className="self-start">
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-x-4 sm:gap-y-6 xl:grid-cols-5">
            {shown.map((skill) => {
              const active = skill.name === selected.name;
              return (
                <li key={skill.name}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(skill)}
                    onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(skill)}
                    onFocus={() => setSelected(skill)}
                    style={brandGlow(skill.brand, active)}
                    className={`device flex [perspective:500px] h-full min-h-32 w-full flex-col items-center gap-3 rounded-2xl px-1.5 pb-3 pt-4 text-center transition duration-300 sm:min-h-36 sm:pt-5 ${
                      active ? "-translate-y-1.5" : "hover:-translate-y-1.5"
                    }`}
                  >
                    <SkillIcon name={skill.icon} className="size-14 [transform:translateZ(22px)] sm:size-16" />
                    <span className="my-auto text-xs font-semibold leading-tight sm:text-sm">{skill.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Tilt>
      </div>
    </div>
  );
}
