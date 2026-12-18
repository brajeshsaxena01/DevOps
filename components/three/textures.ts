import * as THREE from "three";

/**
 * Surface detail drawn in code at start-up, so the scene needs no image or
 * model downloads. "glow" textures hold only the lights.
 */
function paint(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void, color = true) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) draw(context);
  const texture = new THREE.CanvasTexture(canvas);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Repeatable pseudo-random value from 0 to 1. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

const UNIT = 64;
const UNITS = 14;

type Painter = (c: CanvasRenderingContext2D, y: number, unit: number, glow: boolean) => void;

const driveBays: Painter = (c, y, unit, glow) => {
  for (let i = 0; i < 8; i++) {
    const x = 44 + i * 46;
    if (!glow) {
      c.fillStyle = "#66748f";
      c.fillRect(x, y + 8, 40, UNIT - 18);
      c.fillStyle = "#10141c";
      c.fillRect(x + 5, y + 14, 30, UNIT - 38);
      c.fillStyle = "#7b8aa6";
      c.fillRect(x + 5, y + UNIT - 20, 30, 4);
    }
    const lit = noise(unit * 13 + i);
    if (lit > 0.3) {
      c.fillStyle = lit > 0.55 ? "#ff9900" : "#ffd08a";
      c.fillRect(x + 22, y + 15, 14, 9);
    }
  }
};

const vent: Painter = (c, y, _unit, glow) => {
  if (!glow) {
    c.fillStyle = "#06080c";
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 40; i++) {
        c.beginPath();
        c.arc(50 + i * 9 + (row % 2) * 4.5, y + 14 + row * 9, 3, 0, Math.PI * 2);
        c.fill();
      }
  }
  c.fillStyle = "#00d4ff";
  c.fillRect(418, y + 24, 34, 9);
};

const blank: Painter = (c, y, _unit, glow) => {
  if (glow) return;
  c.fillStyle = "#4b5a77";
  c.fillRect(40, y + 8, 432, UNIT - 18);
  c.fillStyle = "#5a6a88";
  c.fillRect(40, y + 8, 432, 2);
};

const painters = [driveBays, driveBays, vent, driveBays, blank, vent, driveBays];

export function rackFront(variant: number, glow = false) {
  return paint(512, UNIT * UNITS, (c) => {
    c.fillStyle = glow ? "#000" : "#3a465e";
    c.fillRect(0, 0, 512, UNIT * UNITS);
    for (let unit = 0; unit < UNITS; unit++) {
      const y = unit * UNIT;
      if (!glow) {
        c.fillStyle = "#44526d";
        c.fillRect(34, y + 2, 444, UNIT - 4);
        c.fillStyle = "#0a0d13";
        c.fillRect(34, y + UNIT - 3, 444, 3);
        // Mounting rails with screw holes.
        c.fillStyle = "#6f7e99";
        c.fillRect(12, y, 14, UNIT);
        c.fillRect(486, y, 14, UNIT);
        c.fillStyle = "#0a0d13";
        for (const x of [16, 490]) for (const dy of [12, 46]) c.fillRect(x, y + dy, 6, 6);
      }
      painters[(unit * 3 + variant * 2) % painters.length](c, y, unit + variant * 50, glow);
    }
  });
}

/** Front of a long network appliance: pairs of ports with link lights. */
export function switchFront(glow = false) {
  return paint(2048, 192, (c) => {
    c.fillStyle = glow ? "#000" : "#2b364c";
    c.fillRect(0, 0, 2048, 192);
    for (let i = 0; i < 44; i++) {
      const x = 26 + i * 45.5 + Math.floor(i / 11) * 10;
      for (const [row, y] of [42, 106].entries()) {
        if (!glow) {
          c.fillStyle = "#7b8aa6";
          c.fillRect(x, y, 34, 42);
          c.fillStyle = "#05070a";
          c.fillRect(x + 4, y + 4, 26, 32);
        }
        if (noise(i * 7 + row) > 0.25) {
          c.fillStyle = "#00d4ff";
          c.fillRect(x + 3, row ? y + 46 : y - 10, 10, 6);
        }
        if (noise(i * 11 + row) > 0.6) {
          c.fillStyle = "#ff9900";
          c.fillRect(x + 20, row ? y + 46 : y - 10, 10, 6);
        }
      }
    }
  });
}

/** Height map of corrugated steel for the shipping containers. */
export function corrugation() {
  return paint(
    256,
    32,
    (c) => {
      for (let x = 0; x < 256; x++) {
        const wave = Math.max(-1, Math.min(1, Math.sin((x / 256) * Math.PI * 24) * 1.8));
        const level = Math.round(128 + wave * 110);
        c.fillStyle = `rgb(${level},${level},${level})`;
        c.fillRect(x, 0, 1, 32);
      }
    },
    false,
  );
}
