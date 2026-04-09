# PLAN.md — "The Search Is Coming Home" (Extended)
## Exoplanet Discovery Animated Scatter Plot + Star System View

---

## Context

This plan extends the visualization from the Plan + Implement exercise. The core animated scatter plot (discovery year vs. distance, colored by equilibrium temperature) is carried forward unchanged. New requirement: incorporate `stars.csv` host star data, surfaced through a clickable system view sidebar.

**Story:** As we find planets closer to Earth, what do we know about the stars they orbit? Clicking any planet reveals its host star and all sibling planets in the system.

**Audience:** Amateur astronomers — comfortable with stellar classifications, light-years, habitable zones.

**Input files:**
- `exoplanets.csv` — 1,174 planets (carried from plan exercise)
- `stars.csv` — host star properties, joins on `hostname = star_name`
- `exoplanets_data_dictionary.csv` — column reference
- `stars_data_dictionary.csv` — column reference

**Output:** `index.html` + `chart.js` + `style.css` + `starfield.js` — opens directly in browser, no build step.

---

## Library Decision: D3.js v7

Same as prior exercise. No change.

---

## Phase 0 — Setup

**Deliverable:** All required files present in `extend excercise/` and opening in browser without errors.

### Steps
1. Copy from `plan exercise/` into `extend excercise/`:
   - `index.html`
   - `chart.js`
   - `style.css`
   - `starfield.js`
   - `exoplanets.csv`
2. Open `index.html` in browser — confirm scatter plot loads and animates correctly before touching any code

### Verification
- [ ] Browser opens `index.html` with no console errors
- [ ] Scatter plot animates from 2002 → 2025
- [ ] All 1,163+ dots render

---

## Phase 1 — Data Preparation (Updated: Dual Dataset)

**Deliverable:** `loadData()` returns a clean planet array, each planet enriched with its host star's properties where a match exists.

### Steps

**Exoplanet data (unchanged from prior plan):**
1. Load `exoplanets.csv` via `d3.csv()`
2. Parse numeric fields: `sy_dist`, `pl_eqt`, `pl_rade`, `disc_year`
3. Convert `sy_dist` parsecs → light-years: `ly = sy_dist * 3.26`
4. Hard-code TRAPPIST-1 distance: `sy_dist = 72.14` parsecs (235 ly)
5. Drop rows missing `sy_dist` after fix (~11 planets)
6. Attach `temp_class` label per planet:

| pl_eqt (K) | label |
|---|---|
| < 150 | Frozen |
| 150–273 | Cold |
| 273–373 | Potentially habitable |
| 373–700 | Hot |
| > 700 | Scorching |

**Star data (new):**
7. Load `stars.csv` via `d3.csv()` in parallel with exoplanet load (`Promise.all`)
8. Parse numeric fields: `teff_k`, `mass_solar`, `radius_solar`, `metallicity_fe_h`, `num_planets`
9. Build a `Map` keyed by `star_name` for O(1) lookup:
   ```js
   const starMap = new Map(stars.map(s => [s.star_name, s]));
   ```
10. Left-join onto each planet:
    ```js
    planet.star = starMap.get(planet.hostname) || null;
    ```
    Planets with no star match keep `star = null` — they still render, sidebar shows "Star data unavailable."

### Verification
- [ ] Row count: 1,163+ planets after TRAPPIST-1 fix and filtering
- [ ] `disc_year` range: 2002–2025
- [ ] `ly` range: ~21–~26,000
- [ ] All rows have `pl_eqt` (no nulls)
- [ ] TRAPPIST-1 b–h all have `ly = 235`
- [ ] At least one planet's `.star` property is non-null (log to console to verify join worked)
- [ ] Planets with no star match have `.star = null` without crashing

---

## Phase 2 — Static Chart Foundation

**Deliverable:** All 1,163+ dots rendered correctly on a static (non-animated) SVG.

### Dimensions
```
width: 900px, height: 580px
margins: top 50, right 150, bottom 70, left 80
```

### Scales
- **X:** `d3.scaleLinear().domain([2002, 2026]).range([left, right])`
- **Y:** `d3.scaleLog().domain([15, 30000]).range([bottom, top])`
  - Custom ticks: [20, 40, 100, 250, 500, 1000, 2500, 5000, 10000, 25000]
- **Color:** `d3.scaleLinear()` multi-stop anchored at habitable zone:
  ```js
  .domain([100, 273, 323, 700, 1500])
  .range(['#4fc3f7', '#4caf50', '#c5e1a5', '#ff9800', '#e53935'])
  .clamp(true)
  ```

### Dot rendering
- `r = 4px`, `opacity = 0.8`, `stroke = none`
- Cursor changes to `pointer` on hover (signals clickability)

### Axes
- X-axis: year ticks every 2 years, label "Year of Discovery"
- Y-axis: log ticks at key distances, label "Distance from Earth (light-years)"

### Verification
- [ ] Gliese 12 b visible near bottom-right (~39.8 ly, 2024)
- [ ] Direct-imaging outliers clustered top-left
- [ ] Log scale renders — dots not compressed at bottom
- [ ] Color gradient visible across the cloud
- [ ] Cursor shows pointer on dot hover

---

## Phase 3 — Animation

**Deliverable:** Play/pause button + year scrubber that reveals planets chronologically.

### State
```js
let currentYear = 2002;
let playing = false;
let interval = null;
```

### Play mechanism
- `setInterval` stepping `currentYear` by 1 every **500ms**
- On each step: reveal new year's dots (`opacity 0 → 0.8`)
- Stop at 2025, auto-pause

### Scrubber
- `<input type="range" min=2002 max=2025>` — synced bidirectionally with `currentYear`
- Dragging scrubber pauses auto-play

### Milestone markers
- Vertical dashed lines at x=2009 (Kepler) and x=2018 (TESS)
- Fade in when animation reaches those years

### Verification
- [ ] Play starts from 2002, each year adds new dots
- [ ] Pause stops animation mid-sequence
- [ ] Scrubber dragged to 2024 shows all pre-2025 planets
- [ ] Milestone markers appear at 2009 and 2018
- [ ] All 1,163+ dots present after reaching 2025

---

## Phase 4 — Callouts & Trend Annotation

**Deliverable:** 3 planet callouts + 1 trend annotation appearing at the correct animation year.

### Planet callouts

| Planet | Appears at year | Label text |
|---|---|---|
| LTT 1445 A b | 2019 | "LTT 1445 A b — 22 ly" |
| Gliese 12 b | 2024 | "Gliese 12 b — 40 ly, ~42°C" |
| TRAPPIST-1 b | 2017 | "TRAPPIST-1 — 7 Earth-sized worlds" |

### Trend annotation
- Appears at year 2024
- Compute median `ly` for 2009 and 2024 cohorts
- Render: `"Median discovery: ~2,400 ly in 2009 → ~180 ly in 2024"`
- Use median (not mean) — distance data is right-skewed

### Verification
- [ ] Each callout appears in the correct year
- [ ] Leader lines point accurately to their dot
- [ ] Trend annotation shows correct computed medians
- [ ] No label overlaps axes or each other

---

## Phase 5 — Legend & Polish

**Deliverable:** Color legend, title, subtitle.

### Color legend
- Vertical gradient bar, right margin of chart
- Height: 200px, width: 16px
- Labels: Frozen (100K), Habitable ↕ (273K), Hot (700K), Scorching (1500K)
- Green zone bracket labeled "Habitable range"
- Footer note: "Temperature estimated from stellar properties for most planets"

### Title block
```
Title:    The Search Is Coming Home
Subtitle: Exoplanet discoveries by distance from Earth, 2002–2025
```

### Verification
- [ ] Gradient bar shows correct colors
- [ ] Green zone labeled and visually distinct
- [ ] Title and subtitle readable
- [ ] Chart renders in Chrome/Firefox/Safari at 1440px wide

---

## Phase 6 — System View Sidebar (New)

**Deliverable:** Clicking any dot opens a sidebar panel showing host star properties and all sibling planets. Sidebar lives alongside the chart — chart does not resize.

### Layout structure (HTML update)

Wrap existing `#chart-container` in a flex row:

```html
<div id="viz-wrapper">         <!-- display: flex; flex-direction: row -->
  <div id="chart-container">   <!-- existing, unchanged -->
    ...
  </div>
  <div id="system-panel">      <!-- new, hidden by default -->
    <button id="panel-close">×</button>
    <div id="panel-content"></div>
  </div>
</div>
```

### Sidebar dimensions
```
width: 260px
background: #0d1117
border-left: 1px solid #30363d
padding: 20px
overflow-y: auto
hidden by default (display: none)
```

### Click interaction on dots

Add click handler to each dot in `addYearDots()`:

```js
.on('click', (event, d) => {
  event.stopPropagation();
  openSystemPanel(d, planets);
})
```

Selected dot gets a highlight ring:
- Remove previous highlight ring
- Append a `circle` with `r=8`, `fill=none`, `stroke=#e6edf3`, `stroke-width=1.5`

Clicking the SVG background (not a dot) closes the panel.

### `openSystemPanel(planet, allPlanets)` function

1. Show `#system-panel`
2. Find host star: `planet.star`
3. Find siblings: `allPlanets.filter(p => p.hostname === planet.hostname && p.pl_name !== planet.pl_name)`
4. Derive stellar class from `teff_k`:

| teff_k (K) | Spectral class |
|---|---|
| < 3,700 | M (Red dwarf) |
| 3,700–5,200 | K (Orange dwarf) |
| 5,200–6,000 | G (Yellow dwarf, like Sun) |
| 6,000–7,500 | F (Yellow-white) |
| > 7,500 | A/B/O (Hot star) |

5. Populate `#panel-content` with:

```
★ [Star name]           [Spectral class]
──────────────────────────────
Temp       [teff_k] K
Mass       [mass_solar] ☉
Radius     [radius_solar] ☉
Metal.     [metallicity_fe_h] [Fe/H]
Planets    [num_planets]

── Selected Planet ────────────
[pl_name]
[ly] ly · [pl_eqt] K · [temp_class]

── Siblings ───────────────────
[table: name | temp K | class | size ⊕]
[one row per sibling, sorted by pl_eqt asc]
```

If `planet.star === null`:
- Show star name (from `hostname`) and "Star data unavailable"
- Still show selected planet + siblings from exoplanet data

### Close behavior
- `×` button sets `#system-panel` to hidden, removes highlight ring
- Clicking SVG background also closes panel

### Verification
- [ ] Clicking a dot opens sidebar with correct star data
- [ ] Highlight ring appears on selected dot, removed on close
- [ ] TRAPPIST-1 shows 6 siblings in the list (7 planets total — one is selected)
- [ ] Planets with `star = null` show "Star data unavailable" without crashing
- [ ] Gliese 12 b panel shows M-class star, 1 planet system
- [ ] Close button and background click both dismiss panel
- [ ] Sidebar scrolls if sibling list is long
- [ ] Animation continues playing while sidebar is open

---

## File Structure

```
extend excercise/
├── PLAN.md                      ← this file
├── README.md                    ← exercise instructions
├── index.html                   ← updated: adds #viz-wrapper, #system-panel
├── chart.js                     ← updated: dual load, star join, sidebar logic
├── style.css                    ← updated: sidebar styles
├── starfield.js                 ← unchanged
├── exoplanets.csv               ← copied from plan exercise/
├── exoplanets_data_dictionary.csv
├── stars.csv                    ← new dataset
└── stars_data_dictionary.csv
```

---

## Implementation Notes (for fresh context)

- D3 v7 from CDN: `https://d3js.org/d3.v7.min.js`
- CSV paths: `./exoplanets.csv` and `./stars.csv` (relative, same directory)
- Load both CSVs with `Promise.all([d3.csv('./exoplanets.csv'), d3.csv('./stars.csv')])`
- TRAPPIST-1 hard-code: set `sy_dist = 72.14` before parsing (null in dataset)
- Star join: left-join only — never drop a planet because its star is missing
- Spectral class derived at render time from `teff_k` — not stored in data
- Sidebar is pure HTML/CSS — no D3 needed for the panel itself
- Color scale and animation logic are unchanged from prior plan
- Use median (not mean) for trend annotation
- Do not encode dot size — fixed r=4px
- Animation plays on load after 1-second delay

---

## Definition of Done

**Carried from prior plan:**
- [ ] All 1,163+ planets rendered
- [ ] Play/pause + scrubber functional
- [ ] Milestone markers at 2009 (Kepler) and 2018 (TESS)
- [ ] Downward drift visually obvious by 2024
- [ ] Green dots visible in lower-right quadrant
- [ ] Hover tooltip: planet name, host star, year, distance, temp, classification
- [ ] 3 planet callouts + trend annotation
- [ ] Color legend with habitable zone labeled
- [ ] Renders in browser without errors

**New — star data integration:**
- [ ] `stars.csv` loaded and joined to exoplanet data on `hostname = star_name`
- [ ] Clicking any dot opens system panel
- [ ] Panel shows: star name, spectral class, teff_k, mass, radius, metallicity, num_planets
- [ ] Sibling list shows: name, temp (K), classification, size (Earth radii) — sorted by temp
- [ ] Planets with no star match show "Star data unavailable" gracefully
- [ ] Highlight ring on selected dot
- [ ] Panel closes via × button and background click
- [ ] Animation continues while panel is open
