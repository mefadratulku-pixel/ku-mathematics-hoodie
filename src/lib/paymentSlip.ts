import { formatSlipMoneyOrTBA, getDeliveryLabel } from "@/lib/pricing";
import { OrderRecord } from "@/lib/supabase";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "PENDING VERIFICATION", color: "#f94137" },
  confirmed: { label: "ORDER CONFIRMED", color: "#16a34a" },
  printing: { label: "IN PRODUCTION", color: "#ea580c" },
  ready: { label: "READY FOR PICKUP", color: "#0284c7" },
  delivered: { label: "DELIVERED", color: "#16a34a" },
};

function fitSlipText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 3 && ctx.measureText(clipped + "...").width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return clipped + "...";
}

/**
 * Generates and downloads a crisp 1200x1600 PNG Payment Slip directly
 * in the browser using HTML5 Canvas (0 server or Vercel usage).
 */
export function downloadPaymentSlip(order: OrderRecord) {
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fontStack =
    '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

  // Background paper
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, W, H);

  // Subtle top dark header block
  ctx.fillStyle = "#050609";
  ctx.fillRect(0, 0, W, 290);

  // Geometric Sigma mark in header
  ctx.strokeStyle = "rgba(232, 217, 200, 0.28)";
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 58, 70, 70);

  ctx.strokeStyle = "#e8d9c8";
  ctx.lineWidth = 6;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(122, 76);
  ctx.lineTo(94, 76);
  ctx.lineTo(110, 93);
  ctx.lineTo(94, 110);
  ctx.lineTo(122, 110);
  ctx.stroke();

  ctx.fillStyle = "#f94137";
  ctx.beginPath();
  ctx.arc(126, 76, 5, 0, Math.PI * 2);
  ctx.fill();

  // Brand title
  ctx.fillStyle = "#e8d9c8";
  ctx.font = `800 38px ${fontStack}`;
  ctx.fillText("MATH", 164, 105);
  ctx.fillStyle = "#f94137";
  ctx.fillText("KU", 286, 105);

  ctx.fillStyle = "rgba(232, 217, 200, 0.65)";
  ctx.font = `600 18px ${fontStack}`;
  ctx.fillText("KHULNA UNIVERSITY · MATHEMATICS DISCIPLINE (EST. 1999)", 72, 168);

  // Title + Status pill
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillText("PAYMENT SLIP", 72, 242);

  const st = STATUS_LABELS[order.status] ?? STATUS_LABELS.pending;
  ctx.font = `800 18px ${fontStack}`;
  const pillTextW = ctx.measureText(st.label).width;
  const pillW = pillTextW + 44;
  ctx.fillStyle = st.color;
  ctx.fillRect(W - 72 - pillW, 200, pillW, 46);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(st.label, W - 72 - pillW + 22, 230);

  // Order ID Highlight Bar
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(72, 326, W - 144, 134);
  ctx.strokeStyle = "rgba(5, 6, 9, 0.14)";
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 326, W - 144, 134);

  ctx.fillStyle = "#616161";
  ctx.font = `700 16px ${fontStack}`;
  ctx.fillText("ORDER ID (TRACKING KEY)", 108, 368);

  ctx.fillStyle = "#050609";
  ctx.font = `800 50px ${fontStack}`;
  ctx.fillText(order.order_code, 108, 430);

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
  ctx.fillText(formattedDate, W - 108 - dateW, 426);

  const isSteadfast =
    order.delivery_method === "steadfast_inside_khulna" ||
    order.delivery_method === "steadfast_outside_khulna";
  const deliveryFee = order.delivery_fee ?? 0;
  const deliveryModeText = isSteadfast
    ? `${getDeliveryLabel(order.delivery_method, true)} (+BDT ${deliveryFee})`
    : "Campus Pickup (Free)";
  const deliveryDestination = isSteadfast
    ? [order.delivery_district, order.delivery_address]
        .filter(Boolean)
        .join(", ") || "Steadfast Delivery"
    : "Khulna University Campus";

  // Details Grid (6 clean rows, zero GSM label anywhere on invoice)
  const rows: [string, string, string, string][] = [
    ["STUDENT NAME", order.customer_name, "STUDENT ID", order.student_id],
    ["BATCH", order.batch, "WHATSAPP NO", order.whatsapp_no],
    [
      "HOODIE STYLE",
      order.zipper_option === "mixed"
        ? "Mixed Editions"
        : order.zipper_option === "purple_leon"
        ? "Purple Leon Version"
        : order.zipper_option === "with_zipper"
        ? "Red With Zipper"
        : "Red Without Zipper",
      `ITEMS (${order.quantity} ${order.quantity === 1 ? "PC" : "PCS"})`,
      order.size,
    ],
    [
      "PAYMENT MODE",
      order.payment_type === "full"
        ? "Full Payment (100%)"
        : "Pre-Order (BDT 100/pc)",
      "SENDER NO (BKASH/ROCKET/NAGAD)",
      order.bkash_no,
    ],
    [
      "TRANSACTION ID (TRXID)",
      order.transaction_id,
      "DELIVERY METHOD",
      deliveryModeText,
    ],
    [
      isSteadfast ? "DELIVERY ADDRESS (STEADFAST)" : "COLLECTION POINT",
      deliveryDestination,
      "DELIVERY CHARGE",
      deliveryFee > 0 ? `BDT ${deliveryFee.toLocaleString()}` : "BDT 0 (Free)",
    ],
  ];

  let y = 508;
  rows.forEach(([l1, v1, l2, v2]) => {
    ctx.fillStyle = "#616161";
    ctx.font = `700 15px ${fontStack}`;
    ctx.fillText(l1, 72, y);
    ctx.fillText(l2, 640, y);

    ctx.fillStyle = "#050609";
    ctx.font = `700 23px ${fontStack}`;
    ctx.fillText(fitSlipText(ctx, v1, 535), 72, y + 34);

    // Shrink slightly when multiple items make the right column wider
    if (ctx.measureText(v2).width > 488) {
      ctx.font = `700 18px ${fontStack}`;
    }
    ctx.fillText(fitSlipText(ctx, v2, 488), 640, y + 34);

    ctx.strokeStyle = "rgba(5, 6, 9, 0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, y + 56);
    ctx.lineTo(W - 72, y + 56);
    ctx.stroke();

    y += 90;
  });

  // Payment Breakdown Dark Ticket Box
  const isFullyPaid = order.due_amount <= 0 && order.total_amount > 0;
  const ticketY = 1074;

  ctx.fillStyle = "#050609";
  ctx.fillRect(72, ticketY, W - 144, 280);

  // Payment status strip at top of ticket box
  ctx.fillStyle = isFullyPaid ? "#16a34a" : "#f94137";
  ctx.fillRect(72, ticketY, W - 144, 48);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 18px ${fontStack}`;
  const paymentBannerText = isFullyPaid
    ? "PAYMENT STATUS: FULLY PAID  ·  NO DUE REMAINING"
    : `PAYMENT NOT FULLY PAID  ·  DUE REMAINING: BDT ${order.due_amount.toLocaleString()}`;
  ctx.fillText(paymentBannerText, 110, ticketY + 31);

  ctx.fillStyle = "rgba(232, 217, 200, 0.65)";
  ctx.font = `700 17px ${fontStack}`;
  ctx.fillText(
    deliveryFee > 0 ? "TOTAL (INCL. DELIVERY)" : "TOTAL AMOUNT",
    110,
    ticketY + 98
  );
  ctx.fillText("PAID AMOUNT", 476, ticketY + 98);
  ctx.fillText("DUE ON DELIVERY", 834, ticketY + 98);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillText(formatSlipMoneyOrTBA(order.total_amount), 110, ticketY + 160);

  ctx.fillStyle = isFullyPaid ? "#4ade80" : "#f94137";
  ctx.fillText(formatSlipMoneyOrTBA(order.paid_amount), 476, ticketY + 160);

  ctx.fillStyle = isFullyPaid ? "#4ade80" : "#f94137";
  ctx.fillText(
    isFullyPaid ? "BDT 0" : formatSlipMoneyOrTBA(order.due_amount),
    834,
    ticketY + 160
  );

  ctx.fillStyle = isFullyPaid ? "rgba(232, 217, 200, 0.72)" : "#fca5a5";
  ctx.font = `600 16px ${fontStack}`;
  const ticketNote = isFullyPaid
    ? isSteadfast
      ? `Paid in full including BDT ${deliveryFee} Steadfast Courier charge. Dispatch updates via WhatsApp.`
      : "Paid in full. Track live status anytime using your Student ID at the KU Mathematics Hoodie portal."
    : isSteadfast
    ? `Partial payment received. Remaining BDT ${order.due_amount.toLocaleString()} (incl. BDT ${deliveryFee} Steadfast fee) is due on delivery.`
    : `Partial payment received. Remaining BDT ${order.due_amount.toLocaleString()} must be paid before or upon hoodie collection.`;
  ctx.fillText(fitSlipText(ctx, ticketNote, W - 220), 110, ticketY + 232);

  // Footer Contacts
  ctx.fillStyle = "#616161";
  ctx.font = `700 16px ${fontStack}`;
  ctx.fillText("COORDINATORS (CONTACT / WHATSAPP):", 72, 1424);

  ctx.fillStyle = "#050609";
  ctx.font = `800 22px ${fontStack}`;
  ctx.fillText(
    "Noman (Math '23): 01992-855572    |    Leon (Math '23): 01790-761454",
    72,
    1464
  );

  ctx.fillStyle = "#4b5563";
  ctx.font = `700 16px ${fontStack}`;
  ctx.fillText(
    "Developed by Mefad Ratul (231246)  ·  Hoodie Design & Web  ·  01609568507",
    72,
    1510
  );

  ctx.fillStyle = "#f94137";
  ctx.fillRect(0, H - 18, W, 18);

  const link = document.createElement("a");
  link.download = `Mathematics-PaymentSlip-${order.order_code}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
