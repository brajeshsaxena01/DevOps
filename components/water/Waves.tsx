const WIDTH = 1440;
const HEIGHT = 90;

/** A repeating swell, drawn twice as wide as needed so it can slide by one full repeat. */
function swell(periods: number, level: number, amplitude: number) {
  const half = WIDTH / periods / 2;
  return `M0 ${level}q${half / 2} ${-amplitude} ${half} 0${`t${half} 0`.repeat(periods * 4 - 1)}V${HEIGHT}H0Z`;
}

/** Back to front: each layer is lower, faster and closer. The front one matches the section's own surface. */
const dissolve = "[mask-image:linear-gradient(to_top,transparent_4%,black_62%)]";
const layers = [
  { d: swell(2, 34, 34), seconds: 34, className: "text-network", opacity: 0.2 },
  { d: swell(3, 48, 28), seconds: 24, className: "text-network [animation-direction:reverse]", opacity: 0.26 },
  { d: swell(2, 66, 26), seconds: 16, className: "text-graphite", opacity: 0.6 },
];

export function Waves({ flipped = false }: { flipped?: boolean }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 h-14 overflow-hidden md:h-20 ${flipped ? "top-full -scale-y-100" : "bottom-full"}`}
    >
      {layers.map(({ d, seconds, className, opacity }, i) => (
        <div key={seconds} className={`absolute inset-0 overflow-hidden ${i < layers.length - 1 ? dissolve : ""}`}>
          <svg
            viewBox={`0 0 ${WIDTH * 2} ${HEIGHT}`}
            preserveAspectRatio="none"
            className={`wave absolute bottom-0 left-0 h-full w-[200%] min-w-[110rem] ${className}`}
            style={{ animationDuration: `${seconds}s` }}
          >
            <path d={d} fill="currentColor" fillOpacity={opacity} />
          </svg>
        </div>
      ))}
    </div>
  );
}
