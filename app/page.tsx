import { getProducts } from "@/lib/actions/products";
import { getSiteSettings } from "@/lib/actions/settings";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ProductCard } from "@/components/product/product-card";
import { InstagramBanner } from "@/components/ui/instagram-banner";

export const revalidate = 60;

export default async function HomePage() {
  const [products, settings] = await Promise.all([
    getProducts(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header settings={settings} />

      {/* Hero */}
      <section className="luxury-gradient py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto animate-fade-in">
          <p className="text-sm tracking-[0.3em] uppercase text-gold font-body mb-4">
            Handcrafted Luxury
          </p>
          <h1 className="text-5xl md:text-7xl font-serif mb-6 leading-tight">
            {settings.hero_tagline || "Adorn Yourself in Gold"}
          </h1>
          <p className="text-lg text-muted-foreground font-sans font-light max-w-xl mx-auto leading-relaxed">
            {settings.hero_subtitle ||
              "Handcrafted luxury hair accessories for the modern woman"}
          </p>
          <div className="mt-8 w-16 h-px bg-champagne mx-auto" />
        </div>
      </section>

      {/* Instagram Banner */}
      <InstagramBanner settings={settings} />

      {/* Collections */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs tracking-[0.4em] uppercase text-gold font-body mb-3">
              Our Offerings
            </p>
            <h2 className="text-4xl font-serif">Collections</h2>
            <div className="mt-4 w-12 h-px bg-champagne mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products?.map((product) => (
              <ProductCard key={product.id} product={product as any} />
            ))}
          </div>
        </div>
      </section>

      <Footer settings={settings} />
    </div>
  );
}