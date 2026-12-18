"use client";

import type { PointerEvent, ReactNode } from "react";

/** Turns its content slightly towards the mouse. Touch and keyboard use are unaffected. */
export function Tilt({ children, strength = 5, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const element = event.currentTarget;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    element.style.setProperty("--tilt-x", `${(-y * strength).toFixed(2)}deg`);
    element.style.setProperty("--tilt-y", `${(x * strength).toFixed(2)}deg`);
  };
  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
  };
  return (
    <div onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} className={`tilt motion-reduce:transform-none ${className}`}>
      {children}
    </div>
  );
}
