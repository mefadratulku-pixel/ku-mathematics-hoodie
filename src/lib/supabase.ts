import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://mcbiywudbkstzmgwbryx.supabase.co";

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jYml5d3VkYmtzdHptZ3dicnl4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMDk0NDMsImV4cCI6MjExMTg4NTQ0M30._bJrbNBiH8ghQ6Cxr-SZgliJOZLwphSimoMmbbIkGNo";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const MEDIA_ASSETS = {
  heroVideo: `${supabaseUrl}/storage/v1/object/public/media/hero.mp4?v=2`,
  heroPoster: `${supabaseUrl}/storage/v1/object/public/media/hero-poster.jpg`,
  hoodieFront: `${supabaseUrl}/storage/v1/object/public/media/hoodie-front.png`,
  hoodieFrontZipper: `${supabaseUrl}/storage/v1/object/public/media/hoodie-front-zipper.png`,
  hoodieBack: `${supabaseUrl}/storage/v1/object/public/media/hoodie-back.png`,
  designFront: `${supabaseUrl}/storage/v1/object/public/media/design-front.png`,
  designBack: `${supabaseUrl}/storage/v1/object/public/media/design-back.png`,
  conceptRoots: `${supabaseUrl}/storage/v1/object/public/media/concept-roots.jpg`,
  stage1: `${supabaseUrl}/storage/v1/object/public/media/stage-1.png`,
  stage2: `${supabaseUrl}/storage/v1/object/public/media/stage-2.png`,
  stage3: `${supabaseUrl}/storage/v1/object/public/media/stage-3.png`,
} as const;

export type HoodieSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "XXXL";
export type ItemZipper = "without_zipper" | "with_zipper";
export type ZipperOption = ItemZipper | "mixed";
export type PaymentType = "full" | "preorder";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "printing"
  | "ready"
  | "delivered";

export type HoodieOrderItem = {
  size: HoodieSize;
  zipper: ItemZipper;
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
};
