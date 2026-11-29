export function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function cartLineId(productId: string, variantSelections?: Record<string, string>): string {
  if (!variantSelections || Object.keys(variantSelections).length === 0) return productId;
  const serialized = Object.entries(variantSelections)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join("|");
  return `${productId}__${serialized}`;
}
