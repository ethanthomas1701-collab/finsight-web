import Link from "next/link";
import { LiensNav } from "./LiensNav";

export function EnTete() {
  return (
    <header className="sticky top-0 z-20 border-b border-trait bg-fond/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4">
        <Link href="/" className="inline-flex min-h-11 items-center text-lg font-bold">
          FinSight AI
        </Link>
        <nav aria-label="Navigation principale">
          <LiensNav />
        </nav>
      </div>
    </header>
  );
}
