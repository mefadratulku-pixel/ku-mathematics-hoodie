export const PRICING = {
  isTBA: false,
  withoutZipper: 699,
  withZipper: 749,
  preorderAdvance: 100,
  unitPriceLabel: "From ৳699",
  preorderLabel: "৳100",
  paymentReceiver: "01790761454",
  paymentChannels: "bKash · Rocket · Nagad",
} as const;

export function formatMoneyOrTBA(amount: number): string {
  if (amount <= 0) return "TBA";
  return `৳${amount.toLocaleString()}`;
}

export function formatSlipMoneyOrTBA(amount: number): string {
  if (amount <= 0) return "TBA";
  return `BDT ${amount.toLocaleString()}`;
}
