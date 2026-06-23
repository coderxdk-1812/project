import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/actions/products";
import { getSiteSettings } from "@/lib/actions/settings";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { InstagramBanner } from "@/components/ui/instagram-banner";
import { ProductDetail } from "@/components/product/product-detail";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Collection Not Found" };
  return {
    title: product.name,
    description:
      product.description ||
      `Shop ${product.name} — luxury floral hair clip. Order via Instagram DM.`,
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;

  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getSiteSettings(),
  ]);

  if (!product) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <Header settings={settings} />
      <InstagramBanner settings={settings} />

      <main className="flex-1 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <nav className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-body text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Collections
            </Link>
          </nav>

          <ProductDetail product={product as any} settings={settings} />
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
