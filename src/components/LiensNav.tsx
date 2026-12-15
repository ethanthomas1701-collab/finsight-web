"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { estActif, LIENS } from "@/lib/navigation";

export function LiensNav() {
  const chemin = usePathname();
  return (
    <ul className="flex items-center rounded-full border border-bord bg-black/25 p-1 text-[0.8125rem] font-medium sm:gap-0.5 sm:text-sm">
      {LIENS.map((l) => {
        const actif = estActif(chemin, l.href);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={actif ? "page" : undefined}
              className={`inline-flex min-h-10 items-center rounded-full px-3 transition-colors hover:text-encre sm:px-4 ${
                actif ? "bg-white/10 text-encre shadow-[inset_0_1px_0_var(--reflet),0_4px_14px_-4px_rgba(0,0,0,0.6)]" : "text-doux"
              }`}
            >
              {l.libelle}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
