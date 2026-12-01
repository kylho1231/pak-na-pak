import test from "node:test";
import assert from "node:assert/strict";
import {
  SAN_JOSE_TABLES,
  buildBranchTableKey,
  buildTableSlotLockId,
  normalizeTimeSlotKey,
  computeBranchTablesAvailability,
} from "../packages/shared/src/floorMapData.ts";
import {
  buildNewReservationPayload,
  buildReservationMessengerText,
  validateReservationInput,
} from "../packages/shared/src/reservationUtils.ts";

test("SAN_JOSE_TABLES defines all 18 tables with square 4-seat and vertical 6-seat zones", () => {
  assert.equal(SAN_JOSE_TABLES.length, 18);
  const t1 = SAN_JOSE_TABLES.find((t) => t.id === "table-1");
  const t9 = SAN_JOSE_TABLES.find((t) => t.id === "table-9");
  const t10 = SAN_JOSE_TABLES.find((t) => t.id === "table-10");
  const t18 = SAN_JOSE_TABLES.find((t) => t.id === "table-18");

  assert.equal(t1?.shape, "square");
  assert.equal(t1?.defaultMaxSeats, 4);
  assert.equal(t9?.shape, "square");
  assert.equal(t9?.defaultMaxSeats, 4);
  assert.equal(t10?.shape, "vertical");
  assert.equal(t10?.defaultMaxSeats, 6);
  assert.equal(t18?.shape, "vertical");
  assert.equal(t18?.defaultMaxSeats, 6);
});

test("normalizeTimeSlotKey normalizes 12h labels and 24h strings cleanly", () => {
  assert.equal(normalizeTimeSlotKey("06:00 PM (Dinner Rush)"), "18:00");
  assert.equal(normalizeTimeSlotKey("12:00 PM (Lunch Rush)"), "12:00");
  assert.equal(normalizeTimeSlotKey("10:30 AM"), "10:30");
  assert.equal(normalizeTimeSlotKey("12:30 AM"), "00:30");
  assert.equal(normalizeTimeSlotKey("18:00"), "18:00");
  assert.equal(buildBranchTableKey("san-jose", "table-12"), "san-jose__table-12");
  assert.equal(
    buildTableSlotLockId("san-jose", "2026-12-02", "06:00 PM (Dinner Rush)", "table-12"),
    "san-jose__2026-12-02__18-00__table-12"
  );
});

test("computeBranchTablesAvailability enforces walk-in occupied today, confirmed slot locks, and seat capacity", () => {
  const sibalomTables = computeBranchTablesAvailability({
    branchId: "sibalom",
    date: "2026-12-02",
    time: "06:00 PM (Dinner Rush)",
    guestCount: 4,
    todayDate: "2026-12-02",
    tableConfigs: [],
    slotLocks: [],
  });
  assert.equal(sibalomTables.tables.length, 0);
  assert.equal(sibalomTables.hasFloorMap, false);

  const todayResolved = computeBranchTablesAvailability({
    branchId: "san-jose",
    date: "2026-12-02",
    time: "06:00 PM (Dinner Rush)",
    guestCount: 5,
    todayDate: "2026-12-02",
    tableConfigs: [
      {
        key: "san-jose__table-5",
        branchId: "san-jose",
        tableId: "table-5",
        walkInStatus: "available",
        maxSeats: 6,
        updatedAt: "2026-12-02T01:00:00.000Z",
      },
      {
        key: "san-jose__table-10",
        branchId: "san-jose",
        tableId: "table-10",
        walkInStatus: "occupied",
        maxSeats: 6,
        updatedAt: "2026-12-02T01:00:00.000Z",
      },
    ],
    slotLocks: [
      {
        id: "san-jose__2026-12-02__18-30__table-11",
        branchId: "san-jose",
        date: "2026-12-02",
        timeKey: "18:30",
        tableId: "table-11",
        tableLabel: "Table 11",
        reservationId: "res-1",
        status: "confirmed",
        updatedAt: "2026-12-02T01:00:00.000Z",
      },
      {
        id: "san-jose__2026-12-02__20-00__table-12",
        branchId: "san-jose",
        date: "2026-12-02",
        timeKey: "20:00",
        tableId: "table-12",
        tableLabel: "Table 12",
        reservationId: "res-2",
        status: "confirmed",
        updatedAt: "2026-12-02T01:00:00.000Z",
      },
    ],
  });

  assert.equal(todayResolved.hasFloorMap, true);
  assert.equal(todayResolved.isLargeParty, false);

  const byId = new Map(todayResolved.tables.map((t) => [t.id, t]));
  // T1 defaults to 4 seats -> too small for 5 guests
  assert.equal(byId.get("table-1")?.isAvailable, false);
  assert.equal(byId.get("table-1")?.unavailableReason, "too_small");
  // T5 raised to 6 seats in Admin override -> available for 5 guests
  assert.equal(byId.get("table-5")?.isAvailable, true);
  assert.equal(byId.get("table-5")?.maxSeats, 6);
  // T10 walk-in occupied today -> unavailable today
  assert.equal(byId.get("table-10")?.isAvailable, false);
  assert.equal(byId.get("table-10")?.unavailableReason, "occupied_now");
  // T11 locked at 18:30 (< 90 mins from 18:00) -> unavailable
  assert.equal(byId.get("table-11")?.isAvailable, false);
  assert.equal(byId.get("table-11")?.unavailableReason, "reserved_slot");
  // T12 locked at 20:00 (120 mins >= 90 from 18:00) -> available at 18:00
  assert.equal(byId.get("table-12")?.isAvailable, true);

  // Tomorrow: walk-in occupied today does NOT block tomorrow's reservation
  const tomorrowResolved = computeBranchTablesAvailability({
    branchId: "san-jose",
    date: "2026-12-03",
    time: "06:00 PM (Dinner Rush)",
    guestCount: 4,
    todayDate: "2026-12-02",
    tableConfigs: [
      {
        key: "san-jose__table-10",
        branchId: "san-jose",
        tableId: "table-10",
        walkInStatus: "occupied",
        maxSeats: 6,
        updatedAt: "2026-12-02T01:00:00.000Z",
      },
    ],
    slotLocks: [],
  });
  const t10Tomorrow = tomorrowResolved.tables.find((t) => t.id === "table-10");
  assert.equal(t10Tomorrow?.isAvailable, true);
  assert.equal(t10Tomorrow?.walkInOccupiedNow, true);

  // Large party (9 guests > 6 max) keeps open tables selectable as anchor tables
  const largeParty = computeBranchTablesAvailability({
    branchId: "san-jose",
    date: "2026-12-03",
    time: "06:00 PM (Dinner Rush)",
    guestCount: 9,
    todayDate: "2026-12-02",
    tableConfigs: [],
    slotLocks: [],
  });
  assert.equal(largeParty.isLargeParty, true);
  assert.equal(largeParty.tables.find((t) => t.id === "table-12")?.isAvailable, true);
});

test("reservation payload and messenger text include tableLabel and menuSelection when selected", () => {
  const valid = validateReservationInput({
    fullName: "Juan Dela Cruz",
    phone: "09171234567",
    email: "juan@example.com",
    partySize: "6",
    date: "2026-12-03",
    time: "06:00 PM (Dinner Rush)",
    diningType: "Ala Carte / Others in the Menu",
    tableId: "table-14",
    tableLabel: "Table 14",
    menuSelection: "Full Pak Meal, 10 pcs Chicken Bucket",
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.sanitized?.tableId, "table-14");
  assert.equal(valid.sanitized?.tableLabel, "Table 14");
  assert.equal(valid.sanitized?.menuSelection, "Full Pak Meal, 10 pcs Chicken Bucket");

  const payload = buildNewReservationPayload({
    referenceCode: "PAK-2026-7788",
    branchId: "san-jose",
    branchName: "Pak na Pak - San Jose Main",
    fullName: valid.sanitized.fullName,
    phone: valid.sanitized.phone,
    email: valid.sanitized.email,
    partySize: valid.sanitized.partySize,
    date: valid.sanitized.date,
    time: valid.sanitized.time,
    diningType: valid.sanitized.diningType,
    tableId: valid.sanitized.tableId,
    tableLabel: valid.sanitized.tableLabel,
    menuSelection: valid.sanitized.menuSelection,
    userId: "uid_999",
    authProvider: "google",
    emailVerified: true,
  });
  assert.equal(payload.tableId, "table-14");
  assert.equal(payload.tableLabel, "Table 14");
  assert.equal(payload.menuSelection, "Full Pak Meal, 10 pcs Chicken Bucket");

  const msg = buildReservationMessengerText({
    referenceCode: "PAK-2026-7788",
    branchName: "Pak na Pak - San Jose Main",
    fullName: "Juan Dela Cruz",
    phone: "09171234567",
    email: "juan@example.com",
    authProvider: "google",
    partySize: "6 Persons",
    date: "2026-12-03",
    time: "06:00 PM (Dinner Rush)",
    diningLabel: "Ala Carte / Others in the Menu",
    tableLabel: "Table 14",
    menuSelection: "Full Pak Meal, 10 pcs Chicken Bucket",
  });
  assert.match(msg, /Table 14/);
  assert.match(msg, /10 pcs Chicken Bucket/);
});
