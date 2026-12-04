import { createClient } from "@supabase/supabase-js";
import type { DeliveryMethod, HoodieEdition } from "@/lib/pricing";

export type { DeliveryMethod, HoodieEdition };

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://mcbiywudbkstzmgwbryx.supabase.co";

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jYml5d3VkYmtzdHptZ3dicnl4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMDk0NDMsImV4cCI6MjExMTg4NTQ0M30._bJrbNBiH8ghQ6Cxr-SZgliJOZLwphSimoMmbbIkGNo";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

export const MEDIA_ASSETS = {
  ogImage: `${supabaseUrl}/storage/v1/object/public/media/og-image.jpg`,
  heroVideo: `${supabaseUrl}/storage/v1/object/public/media/hero-v3.mp4`,
  heroPoster: `${supabaseUrl}/storage/v1/object/public/media/hero-poster.jpg`,
  hoodieFront: `${supabaseUrl}/storage/v1/object/public/media/hoodie-front.webp`,
  hoodieFrontZipper: `${supabaseUrl}/storage/v1/object/public/media/hoodie-front-zipper.webp`,
  hoodieBack: `${supabaseUrl}/storage/v1/object/public/media/hoodie-back.webp`,
  designFront: `${supabaseUrl}/storage/v1/object/public/media/design-front.webp`,
  designBack: `${supabaseUrl}/storage/v1/object/public/media/design-back.webp`,
  purpleFront: `${supabaseUrl}/storage/v1/object/public/media/purple-front.webp`,
  purpleBack: `${supabaseUrl}/storage/v1/object/public/media/purple-back.webp`,
  purpleDesignFront: `${supabaseUrl}/storage/v1/object/public/media/purple-design-front.webp`,
  purpleDesignBack: `${supabaseUrl}/storage/v1/object/public/media/purple-design-back.webp`,
  variantRedPullover: `${supabaseUrl}/storage/v1/object/public/media/variant-red-pullover.webp`,
  variantRedZipper: `${supabaseUrl}/storage/v1/object/public/media/variant-red-zipper.webp`,
  variantPurpleLeon: `${supabaseUrl}/storage/v1/object/public/media/variant-purple-leon.webp`,
  stage1: `${supabaseUrl}/storage/v1/object/public/media/stage-1.webp`,
  stage2: `${supabaseUrl}/storage/v1/object/public/media/stage-2.webp`,
  stage3: `${supabaseUrl}/storage/v1/object/public/media/stage-3.webp`,
} as const;

export type HoodieSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "XXXL";
export type ItemZipper = "without_zipper" | "with_zipper" | "purple_leon";
export type ZipperOption = ItemZipper | "mixed";
export type PaymentType = "full" | "preorder";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "printing"
  | "ready"
  | "delivered";

export type HoodieOrderItem = {
  edition: HoodieEdition;
  size: HoodieSize;
  quantity: number;
  price: number;
};

export type PublicTrackRecord = {
  order_code: string;
  student_id: string;
  batch: string;
  size: string;
  size_breakdown?: HoodieOrderItem[];
  zipper_option: ZipperOption;
  quantity: number;
  payment_type: PaymentType;
  unit_price: number;
  delivery_method: DeliveryMethod;
  delivery_fee: number;
  delivery_district: string;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  status: OrderStatus;
  created_at: string;
};

export type OrderRecord = PublicTrackRecord & {
  id?: string;
  customer_name: string;
  whatsapp_no: string;
  bkash_no: string;
  transaction_id: string;
  delivery_address: string;
};
