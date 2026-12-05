"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const links = [
  { href: "/about", label: "About me" },
  { href: "/experience", label: "Experience" },
  { href: "/contact", label: "Contact" },
];

function NavigationLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {links.map((link) => (
        <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} onNavigate={onNavigate}>
          {link.label}
        </Link>
      ))}
      <a href="https://www.linkedin.com/in/parker-cummings1/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href="https://github.com/pcummings2021" target="_blank" rel="noopener noreferrer">GitHub</a>
    </>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    function onPointerDown(event: PointerEvent) {
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
    }

    const desktop = window.matchMedia("(width > 600px)");
    function onResize() {
      if (desktop.matches && menu) menu.open = false;
    }

    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onResize);
    };
  }, []);

  function closeMenu() {
    const menu = menuRef.current;
    if (!menu?.open) return;
    menu.open = false;
    summaryRef.current?.focus();
  }

  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <nav aria-label="Main navigation" className="site-nav desktop-nav">
        <NavigationLinks pathname={pathname} />
      </nav>
      <details ref={menuRef} className="mobile-menu" suppressHydrationWarning onKeyDown={(event) => {
        if (event.key === "Escape") closeMenu();
      }}>
        <summary ref={summaryRef} className="menu-toggle" aria-label="Menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path className="menu-icon-open" d="M3 6h18M3 12h18M3 18h18" />
            <path className="menu-icon-close" d="M5 5 19 19M5 19 19 5" />
          </svg>
        </summary>
        <nav aria-label="Main navigation" className="site-nav mobile-nav">
          <NavigationLinks pathname={pathname} onNavigate={closeMenu} />
        </nav>
      </details>
    </header>
  );
}
