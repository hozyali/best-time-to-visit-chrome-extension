# Privacy

This extension collects nothing.

- All climate data is bundled in `data/destinations.json`; the popup makes
  **no network requests** and works fully offline.
- No analytics, no cookies, no accounts, no storage of your searches.
- The optional "Highlight destinations on this page" button runs only when
  you click it (`activeTab` + `scripting` permissions). It reads the text of
  the current tab locally to wrap destination names in `<mark>` elements and
  sends nothing anywhere. Clicking again removes the highlights.
- Links in the popup go to https://worldweatherweb.com/ only when you click
  them.
