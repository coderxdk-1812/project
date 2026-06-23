interface DashboardStatsProps {
  totalProducts: number;
  activeProducts: number;
  totalVariants: number;
  lowStockVariants: number;
  soldOutVariants: number;
  totalCategories: number;
}

export function DashboardStats({
  totalProducts,
  activeProducts,
  totalVariants,
  lowStockVariants,
  soldOutVariants,
  totalCategories,
}: DashboardStatsProps) {
  const stats = [
    { label: "Total Products", value: totalProducts, sub: `${activeProducts} active` },
    { label: "Categories", value: totalCategories, sub: "total" },
    { label: "Total Variants", value: totalVariants, sub: "colour options" },
    { label: "Low Stock", value: lowStockVariants, sub: "≤ 3 remaining", warn: lowStockVariants > 0 },
    { label: "Sold Out", value: soldOutVariants, sub: "variants at 0", warn: soldOutVariants > 0 },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`bg-white rounded-2xl border p-5 ${
            stat.warn ? "border-amber-200 bg-amber-50/50" : "border-border"
          }`}
        >
          <p
            className={`text-3xl font-serif mb-1 ${
              stat.warn ? "text-amber-700" : "text-foreground"
            }`}
          >
            {stat.value}
          </p>
          <p className="text-sm font-body text-foreground/80 font-medium">
            {stat.label}
          </p>
          <p className="text-xs font-body text-muted-foreground mt-0.5">
            {stat.sub}
          </p>
        </div>
      ))}
    </div>
  );
}