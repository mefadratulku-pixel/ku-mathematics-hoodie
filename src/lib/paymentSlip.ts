import { formatSlipMoneyOrTBA } from "@/lib/pricing";
import { OrderRecord } from "@/lib/supabase";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "PENDING VERIFICATION", color: "#f94137" },
  confirmed: { label: "ORDER CONFIRMED", color: "#16a34a" },
  printing: { label: "IN PRODUCTION", color: "#ea580c" },
  ready: { label: "READY FOR PICKUP", color: "#0284c7" },
  delivered: { label: "DELIVERED", color: "#16a34a" },
};

/**
 * Generates and downloads a crisp 1200x1560 PNG Payment Slip directly
 * in the browser using HTML5 Canvas (0 server or Vercel usage).
 */
export function downloadPaymentSlip(order: OrderRecord) {
  const W = 1200;
  const H = 1560;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fontStack = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

  // Background paper
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, W, H);

  // Subtle top dark header block
  ctx.fillStyle = "#050609";
  ctx.fillRect(0, 0, W, 310);

  // Geometric Sigma mark in header
  ctx.strokeStyle = "rgba(232, 217, 200, 0.28)";
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 66, 72, 72);

  ctx.strokeStyle = "#e8d9c8";
  ctx.lineWidth = 6;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(123, 84);
  ctx.lineTo(94, 84);
  ctx.lineTo(111, 102);
  ctx.lineTo(94, 120);
  ctx.lineTo(123, 120);
  ctx.stroke();

  ctx.fillStyle = "#f94137";
  ctx.beginPath();
  ctx.arc(127, 84, 5, 0, Math.PI * 2);
  ctx.fill();

  // Brand title
  ctx.fillStyle = "#e8d9c8";
  ctx.font = `800 38px ${fontStack}`;
  ctx.fillText("MATH", 166, 114);
  ctx.fillStyle = "#f94137";
  ctx.fillText("KU", 288, 114);

  ctx.fillStyle = "rgba(232, 217, 200, 0.65)";
  ctx.font = `600 18px ${fontStack}`;
  ctx.fillText("KHULNA UNIVERSITY · MATHEMATICS DISCIPLINE (EST. 1999)", 72, 180);

  // Title + Status pill
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillText("PAYMENT SLIP", 72, 256);

  const st = STATUS_LABELS[order.status] ?? STATUS_LABELS.pending;
  ctx.font = `800 18px ${fontStack}`;
  const pillTextW = ctx.measureText(st.label).width;
  const pillW = pillTextW + 44;
  ctx.fillStyle = st.color;
  ctx.fillRect(W - 72 - pillW, 214, pillW, 46);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(st.label, W - 72 - pillW + 22, 244);

  // Order ID Highlight Bar
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(72, 360, W - 144, 150);
  ctx.strokeStyle = "rgba(5, 6, 9, 0.14)";
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 360, W - 144, 150);

  ctx.fillStyle = "#616161";
  ctx.font = `700 17px ${fontStack}`;
  ctx.fillText("ORDER ID (TRACKING KEY)", 110, 405);

  ctx.fillStyle = "#050609";
  ctx.font = `800 54px ${fontStack}`;
  ctx.fillText(order.order_code, 110, 474);

  const formattedDate = order.created_at
    ? new Date(order.created_at).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

  ctx.fillStyle = "#616161";
  ctx.font = `600 18px ${fontStack}`;
  const dateW = ctx.measureText(formattedDate).width;
  ctx.fillText(formattedDate, W - 110 - dateW, 470);

  // Details Grid
  const rows: [string, string, string, string][] = [
    ["STUDENT NAME", order.customer_name, "STUDENT ID", order.student_id],
    ["BATCH", order.batch, "WHATSAPP NO", order.whatsapp_no],
    [
      "HOODIE STYLE",
      order.zipper_option === "mixed"
        ? "Mixed (Zipper & Pullover)"
        : order.zipper_option === "with_zipper"
        ? "With Zipper (380 GSM)"
        : "Without Zipper (380 GSM)",
      `ITEMS (${order.quantity} ${order.quantity === 1 ? "PC" : "PCS"})`,
      order.size.length > 34 ? order.size.slice(0, 34) + "..." : order.size,
    ],
    [
      "PAYMENT MODE",
      order.payment_type === "full" ? "Full Payment (100%)" : "Pre-Order (BDT 100/pc)",
      "SENDER NO (BKASH/ROCKET/NAGAD)",
      order.bkash_no,
    ],
    [
      "TRANSACTION ID (TRXID)",
      order.transaction_id,
      "UNIT PRICE",
      formatSlipMoneyOrTBA(order.unit_price),
    ],
  ];

  let y = 570;
  rows.forEach(([l1, v1, l2, v2]) => {
    ctx.fillStyle = "#616161";
    ctx.font = `700 16px ${fontStack}`;
    ctx.fillText(l1, 72, y);
    ctx.fillText(l2, 640, y);

    ctx.fillStyle = "#050609";
    ctx.font = `700 26px ${fontStack}`;
    ctx.fillText(v1, 72, y + 38);
    ctx.fillText(v2, 640, y + 38);

    ctx.strokeStyle = "rgba(5, 6, 9, 0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, y + 64);
    ctx.lineTo(W - 72, y + 64);
    ctx.stroke();

    y += 102;
  });

  // Payment Breakdown Dark Ticket Box
  const isFullyPaid = order.due_amount <= 0 && order.total_amount > 0;

  ctx.fillStyle = "#050609";
  ctx.fillRect(72, 1086, W - 144, 266);

  // Payment status strip at top of ticket box
  ctx.fillStyle = isFullyPaid ? "#16a34a" : "#f94137";
  ctx.fillRect(72, 1086, W - 144, 48);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 18px ${fontStack}`;
  const paymentBannerText = isFullyPaid
    ? "PAYMENT STATUS: FULLY PAID  ·  NO DUE REMAINING"
    : `PAYMENT NOT FULLY PAID  ·  DUE REMAINING: BDT ${order.due_amount.toLocaleString()}`;
  ctx.fillText(paymentBannerText, 110, 1117);

  ctx.fillStyle = "rgba(232, 217, 200, 0.65)";
  ctx.font = `700 18px ${fontStack}`;
  ctx.fillText("TOTAL AMOUNT", 110, 1184);
  ctx.fillText("PAID AMOUNT", 476, 1184);
  ctx.fillText("DUE ON DELIVERY", 834, 1184);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillText(formatSlipMoneyOrTBA(order.total_amount), 110, 1248);

  ctx.fillStyle = isFullyPaid ? "#4ade80" : "#f94137";
  ctx.fillText(formatSlipMoneyOrTBA(order.paid_amount), 476, 1248);

  ctx.fillStyle = isFullyPaid ? "#4ade80" : "#f94137";
  ctx.fillText(
    isFullyPaid ? "BDT 0" : formatSlipMoneyOrTBA(order.due_amount),
    834,
    1248
  );

  ctx.fillStyle = isFullyPaid ? "rgba(232, 217, 200, 0.7)" : "#fca5a5";
  ctx.font = `600 17px ${fontStack}`;
  ctx.fillText(
    isFullyPaid
      ? "Paid in full. Track live status anytime using your Student ID at the KU Mathematics Hoodie portal."
      : `Partial payment received. Remaining BDT ${order.due_amount.toLocaleString()} must be paid before or upon hoodie collection.`,
    110,
    1316
  );

  // Footer Contacts
  ctx.fillStyle = "#616161";
  ctx.font = `700 16px ${fontStack}`;
  ctx.fillText("COORDINATORS (CONTACT / WHATSAPP):", 72, 1412);

  ctx.fillStyle = "#050609";
  ctx.font = `800 22px ${fontStack}`;
  ctx.fillText(
    "Noman (Math '23): 01992-855572    |    Leon (Math '23): 01790-761454",
    72,
    1452
  );

  ctx.fillStyle = "#4b5563";
  ctx.font = `700 16px ${fontStack}`;
  ctx.fillText(
    "Developed by Mefad Ratul (231246)  ·  Hoodie Design & Web  ·  01609568507",
    72,
    1498
  );

  ctx.fillStyle = "#f94137";
  ctx.fillRect(0, H - 18, W, 18);

  const link = document.createElement("a");
  link.download = `Mathematics-PaymentSlip-${order.order_code}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
