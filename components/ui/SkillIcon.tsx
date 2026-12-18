import { LockKeyhole, type LucideIcon, Scaling, ScanSearch } from "lucide-react";

/** Own symbols for the few tools without a free logo. */
const symbols: Record<string, { Symbol: LucideIcon; color: string }> = {
  scaling: { Symbol: Scaling, color: "#d45b07" },
  scan: { Symbol: ScanSearch, color: "#0f766e" },
  lock: { Symbol: LockKeyhole, color: "#6d28d9" },
};

/**
 * Full-colour logo on a white plate, so every brand colour shows equally well in
 * both themes. The files in public/icons come from the Iconify sets "logos"
 * (CC0), "devicon" (MIT) and "simple-icons" (CC0).
 */
export function SkillIcon({ name, className = "" }: { name: string; className?: string }) {
  const own = symbols[name];
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl bg-white shadow-[0_6px_14px_-4px_rgb(3_9_24/0.45)] ring-1 ring-black/10 ${className}`}
    >
      {own ? (
        <own.Symbol aria-hidden strokeWidth={2} color={own.color} className="size-[68%]" />
      ) : (
        <img src={`/icons/${name}.svg`} alt="" width={40} height={40} loading="lazy" decoding="async" className="size-[72%] object-contain" />
      )}
    </span>
  );
}
