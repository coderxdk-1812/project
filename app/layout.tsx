import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: {
    default: "Lumière – Luxury Hair Accessories",
    template: "%s | Lumière",
  },
  description:
    "Handcrafted luxury hair accessories. Shop our exclusive collection of floral clips, featuring gold veined detailing and premium finishes.",
  keywords: [
    "luxury hair accessories",
    "hair clips",
    "floral clips",
    "gold hair accessories",
    "premium hair clips",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Lumière",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}