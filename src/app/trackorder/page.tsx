"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Lock,
  LogOut,
  MessageCircle,
  PackageCheck,
  RefreshCw,
  Search,
  Settings2,
  Trash2,
  Truck,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { downloadPaymentSlip } from "@/lib/paymentSlip";
import { getDeliveryLabel } from "@/lib/pricing";
import { OrderRecord, OrderStatus, supabase } from "@/lib/supabase";

const SESSION_KEY = "ku_math_admin_pass";
const COLLECT_TPL_KEY = "ku_math_wa_collect_tpl";
const DELIVERED_TPL_KEY = "ku_math_wa_delivered_tpl";

const DEFAULT_COLLECT_TPL =
  "Assalamu Alaikum {name}, apnar hoodie ti eshe geche ({order_id}, {items}). Kindly amake knock diye collect kore nin. {payment_note}";

const DEFAULT_DELIVERED_TPL =
  "Assalamu Alaikum {name}, apnar hoodie order ({order_id}, {items}) delivered hoye geche. Thank you!";

function formatWaNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return "88" + digits;
  return "880" + digits;
}

function fillTemplate(tpl: string, order: OrderRecord): string {
  const paymentNote =
    order.due_amount > 0
      ? `${order.due_amount} tk baki ache.`
      : "Fully paid.";

  return tpl
    .replaceAll("{name}", order.customer_name)
    .replaceAll("{order_id}", order.order_code)
    .replaceAll("{student_id}", order.student_id)
    .replaceAll("{batch}", order.batch)
    .replaceAll("{items}", order.size)
    .replaceAll("{total}", String(order.total_amount))
    .replaceAll("{paid}", String(order.paid_amount))
    .replaceAll("{due}", String(order.due_amount))
    .replaceAll("{payment_note}", paymentNote);
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "border-[#f94137]/40 bg-[#f94137]/15 text-[#f94137]",
  confirmed: "border-sky-500/40 bg-sky-500/15 text-sky-400",
  printing: "border-amber-500/40 bg-amber-500/15 text-amber-400",
  ready: "border-violet-500/40 bg-violet-500/15 text-violet-300",
  delivered: "border-emerald-500/40 bg-emerald-500/15 text-emerald-400",
};

export default function TrackOrderAdminPage() {
  const [passcodeInput, setPasscodeInput] = useState("");
  const [activePasscode, setActivePasscode] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedSteadfastId, setCopiedSteadfastId] = useState<string | null>(
    null
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    | "all"
    | "pending"
    | "confirmed"
    | "ready"
    | "delivered"
    | "due"
    | "steadfast"
  >("all");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastSynced, setLastSynced] = useState<string>("");

  const [showTemplates, setShowTemplates] = useState(false);
  const [collectTpl, setCollectTpl] = useState(DEFAULT_COLLECT_TPL);
  const [deliveredTpl, setDeliveredTpl] = useState(DEFAULT_DELIVERED_TPL);

  const fetchOrders = useCallback(async (pass: string, silent = false) => {
    if (!silent) setLoading(true);
    setAuthError(null);
    try {
      const { data, error } = await supabase.rpc("admin_list_orders", {
        p_passcode: pass,
      });

      if (error) {
        setAuthError("Wrong password. Access denied.");
        setActivePasscode(null);
        sessionStorage.removeItem(SESSION_KEY);
        return false;
      }

      setOrders((data as OrderRecord[]) ?? []);
      setActivePasscode(pass);
      sessionStorage.setItem(SESSION_KEY, pass);
      setLastSynced(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      return true;
    } catch {
      setAuthError("Network error while connecting to Supabase.");
      return false;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Load saved templates & session passcode on mount
  useEffect(() => {
    const savedCollect = localStorage.getItem(COLLECT_TPL_KEY);
    const savedDelivered = localStorage.getItem(DELIVERED_TPL_KEY);
    if (savedCollect) setCollectTpl(savedCollect);
    if (savedDelivered) setDeliveredTpl(savedDelivered);

    const savedPass = sessionStorage.getItem(SESSION_KEY);
    if (savedPass) {
      fetchOrders(savedPass);
    }
  }, [fetchOrders]);

  // Optional auto-refresh every 60s when toggled ON (pauses when tab hidden to save egress)
  useEffect(() => {
    if (!activePasscode || !autoRefresh) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchOrders(activePasscode, true);
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [activePasscode, autoRefresh, fetchOrders]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim()) return;
    await fetchOrders(passcodeInput.trim());
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setActivePasscode(null);
    setPasscodeInput("");
    setOrders([]);
  };

  const updateOrder = async (
    order: OrderRecord,
    updates: { status?: OrderStatus; paid_amount?: number }
  ) => {
    if (!activePasscode || !order.id) return;
    setUpdatingId(order.id);
    try {
      const { data, error } = await supabase.rpc("admin_update_order", {
        p_passcode: activePasscode,
        p_order_id: order.id,
        p_status: updates.status ?? null,
        p_paid_amount: updates.paid_amount ?? null,
      });

      if (!error && data) {
        const updated = data as OrderRecord;
        setOrders((prev) =>
          prev.map((row) => (row.id === updated.id ? updated : row))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteOrder = async (order: OrderRecord) => {
    if (!activePasscode || !order.id) return;
    setUpdatingId(order.id);
    try {
      const { error } = await supabase.rpc("admin_delete_order", {
        p_passcode: activePasscode,
        p_order_id: order.id,
      });
      if (!error) {
        setOrders((prev) => prev.filter((row) => row.id !== order.id));
        setConfirmDeleteId(null);
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const saveTemplates = (nextCollect: string, nextDelivered: string) => {
    setCollectTpl(nextCollect);
    setDeliveredTpl(nextDelivered);
    localStorage.setItem(COLLECT_TPL_KEY, nextCollect);
    localStorage.setItem(DELIVERED_TPL_KEY, nextDelivered);
  };

  const stats = useMemo(() => {
    const totalHoodies = orders.reduce((s, o) => s + o.quantity, 0);
    const totalCollected = orders.reduce((s, o) => s + o.paid_amount, 0);
    const totalDue = orders.reduce((s, o) => s + o.due_amount, 0);
    const deliveredCount = orders.filter(
      (o) => o.status === "delivered"
    ).length;
    return { totalHoodies, totalCollected, totalDue, deliveredCount };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter === "due" && o.due_amount <= 0) return false;
      if (
        filter === "steadfast" &&
        (!o.delivery_method || o.delivery_method === "campus_pickup")
      ) {
        return false;
      }
      if (
        filter !== "all" &&
        filter !== "due" &&
        filter !== "steadfast" &&
        o.status !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        o.order_code.toLowerCase().includes(q) ||
        o.student_id.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.transaction_id.toLowerCase().includes(q) ||
        o.batch.toLowerCase().includes(q) ||
        o.whatsapp_no.toLowerCase().includes(q) ||
        (o.delivery_district ?? "").toLowerCase().includes(q) ||
        (o.delivery_address ?? "").toLowerCase().includes(q)
      );
    });
  }, [orders, search, filter]);

  const copySteadfastDetails = async (order: OrderRecord) => {
    const text = [
      `Order: ${order.order_code}`,
      `Name: ${order.customer_name}`,
      `Phone: ${order.whatsapp_no}`,
      `District: ${order.delivery_district}`,
      `Address: ${order.delivery_address}`,
      `COD Due: BDT ${order.due_amount}`,
      `Items: ${order.size}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSteadfastId(order.id ?? order.order_code);
      setTimeout(() => setCopiedSteadfastId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  // LOCKED GATE
  if (!activePasscode) {
    return (
      <div className="flex min-h-[100svh] flex-col items-center justify-center bg-[#050609] px-4 text-[#e8d9c8]">
        <div className="w-full max-w-md rounded-3xl border border-[#e8d9c8]/15 bg-[#0b0d13] p-6 sm:p-9">
          <div className="flex items-center justify-between border-b border-[#e8d9c8]/10 pb-5">
            <BrandMark />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f94137]/40 bg-[#f94137]/10 px-3 py-1 text-[10px] font-bold tracking-[0.08em] text-[#f94137] uppercase">
              <Lock className="h-3 w-3" />
              Admin Gate
            </span>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold tracking-[-0.04em] text-white">
            Order Control Panel
          </h1>
          <p className="mt-1.5 text-xs text-[#e8d9c8]/65">
            Enter coordinator password to manage orders, track due amounts, mark
            deliveries, and message buyers on WhatsApp.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin_pass"
                className="mb-1.5 block text-xs font-semibold text-[#e8d9c8]/75"
              >
                Password
              </label>
              <input
                id="admin_pass"
                type="password"
                required
                autoFocus
                placeholder="Enter password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] px-4 text-base font-bold text-white placeholder-[#e8d9c8]/30 outline-none focus:border-[#f94137]"
              />
            </div>

            {authError && (
              <p className="rounded-xl border border-[#f94137]/40 bg-[#f94137]/10 px-3.5 py-2.5 text-xs font-semibold text-[#f94137]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-[50px] w-full rounded-full bg-[#f94137] text-sm font-bold text-white touch-manipulation transition-colors hover:bg-[#e13229] disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Unlock /trackorder"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-[#e8d9c8]/55 underline hover:text-[#e8d9c8]"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // UNLOCKED COORDINATOR DASHBOARD
  return (
    <div className="min-h-screen bg-[#050609] pb-16 text-[#e8d9c8]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#e8d9c8]/10 bg-[#050609]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <Link href="/">
              <BrandMark />
            </Link>
            <span className="hidden rounded-full border border-[#f94137]/35 bg-[#f94137]/10 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.08em] text-[#f94137] uppercase sm:inline-block">
              /trackorder Live
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRefresh((a) => !a)}
              className={`hidden min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-xs font-bold sm:inline-flex ${
                autoRefresh
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                  : "border-[#e8d9c8]/15 text-[#e8d9c8]/60"
              }`}
            >
              Live {autoRefresh ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => fetchOrders(activePasscode)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#e8d9c8]/20 bg-white/[0.04] px-3.5 text-xs font-bold text-[#e8d9c8] touch-manipulation hover:border-[#f94137] hover:text-[#f94137]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Lock dashboard"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#e8d9c8]/20 px-3 text-xs font-bold text-[#e8d9c8]/75 touch-manipulation hover:border-[#f94137] hover:text-[#f94137]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] space-y-6 px-4 pt-6 sm:px-8 sm:pt-8">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e8d9c8]/12 bg-[#0b0d13] p-4 sm:p-5">
            <p className="text-[11px] font-bold text-[#e8d9c8]/55 uppercase">
              Total Orders
            </p>
            <p className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              {orders.length}{" "}
              <span className="text-xs font-semibold text-[#e8d9c8]/55">
                ({stats.totalHoodies} hoodies)
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#e8d9c8]/12 bg-[#0b0d13] p-4 sm:p-5">
            <p className="text-[11px] font-bold text-[#e8d9c8]/55 uppercase">
              Collected
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-400 sm:text-3xl">
              ৳{stats.totalCollected.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-[#f94137]/30 bg-[#f94137]/[0.06] p-4 sm:p-5">
            <p className="text-[11px] font-bold text-[#f94137] uppercase">
              Total Due Remaining
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#f94137] sm:text-3xl">
              ৳{stats.totalDue.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e8d9c8]/12 bg-[#0b0d13] p-4 sm:p-5">
            <p className="text-[11px] font-bold text-[#e8d9c8]/55 uppercase">
              Delivered
            </p>
            <p className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              {stats.deliveredCount} / {orders.length}
            </p>
          </div>
        </div>

        {/* Search, Filters & Custom WhatsApp Template Editor */}
        <div className="space-y-3 rounded-2xl border border-[#e8d9c8]/12 bg-[#0b0d13] p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#e8d9c8]/40" />
              <input
                type="text"
                placeholder="Search Student ID, Name, Order ID, TrxID, Batch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] pr-4 pl-10 text-sm font-medium text-white placeholder-[#e8d9c8]/35 outline-none focus:border-[#f94137]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowTemplates((s) => !s)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#e8d9c8]/20 bg-[#050609] px-3.5 text-xs font-bold text-[#e8d9c8] touch-manipulation hover:border-[#f94137]"
              >
                <Settings2 className="h-3.5 w-3.5 text-[#f94137]" />
                WhatsApp Templates
              </button>
              {lastSynced && (
                <span className="text-[11px] text-[#e8d9c8]/45">
                  Synced {lastSynced}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", "All"],
                ["pending", "Pending"],
                ["confirmed", "Confirmed"],
                ["ready", "Ready"],
                ["delivered", "Delivered"],
                ["due", "Has Due"],
                ["steadfast", "Steadfast"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold touch-manipulation transition-colors ${
                  filter === key
                    ? "bg-[#f94137] text-white"
                    : "border border-[#e8d9c8]/15 bg-[#050609] text-[#e8d9c8]/70 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {showTemplates && (
            <div className="mt-3 grid grid-cols-1 gap-4 border-t border-[#e8d9c8]/10 pt-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#f94137] uppercase">
                  Collect Message Template
                </label>
                <textarea
                  rows={3}
                  value={collectTpl}
                  onChange={(e) => saveTemplates(e.target.value, deliveredTpl)}
                  className="w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] p-3 text-xs text-white outline-none focus:border-[#f94137]"
                />
                <p className="mt-1 text-[10px] text-[#e8d9c8]/50">
                  Tags: {"{name}"}, {"{order_id}"}, {"{items}"}, {"{due}"},{" "}
                  {"{payment_note}"}
                </p>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-emerald-400 uppercase">
                  Delivered Message Template
                </label>
                <textarea
                  rows={3}
                  value={deliveredTpl}
                  onChange={(e) => saveTemplates(collectTpl, e.target.value)}
                  className="w-full rounded-xl border border-[#e8d9c8]/15 bg-[#050609] p-3 text-xs text-white outline-none focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={() =>
                    saveTemplates(DEFAULT_COLLECT_TPL, DEFAULT_DELIVERED_TPL)
                  }
                  className="mt-1 text-[11px] font-semibold text-[#e8d9c8]/60 underline hover:text-white"
                >
                  Reset defaults
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#e8d9c8]/12 bg-[#0b0d13] p-10 text-center">
            <p className="text-sm font-bold text-[#e8d9c8]">
              No matching orders yet.
            </p>
            <p className="mt-1 text-xs text-[#e8d9c8]/55">
              New orders placed on the site appear here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const busy = updatingId === order.id;
              const waPhone = formatWaNumber(order.whatsapp_no);
              const collectWaHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
                fillTemplate(collectTpl, order)
              )}`;
              const deliveredWaHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
                fillTemplate(deliveredTpl, order)
              )}`;

              return (
                <div
                  key={order.id ?? order.order_code}
                  className="rounded-2xl border border-[#e8d9c8]/12 bg-[#0b0d13] p-4 sm:p-6"
                >
                  {/* Top Row: ID, Buyer, Due & Status */}
                  <div className="flex flex-col justify-between gap-3 border-b border-[#e8d9c8]/10 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-lg font-extrabold text-white sm:text-xl">
                          {order.order_code}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                            STATUS_STYLE[order.status] ?? STATUS_STYLE.pending
                          }`}
                        >
                          {order.status}
                        </span>
                        {order.due_amount > 0 ? (
                          <span className="rounded-full bg-[#f94137] px-2.5 py-0.5 text-[10px] font-extrabold text-white uppercase">
                            ৳{order.due_amount.toLocaleString()} Due
                          </span>
                        ) : (
                          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-400 uppercase">
                            Fully Paid
                          </span>
                        )}
                        {order.zipper_option === "purple_leon" ? (
                          <span className="rounded-full border border-purple-500/45 bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-purple-300 uppercase">
                            Purple Leon
                          </span>
                        ) : order.zipper_option === "with_zipper" ? (
                          <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-300 uppercase">
                            Red Zipper
                          </span>
                        ) : order.zipper_option === "mixed" ? (
                          <span className="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-cyan-300 uppercase">
                            Mixed Editions
                          </span>
                        ) : null}
                        {order.delivery_method &&
                        order.delivery_method !== "campus_pickup" ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-300 uppercase">
                            <Truck className="h-3 w-3" />
                            Steadfast (+৳{order.delivery_fee})
                          </span>
                        ) : (
                          <span className="rounded-full border border-[#e8d9c8]/20 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-bold text-[#e8d9c8]/70 uppercase">
                            Campus Pickup
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#e8d9c8]">
                        {order.customer_name}{" "}
                        <span className="font-normal text-[#e8d9c8]/60">
                          · ID {order.student_id} · Batch {order.batch}
                        </span>
                      </p>
                    </div>

                    <div className="text-left text-xs text-[#e8d9c8]/55 sm:text-right">
                      {order.created_at
                        ? new Date(order.created_at).toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </div>
                  </div>

                  {/* Order Info Grid */}
                  <div className="my-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-5 sm:text-sm">
                    <div className="col-span-2 sm:col-span-2">
                      <p className="text-[10px] font-bold text-[#e8d9c8]/45 uppercase">
                        Items ({order.quantity})
                      </p>
                      <p className="mt-0.5 font-bold text-white">
                        {order.size}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-[#e8d9c8]/45 uppercase">
                        Total / Paid / Due
                      </p>
                      <p className="mt-0.5 font-bold text-white">
                        ৳{order.total_amount} /{" "}
                        <span className="text-emerald-400">
                          ৳{order.paid_amount}
                        </span>{" "}
                        /{" "}
                        <span className="text-[#f94137]">
                          ৳{order.due_amount}
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-[#e8d9c8]/45 uppercase">
                        Sender / TrxID
                      </p>
                      <p className="mt-0.5 font-semibold text-[#e8d9c8]">
                        {order.bkash_no}
                        <span className="block text-xs font-extrabold text-white">
                          {order.transaction_id}
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-[#e8d9c8]/45 uppercase">
                        WhatsApp / Contact
                      </p>
                      <p className="mt-0.5 font-semibold text-[#e8d9c8]">
                        {order.whatsapp_no}
                      </p>
                    </div>
                  </div>

                  {/* Delivery Destination Box */}
                  <div className="mb-4 flex flex-col justify-between gap-2 rounded-xl border border-[#e8d9c8]/10 bg-[#050609] px-3.5 py-2.5 text-xs sm:flex-row sm:items-center">
                    <div>
                      <p className="text-[10px] font-bold text-[#e8d9c8]/45 uppercase">
                        Delivery Method &amp; Address
                      </p>
                      {order.delivery_method &&
                      order.delivery_method !== "campus_pickup" ? (
                        <p className="mt-0.5 font-semibold text-white">
                          <span className="text-amber-300">
                            {getDeliveryLabel(order.delivery_method, true)} (৳
                            {order.delivery_fee})
                          </span>
                          {" · "}
                          {order.delivery_district}
                          {order.delivery_address
                            ? `, ${order.delivery_address}`
                            : ""}
                        </p>
                      ) : (
                        <p className="mt-0.5 font-semibold text-[#e8d9c8]/80">
                          Campus Pickup (Khulna University · ৳0)
                        </p>
                      )}
                    </div>

                    {order.delivery_method &&
                      order.delivery_method !== "campus_pickup" && (
                        <button
                          type="button"
                          onClick={() => copySteadfastDetails(order)}
                          className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 text-[11px] font-bold text-amber-300 touch-manipulation hover:bg-amber-500 hover:text-[#050609]"
                        >
                          {copiedSteadfastId ===
                          (order.id ?? order.order_code) ? (
                            <>
                              <Check className="h-3 w-3" />
                              Copied Parcel Info
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy for Steadfast
                            </>
                          )}
                        </button>
                      )}
                  </div>

                  {/* Action Controls: Instant Status + Delivered + WhatsApp Custom Messages */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#e8d9c8]/10 pt-4">
                    {order.status === "pending" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          updateOrder(order, { status: "confirmed" })
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 text-xs font-bold text-sky-300 touch-manipulation hover:bg-sky-500 hover:text-white disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Confirm Payment
                      </button>
                    )}

                    {order.status !== "ready" &&
                      order.status !== "delivered" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            updateOrder(order, { status: "ready" })
                          }
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 text-xs font-bold text-violet-300 touch-manipulation hover:bg-violet-500 hover:text-white disabled:opacity-50"
                        >
                          <PackageCheck className="h-3.5 w-3.5" />
                          Mark Ready
                        </button>
                      )}

                    {order.due_amount > 0 && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          updateOrder(order, {
                            paid_amount: order.total_amount,
                          })
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 text-xs font-bold text-emerald-400 touch-manipulation hover:bg-emerald-600 hover:text-white disabled:opacity-50"
                      >
                        Mark Full Paid
                      </button>
                    )}

                    {order.status !== "delivered" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          updateOrder(order, {
                            status: "delivered",
                            paid_amount: order.total_amount,
                          })
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white touch-manipulation hover:bg-emerald-500 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Delivered
                      </button>
                    ) : (
                      <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Delivered
                      </span>
                    )}

                    {/* WhatsApp Collect Message */}
                    <a
                      href={collectWaHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#25D366]/45 bg-[#25D366]/15 px-3.5 text-xs font-bold text-[#4ade80] touch-manipulation hover:bg-[#25D366] hover:text-[#050609]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WA: Collect {order.due_amount > 0 ? `(৳${order.due_amount} Due)` : "(Paid)"}
                    </a>

                    {/* WhatsApp Delivered Message */}
                    <a
                      href={deliveredWaHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e8d9c8]/20 bg-white/[0.04] px-3.5 text-xs font-bold text-[#e8d9c8] touch-manipulation hover:border-[#25D366] hover:text-[#4ade80]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WA: Delivered
                    </a>

                    {/* Download Slip & 2-Step Protected Delete */}
                    <div className="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => downloadPaymentSlip(order)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e8d9c8]/15 px-3 text-xs font-bold text-[#e8d9c8]/75 touch-manipulation hover:border-[#f94137] hover:text-[#f94137]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Slip
                      </button>

                      {confirmDeleteId === order.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => deleteOrder(order)}
                            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[#f94137] px-3 text-xs font-bold text-white touch-manipulation hover:bg-[#d92f26] disabled:opacity-50"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex min-h-[40px] items-center rounded-xl border border-[#e8d9c8]/20 px-2.5 text-xs font-bold text-[#e8d9c8]/70 touch-manipulation hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmDeleteId(order.id ?? null)}
                          aria-label={`Delete order ${order.order_code}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#f94137]/25 bg-[#f94137]/[0.06] px-3 text-xs font-bold text-[#f94137] touch-manipulation hover:bg-[#f94137] hover:text-white disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
