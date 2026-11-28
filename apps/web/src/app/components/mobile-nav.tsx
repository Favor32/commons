"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home" },
  { href: "/market", label: "Market" },
  { href: "/orders", label: "Orders" },
  { href: "/learn", label: "Learn" },
  { href: "/profile", label: "Me" },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-paper md:hidden">
      <ul className="grid grid-cols-5">
        {items.map((i) => {
          const active =
            i.href === "/" ? pathname === "/" : pathname.startsWith(i.href);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                className={`block py-3.5 text-center text-xs ${
                  active ? "font-medium text-amethyst" : "text-ink/60"
                }`}
              >
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}