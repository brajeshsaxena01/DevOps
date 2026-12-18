import { ArrowUpRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { newTab } from "@/components/ui/ButtonLink";
import { Section } from "@/components/ui/Section";
import { profile } from "@/data/profile";
import { getStats } from "@/lib/stats";

const difficultyColor: Record<string, string> = {
  Easy: "var(--color-network)",
  Medium: "var(--color-cloud)",
  Hard: "var(--color-automation)",
};

/** GitHub's own language colours, so the bar reads like the one on a GitHub profile. */
const languageColor: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#663399",
  Python: "#3572a5",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  "Jupyter Notebook": "#da5b0b",
};

const number = new Intl.NumberFormat("en-IN");
const month = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Card({ icon, name, href, handle, children }: { icon: string; name: string; href: string; handle: string; children: ReactNode }) {
  return (
    <article className="device rise flex min-w-0 flex-col rounded-2xl p-5 sm:p-6 md:p-8">
      <header className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white shadow-sm ring-1 ring-black/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/icons/${icon}.svg`} alt="" width={22} height={22} />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-medium leading-none">{name}</h3>
          <p className="mt-1 truncate font-mono text-xs text-muted">@{handle}</p>
        </div>
        <a
          href={href}
          {...newTab(href)}
          className="ml-auto inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-line px-4 text-sm transition-colors hover:border-ink/40"
        >
          Profile
          <span className="sr-only"> on {name} (opens in a new tab)</span>
          <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </header>
      {children}
    </article>
  );
}

/** Solved problems split by difficulty, drawn as one ring. */
function Ring({ parts, solved }: { parts: { name: string; solved: number }[]; solved: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const gap = solved ? 4 : 0;
  let start = 0;
  return (
    <div className="relative size-44 shrink-0">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-line)" strokeWidth="8" />
        {parts.map(({ name, solved: n }) => {
          const length = solved ? (n / solved) * c : 0;
          const arc = (
            <circle
              key={name}
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke={difficultyColor[name]}
              strokeWidth="8"
              strokeLinecap="round"
              className="draw"
              style={{ strokeDasharray: `${Math.max(length - gap, 0.01)} ${c}`, strokeDashoffset: -start, "--c": c } as CSSProperties}
            />
          );
          start += length;
          return arc;
        })}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-5xl font-medium leading-none">{number.format(solved)}</span>
        <span className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-muted">solved</span>
      </div>
    </div>
  );
}

function Bar({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  return (
    <div role="img" aria-label={label} className="h-1.5 overflow-hidden rounded-full bg-line">
      <div className="grow-x h-full rounded-full" style={{ width: `${max ? Math.max((value / max) * 100, 1.5) : 0}%`, background: color }} />
    </div>
  );
}

export async function Stats() {
  const { leetcode, github, fetchedAt } = await getStats();
  const topTopic = leetcode.topics[0]?.solved ?? 0;
  const languageTotal = github.languages.reduce((sum, l) => sum + l.solved, 0);

  return (
    <Section
      id="stats"
      title="Practice, in numbers"
      intro="Taken from my public LeetCode and GitHub profiles each time this site is built."
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Card icon="leetcode" name="LeetCode" href={profile.links.leetcode} handle={leetcode.username}>
          <div className="mt-8 flex flex-col items-center gap-8 sm:flex-row sm:items-center">
            <Ring parts={leetcode.difficulty} solved={leetcode.solved} />
            <ul className="w-full space-y-5">
              {leetcode.difficulty.map(({ name, solved, total = 0 }) => (
                <li key={name}>
                  <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span aria-hidden className="size-2 rounded-full" style={{ background: difficultyColor[name] }} />
                      {name}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      <span className="text-sm text-ink">{solved}</span> / {number.format(total)}
                    </span>
                  </div>
                  <Bar value={solved} max={total} color={difficultyColor[name]} label={`${solved} of ${total} ${name} problems solved`} />
                </li>
              ))}
              <li className="pt-1 font-mono text-xs text-muted">
                {number.format(leetcode.solved)} of {number.format(leetcode.total)} problems on the site
              </li>
            </ul>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Most practised topics</p>
            <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              {leetcode.topics.map(({ name, solved }) => (
                <li key={name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 text-sm">
                  <span className="truncate">{name}</span>
                  <span className="font-mono text-xs text-muted">{solved}</span>
                  <div className="col-span-2">
                    <Bar value={solved} max={topTopic} color="var(--color-network)" label={`${solved} ${name} problems`} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {leetcode.languages.length > 0 && (
            <p className="mt-6 text-sm text-muted">
              Solved in{" "}
              {leetcode.languages.map(({ name, solved }, i) => (
                <span key={name}>
                  {i > 0 && (i === leetcode.languages.length - 1 ? " and " : ", ")}
                  <span className="text-ink">{name}</span> ({solved})
                </span>
              ))}
              .
            </p>
          )}
        </Card>

        <Card icon="github" name="GitHub" href={profile.links.github} handle={github.username}>
          <dl className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              ["Public repos", number.format(github.repos)],
              ["Member since", String(github.since)],
              ["Last push", github.lastPush ? month.format(new Date(github.lastPush)) : "—"],
            ].map(([term, value]) => (
              <div key={term} className="min-w-0 rounded-2xl border border-line bg-navy/40 p-3 sm:p-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted sm:text-xs">{term}</dt>
                <dd className="mt-2 font-display text-xl font-medium leading-none sm:text-3xl">{value}</dd>
              </div>
            ))}
          </dl>

          {languageTotal > 0 && (
            <div className="mt-8">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Top languages by repository</p>
              <div role="img" aria-label="Share of repositories by language" className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
                {github.languages.map(({ name, solved }) => (
                  <span key={name} className="grow-x h-full" style={{ width: `${(solved / languageTotal) * 100}%`, background: languageColor[name] ?? "var(--color-muted)" }} />
                ))}
              </div>
              <ul className="mt-5 space-y-3">
                {github.languages.map(({ name, solved }) => (
                  <li key={name} className="flex items-center gap-3 text-sm">
                    <span aria-hidden className="size-2.5 rounded-full" style={{ background: languageColor[name] ?? "var(--color-muted)" }} />
                    {name}
                    <span className="ml-auto font-mono text-xs text-muted">
                      {solved} {solved === 1 ? "repo" : "repos"} · {Math.round((solved / languageTotal) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-auto pt-8 text-sm text-muted">
            Counts public repositories only; private and company work isn&apos;t included.
          </p>
        </Card>
      </div>

      <p className="mt-6 font-mono text-xs text-muted">Updated {day.format(new Date(fetchedAt))} from leetcode.com and api.github.com</p>
    </Section>
  );
}
