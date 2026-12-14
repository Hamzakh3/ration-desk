/** General helpers. No business rules here. */

/** 20000 → "Rs 20,000" */
export function formatRupees(n: number): string {
  return `Rs ${n.toLocaleString("en-US")}`;
}
