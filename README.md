# Best Month to Visit — WorldWeatherWeb (Chrome extension)

![WorldWeatherWeb](https://img.shields.io/badge/WorldWeatherWeb-climate%20data-0b3d66) ![License](https://img.shields.io/badge/license-see%20LICENSE-green) ![Destinations](https://img.shields.io/badge/destinations-158-blue)

> Free travel-weather tools and climate data from [WorldWeatherWeb](https://worldweatherweb.com) · [WordPress plugin](https://wordpress.org/plugins/worldweatherweb-climate-widget/) · [Widget picker](https://worldweatherweb.com/widget/)


Search 158 travel destinations and see their **best months to visit**, month
by month: average high/low temperatures, rain days and a 1–10 comfort score.
All data is bundled in the extension, so it works fully offline with no
tracking, no accounts and no network requests.

Built by [WorldWeatherWeb](https://worldweatherweb.com/) — the same climate
normals published in the destination guides there (NASA POWER 2001–2020
climatology; sunshine from Meteostat where available, otherwise a
NASA-derived proxy). Country and US-state rows represent one named locality,
shown in the popup.

Also from WorldWeatherWeb: the free
[WordPress climate widget plugin](https://wordpress.org/plugins/worldweatherweb-climate-widget/) —
add the same month-by-month climate card to any WordPress post or page.

## Features

- **Popup search** over 158 places (100 cities, 38 countries, 20 US states),
  by name or country.
- **Best months** ranked by comfort score, ties broken by fewer rain days,
  then less rain — top 3 highlighted, full 12-month table underneath.
- Every month links to its full guide, e.g.
  [Bali in March](https://worldweatherweb.com/weather/bali/march/).
- **Optional page highlighting:** one click wraps destination names on the
  current page in a highlight whose tooltip shows the best months. It runs
  only on your click (`activeTab` + `scripting`), reads the page locally,
  sends nothing anywhere, and a second click removes the highlights.
  See [PRIVACY.md](PRIVACY.md).

## Install (unpacked, free)

The extension is not on the Chrome Web Store yet (see below), so install it
unpacked — this is free and takes a minute:

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome (or any Chromium browser: Edge,
   Brave, Arc…).
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select this folder (the one containing
   `manifest.json`).
5. Pin "Best Month to Visit" from the puzzle-piece menu and click it.

Chrome may warn that developer-mode extensions are enabled; that is normal
for unpacked installs.

## Chrome Web Store status — on hold, owner's decision

Publishing is deliberately **not** done yet. It needs, exactly:

- A Chrome Web Store developer account: a Google account plus a **one-time
  US $5 registration fee** (paid by card) — spending decision for the
  WorldWeatherWeb owner.
- A decision on **which Google account** owns the listing (it is hard to
  transfer later).
- Listing assets: 128×128 icon (included), at least one 1280×800 screenshot,
  short + detailed descriptions, category (Travel), support email.
- A public privacy-policy URL ([PRIVACY.md](PRIVACY.md) can be hosted, e.g.
  on worldweatherweb.com) and the store's data-use declarations (this
  extension collects no data).
- Google review (typically days; the `activeTab`/`scripting` permissions
  will need the justification already written in PRIVACY.md).

Until then the unpacked install above is the supported route.

## Data

`data/destinations.json` (158 places × 12 months) is generated from the
WorldWeatherWeb climate-normals dataset:

```sh
python3 tools/build-data.py [path-to-worldweatherweb-climate-normals.csv]
```

## Tests

```sh
node --check popup.js && node --check content.js && node --check lib/search.js
node --test tests/search.test.js
```

## License

[MIT](LICENSE). Climate figures are WorldWeatherWeb's published normals;
attribution to [worldweatherweb.com](https://worldweatherweb.com/) is
appreciated when you reuse them.