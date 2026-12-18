import { HeroStage } from "@/components/three/HeroStage";
import { InfrastructureStill } from "@/components/three/InfrastructureStill";
import { ButtonLink, newTab } from "@/components/ui/ButtonLink";
import { Terminal } from "@/components/ui/Terminal";
import { facts, profile } from "@/data/profile";
import { tour } from "@/data/tour";

const textLink = "py-2 text-muted underline-offset-4 hover:text-ink hover:underline";

const still = (
  <div className="flex h-full items-start justify-center pt-24 lg:items-center lg:justify-end lg:pt-0">
    <InfrastructureStill className="w-full max-w-2xl lg:mr-[3vw] lg:w-1/2 lg:max-w-4xl" />
  </div>
);

function Introduction() {
  return (
    <div className="pointer-events-auto max-w-xl">
      <p className="flex items-center gap-2.5 text-sm text-muted">
        <span aria-hidden className="size-2 rounded-full bg-emerald-500" />
        {profile.availability}
      </p>
      <h1 id="home-title" className="mt-6">
        <span className="block text-[clamp(2.75rem,5.6vw,5.25rem)] font-medium leading-[0.95] tracking-[-0.035em]">
          {profile.name}
        </span>{" "}
        <span className="mt-5 block text-xl font-medium leading-snug text-network md:text-2xl">{profile.role}</span>
      </h1>
      <p className="mt-5 text-lg text-ink">{profile.tagline}</p>
      <p className="mt-2 text-muted">{profile.intro}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="#projects" variant="solid">Explore my work</ButtonLink>
        <ButtonLink href={profile.resume} download>Download resume</ButtonLink>
        <ButtonLink href="#contact">Let&apos;s connect</ButtonLink>
      </div>
      <p className="mt-5 flex gap-6 text-sm">
        <a href={profile.links.github} {...newTab(profile.links.github)} className={textLink}>
          GitHub<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href={profile.links.linkedin} {...newTab(profile.links.linkedin)} className={textLink}>
          LinkedIn<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </div>
  );
}

export function Hero() {
  return (
    <section id="home" aria-labelledby="home-title" className="relative overflow-clip">
      {/* The stage is pinned behind the text. On narrow screens it starts after the introduction. */}
      <div className="grid grid-cols-1">
        <div className="pointer-events-none sticky top-0 col-start-1 row-start-2 row-end-7 h-dvh self-start lg:row-start-1">
          <HeroStage still={still} />
          {/* Quiets the left side so text stays readable whatever the camera shows. */}
          <div className="absolute inset-y-0 left-0 hidden w-[68%] hero-shade lg:block" />
        </div>

        <div data-tour-stop className="pointer-events-none col-start-1 row-start-2 h-[70dvh] lg:row-start-1 lg:h-auto" />

        <div className="pointer-events-none relative z-10 col-start-1 row-start-1 flex items-center lg:min-h-dvh">
          <div className="shell relative pb-10 pt-28">
            <Introduction />
            <Terminal className="mt-8 w-full max-w-sm lg:absolute lg:bottom-6 lg:right-10 lg:mt-0 lg:max-w-[21rem]" />
          </div>
        </div>

        {tour.map(({ title, text }, i) => (
          <div
            key={title}
            data-tour-stop
            style={{ gridRowStart: i + 3 }}
            className="pointer-events-none relative z-10 col-start-1 flex h-dvh items-end pb-20 motion-reduce:h-[60dvh] lg:items-center lg:pb-0"
          >
            <div className="shell">
              <div className="max-w-md rounded-2xl bg-navy/75 p-5 backdrop-blur-sm lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                <h2 className="text-3xl font-medium leading-tight tracking-tight md:text-5xl">{title}</h2>
                <p className="mt-4 text-ink/85 md:text-lg">{text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 border-y border-line bg-graphite/75 backdrop-blur-md">
        <dl className="shell grid sm:grid-cols-3">
          {facts.map(({ value, label }) => (
            <div
              key={value}
              className="flex flex-col-reverse justify-end border-line py-5 not-last:border-b sm:not-last:border-b-0 sm:not-first:border-l sm:not-first:pl-6"
            >
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-display text-xl font-medium md:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
