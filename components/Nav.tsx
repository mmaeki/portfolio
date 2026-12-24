"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/lib/site";

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="pointer-events-none relative z-20 px-6 pt-7 md:px-20 md:pt-11">
      <nav aria-label="Main navigation">
        <ul className="flex gap-[22px] md:gap-8">
          {navLinks.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`pointer-events-auto transition-colors ${
                    isActive
                      ? "font-medium text-primary"
                      : "text-ink-muted hover:text-primary"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
