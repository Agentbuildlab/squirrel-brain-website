"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import AppStoreButton from "@/components/AppStoreButton";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-bg/95 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent"
      }`}
    >
      <nav
        className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16"
        aria-label="Main navigation"
      >
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-ink no-underline"
          aria-label="Squirrel Brain — home"
        >
          <Image
            src="/assets/squirrel_logo.png"
            alt="Squirrel Brain logo"
            width={36}
            height={36}
            className="rounded-xl"
            priority
          />
          <span className="font-display font-bold text-sm tracking-wide">
            Squirrel <span className="text-accent">Brain</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6" role="list">
          <Link href="/" className="text-sm font-semibold text-muted hover:text-ink transition-colors">
            Home
          </Link>
          <Link href="/work" className="text-sm font-semibold text-muted hover:text-ink transition-colors">
            For Work
          </Link>
          <Link href="/family" className="text-sm font-semibold text-muted hover:text-ink transition-colors">
            For Family
          </Link>
          <Link href="/demos" className="text-sm font-semibold text-muted hover:text-ink transition-colors">
            Demos
          </Link>
          <Link href="/mcp" className="text-sm font-semibold text-muted hover:text-ink transition-colors">
            Agents
          </Link>
          <Link href="/pricing" className="text-sm font-semibold text-muted hover:text-ink transition-colors">
            Pricing
          </Link>
        </div>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <AppStoreButton size="sm" />
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden flex flex-col gap-1.5 p-2 rounded-lg hover:bg-accent-light transition-colors"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            <span className={`block w-5 h-0.5 bg-ink transition-all ${mobileOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block w-5 h-0.5 bg-ink transition-all ${mobileOpen ? "opacity-0" : ""}`} />
            <span className={`block w-5 h-0.5 bg-ink transition-all ${mobileOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-bg/98 backdrop-blur-md border-b border-border px-4 pb-5 pt-2">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {[
              { href: "/", label: "Home" },
              { href: "/work", label: "For Work" },
              { href: "/family", label: "For Family" },
              { href: "/demos", label: "Demos" },
              { href: "/mcp", label: "Agents" },
              { href: "/pricing", label: "Pricing" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-base font-semibold text-ink py-3 border-b border-border/50 hover:text-accent transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
            <div className="mt-3" onClick={() => setMobileOpen(false)}>
              <AppStoreButton size="sm" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
