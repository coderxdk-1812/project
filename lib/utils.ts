import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return `₹${price.toFixed(0)}`;
}

export function getStockStatus(stock: number): {
  label: string;
  variant: "in-stock" | "low-stock" | "sold-out";
} {
  if (stock === 0) return { label: "Sold Out", variant: "sold-out" };
  if (stock <= 3) return { label: `Only ${stock} Left`, variant: "low-stock" };
  return { label: "In Stock", variant: "in-stock" };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}