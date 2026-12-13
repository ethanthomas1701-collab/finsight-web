"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { estActif, LIENS } from "@/lib/navigation";

export function LiensNav() {
  const chemin = usePathname();
  return (
    <ul className="flex items-center text-[0.8125rem] font-semibold sm:gap-1 sm:text-sm">
      {LIENS.map((l) => {
        const actif = estActif(chemin, l.href);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={actif ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-xs px-1 transition-colors hover:text-c2 sm:px-3 ${
                actif ? "text-c2 underline decoration-2 underline-offset-8" : ""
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
