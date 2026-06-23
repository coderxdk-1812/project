import { Instagram } from "lucide-react";

interface InstagramBannerProps {
  settings: Record<string, string>;
}

export function InstagramBanner({ settings }: InstagramBannerProps) {
  const instagramUrl =
    settings.instagram_url || "https://instagram.com/luxehairaccessories";

  return (
    <div className="bg-champagne/20 border-y border-champagne/30 py-3 px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 text-sm font-body">
        <Instagram className="w-4 h-4 text-champagne-600 flex-shrink-0" />
        <p className="text-foreground/80 text-center">
          To purchase any item, please{" "}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-champagne-600 hover:text-champagne-700 underline underline-offset-2 font-medium"
          >
            send us a DM on Instagram
          </a>
          .
        </p>
      </div>
    </div>
  );
}