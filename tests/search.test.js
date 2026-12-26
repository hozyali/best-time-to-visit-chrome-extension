"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const search = require("../lib/search.js");

const root = path.join(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "data/destinations.json"), "utf8"));

test("bundled data holds 158 real places x 12 months", () => {
  assert.strictEqual(data.place_count, 158);
  assert.strictEqual(data.places.length, 158);
  for (const place of data.places) {
    assert.strictEqual(place.months.length, 12, place.slug);
    assert.match(place.guide_url, /^https:\/\/worldweatherweb\.com\/weather\//);
  }
});

test("Bali: August is the best month, March figures are real", () => {
  const bali = data.places.find((p) => p.slug === "bali");
  assert.ok(bali);
  assert.strictEqual(search.bestMonths(bali, 1)[0].month_name, "August");
  assert.deepStrictEqual(bali.best_months, [8, 7, 9]);  // recalibrated comfort scores
  const march = bali.months[2];
  assert.strictEqual(march.high_c, 28.2);
  assert.strictEqual(march.rain_days, 24.4);
  assert.strictEqual(search.monthGuideUrl(bali, 3),
    "https://worldweatherweb.com/weather/bali/march/");
});

test("search finds places by name, slug words and country", () => {
  assert.strictEqual(search.searchPlaces(data.places, "bali")[0].slug, "bali");
  assert.strictEqual(search.searchPlaces(data.places, "new york city")[0].slug, "new-york-city");
  assert.strictEqual(search.searchPlaces(data.places, "new york")[0].slug, "new-york"); // the state
  assert.ok(search.searchPlaces(data.places, "indonesia").some((p) => p.slug === "bali"));
  assert.deepStrictEqual(search.searchPlaces(data.places, "zzzznope"), []);
});

test("manifest is valid MV3 and every referenced file exists", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
  assert.strictEqual(manifest.manifest_version, 3);
  assert.strictEqual(manifest.action.default_popup, "popup.html");
  const files = ["popup.html", "popup.js", "popup.css", "content.js",
    "lib/search.js", "data/destinations.json",
    ...Object.values(manifest.icons)];
  for (const f of files) assert.ok(fs.existsSync(path.join(root, f)), f);
  // No broad host access: highlighting is activeTab + scripting, on click only.
  assert.deepStrictEqual(manifest.permissions.sort(), ["activeTab", "scripting"]);
  assert.strictEqual(manifest.host_permissions, undefined);
  assert.strictEqual(manifest.content_scripts, undefined);
});
