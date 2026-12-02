"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Bike,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Layers,
  Search,
  Filter,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  BarChart3,
  RefreshCw,
  ShieldAlert,
  LogOut,
  ExternalLink,
  Eye,
  Calendar,
  Users,
  Phone,
  Mail,
  MapPin,
  Check,
  X,
  FileText,
  ShieldCheck,
  Trash2,
  Download,
  UserCheck,
} from "lucide-react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { useAdmin } from "@/context/AdminContext";
import { getFirebaseAdminClient } from "@/lib/firebase";
import AdminSignInPanel from "@/components/auth/AdminSignInPanel";
import AdminFloorMapPanel from "@/components/floor/AdminFloorMapPanel";
import AdminSalesExportBar from "@/components/admin/AdminSalesExportBar";
import { compileAdminSalesReport, downloadSalesExcel } from "@/lib/salesExport";
import {
  buildTableSlotLockId,
  getLocalIsoDate,
  getSanJoseTableDefinition,
  MENU_CATEGORIES,
  normalizeTimeSlotKey,
  SAN_JOSE_TABLES,
  STORE_INFO,
  type SalesBranchFilter,
} from "@pak-na-pak/shared";
import type {
  BranchTableConfigRecord,
  MenuItem,
  TableReservationRecord,
  TableSlotLockRecord,
} from "@pak-na-pak/shared";

const CUSTOMER_SITE_URL =
  process.env.NEXT_PUBLIC_CUSTOMER_URL || "https://pak-na-pak.vercel.app";

export default function DashboardPage() {
  const {
    isAdminLoggedIn,
    adminUser,
    logoutAdmin,
    menuItems,
    toggleInStock,
  } = useAdmin();

  // Dashboard Filters State
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [timeRange, setTimeRange] = useState<"today" | "7d" | "30d">("today");
  const [salesBranchFilter, setSalesBranchFilter] = useState<SalesBranchFilter>("all");
  const [referenceDateIso, setReferenceDateIso] = useState<string>("2026-12-02");

  useEffect(() => {
    setReferenceDateIso(getLocalIsoDate());
  }, []);

  // Live Firestore Table Reservations & Floor Map State
  const [reservations, setReservations] = useState<TableReservationRecord[]>([]);
  const [tableConfigs, setTableConfigs] = useState<BranchTableConfigRecord[]>([]);
  const [slotLocks, setSlotLocks] = useState<TableSlotLockRecord[]>([]);
  const [reservationsLoading, setReservationsLoading] = useState<boolean>(true);
  const [resActionError, setResActionError] = useState<string | null>(null);
  const [selectedReservation, setSelectedReservation] =
    useState<TableReservationRecord | null>(null);
  const [resStatusFilter, setResStatusFilter] = useState<string>("all");
  const [resBranchFilter, setResBranchFilter] = useState<string>("all");
  const [resSearchQuery, setResSearchQuery] = useState<string>("");

  // Subscribe to real-time reservations from Firestore when authorized owner is signed in
  useEffect(() => {
    if (!isAdminLoggedIn) {
      setReservations([]);
      setReservationsLoading(false);
      return;
    }

    const services = getFirebaseAdminClient();
    if (!services) {
      setReservationsLoading(false);
      return;
    }

    setReservationsLoading(true);
    const reservationsQuery = query(
      collection(services.db, "reservations"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      reservationsQuery,
      (snapshot) => {
        const items: TableReservationRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({
            id: docSnap.id,
            referenceCode: String(data.referenceCode || ""),
            branchId: data.branchId === "sibalom" ? "sibalom" : "san-jose",
            branchName: String(data.branchName || ""),
            fullName: String(data.fullName || ""),
            phone: String(data.phone || ""),
            email: String(data.email || ""),
            partySize: String(data.partySize || ""),
            date: String(data.date || ""),
            time: String(data.time || ""),
            diningType: String(data.diningType || ""),
            samgyupSet: data.samgyupSet,
            unliPackage: data.unliPackage,
            tableId: typeof data.tableId === "string" ? data.tableId : undefined,
            tableLabel: typeof data.tableLabel === "string" ? data.tableLabel : undefined,
            menuSelection: typeof data.menuSelection === "string" ? data.menuSelection : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            userId: String(data.userId || ""),
            authProvider: data.authProvider === "google" ? "google" : "password",
            emailVerified: Boolean(data.emailVerified),
            photoURL: data.photoURL ? String(data.photoURL) : undefined,
            status:
              data.status === "confirmed" ||
              data.status === "seated" ||
              data.status === "cancelled"
                ? data.status
                : "pending",
            createdAt: String(data.createdAt || ""),
            updatedAt: data.updatedAt ? String(data.updatedAt) : undefined,
            reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
          });
        });
        setReservations(items);
        setReservationsLoading(false);
        setResActionError(null);
      },
      () => {
        setResActionError(
          "Unable to load live reservations from Firestore. Verify your authorized admin account."
        );
        setReservationsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isAdminLoggedIn]);

  // Subscribe to real-time San Jose floor table configs and slot locks
  useEffect(() => {
    if (!isAdminLoggedIn) {
      setTableConfigs([]);
      setSlotLocks([]);
      return;
    }

    const services = getFirebaseAdminClient();
    if (!services) return;

    const unsubTables = onSnapshot(
      collection(services.db, "branchTables"),
      (snapshot) => {
        const items: BranchTableConfigRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (typeof data.tableId === "string") {
            items.push({
              key: docSnap.id,
              branchId: data.branchId === "sibalom" ? "sibalom" : "san-jose",
              tableId: data.tableId,
              walkInStatus: data.walkInStatus === "occupied" ? "occupied" : "available",
              maxSeats:
                typeof data.maxSeats === "number" && Number.isInteger(data.maxSeats)
                  ? data.maxSeats
                  : 4,
              updatedAt: String(data.updatedAt || ""),
              updatedBy: typeof data.updatedBy === "string" ? data.updatedBy : undefined,
            });
          }
        });
        setTableConfigs(items);
      },
      () => {}
    );

    const unsubLocks = onSnapshot(
      collection(services.db, "tableSlotLocks"),
      (snapshot) => {
        const items: TableSlotLockRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (
            typeof data.tableId === "string" &&
            typeof data.date === "string" &&
            typeof data.timeKey === "string" &&
            (data.status === "confirmed" || data.status === "seated")
          ) {
            items.push({
              id: docSnap.id,
              branchId: data.branchId === "sibalom" ? "sibalom" : "san-jose",
              date: data.date,
              timeKey: data.timeKey,
              tableId: data.tableId,
              tableLabel: String(data.tableLabel || data.tableId),
              reservationId: String(data.reservationId || ""),
              status: data.status,
              updatedAt: String(data.updatedAt || ""),
            });
          }
        });
        setSlotLocks(items);
      },
      () => {}
    );

    return () => {
      unsubTables();
      unsubLocks();
    };
  }, [isAdminLoggedIn]);

  // Close reservation detail modal cleanly on Escape
  useEffect(() => {
    if (!selectedReservation) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedReservation(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedReservation]);

  const syncReservationSlotLock = async (
    res: TableReservationRecord,
    nextStatus: TableReservationRecord["status"],
    nextTableId?: string,
    nextTableLabel?: string
  ) => {
    const services = getFirebaseAdminClient();
    if (!services || res.branchId !== "san-jose") return;

    const updatedAt = new Date().toISOString();
    const targetTableId = nextTableId ?? res.tableId;
    const targetTableLabel =
      nextTableLabel ??
      res.tableLabel ??
      getSanJoseTableDefinition(targetTableId)?.label ??
      targetTableId;

    if (res.tableId && res.tableId !== targetTableId) {
      const staleLockId = buildTableSlotLockId(res.branchId, res.date, res.time, res.tableId);
      await deleteDoc(doc(services.db, "tableSlotLocks", staleLockId)).catch(() => {});
    }

    if (!targetTableId) return;

    const lockId = buildTableSlotLockId(res.branchId, res.date, res.time, targetTableId);
    if (nextStatus === "confirmed" || nextStatus === "seated") {
      await setDoc(doc(services.db, "tableSlotLocks", lockId), {
        branchId: res.branchId,
        date: res.date,
        timeKey: normalizeTimeSlotKey(res.time),
        tableId: targetTableId,
        tableLabel: targetTableLabel || targetTableId,
        reservationId: res.id,
        status: nextStatus,
        updatedAt,
      });
    } else {
      await deleteDoc(doc(services.db, "tableSlotLocks", lockId)).catch(() => {});
    }
  };

  const handleUpdateResStatus = async (
    id: string,
    status: TableReservationRecord["status"]
  ) => {
    const services = getFirebaseAdminClient();
    if (!services || !adminUser) return;
    setResActionError(null);

    const targetRes = reservations.find((r) => r.id === id) || selectedReservation;
    const updatedAt = new Date().toISOString();
    try {
      await updateDoc(doc(services.db, "reservations", id), {
        status,
        updatedAt,
        reviewedBy: adminUser.email,
      });

      if (targetRes) {
        await syncReservationSlotLock(targetRes, status);
      }

      if (selectedReservation && selectedReservation.id === id) {
        setSelectedReservation((prev) =>
          prev ? { ...prev, status, updatedAt, reviewedBy: adminUser.email } : null
        );
      }
    } catch {
      setResActionError("Could not update reservation status. Please retry.");
    }
  };

  const handleAssignReservationTable = async (
    res: TableReservationRecord,
    nextTableId: string
  ) => {
    const services = getFirebaseAdminClient();
    if (!services || !adminUser || !nextTableId) return;
    const def = getSanJoseTableDefinition(nextTableId);
    if (!def) return;

    setResActionError(null);
    const updatedAt = new Date().toISOString();
    try {
      await updateDoc(doc(services.db, "reservations", res.id), {
        tableId: def.id,
        tableLabel: def.label,
        updatedAt,
        reviewedBy: adminUser.email,
      });

      await syncReservationSlotLock(res, res.status, def.id, def.label);

      if (selectedReservation && selectedReservation.id === res.id) {
        setSelectedReservation((prev) =>
          prev
            ? {
                ...prev,
                tableId: def.id,
                tableLabel: def.label,
                updatedAt,
                reviewedBy: adminUser.email,
              }
            : null
        );
      }
    } catch {
      setResActionError("Could not assign table to reservation. Please retry.");
    }
  };

  const handleDeleteReservation = async (id: string) => {
    if (!confirm("Are you sure you want to remove this reservation record?")) return;
    const services = getFirebaseAdminClient();
    if (!services) return;
    setResActionError(null);

    const targetRes = reservations.find((r) => r.id === id) || selectedReservation;
    try {
      await deleteDoc(doc(services.db, "reservations", id));
      if (targetRes && targetRes.branchId === "san-jose" && targetRes.tableId) {
        const lockId = buildTableSlotLockId(
          targetRes.branchId,
          targetRes.date,
          targetRes.time,
          targetRes.tableId
        );
        await deleteDoc(doc(services.db, "tableSlotLocks", lockId)).catch(() => {});
      }
      if (selectedReservation?.id === id) {
        setSelectedReservation(null);
      }
    } catch {
      setResActionError("Could not delete reservation record. Please retry.");
    }
  };

  // Compute live sales summary right below reservation hook state before auth gate returns
  const salesReport = useMemo(
    () =>
      compileAdminSalesReport({
        timeRange,
        branchFilter: salesBranchFilter,
        reservations,
        menuItems,
        referenceDateIso,
        exportedBy: adminUser?.email,
      }),
    [timeRange, salesBranchFilter, reservations, menuItems, referenceDateIso, adminUser?.email]
  );

  // =========================================================================
  // 1. LOCKED VIEW: AUTHORIZED OWNER / STAFF AUTHENTICATION SCREEN
  // =========================================================================
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-between py-12 px-4 selection:bg-pak-yellow selection:text-black">
        <div className="max-w-md w-full mx-auto my-auto space-y-6">
          {/* Brand Logo & Lock Badge */}
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-pak-yellow overflow-hidden mx-auto flex items-center justify-center shadow-2xl shadow-pak-yellow/25 border-2 border-pak-yellow">
              <Image
                src="/logo.png"
                alt="Pak na Pak logo"
                width={64}
                height={64}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider text-pak-yellow mb-2">
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restricted Store System</span>
              </div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight">
                Pak na Pak Store Intelligence
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-sm mx-auto">
                Authorized store owner and staff access only for live reservations, inventory sync, and operations.
              </p>
            </div>
          </div>

          {/* Firebase Google OAuth / Email Sign-In Card */}
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            <AdminSignInPanel />

            <div className="pt-3 border-t border-zinc-800 text-center">
              <span className="text-[11px] text-zinc-400">
                Authorized Personnel Only • San Jose &amp; Sibalom, Antique
              </span>
            </div>
          </div>

          {/* Safe Exit to Public Customer Site */}
          <div className="text-center">
            <a
              href={CUSTOMER_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-pak-yellow transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Public Customer Website</span>
            </a>
          </div>
        </div>

        {/* Confidential Notice Footer */}
        <div className="text-center text-[11px] text-zinc-600 mt-8">
          Confidential System © 2026 Pak na Pak Restaurant Antique. All rights reserved.
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. UNLOCKED VIEW: AUTHENTICATED STORE OWNER & MANAGER PORTAL
  // =========================================================================
  const filteredItems = menuItems.filter((item) => {
    const matchesCat =
      selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const inStockCount = menuItems.filter((i) => i.inStock).length;
  const outOfStockCount = menuItems.length - inStockCount;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-20 selection:bg-pak-yellow selection:text-black">
      {/* Standalone Private Portal Header */}
      <header className="sticky top-0 z-30 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-pak-yellow overflow-hidden flex items-center justify-center shadow shrink-0 ring-1 ring-white/15">
              <Image
                src="/logo.png"
                alt="Pak na Pak logo"
                width={36}
                height={36}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display font-black text-sm sm:text-base text-white truncate">
                  Store Intelligence & Operations
                </h1>
                <span className="hidden sm:inline-flex text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-black uppercase px-2 py-0.5 rounded-md">
                  Active
                </span>
              </div>
              <span className="text-[11px] text-zinc-400 hidden sm:block">
                San Jose & Sibalom Branches • Internal Dashboard
              </span>
            </div>
          </div>

          {/* Right Action Tools: Time Filters + Exit/Sign Out */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Time Filter Pills */}
            <div className="inline-flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
              {(["today", "7d", "30d"] as const).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setTimeRange(range)}
                  className={`text-xs font-black px-2.5 sm:px-3 py-1 rounded-lg transition-colors cursor-pointer uppercase ${
                    timeRange === range
                      ? "bg-pak-yellow text-pak-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            {/* Quick Header Excel Download */}
            <button
              type="button"
              onClick={() => downloadSalesExcel(salesReport)}
              aria-label="Download sales summary Excel workbook"
              title="Download sales summary Excel (.xlsx)"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-black bg-pak-yellow hover:bg-pak-yellow-hover text-pak-black px-3 py-2 rounded-xl shadow transition-colors cursor-pointer min-h-[40px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.4]" aria-hidden="true" />
              <span className="hidden lg:inline">Excel</span>
            </button>

            {/* Visit Customer Site */}
            <a
              href={CUSTOMER_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-zinc-200 hover:text-pak-yellow bg-zinc-900 hover:bg-zinc-800 px-3 py-2 rounded-xl border border-zinc-800 transition-colors min-h-[40px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
            >
              <span>View Customer Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {adminUser && (
              <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-bold text-zinc-300 bg-zinc-900 border border-zinc-800 px-3 py-2 rounded-xl max-w-[200px] truncate">
                <Mail className="w-3.5 h-3.5 text-pak-yellow shrink-0" aria-hidden="true" />
                <span className="truncate">{adminUser.email}</span>
              </span>
            )}

            {/* Sign Out Button */}
            <button
              type="button"
              onClick={() => logoutAdmin()}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-red-400 hover:text-white bg-red-950/40 hover:bg-red-900/60 border border-red-900/60 px-3 py-2 rounded-xl transition-colors cursor-pointer min-h-[40px]"
              title="Sign out of owner portal"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Sales Summary Filters & Excel (.xlsx) / CSV Export Toolbar */}
        <AdminSalesExportBar
          report={salesReport}
          branchFilter={salesBranchFilter}
          onChangeBranchFilter={setSalesBranchFilter}
        />

        {/* KPI Scorecards Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                {salesReport.periodLabel} Sales Est.
              </span>
              <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-pak-yellow flex items-center justify-center">
                <DollarSign className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="font-display font-black text-3xl text-white">
              ₱{salesReport.kpis.totalRevenuePhp.toLocaleString()}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{salesReport.kpis.growthLabel}</span>
            </div>
          </div>

          <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Total Orders &amp; Bookings
              </span>
              <div className="w-9 h-9 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="font-display font-black text-3xl text-white">
              {salesReport.kpis.totalOrdersCount.toLocaleString()}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Includes {salesReport.liveMetrics.activeBookingsCount} live table bookings
              </span>
            </div>
          </div>

          <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Average Ticket Size
              </span>
              <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="font-display font-black text-3xl text-white">
              ₱{salesReport.kpis.averageTicketPhp.toFixed(2)}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-zinc-400">
              <span>
                Live dining value: ₱{salesReport.kpis.liveReservationRevenuePhp.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Top Courier Partner
              </span>
              <div className="w-9 h-9 rounded-2xl bg-amber-400/20 text-pak-yellow flex items-center justify-center">
                <Bike className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="font-display font-black text-2xl text-white truncate">
              {salesReport.kpis.topCourierName}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-pak-yellow">
              <span>{salesReport.kpis.topCourierShareLabel}</span>
            </div>
          </div>
        </section>

        {/* Charts & Breakdown Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Category Sales Distribution (7 cols) */}
          <div className="lg:col-span-7 bg-zinc-900 rounded-3xl p-6 border border-zinc-800 space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h2 className="font-display font-black text-lg text-white">
                  Revenue by Menu Category
                </h2>
                <p className="text-xs text-zinc-400">
                  {salesReport.periodLabel} breakdown across {salesReport.branchLabel}
                </p>
              </div>
              <span className="text-xs font-black text-pak-yellow uppercase">
                Ranked by Sales
              </span>
            </div>

            <div className="space-y-4">
              {salesReport.categories.map((cat) => (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-zinc-200">{cat.category}</span>
                    <span className="text-zinc-400 font-medium">
                      ₱{cat.revenuePhp.toLocaleString()} ({cat.sharePercent}%) • {cat.orders} orders
                    </span>
                  </div>
                  <div className="h-3 w-full bg-zinc-950 rounded-full overflow-hidden p-0.5 border border-zinc-800">
                    <div
                      className={`h-full ${cat.colorClass} rounded-full transition-all duration-500`}
                      style={{ width: `${Math.min(100, Math.max(4, cat.sharePercent))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Courier Fleet Leaderboard (5 cols) */}
          <div className="lg:col-span-5 bg-zinc-900 rounded-3xl p-6 border border-zinc-800 space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h2 className="font-display font-black text-lg text-white">
                  Antique Delivery Fleet
                </h2>
                <p className="text-xs text-zinc-400">
                  Local courier dispatches ({salesReport.periodLabel})
                </p>
              </div>
              <Bike className="w-5 h-5 text-pak-yellow" aria-hidden="true" />
            </div>

            <div className="space-y-3.5">
              {salesReport.couriers.map((partner) => (
                <div
                  key={partner.id}
                  className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-black text-sm text-white">
                        {partner.name}
                      </span>
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-black uppercase">
                        {partner.status}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      {partner.tagline}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-display font-black text-lg text-pak-yellow">
                      {partner.sharePercent}%
                    </span>
                    <span className="text-[10px] text-zinc-500 block">
                      {partner.trips.toLocaleString()} Trips
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================================
            SAN JOSE LIVE FLOOR PLAN & TABLE CONTROLS
            ========================================================================= */}
        <AdminFloorMapPanel
          adminEmail={adminUser?.email || "admin"}
          tableConfigs={tableConfigs}
          slotLocks={slotLocks}
          reservations={reservations}
          onInspectReservation={(res) => setSelectedReservation(res)}
        />

        {/* =========================================================================
            LIVE TABLE RESERVATIONS LEDGER (ACCOUNT-VERIFIED)
            ========================================================================= */}
        <section className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-pak-yellow/20 text-pak-yellow flex items-center justify-center">
                  <Calendar className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-black text-xl text-white">
                      Live Table Reservations
                    </h2>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-black px-2 py-0.5 rounded-full">
                      Account Verified
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Real-time Google &amp; Email authenticated bookings from San Jose &amp; Sibalom customers.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick KPI Counters */}
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <span className="bg-zinc-950 text-zinc-300 font-bold px-3 py-1.5 rounded-xl border border-zinc-800">
                Total: <strong className="text-white">{reservations.length}</strong>
              </span>
              <span className="bg-amber-500/20 text-amber-300 font-bold px-3 py-1.5 rounded-xl border border-amber-500/30 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pending: <strong>{reservations.filter((r) => r.status === "pending").length}</strong></span>
              </span>
              <span className="bg-emerald-500/20 text-emerald-400 font-bold px-3 py-1.5 rounded-xl border border-emerald-500/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Confirmed: <strong>{reservations.filter((r) => r.status === "confirmed").length}</strong></span>
              </span>
              <span className="bg-blue-500/20 text-blue-400 font-bold px-3 py-1.5 rounded-xl border border-blue-500/30 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Seated: <strong>{reservations.filter((r) => r.status === "seated").length}</strong></span>
              </span>
            </div>
          </div>

          {resActionError && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-red-950/50 border border-red-900/60 text-xs font-bold text-red-300 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
              <span>{resActionError}</span>
            </div>
          )}

          {reservationsLoading ? (
            <div className="text-center py-10 text-xs font-bold text-zinc-400">
              Syncing live bookings from Firestore...
            </div>
          ) : null}

          {/* Filters Bar: Search + Branch Filter + Status Filter */}
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search by customer name, phone, reference code (e.g. PAK-RES)..."
                value={resSearchQuery}
                onChange={(e) => setResSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-zinc-950 border border-zinc-700 text-xs text-white placeholder:text-zinc-500 focus:outline-hidden focus:border-pak-yellow transition-colors"
              />
            </div>

            {/* Branch Pills */}
            <div className="flex items-center gap-1.5 bg-zinc-950 p-1 rounded-2xl border border-zinc-800 shrink-0">
              <span className="text-[10px] font-bold text-zinc-500 px-2 uppercase tracking-wider">Branch:</span>
              {[
                { id: "all", label: "All" },
                { id: "san-jose", label: "San Jose" },
                { id: "sibalom", label: "Sibalom" },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setResBranchFilter(b.id)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                    resBranchFilter === b.id
                      ? "bg-pak-yellow text-pak-black font-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-1.5 bg-zinc-950 p-1 rounded-2xl border border-zinc-800 shrink-0 overflow-x-auto">
              <span className="text-[10px] font-bold text-zinc-500 px-2 uppercase tracking-wider">Status:</span>
              {[
                { id: "all", label: "All" },
                { id: "pending", label: "Pending" },
                { id: "confirmed", label: "Confirmed" },
                { id: "seated", label: "Seated" },
                { id: "cancelled", label: "Cancelled" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setResStatusFilter(s.id)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-colors cursor-pointer capitalize ${
                    resStatusFilter === s.id
                      ? "bg-pak-yellow text-pak-black font-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Reservations Cards List */}
          {reservations.filter((res) => {
            const matchesStatus = resStatusFilter === "all" || res.status === resStatusFilter;
            const matchesBranch = resBranchFilter === "all" || res.branchId === resBranchFilter;
            const matchesSearch =
              res.fullName.toLowerCase().includes(resSearchQuery.toLowerCase()) ||
              res.phone.toLowerCase().includes(resSearchQuery.toLowerCase()) ||
              res.referenceCode.toLowerCase().includes(resSearchQuery.toLowerCase()) ||
              (res.notes && res.notes.toLowerCase().includes(resSearchQuery.toLowerCase()));
            return matchesStatus && matchesBranch && matchesSearch;
          }).length === 0 ? (
            <div className="text-center py-12 px-4 bg-zinc-950/60 rounded-2xl border border-dashed border-zinc-800 space-y-2">
              <Calendar className="w-8 h-8 mx-auto text-zinc-600" />
              <p className="font-bold text-sm text-zinc-300">No table reservations match your filters</p>
              <p className="text-xs text-zinc-500">
                Try switching branch or status filters, or clear your search term.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reservations
                .filter((res) => {
                  const matchesStatus = resStatusFilter === "all" || res.status === resStatusFilter;
                  const matchesBranch = resBranchFilter === "all" || res.branchId === resBranchFilter;
                  const matchesSearch =
                    res.fullName.toLowerCase().includes(resSearchQuery.toLowerCase()) ||
                    res.phone.toLowerCase().includes(resSearchQuery.toLowerCase()) ||
                    res.referenceCode.toLowerCase().includes(resSearchQuery.toLowerCase()) ||
                    (res.notes && res.notes.toLowerCase().includes(resSearchQuery.toLowerCase()));
                  return matchesStatus && matchesBranch && matchesSearch;
                })
                .map((res) => (
                  <div
                    key={res.id}
                    className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition-all space-y-4"
                  >
                    {/* Top Row: Ref, Branch, Schedule, Status */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono font-black text-sm text-pak-yellow bg-pak-yellow/10 border border-pak-yellow/20 px-2.5 py-0.5 rounded-lg">
                          {res.referenceCode}
                        </span>
                        <span className="text-xs font-bold text-zinc-300 bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 rounded-lg">
                          {res.branchName}
                        </span>
                        {res.tableLabel && (
                          <span className="text-xs font-black text-pak-black bg-pak-yellow px-2.5 py-0.5 rounded-lg">
                            {res.tableLabel}
                          </span>
                        )}
                        <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-pak-yellow" />
                          <span>{res.date} • {res.time}</span>
                        </span>
                      </div>

                      {/* Status Tag */}
                      <div className="flex items-center gap-2">
                        {res.status === "pending" && (
                          <span className="inline-flex items-center gap-1 text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-xl">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Awaiting Confirmation</span>
                          </span>
                        )}
                        {res.status === "confirmed" && (
                          <span className="inline-flex items-center gap-1 text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2.5 py-1 rounded-xl">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Confirmed</span>
                          </span>
                        )}
                        {res.status === "seated" && (
                          <span className="inline-flex items-center gap-1 text-xs font-black bg-blue-500/20 text-blue-400 border border-blue-500/40 px-2.5 py-1 rounded-xl">
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Seated at Table</span>
                          </span>
                        )}
                        {res.status === "cancelled" && (
                          <span className="inline-flex items-center gap-1 text-xs font-black bg-zinc-800 text-zinc-400 border border-zinc-700 px-2.5 py-1 rounded-xl">
                            <X className="w-3.5 h-3.5" />
                            <span>Cancelled</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Middle Row: Customer Info, Booking Details, Verified Diner Card */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      {/* Customer Info (4 cols) */}
                      <div className="md:col-span-4 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-black text-base text-white">
                            {res.fullName}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs text-zinc-400">
                          <div className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-zinc-500" />
                            <a
                              href={`tel:${res.phone}`}
                              className="text-pak-yellow hover:underline font-bold"
                            >
                              {res.phone}
                            </a>
                          </div>
                          {res.email && (
                            <div className="flex items-center gap-2">
                              <Mail className="w-3.5 h-3.5 text-zinc-500" />
                              <span className="truncate">{res.email}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-zinc-300">
                            <Users className="w-3.5 h-3.5 text-pak-yellow" />
                            <span className="font-bold">{res.partySize}</span>
                            <span>•</span>
                            <span className="text-zinc-400 truncate">{res.diningType}</span>
                          </div>
                        </div>

                        {res.menuSelection && (
                          <div className="mt-2 p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300">
                            <strong className="text-emerald-400 block">Menu Pre-Selection:</strong>
                            {res.menuSelection}
                          </div>
                        )}

                        {res.notes && (
                          <div className="mt-2 p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300">
                            <strong className="text-pak-yellow block">Special Request:</strong>
                            {res.notes}
                          </div>
                        )}
                      </div>

                      {/* Verified Diner Account Card (4 cols) */}
                      <div className="md:col-span-4">
                        <div className="p-3.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-black uppercase tracking-wider text-pak-yellow flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Verified Diner Account</span>
                            </span>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                res.emailVerified
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-zinc-800 text-zinc-400"
                              }`}
                            >
                              {res.emailVerified ? "Verified Email" : "Registered"}
                            </span>
                          </div>

                          <div className="text-xs">
                            <p className="font-bold text-zinc-200 truncate">
                              {res.authProvider === "google"
                                ? "Google OAuth Sign-In"
                                : "Email / Password Account"}
                            </p>
                            <p className="text-[11px] text-zinc-400 truncate font-mono">
                              {res.email}
                            </p>
                          </div>

                          {/* Inspect Details Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedReservation(res)}
                            className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white font-extrabold text-xs py-2.5 px-3 rounded-xl border border-zinc-700 transition-colors cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                          >
                            <Eye className="w-3.5 h-3.5 text-pak-yellow" aria-hidden="true" />
                            <span>View Booking Details</span>
                          </button>
                        </div>
                      </div>

                      {/* Actions Column (4 cols) */}
                      <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-2 justify-center">
                        {res.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => handleUpdateResStatus(res.id, "confirmed")}
                            className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold text-xs py-2.5 px-3 rounded-xl shadow transition-transform active:scale-[0.98] cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                          >
                            <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                            <span>Confirm Table Reservation</span>
                          </button>
                        )}

                        {res.status === "confirmed" && (
                          <button
                            type="button"
                            onClick={() => handleUpdateResStatus(res.id, "seated")}
                            className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-extrabold text-xs py-2.5 px-3 rounded-xl shadow transition-transform active:scale-[0.98] cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                          >
                            <UserCheck className="w-4 h-4" aria-hidden="true" />
                            <span>Customer Has Arrived (Seated)</span>
                          </button>
                        )}

                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${res.phone}`}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white text-xs font-bold py-2 px-3 rounded-xl border border-zinc-800 transition-colors min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                            <span>Call</span>
                          </a>

                          {res.status !== "cancelled" ? (
                            <button
                              type="button"
                              onClick={() => handleUpdateResStatus(res.id, "cancelled")}
                              className="flex items-center justify-center gap-1 text-xs font-bold text-red-400 hover:text-red-300 bg-red-950/30 hover:bg-red-900/40 border border-red-900/50 py-2 px-3 rounded-xl transition-colors cursor-pointer"
                              title="Cancel reservation"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Decline</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleUpdateResStatus(res.id, "pending")}
                              className="flex items-center justify-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 bg-amber-950/30 hover:bg-amber-900/40 border border-amber-900/50 py-2 px-3 rounded-xl transition-colors cursor-pointer"
                              title="Reopen reservation"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Reopen</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeleteReservation(res.id)}
                            className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-950/40 rounded-xl transition-colors cursor-pointer"
                            title="Delete reservation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>

        {/* Live Menu Inventory Management (Full Width) */}
        <section className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-pak-yellow" />
                <h2 className="font-display font-black text-xl text-white">
                  Menu Inventory & Live Availability Control
                </h2>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Toggle dishes in/out of stock. Changes immediately reflect on the live menu.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="bg-emerald-500/20 text-emerald-400 font-bold px-3 py-1 rounded-full border border-emerald-500/30">
                {inStockCount} In Stock
              </span>
              <span className="bg-red-500/20 text-red-400 font-bold px-3 py-1 rounded-full border border-red-500/30">
                {outOfStockCount} Out of Stock
              </span>
            </div>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search dish name, description, price..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-zinc-950 border border-zinc-700 text-xs text-white placeholder:text-zinc-500 focus:outline-hidden focus:border-pak-yellow transition-colors"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`text-xs font-bold px-3 py-2 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-pak-yellow text-pak-black border-pak-yellow font-black"
                    : "bg-zinc-950 text-zinc-300 border-zinc-700 hover:border-zinc-500"
                }`}
              >
                All ({menuItems.length})
              </button>
              {MENU_CATEGORIES.slice(1, 8).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`text-xs font-bold px-3 py-2 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                    selectedCategory === cat.id
                      ? "bg-pak-yellow text-pak-black border-pak-yellow font-black"
                      : "bg-zinc-950 text-zinc-300 border-zinc-700 hover:border-zinc-500"
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Table / Grid of Dishes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.slice(0, 15).map((dish) => (
              <div
                key={dish.id}
                className={`p-4 rounded-2xl border transition-all ${
                  dish.inStock
                    ? "bg-zinc-950 border-zinc-800"
                    : "bg-zinc-950/80 border-red-900/50 opacity-70"
                } flex items-center justify-between gap-3`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-zinc-800 bg-zinc-900">
                    <Image
                      src={dish.image}
                      alt={dish.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display font-black text-xs sm:text-sm text-white truncate">
                        {dish.name}
                      </h3>
                      {dish.badge && (
                        <span className="text-[9px] bg-pak-yellow text-pak-black font-black px-1.5 py-0.5 rounded shrink-0">
                          {dish.badge}
                        </span>
                      )}
                    </div>
                    <span className="font-black text-xs text-pak-yellow">
                      ₱{dish.price}
                    </span>
                    <span className="text-[10px] text-zinc-500 block truncate">
                      {dish.portion || dish.category}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleInStock(dish.id)}
                  title={dish.inStock ? "Set as Out of Stock" : "Set as In Stock"}
                  className={`p-2 rounded-xl font-black text-xs cursor-pointer transition-all ${
                    dish.inStock
                      ? "text-emerald-400 hover:bg-emerald-500/20"
                      : "text-red-400 hover:bg-red-500/20"
                  }`}
                >
                  {dish.inStock ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] uppercase font-bold">In Stock</span>
                      <ToggleRight className="w-6 h-6 text-emerald-400" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] uppercase font-bold">Out</span>
                      <ToggleLeft className="w-6 h-6 text-red-400" />
                    </div>
                  )}
                </button>
              </div>
            ))}
          </div>

          <div className="text-center pt-2 text-xs text-zinc-500">
            Showing top {Math.min(15, filteredItems.length)} of {filteredItems.length} dishes matching criteria.
          </div>
        </section>
        {/* =========================================================================
            RESERVATION DETAIL MODAL (STORE OWNER / STAFF VIEW)
            ========================================================================= */}
        {selectedReservation && (
          <div
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto overscroll-contain"
            onClick={() => setSelectedReservation(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="res-detail-title"
              className="bg-zinc-900 border border-zinc-700 max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl my-auto text-zinc-100 flex flex-col max-h-[92dvh] overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between gap-3 bg-zinc-950/80 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-pak-yellow/20 text-pak-yellow flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 id="res-detail-title" className="font-display font-black text-base sm:text-lg text-white truncate">
                        Table Reservation Details
                      </h3>
                      <span className="font-mono text-[11px] font-black text-pak-yellow bg-pak-yellow/10 border border-pak-yellow/20 px-2 py-0.5 rounded-md">
                        {selectedReservation.referenceCode}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 truncate">
                      {selectedReservation.fullName} • {selectedReservation.branchName}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedReservation(null)}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                  aria-label="Close reservation details modal"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
                {/* Verified Account Verification Container */}
                <div className="p-4 rounded-2xl border border-emerald-900/50 bg-emerald-950/20 flex items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="font-black text-emerald-300 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>
                        {selectedReservation.authProvider === "google"
                          ? "Google OAuth Verified Account"
                          : "Email / Password Account"}
                      </span>
                    </span>
                    <p className="text-xs font-mono text-zinc-200 truncate">
                      {selectedReservation.email}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Customer UID: {selectedReservation.userId.slice(0, 12)}...
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-black px-2.5 py-1 rounded-xl shrink-0 ${
                      selectedReservation.emailVerified
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {selectedReservation.emailVerified ? "Email Verified" : "Pending Email Link"}
                  </span>
                </div>

                {/* Customer Booking Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs">
                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                      Customer Name &amp; Contact
                    </span>
                    <p className="font-bold text-white text-sm mt-0.5">
                      {selectedReservation.fullName}
                    </p>
                    <a
                      href={`tel:${selectedReservation.phone}`}
                      className="text-pak-yellow hover:underline font-bold inline-flex items-center gap-1 mt-0.5"
                    >
                      <Phone className="w-3 h-3" aria-hidden="true" />
                      <span>{selectedReservation.phone}</span>
                    </a>
                    {selectedReservation.email && (
                      <p className="text-zinc-400 truncate">{selectedReservation.email}</p>
                    )}
                  </div>

                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                      Schedule &amp; Branch
                    </span>
                    <p className="font-bold text-white mt-0.5">
                      {selectedReservation.branchName}
                    </p>
                    <p className="text-zinc-300 mt-0.5">
                      {selectedReservation.date} at {selectedReservation.time}
                    </p>
                    <p className="text-zinc-400 mt-0.5 font-bold">
                      {selectedReservation.partySize} • {selectedReservation.diningType}
                    </p>
                    {selectedReservation.tableLabel && (
                      <p className="text-pak-yellow font-black mt-1">
                        Assigned Table: {selectedReservation.tableLabel}
                      </p>
                    )}
                    {selectedReservation.branchId === "san-jose" && (
                      <div className="mt-2 space-y-1">
                        <label
                          htmlFor="admin-assign-table"
                          className="text-[10px] font-bold uppercase text-zinc-500 block"
                        >
                          Assign / Change San Jose Table
                        </label>
                        <select
                          id="admin-assign-table"
                          value={selectedReservation.tableId || ""}
                          onChange={(e) =>
                            handleAssignReservationTable(selectedReservation, e.target.value)
                          }
                          className="w-full px-2.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white focus:outline-hidden focus:border-pak-yellow"
                        >
                          <option value="">-- Select Table (T1–T18) --</option>
                          {SAN_JOSE_TABLES.map((tbl) => (
                            <option key={tbl.id} value={tbl.id}>
                              {tbl.label} ({tbl.zone} • {tbl.defaultMaxSeats} seats)
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {selectedReservation.menuSelection && (
                    <div className="sm:col-span-2 pt-2 border-t border-zinc-800/80">
                      <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                        Menu Pre-Selection
                      </span>
                      <p className="text-emerald-300 mt-0.5 font-semibold">
                        {selectedReservation.menuSelection}
                      </p>
                    </div>
                  )}

                  {selectedReservation.notes && (
                    <div className="sm:col-span-2 pt-2 border-t border-zinc-800/80">
                      <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                        Special Requests / Celebration Notes
                      </span>
                      <p className="text-zinc-300 mt-0.5">{selectedReservation.notes}</p>
                    </div>
                  )}
                </div>

                {/* Branch Hold Guidelines */}
                <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 space-y-1.5">
                  <span className="font-bold uppercase tracking-wider text-[10px] text-pak-yellow flex items-center gap-1.5">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    <span>Antique Branch Reservation Policy</span>
                  </span>
                  <ul className="list-disc pl-4 space-y-0.5 text-zinc-400 text-[11px]">
                    <li>Reservations are held for up to 15 minutes past the reserved schedule.</li>
                    <li>Confirm arrival via mobile phone before peak lunch and dinner rushes.</li>
                    {selectedReservation.reviewedBy && (
                      <li>Last updated by: {selectedReservation.reviewedBy}</li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Modal Action Footer */}
              <div className="p-4 sm:p-5 border-t border-zinc-800 bg-zinc-950/90 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <a
                    href={`tel:${selectedReservation.phone}`}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl border border-zinc-700 transition-colors min-h-[44px]"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Call Customer</span>
                  </a>

                  {selectedReservation.status !== "cancelled" ? (
                    <button
                      type="button"
                      onClick={() => handleUpdateResStatus(selectedReservation.id, "cancelled")}
                      className="inline-flex items-center justify-center gap-1 text-xs font-bold text-red-400 hover:text-red-300 bg-red-950/30 hover:bg-red-900/40 border border-red-900/50 py-2.5 px-3 rounded-xl transition-colors cursor-pointer min-h-[44px]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Decline</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleUpdateResStatus(selectedReservation.id, "pending")}
                      className="inline-flex items-center justify-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 bg-amber-950/30 hover:bg-amber-900/40 border border-amber-900/50 py-2.5 px-3 rounded-xl transition-colors cursor-pointer min-h-[44px]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reopen</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {selectedReservation.status !== "confirmed" && selectedReservation.status !== "seated" && (
                    <button
                      type="button"
                      onClick={() => handleUpdateResStatus(selectedReservation.id, "confirmed")}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold text-xs py-2.5 px-4 rounded-xl shadow transition-transform active:scale-[0.98] cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                    >
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                      <span>Confirm Reservation</span>
                    </button>
                  )}

                  {selectedReservation.status === "confirmed" && (
                    <button
                      type="button"
                      onClick={() => handleUpdateResStatus(selectedReservation.id, "seated")}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl shadow transition-transform active:scale-[0.98] cursor-pointer min-h-[44px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pak-yellow"
                    >
                      <UserCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Mark as Seated</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedReservation(null)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-bold text-xs py-2.5 px-4 rounded-xl border border-zinc-700 transition-colors cursor-pointer min-h-[44px]"
                  >
                    <span>Close</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
