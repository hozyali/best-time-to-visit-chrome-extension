"use strict";
/* Pure search/ranking logic. Loaded by popup.html as a classic script and
   required directly by the Node tests (UMD-style export at the bottom). */
(function (root) {
  var MONTH_NAMES = ["January","February","March","April","May","June",
    "July","August","September","October","November","December"];

  function normalize(text) {
    return String(text || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function searchPlaces(places, query, limit) {
    var q = normalize(query);
    limit = limit || 8;
    if (!q) return places.slice(0, limit);
    var scored = [];
    places.forEach(function (place) {
      var name = normalize(place.name);
      var haystack = [name, normalize(place.slug), normalize(place.country),
        normalize(place.locality)].join(" ");
      var score = -1;
      if (name === q) score = 100;
      else if (name.indexOf(q) === 0) score = 80;
      else if (name.split(" ").some(function (w) { return w.indexOf(q) === 0; })) score = 60;
      else if (haystack.indexOf(q) !== -1) score = 40;
      else if (q.split(" ").every(function (w) { return haystack.indexOf(w) !== -1; })) score = 20;
      if (score >= 0) scored.push({ place: place, score: score });
    });
    scored.sort(function (a, b) {
      return b.score - a.score || a.place.name.localeCompare(b.place.name);
    });
    return scored.slice(0, limit).map(function (s) { return s.place; });
  }

  /* Best months: comfort score first, ties broken by fewer rain days,
     then less rain. Mirrors the method used to build data/destinations.json. */
  function rankedMonths(place) {
    return place.months.slice().sort(function (a, b) {
      return b.comfort_score - a.comfort_score ||
        a.rain_days - b.rain_days || a.rain_mm - b.rain_mm;
    });
  }

  function bestMonths(place, count) {
    return rankedMonths(place).slice(0, count || 3);
  }

  function monthGuideUrl(place, month) {
    return place.guide_url + MONTH_NAMES[month - 1].toLowerCase() + "/";
  }

  var api = { MONTH_NAMES: MONTH_NAMES, normalize: normalize,
    searchPlaces: searchPlaces, rankedMonths: rankedMonths,
    bestMonths: bestMonths, monthGuideUrl: monthGuideUrl };
  root.WWWSearch = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : this);
