export type HoodieEdition =
  | "red_without_zipper"
  | "red_with_zipper"
  | "purple_leon";

export type DeliveryMethod =
  | "campus_pickup"
  | "steadfast_inside_khulna"
  | "steadfast_outside_khulna";

export const PRICING = {
  isTBA: false,
  withoutZipper: 699,
  withZipper: 749,
  purpleLeon: 699,
  preorderAdvance: 100,
  steadfastInsideKhulna: 70,
  steadfastOutsideKhulna: 130,
  unitPriceLabel: "From ৳699",
  preorderLabel: "৳100",
  paymentReceiver: "01790761454",
  paymentChannels: "bKash · Rocket · Nagad",
} as const;

export const HOODIE_EDITIONS: readonly {
  id: HoodieEdition;
  label: string;
  shortLabel: string;
  cutLabel: string;
  price: number;
  subtitle: string;
}[] = [
  {
    id: "red_without_zipper",
    label: "Red Without Zipper",
    shortLabel: "Red No Zip",
    cutLabel: "Pullover",
    price: PRICING.withoutZipper,
    subtitle: "Geometric Chest · 1999 Crimson Stamp",
  },
  {
    id: "red_with_zipper",
    label: "Red With Zipper",
    shortLabel: "Red Zipper",
    cutLabel: "Metal Zip",
    price: PRICING.withZipper,
    subtitle: "Zipper Front · 1999 Crimson Stamp",
  },
  {
    id: "purple_leon",
    label: "Purple Leon Version",
    shortLabel: "Purple Leon",
    cutLabel: "Pullover",
    price: PRICING.purpleLeon,
    subtitle: "Purple Integral Pill · KU Arched Back",
  },
];

export function getEditionPrice(edition: HoodieEdition): number {
  if (edition === "red_with_zipper") return PRICING.withZipper;
  if (edition === "purple_leon") return PRICING.purpleLeon;
  return PRICING.withoutZipper;
}

export function getEditionLabel(edition: HoodieEdition): string {
  return (
    HOODIE_EDITIONS.find((ed) => ed.id === edition)?.label ??
    "Red Without Zipper"
  );
}

export const DELIVERY_OPTIONS: readonly {
  id: DeliveryMethod;
  title: string;
  subtitle: string;
  fee: number;
}[] = [
  {
    id: "campus_pickup",
    title: "Campus Pickup",
    subtitle: "Khulna University Campus",
    fee: 0,
  },
  {
    id: "steadfast_inside_khulna",
    title: "Steadfast · Inside Khulna",
    subtitle: "KU to Khulna Area",
    fee: PRICING.steadfastInsideKhulna,
  },
  {
    id: "steadfast_outside_khulna",
    title: "Steadfast · Outside Khulna",
    subtitle: "KU to All Bangladesh",
    fee: PRICING.steadfastOutsideKhulna,
  },
];

export const OUTSIDE_KHULNA_DISTRICTS: readonly string[] = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

export function getDeliveryFee(method?: DeliveryMethod | null): number {
  if (method === "steadfast_inside_khulna") {
    return PRICING.steadfastInsideKhulna;
  }
  if (method === "steadfast_outside_khulna") {
    return PRICING.steadfastOutsideKhulna;
  }
  return 0;
}

export function getDeliveryLabel(
  method?: DeliveryMethod | null,
  short = false
): string {
  if (method === "steadfast_inside_khulna") {
    return short ? "Steadfast (Inside Khulna)" : "Steadfast · Inside Khulna";
  }
  if (method === "steadfast_outside_khulna") {
    return short ? "Steadfast (Outside Khulna)" : "Steadfast · Outside Khulna";
  }
  return "Campus Pickup (KU)";
}

export function formatMoneyOrTBA(amount: number): string {
  if (amount <= 0) return "TBA";
  return `৳${amount.toLocaleString()}`;
}

export function formatSlipMoneyOrTBA(amount: number): string {
  if (amount <= 0) return "TBA";
  return `BDT ${amount.toLocaleString()}`;
}
