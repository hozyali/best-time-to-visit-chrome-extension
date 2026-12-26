"use strict";
/* Optional, on-demand only: injected by popup.js via chrome.scripting when
   the user clicks "Highlight destinations on this page" (activeTab).
   Nothing runs on pages by itself. Clicking again removes the highlights. */
(function () {
  var MARK_CLASS = "www-best-month-highlight";
  var existing = document.querySelectorAll("mark." + MARK_CLASS);
  if (existing.length) {
    existing.forEach(function (mark) {
      mark.replaceWith(document.createTextNode(mark.textContent));
    });
    return;
  }

  fetch(chrome.runtime.getURL("data/destinations.json"))
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var byName = {};
      data.places.forEach(function (place) {
        if (place.name.length < 4) return; // avoid noisy short names
        var best = place.best_months.map(function (m) {
          return place.months[m - 1].month_name;
        }).join(", ");
        byName[place.name] = "Best months to visit " + place.name + ": " +
          best + " — worldweatherweb.com";
      });
      var names = Object.keys(byName).sort(function (a, b) {
        return b.length - a.length;
      });
      var pattern = new RegExp("\\b(" + names.map(function (n) {
        return n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }).join("|") + ")\\b", "g");

      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          var parent = node.parentElement;
          if (!parent || /^(SCRIPT|STYLE|TEXTAREA|INPUT|MARK|A)$/.test(parent.tagName)) {
            return NodeFilter.FILTER_REJECT;
          }
          pattern.lastIndex = 0;
          return pattern.test(node.nodeValue)
            ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });
      var nodes = [];
      while (walker.nextNode() && nodes.length < 300) nodes.push(walker.currentNode);

      var highlighted = 0;
      nodes.forEach(function (node) {
        if (highlighted >= 200) return;
        var frag = document.createDocumentFragment();
        var last = 0, match;
        pattern.lastIndex = 0;
        while ((match = pattern.exec(node.nodeValue)) !== null && highlighted < 200) {
          frag.appendChild(document.createTextNode(
            node.nodeValue.slice(last, match.index)));
          var mark = document.createElement("mark");
          mark.className = MARK_CLASS;
          mark.textContent = match[0];
          mark.title = byName[match[0]];
          mark.style.background = "#fff3b0";
          mark.style.borderRadius = "2px";
          frag.appendChild(mark);
          last = match.index + match[0].length;
          highlighted++;
        }
        frag.appendChild(document.createTextNode(node.nodeValue.slice(last)));
        node.replaceWith(frag);
      });
    })
    .catch(function () { /* page left untouched on any failure */ });
})();
