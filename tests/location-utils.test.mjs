import test from "node:test";
import assert from "node:assert/strict";
import {
  ANTIQUE_BARANGAYS,
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsPinUrl,
  getGpsAccuracyStatus,
  resolveAntiqueAreaName,
} from "../packages/shared/src/antiqueLocation.ts";

test("Funda-Dalipe coordinates resolve to Funda-Dalipe even when OSM falsely reports village: Badiang", () => {
  const brokenOsmForFunda = {
    suburb: "Poblacion",
    village: "Badiang",
    town: "San Jose de Buenavista",
  };
  const resolved = resolveAntiqueAreaName(10.7639, 121.9312, brokenOsmForFunda);
  assert.equal(resolved.barangayId, "funda-dalipe");
  assert.equal(resolved.barangayName, "Funda-Dalipe");
  assert.equal(resolved.addressText, "Funda-Dalipe, San Jose de Buenavista, Antique");
  assert.ok(!resolved.addressText.toLowerCase().includes("badiang"));
});

test("Evelio Javier Airport in Funda-Dalipe resolves to Funda-Dalipe even with OSM village: Badiang", () => {
  const brokenOsmAirport = {
    aeroway: "Evelio Javier Airport",
    road: "Airport Access Road",
    village: "Badiang",
    town: "San Jose de Buenavista",
  };
  const resolved = resolveAntiqueAreaName(10.768, 121.932, brokenOsmAirport);
  assert.equal(resolved.barangayId, "funda-dalipe");
  assert.equal(
    resolved.addressText,
    "Airport Access Road, Funda-Dalipe, San Jose de Buenavista, Antique"
  );
});

test("Genuine Badiang coordinates still resolve to Badiang", () => {
  const resolved = resolveAntiqueAreaName(10.7663, 121.9476, {
    village: "Badiang",
    town: "San Jose de Buenavista",
  });
  assert.equal(resolved.barangayId, "badiang");
  assert.equal(resolved.addressText, "Badiang, San Jose de Buenavista, Antique");
});

test("Pak na Pak San Jose Main / Poblacion does not get mislabeled as Maybato North", () => {
  const resolved = resolveAntiqueAreaName(10.741896, 121.93939, {
    road: "Gobierno Street",
    neighbourhood: "Bugante Point",
    quarter: "Malaiba",
    suburb: "Poblacion",
    village: "Maybato North",
    town: "San Jose de Buenavista",
  });
  assert.equal(resolved.barangayId, "poblacion");
  assert.ok(resolved.addressText.includes("Town Proper (Poblacion)"));
  assert.ok(!resolved.addressText.includes("Maybato North"));
});

test("GPS accuracy status warns on coarse Wi-Fi / cell-tower fixes (>180m)", () => {
  const coarse = getGpsAccuracyStatus(2400);
  assert.equal(coarse.level, "approximate");
  assert.equal(coarse.needsVerify, true);

  const exact = getGpsAccuracyStatus(25);
  assert.equal(exact.level, "exact");
  assert.equal(exact.needsVerify, false);
});

test("Google Maps pin & embed helpers and Funda-Dalipe preset exist", () => {
  const funda = ANTIQUE_BARANGAYS.find((b) => b.id === "funda-dalipe");
  assert.ok(funda);
  assert.equal(
    buildGoogleMapsPinUrl(funda.lat, funda.lng),
    "https://www.google.com/maps?q=10.763900,121.931200"
  );
  assert.equal(
    buildGoogleMapsEmbedUrl(funda.lat, funda.lng),
    "https://maps.google.com/maps?q=10.763900,121.931200&hl=en&z=17&output=embed"
  );
});
