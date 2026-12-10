"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HOME_SLUG, momentHref, useMoments } from "@/lib/useMoments";

/** Every life moment, so visitors can wander between collections without signing up. */
export function ExperienceList() {
  const { moments, failed } = useMoments();
  const path = usePathname();
  const current = path.startsWith("/m/") ? decodeURIComponent(path.slice(3)) : HOME_SLUG;

  if (failed || (moments && moments.length < 2)) return null;

  return (
    <section aria-labelledby="experiences-heading" className="border-b border-bone/15 px-4 py-5 sm:px-6">
      <h2 id="experiences-heading" className="tag mb-3 opacity-70">
        Experiences {moments && <span className="opacity-60">{moments.length}</span>}
      </h2>
      {!moments ? (
        <p className="tag opacity-60">Loading…</p>
      ) : (
        <ul className="tag flex flex-wrap gap-2">
          {moments.map((m) => {
            const here = m.slug === current;
            return (
              <li key={m.slug}>
                <Link
                  href={momentHref(m.slug)}
                  aria-current={here ? "page" : undefined}
                  className={`chip ${here ? "bg-bone text-ink" : ""}`}
                >
                  {m.title.replace(/^Before /, "")}
                  <span className="opacity-60">{m.notes}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
