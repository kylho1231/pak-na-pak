import test from "node:test";
import assert from "node:assert/strict";
import {
  buildNewReservationPayload,
  buildReservationMessengerText,
  generateReservationRefCode,
  parseAllowedAdminEmails,
  validateReservationInput,
} from "../packages/shared/src/reservationUtils.ts";
import {
  formatUnliPakDiningLabel,
  isUnlimitedItem,
  resolveUnliPakCode,
} from "../packages/shared/src/storeData.ts";

test("generateReservationRefCode formats PAK-YYYY-XXXX", () => {
  const code = generateReservationRefCode();
  assert.match(code, /^PAK-\d{4}-\d{4}$/);
});

test("validateReservationInput accepts valid booking and trims whitespace", () => {
  const result = validateReservationInput({
    fullName: "  Maria Clara Santos  ",
    phone: " 0917  555  4321 ",
    email: "Maria.Santos@Gmail.com",
    partySize: "4",
    date: "2026-12-20",
    time: "06:00 PM",
    diningType: "Unlimited Samgyupsal (Set B)",
    notes: "  Window table please  ",
  });

  assert.equal(result.ok, true);
  assert.equal(result.sanitized?.fullName, "Maria Clara Santos");
  assert.equal(result.sanitized?.phone, "0917 555 4321");
  assert.equal(result.sanitized?.email, "maria.santos@gmail.com");
  assert.equal(result.sanitized?.partySize, "4 Persons");
  assert.equal(result.sanitized?.notes, "Window table please");
});

test("validateReservationInput requires an exact positive whole-number guest count", () => {
  for (const partySize of ["0", "-2", "2.5", "4 Persons"]) {
    assert.equal(
      validateReservationInput({
        fullName: "Juan Dela Cruz",
        phone: "09175554321",
        email: "juan@example.com",
        partySize,
        date: "2026-12-20",
        time: "18:00",
        diningType: "Samgyupsal",
      }).ok,
      false,
      `expected ${partySize} to be rejected`
    );
  }

  const soloReservation = validateReservationInput({
    fullName: "Juan Dela Cruz",
    phone: "09175554321",
    email: "juan@example.com",
    partySize: "1",
    date: "2026-12-20",
    time: "18:00",
    diningType: "Samgyupsal",
  });
  assert.equal(soloReservation.sanitized?.partySize, "1 Person");
});

test("validateReservationInput rejects invalid name, phone, email, or date", () => {
  assert.equal(
    validateReservationInput({
      fullName: "A",
      phone: "09175554321",
      email: "a@b.com",
      partySize: "2",
      date: "2026-12-20",
      time: "18:00",
      diningType: "Samgyupsal",
    }).ok,
    false
  );

  assert.equal(
    validateReservationInput({
      fullName: "Juan Dela Cruz",
      phone: "123",
      email: "juan@example.com",
      partySize: "2",
      date: "2026-12-20",
      time: "18:00",
      diningType: "Samgyupsal",
    }).ok,
    false
  );

  assert.equal(
    validateReservationInput({
      fullName: "Juan Dela Cruz",
      phone: "09175554321",
      email: "not-an-email",
      partySize: "2",
      date: "2026-12-20",
      time: "18:00",
      diningType: "Samgyupsal",
    }).ok,
    false
  );
});

test("buildNewReservationPayload omits government ID fields and strips non-HTTP photoURL", () => {
  const payload = buildNewReservationPayload({
    referenceCode: "PAK-2026-9911",
    branchId: "san-jose",
    branchName: "Pak na Pak San Jose Main",
    fullName: "Bea Roxas",
    phone: "0920-888-7711",
    email: "bea@example.com",
    partySize: "4 Persons",
    date: "2026-12-24",
    time: "07:00 PM",
    diningType: "Unlimited Samgyupsal (Set B)",
    samgyupSet: "Set B",
    userId: "uid-123456",
    authProvider: "google",
    emailVerified: true,
    photoURL: "javascript:alert(1)",
  });

  assert.equal(payload.status, "pending");
  assert.equal(payload.authProvider, "google");
  assert.equal("idFileName" in payload, false);
  assert.equal("idFileDataUrl" in payload, false);
  assert.equal("photoURL" in payload, false);
});

test("buildReservationMessengerText reflects verified account without Government ID text", () => {
  const text = buildReservationMessengerText({
    referenceCode: "PAK-2026-1122",
    branchName: "Pak na Pak Sibalom Branch",
    fullName: "Juan Dela Cruz",
    phone: "0917-123-4567",
    email: "juan@gmail.com",
    authProvider: "google",
    partySize: "6 Persons",
    date: "2026-12-25",
    time: "12:30 PM",
    diningLabel: "Pak Family Feast",
  });

  assert.match(text, /Google Account/);
  assert.doesNotMatch(text, /Government ID/i);
});

test("parseAllowedAdminEmails normalizes casing and whitespace", () => {
  const parsed = parseAllowedAdminEmails(
    " JhonkylhoEstrabo@Gmail.com , staff@paknapak.ph , "
  );
  assert.equal(parsed.has("jhonkylhoestrabo@gmail.com"), true);
  assert.equal(parsed.has("staff@paknapak.ph"), true);
  assert.equal(parsed.size, 2);
});

test("isUnlimitedItem matches Unli Pak A/B/C and Samgyupsal while excluding regular deliveries", () => {
  assert.equal(isUnlimitedItem({ id: "unli-pak-a", category: "unlimited", name: "Unli Pak A" }), true);
  assert.equal(isUnlimitedItem({ id: "unli-pak-b", category: "unlimited", name: "Unli Pak B" }), true);
  assert.equal(isUnlimitedItem({ id: "unli-pak-c", category: "unlimited", name: "Unli Pak C" }), true);
  assert.equal(isUnlimitedItem({ id: "samgyup-set-b", category: "samgyupsal", name: "Samgyupsal Set B" }), true);
  assert.equal(isUnlimitedItem({ id: "pak-meal", category: "ala-carte", name: "Full Pak Meal" }), false);
});

test("resolveUnliPakCode and formatUnliPakDiningLabel map Unli Pak A, B, and C cleanly", () => {
  assert.equal(resolveUnliPakCode("unli-pak-a"), "Unli Pak A");
  assert.equal(resolveUnliPakCode("unli-pak-b"), "Unli Pak B");
  assert.equal(resolveUnliPakCode("unli-pak-c"), "Unli Pak C");
  assert.match(formatUnliPakDiningLabel("Unli Pak C"), /Unli Pak C.*₱299\/head/);
});

test("buildNewReservationPayload preserves unliPackage cleanly", () => {
  const payload = buildNewReservationPayload({
    referenceCode: "PAK-2026-3311",
    branchId: "sibalom",
    branchName: "Pak na Pak Sibalom Branch",
    fullName: "Juan Dela Cruz",
    phone: "0917-123-4567",
    email: "juan@gmail.com",
    partySize: "4 Persons",
    date: "2026-12-28",
    time: "06:00 PM",
    diningType: formatUnliPakDiningLabel("Unli Pak B"),
    unliPackage: "Unli Pak B",
    userId: "uid-999111",
    authProvider: "google",
    emailVerified: true,
  });

  assert.equal(payload.unliPackage, "Unli Pak B");
  assert.equal("samgyupSet" in payload, false);
});
