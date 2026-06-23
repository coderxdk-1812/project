import { cn } from "@/lib/utils";

interface StockBadgeProps {
  stock: number;
  size?: "sm" | "lg";
}

export function StockBadge({ stock, size = "sm" }: StockBadgeProps) {
  if (stock === 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full font-body font-medium",
          size === "lg" ? "px-4 py-1.5 text-sm" : "px-3 py-1 text-xs",
          "bg-destructive/10 text-destructive border border-destructive/20"
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
        Sold Out
      </span>
    );
  }

  if (stock <= 3) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full font-body font-medium",
          size === "lg" ? "px-4 py-1.5 text-sm" : "px-3 py-1 text-xs",
          "bg-amber-50 text-amber-700 border border-amber-200"
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Only {stock} Left
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-body font-medium",
        size === "lg" ? "px-4 py-1.5 text-sm" : "px-3 py-1 text-xs",
        "bg-green-50 text-green-700 border border-green-200"
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
      In Stock
    </span>
  );
}