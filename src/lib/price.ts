import type { Product } from "../types/domain";

/** The price customers actually pay — the sale price when it's a real discount, otherwise the base price. */
export function effectivePrice(product: Pick<Product, "price" | "salePrice">): number | undefined {
  if (product.salePrice != null && product.price != null && product.salePrice < product.price) {
    return product.salePrice;
  }
  return product.price;
}

export function hasDiscount(product: Pick<Product, "price" | "salePrice">): boolean {
  return product.salePrice != null && product.price != null && product.salePrice < product.price;
}

export function discountPercent(product: Pick<Product, "price" | "salePrice">): number {
  if (!hasDiscount(product)) return 0;
  return Math.round((1 - product.salePrice! / product.price!) * 100);
}
