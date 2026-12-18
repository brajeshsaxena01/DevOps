/** Shared positions for the hero scene. Traffic flows along +x. */
export const COLORS = { network: "#00d4ff", cloud: "#ff9900", automation: "#8b5cf6" };

export const GATE_X = -9;
export const ALB_X = -2.6;
export const PIPELINE_X = 5;
export const MONITOR_X = 12.5;
export const ZONES = [-3.7, 3.7];

const RACK_X = [2, 5, 8];
const RACK_Z = [-1.3, 1.3];

export const rackPositions = ZONES.flatMap((zone) =>
  RACK_X.flatMap((x) => RACK_Z.map((z) => [x, 1.26, zone + z] as [number, number, number])),
);
