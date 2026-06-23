"use client";

import Link from "next/link";
import { Instagram } from "lucide-react";

interface HeaderProps {
  settings: Record<string, string>;
}

export function Header({ settings }: HeaderProps) {
  const brandName = settings.brand_name || "Lumière";
  const instagramUrl = settings.instagram_url || "https://instagram.com/luxehairaccessories";

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-serif text-2xl text-foreground tracking-wide">
          {brandName}
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="/"
            className="text-sm font-body tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            Collections
          </Link>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm font-body tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            <Instagram className="w-4 h-4" />
            Instagram
          </a>
        </nav>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="md:hidden text-muted-foreground hover:text-foreground"
        >
          <Instagram className="w-5 h-5" />
        </a>
      </div>
    </header>
  );
}