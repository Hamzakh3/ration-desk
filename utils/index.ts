/** General helpers. No business rules here. */

/** 20000 → "Rs 20,000" */
export function formatRupees(n: number): string {
  return `Rs ${n.toLocaleString("en-US")}`;
}

/** Empty or text becomes NaN, so lib refuses it with a clear message. */
export function toNumber(text: string): number {
  return text.trim() === "" ? NaN : Number(text);
}

/** "flour" → "Flour" */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
