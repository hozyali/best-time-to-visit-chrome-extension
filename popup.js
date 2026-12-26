"use strict";
var places = [];
var searchInput = document.getElementById("search");
var resultsEl = document.getElementById("results");
var detailEl = document.getElementById("detail");
var statusEl = document.getElementById("status");

function el(tag, text, className) {
  var node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function renderResults() {
  var matches = WWWSearch.searchPlaces(places, searchInput.value, 8);
  resultsEl.textContent = "";
  if (!matches.length) {
    resultsEl.appendChild(el("li", "No destination matches that search."));
    return;
  }
  matches.forEach(function (place) {
    var li = el("li");
    var btn = el("button");
    btn.type = "button";
    btn.appendChild(el("span", place.name + " "));
    btn.appendChild(el("span", place.country, "where"));
    btn.appendChild(el("span",
      "Best: " + WWWSearch.bestMonths(place, 1)[0].month_name, "best"));
    btn.addEventListener("click", function () { renderDetail(place); });
    li.appendChild(btn);
    resultsEl.appendChild(li);
  });
}

function renderDetail(place) {
  detailEl.hidden = false;
  detailEl.textContent = "";
  detailEl.appendChild(el("h2", place.name));
  var sub = place.country;
  if (place.locality && place.locality !== place.name) {
    sub += " · normals for " + place.locality;
  }
  detailEl.appendChild(el("p", sub, "sub"));

  var chips = el("div", null, "chips");
  WWWSearch.bestMonths(place, 3).forEach(function (m, i) {
    chips.appendChild(el("span",
      (i + 1) + ". " + m.month_name + " (" + m.comfort_score + "/10)", "chip"));
  });
  detailEl.appendChild(chips);

  var topMonths = {};
  WWWSearch.bestMonths(place, 3).forEach(function (m) { topMonths[m.month] = true; });
  var table = el("table");
  var head = el("tr");
  ["Month", "High", "Low", "Rain days", "Score"].forEach(function (h) {
    head.appendChild(el("th", h));
  });
  table.appendChild(head);
  place.months.forEach(function (m) {
    var row = el("tr", null, topMonths[m.month] ? "top" : null);
    var monthCell = el("td");
    var link = el("a", m.month_name);
    link.href = WWWSearch.monthGuideUrl(place, m.month);
    link.target = "_blank"; link.rel = "noopener";
    monthCell.appendChild(link);
    row.appendChild(monthCell);
    row.appendChild(el("td", m.high_c.toFixed(1) + "°C"));
    row.appendChild(el("td", m.low_c.toFixed(1) + "°C"));
    row.appendChild(el("td", String(m.rain_days)));
    var score = el("td", m.comfort_score + "/10 ");
    var bar = el("span", null, "bar");
    bar.style.width = (m.comfort_score * 4) + "px";
    score.appendChild(bar);
    row.appendChild(score);
    table.appendChild(row);
  });
  detailEl.appendChild(table);

  var p = el("p");
  var guide = el("a", "Full " + place.name + " climate guide →");
  guide.href = place.guide_url; guide.target = "_blank"; guide.rel = "noopener";
  p.appendChild(guide);
  detailEl.appendChild(p);
}

searchInput.addEventListener("input", renderResults);

document.getElementById("highlight").addEventListener("click", function () {
  if (typeof chrome === "undefined" || !chrome.tabs || !chrome.scripting) {
    statusEl.textContent = "Highlighting needs the extension context.";
    return;
  }
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    if (!tabs[0]) return;
    chrome.scripting.executeScript(
      { target: { tabId: tabs[0].id }, files: ["content.js"] },
      function () {
        statusEl.textContent = chrome.runtime.lastError
          ? "Cannot highlight on this page (" + chrome.runtime.lastError.message + ")."
          : "Destinations highlighted — hover one for its best months. Click again to clear.";
      });
  });
});

fetch("data/destinations.json")
  .then(function (r) { return r.json(); })
  .then(function (data) { places = data.places; renderResults(); })
  .catch(function () { statusEl.textContent = "Could not load bundled data."; });
