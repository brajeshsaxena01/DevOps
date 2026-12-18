/**
 * Isometric drawing of a two-zone AWS network. Server-rendered SVG, so it costs
 * no client JavaScript. It is the loading state and no-WebGL fallback for the
 * 3D scene.
 */
type Point = [x: number, y: number, z?: number];

const project = ([x, y, z = 0]: Point) => [(x - y) * 0.866, (x + y) * 0.5 - z] as const;
const points = (list: Point[]) => list.map((p) => project(p).map((n) => n.toFixed(1)).join(",")).join(" ");

const NETWORK = "var(--color-network)";
const CLOUD = "var(--color-cloud)";
const AUTOMATION = "var(--color-automation)";

type BoxProps = {
  at: [x: number, y: number, z: number];
  size: [width: number, depth: number, height: number];
  color: string;
  strength?: number;
};

function Box({ at: [x, y, z], size: [w, d, h], color, strength = 0.5 }: BoxProps) {
  const top = z + h;
  const face = { stroke: color, strokeOpacity: 0.65, strokeWidth: 1, strokeLinejoin: "round" as const };
  const faces: [Point[], number][] = [
    [[[x, y + d, z], [x + w, y + d, z], [x + w, y + d, top], [x, y + d, top]], strength * 0.45],
    [[[x + w, y, z], [x + w, y + d, z], [x + w, y + d, top], [x + w, y, top]], strength * 0.25],
    [[[x, y, top], [x + w, y, top], [x + w, y + d, top], [x, y + d, top]], strength],
  ];
  return (
    <g>
      {faces.map(([shape, opacity], i) => (
        <g key={i}>
          <polygon points={points(shape)} fill="var(--color-graphite)" />
          <polygon points={points(shape)} fill={color} fillOpacity={opacity} {...face} />
        </g>
      ))}
    </g>
  );
}

function Server({ x, y }: { x: number; y: number }) {
  const [w, d, h, z] = [44, 44, 54, 16];
  return (
    <g>
      <Box at={[x, y, z]} size={[w, d, h]} color={CLOUD} strength={0.75} />
      {[14, 26, 38].map((level) => (
        <polyline
          key={level}
          points={points([[x + 7, y + d, z + level], [x + w - 7, y + d, z + level]])}
          fill="none"
          stroke={CLOUD}
          strokeWidth="2"
        />
      ))}
    </g>
  );
}

function Link({ path }: { path: Point[] }) {
  const line = points(path);
  return (
    <g fill="none" stroke={NETWORK} strokeLinejoin="round">
      <polyline points={line} strokeOpacity="0.3" strokeWidth="1.5" />
      <polyline points={line} strokeWidth="3" strokeLinecap="round" className="packets" />
    </g>
  );
}

function Label({ at, to, text, end = false }: { at: [number, number]; to: Point; text: string; end?: boolean }) {
  const [x, y] = project(to);
  return (
    <g>
      <line x1={at[0]} y1={at[1]} x2={x} y2={y} stroke="var(--color-muted)" strokeOpacity="0.5" />
      <circle cx={x} cy={y} r="2.5" fill="var(--color-ink)" />
      <text
        x={at[0]}
        y={at[1] + (y < at[1] ? 22 : -8)}
        textAnchor={end ? "end" : "start"}
        fill="var(--color-ink)"
        className="font-mono text-[26px] sm:text-[15px]"
      >
        {text}
      </text>
    </g>
  );
}

const zones = [20, 220];

export function InfrastructureStill({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-425 -150 850 665"
      className={className}
      role="img"
      aria-label="Requests pass through an API gateway into a private network, where a load balancer spreads them over servers in two availability zones"
    >
      <Link path={[[-330, 210], [-190, 210]]} />
      <Box at={[-190, 150, 0]} size={[56, 120, 30]} color={NETWORK} strength={0.6} />
      <Link path={[[-134, 210, 8], [0, 210, 8]]} />

      <Box at={[0, 0, 0]} size={[420, 420, 8]} color="var(--color-muted)" strength={0.14} />
      {zones.map((y) => (
        <Box key={y} at={[130, y, 8]} size={[270, 180, 8]} color={AUTOMATION} strength={0.2} />
      ))}

      <Link path={[[0, 210, 8], [50, 210, 8]]} />
      {zones.map((y) => (
        <Link key={y} path={[[92, y + 90, 16], [190, y + 90, 16]]} />
      ))}
      <Box at={[50, 60, 8]} size={[42, 300, 34]} color={NETWORK} strength={0.7} />

      {zones.flatMap((y) =>
        [190, 310].flatMap((x) => [y + 24, y + 112].map((sy) => <Server key={`${x}-${sy}`} x={x} y={sy} />)),
      )}

      <Link path={[[420, 210, 8], [500, 210, 8]]} />
      <Box at={[500, 170, 0]} size={[70, 80, 40]} color={AUTOMATION} strength={0.6} />

      <Label at={[-410, -50]} to={[-162, 210, 30]} text="API Gateway + WAF" />
      <Label at={[-60, -105]} to={[71, 90, 42]} text="Load balancer" />
      <Label at={[400, 70]} to={[354, 66, 70]} text="EC2, zone A" end />
      <Label at={[-400, 385]} to={[190, 376, 40]} text="EC2, zone B" />
      <Label at={[410, 470]} to={[570, 200, 20]} text="Monitoring" end />
    </svg>
  );
}
