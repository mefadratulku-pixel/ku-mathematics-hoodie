export const PRICING = {
  isTBA: false,
  withoutZipper: 699,
  withZipper: 749,
  preorderAdvance: 0,
  unitPriceLabel: "From ৳699",
  preorderLabel: "TBA",
} as const;

export function formatMoneyOrTBA(amount: number): string {
  if (amount <= 0) return "TBA";
  return `৳${amount.toLocaleString()}`;
}

export function formatSlipMoneyOrTBA(amount: number): string {
  if (amount <= 0) return "TBA";
  return `BDT ${amount.toLocaleString()}`;
}
