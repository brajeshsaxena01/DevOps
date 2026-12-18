"use client";

import { useEffect, useState } from "react";
import { DisplayControls } from "@/components/ui/DisplayControls";
import { profile } from "@/data/profile";
import { useActiveSection } from "@/hooks/useActiveSection";

const items = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "infrastructure", label: "Infrastructure" },
  { id: "projects", label: "Projects" },
  { id: "stats", label: "Stats" },
  { id: "contact", label: "Contact" },
];
const ids = items.map((item) => item.id);

export function Navbar() {
  const active = useActiveSection(ids);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      document.getElementById("menu-button")?.focus();
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onDesktop = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <nav
        aria-label="Main"
        className={`mx-auto max-w-[76rem] rounded-2xl border px-2 transition-colors duration-300 sm:px-5 lg:px-5 xl:px-[39px] ${
          solid ? "border-line bg-graphite/85 shadow-lg shadow-black/10 backdrop-blur-xl" : "border-transparent"
        }`}
      >
        <div className="flex h-14 items-center justify-between gap-3 sm:gap-6 lg:gap-3 xl:gap-6">
          <a href="#home" className="whitespace-nowrap font-display text-base sm:text-lg font-medium" onClick={() => setOpen(false)}>
            Brajesh Saxena
          </a>

          <ul className="hidden items-center gap-0 lg:flex xl:gap-1">
            {items.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "true" : undefined}
                  className="group relative block px-2.5 py-2 xl:px-3 text-sm text-muted transition-colors hover:text-ink aria-[current]:text-ink"
                >
                  {label}
                  <span
                    aria-hidden
                    className="absolute inset-x-2.5 bottom-1 xl:inset-x-3 h-0.5 origin-left scale-x-0 rounded-full bg-network transition-transform duration-300 group-hover:scale-x-50 group-aria-[current]:scale-x-100"
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <DisplayControls />
            <a
              href={profile.resume}
              download
              className="hidden min-h-10 items-center rounded-full border border-line px-4 text-sm font-medium transition-colors hover:border-ink/50 sm:inline-flex"
            >
              Resume
            </a>
            <button
              id="menu-button"
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
              className="min-h-11 rounded-full px-3 text-sm font-medium lg:hidden"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        <ul id="mobile-menu" hidden={!open} className="border-t border-line py-3 lg:hidden">
          {items.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                onClick={() => setOpen(false)}
                className="block py-2.5 font-display text-xl text-muted aria-[current]:text-network"
              >
                {label}
              </a>
            </li>
          ))}
          <li className="sm:hidden">
            <a href={profile.resume} download className="block py-2.5 font-display text-xl text-muted">
              Download resume
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
