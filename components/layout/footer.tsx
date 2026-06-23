import Link from "next/link";
import { Instagram } from "lucide-react";

interface FooterProps {
  settings: Record<string, string>;
}

export function Footer({ settings }: FooterProps) {
  const brandName = settings.brand_name || "Lumière";
  const instagramUrl = settings.instagram_url || "https://instagram.com/luxehairaccessories";
  const instagramUsername = settings.instagram_username || "luxehairaccessories";
  const contactEmail = settings.contact_email || "";
  const contactPhone = settings.contact_phone || "";

  return (
    <footer className="bg-foreground text-white/80 py-14 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          <div>
            <h3 className="font-serif text-white text-xl mb-3">{brandName}</h3>
            <p className="text-sm font-body leading-relaxed text-white/60">
              Handcrafted luxury hair accessories for the modern woman.
            </p>
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase text-white/40 font-body mb-4">
              Order
            </h4>
            <p className="text-sm font-body leading-relaxed text-white/60 mb-3">
              All orders are placed via Instagram DM.
            </p>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-champagne hover:text-champagne-300 transition-colors text-sm font-body"
            >
              <Instagram className="w-4 h-4" />@{instagramUsername}
            </a>
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase text-white/40 font-body mb-4">
              Contact
            </h4>
            {contactEmail && (
              <p className="text-sm font-body text-white/60 mb-1">{contactEmail}</p>
            )}
            {contactPhone && (
              <p className="text-sm font-body text-white/60">{contactPhone}</p>
            )}
          </div>
        </div>
        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs font-body text-white/40">
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
          <Link
            href="/admin"
            className="text-xs font-body text-white/20 hover:text-white/40 transition-colors"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}