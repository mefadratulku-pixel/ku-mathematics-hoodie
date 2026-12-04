"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Lock,
  MapPin,
  Plus,
  Ruler,
  Search,
  Trash2,
  Truck,
  ZoomIn,
} from "lucide-react";
import {
  DeliveryMethod,
  HoodieEdition,
  HoodieOrderItem,
  HoodieSize,
  ItemZipper,
  MEDIA_ASSETS,
  OrderRecord,
  OrderStatus,
  PaymentType,
  PublicTrackRecord,
  ZipperOption,
  supabase,
} from "@/lib/supabase";
import {
  DELIVERY_OPTIONS,
  HOODIE_EDITIONS,
  OUTSIDE_KHULNA_DISTRICTS,
  PRICING,
  formatMoneyOrTBA,
  getDeliveryFee,
  getDeliveryLabel,
  getEditionLabel,
  getEditionPrice,
} from "@/lib/pricing";
import { downloadPaymentSlip } from "@/lib/paymentSlip";
import {
  BATCH_OPTIONS,
  BatchWheelPicker,
} from "@/components/BatchWheelPicker";
import { SlotButton } from "@/components/SlotButton";

const PAYMENT_RECEIVER = PRICING.paymentReceiver;
const SIZE_OPTIONS: { size: HoodieSize; label: string }[] = [
  { size: "XS", label: 'XS  (Chest 32" · Length 24.5")' },
  { size: "S", label: 'S   (Chest 36" · Length 26")' },
  { size: "M", label: 'M   (Chest 38" · Length 27")' },
  { size: "L", label: 'L   (Chest 40" · Length 28")' },
  { size: "XL", label: 'XL  (Chest 42" · Length 29")' },
  { size: "XXL", label: 'XXL (Chest 44" · Length 30")' },
  { size: "XXXL", label: 'XXXL (Chest 46" · Length 31")' },
];
const QTY_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const EDITION_IMAGES: Record<HoodieEdition, string> = {
  red_without_zipper: MEDIA_ASSETS.variantRedPullover,
  red_with_zipper: MEDIA_ASSETS.variantRedZipper,
  purple_leon: MEDIA_ASSETS.variantPurpleLeon,
};

function editionToDbOption(edition: HoodieEdition): ItemZipper {
  if (edition === "red_with_zipper") return "with_zipper";
  if (edition === "purple_leon") return "purple_leon";
  return "without_zipper";
}

const STATUS_META: Record<
  OrderStatus,
  { badge: string; hint: string; step: number; isConfirmed: boolean }
> = {
  pending: {
    badge: "Submitted · Verifying Payment",
    hint: "Saved. Coordinators will verify your TrxID and confirm shortly.",
    step: 1,
    isConfirmed: false,
  },
  confirmed: {
    badge: "Order Confirmed",
    hint: "Payment verified. Your hoodie order is confirmed.",
    step: 2,
    isConfirmed: true,
  },
  printing: {
    badge: "In Production",
    hint: "Your Mathematics hoodie is in printing and finishing.",
    step: 3,
    isConfirmed: true,
  },
  ready: {
    badge: "Ready for Pickup",
    hint: "Ready! Contact Noman or Leon on WhatsApp to collect.",
    step: 4,
    isConfirmed: true,
  },
  delivered: {
    badge: "Delivered",
    hint: "Completed and handed over.",
    step: 4,
    isConfirmed: true,
  },
};

const TRACK_STEPS = ["Submitted", "Confirmed", "Production", "Ready"];

interface OrderConfiguratorProps {
  onOpenSizeGuide: () => void;
  mode: "order" | "track";
  onModeChange: (mode: "order" | "track") => void;
  showcaseSelection?: { edition: HoodieEdition; seq: number } | null;
}

export function OrderConfigurator({
  onOpenSizeGuide,
  mode,
  onModeChange,
  showcaseSelection,
}: OrderConfiguratorProps) {
  const setMode = onModeChange;

  // Per-item list: each item picks Edition (with visual card), Size dropdown, and Quantity dropdown
  const [items, setItems] = useState<HoodieOrderItem[]>([
    {
      edition: "red_without_zipper",
      size: "L",
      quantity: 1,
      price: PRICING.withoutZipper,
    },
  ]);
  const [enlargedPreviewIdx, setEnlargedPreviewIdx] = useState<number | null>(
    null
  );
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("campus_pickup");
  const [khulnaArea, setKhulnaArea] = useState("");
  const [outsideDistrict, setOutsideDistrict] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentType, setPaymentType] = useState<PaymentType>("full");

  const [customerName, setCustomerName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [batch, setBatch] = useState("'23");
  const [whatsappNo, setWhatsappNo] = useState("");
  const [bkashNo, setBkashNo] = useState("");
  const [transactionId, setTransactionId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );
  const [copiedBkash, setCopiedBkash] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  const [trackQuery, setTrackQuery] = useState("");
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedOrders, setTrackedOrders] = useState<
    PublicTrackRecord[] | null
  >(null);
  const [trxInputs, setTrxInputs] = useState<Record<string, string>>({});
  const [unlockErrors, setUnlockErrors] = useState<Record<string, string>>({});
  const [unlockingCode, setUnlockingCode] = useState<string | null>(null);
  const [unlockedSlips, setUnlockedSlips] = useState<
    Record<string, OrderRecord>
  >({});

  useEffect(() => {
    if (!showcaseSelection || confirmedOrder) return;
    const price = getEditionPrice(showcaseSelection.edition);
    setItems((prev) =>
      prev.length === 1
        ? [{ ...prev[0], edition: showcaseSelection.edition, price }]
        : prev
    );
  }, [showcaseSelection, confirmedOrder]);

  const isSteadfast = deliveryMethod !== "campus_pickup";
  const deliveryFee = getDeliveryFee(deliveryMethod);
  const totalQty = items.reduce((sum, it) => sum + it.quantity, 0);
  const hoodiesSubtotal = items.reduce(
    (sum, it) => sum + it.price * it.quantity,
    0
  );
  const totalAmount = hoodiesSubtotal + deliveryFee;
  const paidAmount =
    paymentType === "full" ? totalAmount : totalQty * PRICING.preorderAdvance;
  const dueAmount = Math.max(0, totalAmount - paidAmount);

  const uniqueEditions = new Set(items.map((it) => it.edition));
  const combinedZipperOption: ZipperOption =
    uniqueEditions.size > 1
      ? "mixed"
      : editionToDbOption(items[0]?.edition ?? "red_without_zipper");

  // Compact human-readable breakdown (e.g. "2x L (Red Without Zipper), 1x XL (Purple Leon Version)")
  const sizeSummary = items
    .map((it) => `${it.quantity}x ${it.size} (${getEditionLabel(it.edition)})`)
    .join(", ");

  const updateItemEdition = (index: number, edition: HoodieEdition) => {
    const price = getEditionPrice(edition);
    setItems((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, edition, price } : it))
    );
  };

  const updateItemSize = (index: number, size: HoodieSize) => {
    setItems((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, size } : it))
    );
  };

  const updateItemQuantity = (index: number, quantity: number) => {
    setItems((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, quantity } : it))
    );
  };

  const addHoodie = () => {
    if (items.length >= 10 || totalQty >= 30) return;
    setItems((prev) => [
      ...prev,
      {
        edition: "red_without_zipper",
        size: "L",
        quantity: 1,
        price: PRICING.withoutZipper,
      },
    ]);
  };

  const removeHoodie = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
    if (enlargedPreviewIdx === index) setEnlargedPreviewIdx(null);
  };

  const copyText = async (
    text: string,
    setter: React.Dispatch<React.SetStateAction<boolean>>
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (
      !studentId.trim() ||
      !batch.trim() ||
      !customerName.trim() ||
      !whatsappNo.trim() ||
      !bkashNo.trim() ||
      !transactionId.trim()
    ) {
      setErrorMsg("Please fill in all fields before submitting.");
      return;
    }

    const resolvedDistrict =
      deliveryMethod === "campus_pickup"
        ? "Khulna University Campus"
        : deliveryMethod === "steadfast_inside_khulna"
        ? khulnaArea.trim()
          ? `Khulna (${khulnaArea.trim()})`
          : ""
        : outsideDistrict.trim();

    if (isSteadfast && (!resolvedDistrict || !deliveryAddress.trim())) {
      setErrorMsg(
        deliveryMethod === "steadfast_inside_khulna"
          ? "Please enter your Khulna area and full delivery address for Steadfast Courier."
          : "Please select your District and enter your full delivery address for Steadfast Courier."
      );
      return;
    }

    if (totalQty > 30) {
      setErrorMsg("Maximum 30 hoodies allowed per single order. Please split larger bulk orders.");
      return;
    }

    const avgUnitPrice = Math.round(hoodiesSubtotal / Math.max(1, totalQty));

    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("place_math_order", {
        p_student_id: studentId.trim(),
        p_batch: batch.trim(),
        p_customer_name: customerName.trim(),
        p_whatsapp_no: whatsappNo.trim(),
        p_bkash_no: bkashNo.trim(),
        p_transaction_id: transactionId.trim().toUpperCase(),
        p_size: sizeSummary,
        p_size_breakdown: items,
        p_zipper_option: combinedZipperOption,
        p_quantity: totalQty,
        p_payment_type: paymentType,
        p_unit_price: avgUnitPrice,
        p_total_amount: totalAmount,
        p_paid_amount: paidAmount,
        p_due_amount: dueAmount,
        p_delivery_method: deliveryMethod,
        p_delivery_fee: deliveryFee,
        p_delivery_district: resolvedDistrict,
        p_delivery_address:
          deliveryMethod === "campus_pickup"
            ? "Campus Pickup"
            : deliveryAddress.trim(),
      });

      if (error || !data) {
        setErrorMsg(
          `Could not save order (${error?.message ?? "no response"}). Please retry.`
        );
        setSubmitting(false);
        return;
      }

      const saved = data as OrderRecord;
      setConfirmedOrder(saved);
      setUnlockedSlips((prev) => ({ ...prev, [saved.order_code]: saved }));
      setTrackQuery(saved.student_id);
    } catch {
      setErrorMsg("Network error while submitting your order. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const runTrackLookup = async (idToTrack: string) => {
    const clean = idToTrack.trim();
    if (!clean) {
      setTrackError("Enter your Student ID (e.g. 231201).");
      return;
    }

    setTrackError(null);
    setTracking(true);
    try {
      const { data, error } = await supabase.rpc(
        "track_orders_by_student_id",
        { p_student_id: clean }
      );
      if (error) {
        setTrackError(`Lookup failed (${error.message}).`);
        setTrackedOrders(null);
        return;
      }
      setTrackedOrders((data as PublicTrackRecord[]) ?? []);
    } catch {
      setTrackError("Network error while tracking your order.");
    } finally {
      setTracking(false);
    }
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runTrackLookup(trackQuery);
  };

  const handleUnlockSlip = async (orderCode: string) => {
    const trx = (trxInputs[orderCode] ?? "").trim().toUpperCase();
    if (!trx) {
      setUnlockErrors((prev) => ({
        ...prev,
        [orderCode]:
          "Enter your Transaction ID (bKash / Rocket / Nagad) to unlock your invoice.",
      }));
      return;
    }

    setUnlockErrors((prev) => ({ ...prev, [orderCode]: "" }));
    setUnlockingCode(orderCode);
    try {
      const { data, error } = await supabase.rpc("unlock_payment_slip", {
        p_order_code: orderCode,
        p_transaction_id: trx,
      });

      if (error || !data || !(data as OrderRecord).order_code) {
        setUnlockErrors((prev) => ({
          ...prev,
          [orderCode]: "Transaction ID did not match this order.",
        }));
        return;
      }

      const fullOrder = data as OrderRecord;
      setUnlockedSlips((prev) => ({ ...prev, [orderCode]: fullOrder }));
      downloadPaymentSlip(fullOrder);
    } catch {
      setUnlockErrors((prev) => ({
        ...prev,
        [orderCode]: "Verification failed due to a network error.",
      }));
    } finally {
      setUnlockingCode(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Clean Mode Switcher */}
      <div className="grid grid-cols-2 rounded-2xl border border-[#e8d9c8]/15 bg-[#0b0d13] p-1.5 sm:inline-grid sm:min-w-[340px]">
        <button
          type="button"
          onClick={() => setMode("order")}
          className={`min-h-[44px] rounded-xl px-4 text-xs font-bold tracking-[0.03em] uppercase touch-manipulation transition-colors sm:text-sm ${
            mode === "order"
              ? "bg-[#f94137] text-white"
              : "text-[#e8d9c8]/65 hover:text-[#e8d9c8]"
          }`}
        >
          Place Order
        </button>
        <button
          type="button"
          onClick={() => setMode("track")}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold tracking-[0.03em] uppercase touch-manipulation transition-colors sm:text-sm ${
            mode === "track"
              ? "bg-[#f94137] text-white"
              : "text-[#e8d9c8]/65 hover:text-[#e8d9c8]"
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          Track Order
        </button>
      </div>

      {/* TRACK ORDER PANEL */}
      {mode === "track" && (
        <div className="rounded-3xl border border-[#e8d9c8]/12 bg-[#0b0d13] p-5 sm:p-8">
          <form
            onSubmit={handleTrackSubmit}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="track_student_id"
                className="mb-1.5 block text-[11px] font-bold tracking-[0.08em] text-[#e8d9c8]/65 uppercase"
              >
                Student ID
              </label>
              <input
                id="track_student_id"
                type="text"
                inputMode="numeric"
                required
                placeholder="e.g. 231201"
                value={trackQuery}
                onChange={(e) => setTrackQuery(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] px-4 text-base font-bold text-white placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
              />
            </div>
            <SlotButton
              type="submit"
              disabled={tracking}
              label={tracking ? "Checking..." : "Track Order"}
              variant="crimson"
              className="min-h-[48px] w-full sm:w-auto"
            />
          </form>

          {trackError && (
            <p className="mt-4 rounded-xl border border-[#f94137]/40 bg-[#f94137]/10 px-4 py-3 text-xs font-semibold text-[#f94137]">
              {trackError}
            </p>
          )}

          {trackedOrders !== null && trackedOrders.length === 0 && (
            <div className="mt-5 rounded-2xl border border-[#e8d9c8]/10 bg-[#050609] p-6 text-center">
              <p className="text-sm font-bold text-[#e8d9c8]">
                No orders found for Student ID &ldquo;{trackQuery}&rdquo;.
              </p>
            </div>
          )}

          {trackedOrders && trackedOrders.length > 0 && (
            <div className="mt-6 space-y-5">
              {trackedOrders.map((ord) => {
                const meta = STATUS_META[ord.status] ?? STATUS_META.pending;
                const unlocked = unlockedSlips[ord.order_code];
                const uErr = unlockErrors[ord.order_code];

                return (
                  <div
                    key={ord.order_code}
                    className="rounded-2xl border border-[#e8d9c8]/12 bg-[#050609] p-5 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-3 border-b border-[#e8d9c8]/10 pb-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-[11px] font-bold text-[#e8d9c8]/50 uppercase">
                          Order ID
                        </p>
                        <h3 className="mt-0.5 text-2xl font-extrabold text-white">
                          {ord.order_code}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#e8d9c8]/60">
                          ID {ord.student_id} · Batch {ord.batch}
                        </p>
                      </div>

                      <span
                        className={`inline-flex self-start items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase sm:self-auto ${
                          meta.isConfirmed
                            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                            : "border border-[#f94137]/40 bg-[#f94137]/15 text-[#f94137]"
                        }`}
                      >
                        {meta.isConfirmed && <Check className="h-3.5 w-3.5" />}
                        {meta.badge}
                      </span>
                    </div>

                    <div className="my-4">
                      <div className="grid grid-cols-4 gap-2">
                        {TRACK_STEPS.map((label, idx) => {
                          const done = idx + 1 <= meta.step;
                          return (
                            <div key={label}>
                              <div
                                className={`h-1.5 w-full rounded-full ${
                                  done
                                    ? meta.isConfirmed
                                      ? "bg-emerald-500"
                                      : "bg-[#f94137]"
                                    : "bg-[#e8d9c8]/15"
                                }`}
                              />
                              <p
                                className={`mt-1.5 text-[10px] font-bold uppercase ${
                                  done ? "text-white" : "text-[#e8d9c8]/35"
                                }`}
                              >
                                {label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                      <p className="mt-2.5 text-xs text-[#e8d9c8]/75">
                        {meta.hint}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-y border-[#e8d9c8]/10 py-3.5 text-xs sm:grid-cols-4 sm:text-sm">
                      <div>
                        <p className="text-[11px] text-[#e8d9c8]/50 uppercase">
                          Items ({ord.quantity})
                        </p>
                        <p className="mt-0.5 font-bold text-white">
                          {ord.size}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#e8d9c8]/50 uppercase">
                          Delivery
                        </p>
                        <p className="mt-0.5 font-bold text-white">
                          {getDeliveryLabel(ord.delivery_method, true)}
                          {ord.delivery_fee > 0
                            ? ` (+৳${ord.delivery_fee})`
                            : " (Free)"}
                        </p>
                        {ord.delivery_method !== "campus_pickup" &&
                          ord.delivery_district && (
                            <p className="text-[11px] text-[#e8d9c8]/60">
                              {ord.delivery_district}
                            </p>
                          )}
                      </div>
                      <div>
                        <p className="text-[11px] text-[#e8d9c8]/50 uppercase">
                          Paid
                        </p>
                        <p className="mt-0.5 font-bold text-[#f94137]">
                          {formatMoneyOrTBA(ord.paid_amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#e8d9c8]/50 uppercase">
                          Due
                        </p>
                        <p className="mt-0.5 font-bold text-white">
                          {ord.due_amount <= 0
                            ? "৳0 (Fully Paid)"
                            : formatMoneyOrTBA(ord.due_amount)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() =>
                            downloadPaymentSlip({
                              ...unlocked,
                              status: ord.status,
                              paid_amount: ord.paid_amount,
                              due_amount: ord.due_amount,
                            })
                          }
                          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#f94137] px-5 py-2 text-xs font-bold text-white touch-manipulation transition-colors hover:bg-[#e13229] sm:w-auto"
                        >
                          <Download className="h-4 w-4" />
                          Download Invoice
                        </button>
                      ) : (
                        <div className="rounded-xl border border-[#e8d9c8]/12 bg-white/[0.02] p-4">
                          <div className="flex items-center gap-2 text-[11px] font-bold text-[#e8d9c8]/75 uppercase">
                            <Lock className="h-3.5 w-3.5 text-[#f94137]" />
                            Enter Transaction ID to Download Invoice
                          </div>
                          <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                            <input
                              type="text"
                              autoCapitalize="characters"
                              placeholder="Your TrxID (bKash / Rocket / Nagad)"
                              value={trxInputs[ord.order_code] ?? ""}
                              onChange={(e) =>
                                setTrxInputs((prev) => ({
                                  ...prev,
                                  [ord.order_code]: e.target.value,
                                }))
                              }
                              className="min-h-[44px] flex-1 rounded-xl border border-[#e8d9c8]/15 bg-[#050609] px-3.5 text-base font-bold text-white uppercase placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137] sm:text-sm"
                            />
                            <button
                              type="button"
                              disabled={unlockingCode === ord.order_code}
                              onClick={() => handleUnlockSlip(ord.order_code)}
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#f94137] px-5 text-xs font-bold text-white touch-manipulation transition-colors hover:bg-[#e13229] disabled:opacity-50"
                            >
                              <Download className="h-3.5 w-3.5" />
                              {unlockingCode === ord.order_code
                                ? "Checking..."
                                : "Unlock Invoice"}
                            </button>
                          </div>
                          {uErr && (
                            <p className="mt-2 text-xs font-semibold text-[#f94137]">
                              {uErr}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CONFIRMATION & INVOICE DOWNLOAD */}
      {mode === "order" && confirmedOrder && (
        <div className="rounded-3xl border border-[#e8d9c8]/15 bg-[#0b0d13] p-6 text-[#e8d9c8] sm:p-10">
          <div className="mx-auto max-w-xl text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#f94137] text-white">
              <Check className="h-6 w-6" />
            </span>
            <p className="mt-4 text-xs font-bold tracking-[0.1em] text-[#f94137] uppercase">
              Order Submitted · Pending Verification
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              <h3 className="text-3xl font-extrabold tracking-[-0.05em] text-white sm:text-5xl">
                {confirmedOrder.order_code}
              </h3>
              <button
                type="button"
                onClick={() =>
                  copyText(confirmedOrder.order_code, setCopiedOrderId)
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#e8d9c8]/20 bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-[#e8d9c8] touch-manipulation hover:border-[#f94137]"
              >
                {copiedOrderId ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#f94137]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy ID
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 text-sm text-[#e8d9c8]/75">
              Download your invoice below. Track confirmation anytime using
              Student ID{" "}
              <span className="font-bold text-white">
                {confirmedOrder.student_id}
              </span>
              .
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-[#e8d9c8]/12 bg-[#050609] p-4 text-left text-sm sm:grid-cols-4">
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] text-[#e8d9c8]/50 uppercase">
                  Items ({confirmedOrder.quantity})
                </p>
                <p className="mt-0.5 text-xs font-bold text-white">
                  {confirmedOrder.size}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#e8d9c8]/65">
                  {getDeliveryLabel(confirmedOrder.delivery_method, true)}
                  {confirmedOrder.delivery_fee > 0
                    ? ` (+৳${confirmedOrder.delivery_fee})`
                    : " (Free)"}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#e8d9c8]/50 uppercase">Total</p>
                <p className="mt-0.5 font-bold text-white">
                  {formatMoneyOrTBA(confirmedOrder.total_amount)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#e8d9c8]/50 uppercase">Paid</p>
                <p className="mt-0.5 font-bold text-[#f94137]">
                  {formatMoneyOrTBA(confirmedOrder.paid_amount)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#e8d9c8]/50 uppercase">Due</p>
                <p className="mt-0.5 font-bold text-white">
                  {confirmedOrder.due_amount <= 0
                    ? "৳0 (Fully Paid)"
                    : formatMoneyOrTBA(confirmedOrder.due_amount)}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => downloadPaymentSlip(confirmedOrder)}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#f94137] px-7 py-3 text-sm font-bold text-white touch-manipulation transition-colors hover:bg-[#e13229] sm:w-auto"
              >
                <Download className="h-4 w-4" />
                Download Invoice
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("track");
                  setTrackQuery(confirmedOrder.student_id);
                  runTrackLookup(confirmedOrder.student_id);
                }}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-[#e8d9c8]/20 px-6 py-3 text-sm font-bold text-[#e8d9c8] touch-manipulation transition-colors hover:border-[#f94137] hover:text-[#f94137] sm:w-auto"
              >
                <Search className="h-4 w-4" />
                Track Status
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                setTransactionId("");
              }}
              className="mt-5 text-xs font-semibold text-[#e8d9c8]/50 underline hover:text-[#e8d9c8]"
            >
              Place another order
            </button>
          </div>
        </div>
      )}

      {/* ULTRA-SIMPLE 3-PART ORDER FORM */}
      {mode === "order" && !confirmedOrder && (
        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-3xl border border-[#e8d9c8]/12 bg-[#0b0d13] p-5 sm:p-8"
        >
          {/* PART 1: Your Hoodies (independent Size + Zipper per hoodie) */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-[0.08em] text-[#f94137] uppercase">
                1. Choose Your Hoodie{items.length > 1 ? "s" : ""}
              </p>
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="inline-flex min-h-[32px] items-center gap-1.5 text-xs font-semibold text-[#e8d9c8]/80 touch-manipulation hover:text-[#f94137]"
              >
                <Ruler className="h-3.5 w-3.5 text-[#f94137]" />
                Size Guide
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item, idx) => {
                const isPreviewOpen = enlargedPreviewIdx === idx;
                const lineSubtotal = item.price * item.quantity;
                const activeEditionMeta =
                  HOODIE_EDITIONS.find((ed) => ed.id === item.edition) ??
                  HOODIE_EDITIONS[0];

                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#e8d9c8]/12 bg-[#050609] p-3.5 sm:p-5"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">
                          Selection #{idx + 1} ·{" "}
                          <span className="text-[#f94137]">
                            ৳{lineSubtotal.toLocaleString()}
                          </span>
                        </span>
                        <span className="text-[11px] font-medium text-[#e8d9c8]/55">
                          ({item.quantity} &times; ৳{item.price})
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setEnlargedPreviewIdx(isPreviewOpen ? null : idx)
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#e8d9c8]/75 touch-manipulation hover:text-[#f94137]"
                        >
                          <ZoomIn className="h-3.5 w-3.5 text-[#f94137]" />
                          {isPreviewOpen ? "Hide Large View" : "View Bigger"}
                        </button>

                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeHoodie(idx)}
                            aria-label={`Remove Selection ${idx + 1}`}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#e8d9c8]/55 touch-manipulation hover:text-[#f94137]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 3 Visual Edition Cards with Photos */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      {HOODIE_EDITIONS.map((ed) => {
                        const selected = item.edition === ed.id;
                        return (
                          <button
                            key={ed.id}
                            type="button"
                            onClick={() => updateItemEdition(idx, ed.id)}
                            className={`group relative flex flex-col overflow-hidden rounded-xl border text-left touch-manipulation transition-all ${
                              selected
                                ? "border-[#f94137] bg-[#f94137]/12 ring-1 ring-[#f94137]"
                                : "border-[#e8d9c8]/15 bg-[#0b0d13] hover:border-[#e8d9c8]/40"
                            }`}
                          >
                            <div className="relative aspect-square w-full overflow-hidden bg-[#11131a]">
                              <img
                                src={EDITION_IMAGES[ed.id]}
                                alt={ed.label}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              {selected && (
                                <span className="absolute top-1.5 right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#f94137] text-white shadow">
                                  <Check className="h-3 w-3" />
                                </span>
                              )}
                            </div>

                            <div className="flex flex-1 flex-col justify-between p-2 sm:p-2.5">
                              <span className="text-[11px] leading-tight font-extrabold text-white sm:text-xs">
                                <span className="sm:hidden">{ed.shortLabel}</span>
                                <span className="hidden sm:inline">{ed.label}</span>
                              </span>
                              <div className="mt-1 flex items-center justify-between gap-1">
                                <span className="hidden text-[10px] font-semibold text-[#e8d9c8]/55 sm:inline">
                                  {ed.cutLabel}
                                </span>
                                <span
                                  className={`text-xs font-extrabold ${
                                    selected
                                      ? "text-[#f94137]"
                                      : "text-[#e8d9c8]"
                                  }`}
                                >
                                  ৳{ed.price}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Optional Expanded Poster Preview */}
                    {isPreviewOpen && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-[#e8d9c8]/15 bg-[#0b0d13] p-3">
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="font-bold text-white">
                            {activeEditionMeta.label} · ৳
                            {activeEditionMeta.price}
                          </span>
                          <span className="text-[11px] text-[#e8d9c8]/65">
                            {activeEditionMeta.subtitle}
                          </span>
                        </div>
                        <img
                          src={EDITION_IMAGES[item.edition]}
                          alt={activeEditionMeta.label}
                          className="mx-auto max-h-[340px] w-auto rounded-lg object-contain"
                        />
                      </div>
                    )}

                    {/* Easy Size & Quantity Dropdowns */}
                    <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`hoodie_size_${idx}`}
                          className="mb-1.5 block text-[11px] font-bold tracking-[0.04em] text-[#e8d9c8]/75 uppercase"
                        >
                          Size
                        </label>
                        <select
                          id={`hoodie_size_${idx}`}
                          value={item.size}
                          onChange={(e) =>
                            updateItemSize(idx, e.target.value as HoodieSize)
                          }
                          className="min-h-[46px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#0b0d13] px-3.5 text-sm font-bold text-white outline-none [color-scheme:dark] focus:border-[#f94137]"
                        >
                          {SIZE_OPTIONS.map((opt) => (
                            <option key={opt.size} value={opt.size}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`hoodie_qty_${idx}`}
                          className="mb-1.5 block text-[11px] font-bold tracking-[0.04em] text-[#e8d9c8]/75 uppercase"
                        >
                          Quantity
                        </label>
                        <select
                          id={`hoodie_qty_${idx}`}
                          value={item.quantity}
                          onChange={(e) =>
                            updateItemQuantity(idx, Number(e.target.value))
                          }
                          className="min-h-[46px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#0b0d13] px-3.5 text-sm font-bold text-white outline-none [color-scheme:dark] focus:border-[#f94137]"
                        >
                          {QTY_OPTIONS.map((q) => (
                            <option key={q} value={q}>
                              {q} {q === 1 ? "Hoodie" : "Hoodies"} (৳
                              {(q * item.price).toLocaleString()})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={addHoodie}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-dashed border-[#e8d9c8]/30 px-4 text-xs font-bold text-[#e8d9c8] touch-manipulation transition-colors hover:border-[#f94137] hover:text-[#f94137]"
              >
                <Plus className="h-4 w-4" />
                Add Another Style / Size
              </button>

              <p className="text-xs font-bold text-[#e8d9c8]">
                Hoodies ({totalQty} {totalQty === 1 ? "pc" : "pcs"}):{" "}
                <span className="text-base text-[#f94137]">
                  ৳{hoodiesSubtotal.toLocaleString()}
                </span>
              </p>
            </div>
          </div>

          {/* PART 2: Delivery Method (KU Campus Pickup Free vs Steadfast Courier) */}
          <div className="space-y-3.5 border-t border-[#e8d9c8]/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-bold tracking-[0.08em] text-[#f94137] uppercase">
                <Truck className="h-3.5 w-3.5" />
                2. Delivery Method
              </p>
              <span className="text-xs font-semibold text-[#e8d9c8]/65">
                {deliveryFee > 0
                  ? `Steadfast Charge: +৳${deliveryFee}`
                  : "No Extra Charge (৳0)"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {DELIVERY_OPTIONS.map((opt) => {
                const active = deliveryMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryMethod(opt.id)}
                    className={`flex min-h-[76px] flex-col justify-between rounded-2xl border p-3.5 text-left touch-manipulation transition-all ${
                      active
                        ? "border-[#f94137] bg-[#f94137]/12"
                        : "border-[#e8d9c8]/15 bg-[#050609] hover:border-[#e8d9c8]/35"
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <span className="text-xs font-extrabold text-white">
                        {opt.title}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          opt.fee === 0
                            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                            : active
                            ? "bg-[#f94137] text-white"
                            : "border border-[#e8d9c8]/20 text-[#e8d9c8]"
                        }`}
                      >
                        {opt.fee === 0 ? "Free · ৳0" : `+৳${opt.fee}`}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] font-medium text-[#e8d9c8]/65">
                      {opt.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {isSteadfast && (
              <div className="grid grid-cols-1 gap-3.5 rounded-2xl border border-[#e8d9c8]/12 bg-[#050609] p-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="delivery_district"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#e8d9c8]/80"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#f94137]" />
                    {deliveryMethod === "steadfast_inside_khulna"
                      ? "Area / Thana (Khulna)"
                      : "District (Outside Khulna)"}
                  </label>

                  {deliveryMethod === "steadfast_inside_khulna" ? (
                    <input
                      id="delivery_district"
                      type="text"
                      required
                      placeholder="e.g. Sonadanga, Nirala, Gollamari"
                      value={khulnaArea}
                      onChange={(e) => setKhulnaArea(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#0b0d13] px-3.5 text-sm font-medium text-white placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
                    />
                  ) : (
                    <select
                      id="delivery_district"
                      required
                      value={outsideDistrict}
                      onChange={(e) => setOutsideDistrict(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#0b0d13] px-3.5 text-sm font-medium text-white outline-none [color-scheme:dark] focus:border-[#f94137]"
                    >
                      <option value="" disabled>
                        Select your district...
                      </option>
                      {OUTSIDE_KHULNA_DISTRICTS.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="sm:col-span-7">
                  <label
                    htmlFor="delivery_address"
                    className="mb-1.5 block text-xs font-semibold text-[#e8d9c8]/80"
                  >
                    Full Delivery Address (Steadfast Courier)
                  </label>
                  <input
                    id="delivery_address"
                    type="text"
                    required
                    placeholder="House / Mess / Hall, Road, Thana & nearby landmark"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#0b0d13] px-3.5 text-sm font-medium text-white placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
                  />
                </div>

                <p className="text-[11px] font-medium text-[#e8d9c8]/60 sm:col-span-12">
                  Dispatched from Khulna University via{" "}
                  <span className="font-bold text-white">Steadfast Courier</span>
                  . Parcel updates and calls go to your WhatsApp / contact
                  number.
                </p>
              </div>
            )}
          </div>

          {/* PART 3: Your Info */}
          <div className="space-y-4 border-t border-[#e8d9c8]/10 pt-6">
            <p className="text-xs font-bold tracking-[0.08em] text-[#f94137] uppercase">
              3. Your Details
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="customer_name"
                  className="mb-1.5 block text-xs font-semibold text-[#e8d9c8]/75"
                >
                  Name
                </label>
                <input
                  id="customer_name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Your full name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] px-4 text-base font-medium text-white placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
                />
              </div>

              <div>
                <label
                  htmlFor="student_id"
                  className="mb-1.5 block text-xs font-semibold text-[#e8d9c8]/75"
                >
                  Student ID
                </label>
                <input
                  id="student_id"
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder="231246 / 001219"
                  value={studentId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setStudentId(val);
                    const digits = val.replace(/\D/g, "");
                    if (digits.length >= 2) {
                      const candidate = `'${digits.slice(0, 2)}`;
                      if (BATCH_OPTIONS.includes(candidate)) {
                        setBatch(candidate);
                      }
                    }
                  }}
                  className="min-h-[48px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] px-4 text-base font-medium text-white placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="whatsapp_no"
                    className="mb-1.5 block text-xs font-semibold text-[#e8d9c8]/75"
                  >
                    WhatsApp No
                  </label>
                  <input
                    id="whatsapp_no"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    placeholder="01XXXXXXXXX"
                    value={whatsappNo}
                    onChange={(e) => setWhatsappNo(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] px-4 text-base font-medium text-white placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bkash_no"
                    className="mb-1.5 block text-xs font-semibold text-[#e8d9c8]/75"
                  >
                    Sender No (bKash / Rocket / Nagad)
                  </label>
                  <input
                    id="bkash_no"
                    type="tel"
                    inputMode="tel"
                    required
                    placeholder="01XXXXXXXXX"
                    value={bkashNo}
                    onChange={(e) => setBkashNo(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] px-4 text-base font-medium text-white placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
                  />
                </div>
              </div>

              <BatchWheelPicker value={batch} onChange={setBatch} />
            </div>
          </div>

          {/* PART 4: Payment & TrxID */}
          <div className="space-y-4 border-t border-[#e8d9c8]/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold tracking-[0.08em] text-[#f94137] uppercase">
                4. Payment ({PRICING.paymentChannels}) &amp; TrxID
              </p>
              <p className="text-xs font-semibold text-[#e8d9c8]/75">
                Hoodies ৳{hoodiesSubtotal.toLocaleString()}
                {deliveryFee > 0
                  ? ` + Delivery ৳${deliveryFee} = `
                  : " + Pickup ৳0 = "}
                <span className="font-extrabold text-white">
                  ৳{totalAmount.toLocaleString()}
                </span>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="grid grid-cols-2 gap-2.5 sm:col-span-6">
                <button
                  type="button"
                  onClick={() => setPaymentType("full")}
                  className={`flex min-h-[62px] flex-col justify-center rounded-xl border px-3.5 py-2 text-left touch-manipulation transition-all ${
                    paymentType === "full"
                      ? "border-[#f94137] bg-[#f94137]/12"
                      : "border-[#e8d9c8]/15 bg-[#050609]"
                  }`}
                >
                  <span className="text-[11px] font-bold text-[#e8d9c8]/70">
                    Full Payment
                  </span>
                  <span className="text-base font-extrabold text-white">
                    {formatMoneyOrTBA(totalAmount)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentType("preorder")}
                  className={`flex min-h-[62px] flex-col justify-center rounded-xl border px-3.5 py-2 text-left touch-manipulation transition-all ${
                    paymentType === "preorder"
                      ? "border-[#f94137] bg-[#f94137]/12"
                      : "border-[#e8d9c8]/15 bg-[#050609]"
                  }`}
                >
                  <span className="text-[11px] font-bold text-[#e8d9c8]/70">
                    Pre-Order (৳{PRICING.preorderAdvance}/pc)
                  </span>
                  <span className="text-base font-extrabold text-[#f94137]">
                    {formatMoneyOrTBA(totalQty * PRICING.preorderAdvance)}
                  </span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#f94137]/35 bg-[#f94137]/[0.07] px-4 py-3 sm:col-span-6">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.06em] text-[#f94137] uppercase">
                    Send Money {formatMoneyOrTBA(paidAmount)} ({PRICING.paymentChannels})
                  </p>
                  <p className="text-base font-extrabold text-white">
                    {PAYMENT_RECEIVER}
                  </p>
                  {dueAmount > 0 && (
                    <p className="text-[10px] font-semibold text-[#e8d9c8]/65">
                      Remaining ৳{dueAmount.toLocaleString()} due
                      {deliveryFee > 0
                        ? ` (incl. ৳${deliveryFee} delivery)`
                        : " on collect"}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => copyText(PAYMENT_RECEIVER, setCopiedBkash)}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#e8d9c8]/20 bg-[#050609] px-3 text-xs font-bold text-[#e8d9c8] touch-manipulation hover:border-[#f94137] hover:text-[#f94137]"
                >
                  {copiedBkash ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#f94137]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Mandatory Send Money Only Payment Instruction */}
            <div className="flex items-start gap-3 rounded-xl border border-[#f94137]/50 bg-[#f94137]/12 px-4 py-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#f94137]" />
              <div className="space-y-0.5">
                <p className="text-xs font-extrabold tracking-[0.06em] text-[#f94137] uppercase">
                  Send Money Only
                </p>
                <p className="text-xs leading-relaxed font-semibold text-[#e8d9c8]">
                  Use &ldquo;Send Money&rdquo; only on bKash, Rocket, or Nagad.
                  Your order will not be confirmed under any circumstances
                  without completing Send Money first.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="transaction_id"
                className="mb-1.5 block text-xs font-semibold text-[#e8d9c8]/75"
              >
                Transaction ID (TrxID)
              </label>
              <input
                id="transaction_id"
                type="text"
                autoCapitalize="characters"
                required
                placeholder="e.g. BL94X7K2M1"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] px-4 text-base font-bold tracking-wider text-white uppercase placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-[#f94137]/40 bg-[#f94137]/10 px-4 py-3 text-xs font-semibold text-[#f94137]">
              {errorMsg}
            </p>
          )}

          {/* Submit */}
          <SlotButton
            type="submit"
            disabled={submitting}
            label={
              submitting
                ? "Submitting..."
                : `Confirm Order & Get Invoice · ${formatMoneyOrTBA(paidAmount)}`
            }
            variant="crimson"
            className="min-h-[54px] w-full"
          />
        </form>
      )}
    </div>
  );
}
