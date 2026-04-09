# PLAN.md — "The Search Is Coming Home"
## Exoplanet Discovery Animated Scatter Plot

---

## Context

This plan implements the visualization designed in `DESIGN.md`. The goal is an animated scatter plot showing how exoplanet discovery distances have trended closer to Earth over time (2002–2025), with equilibrium temperature as color to ask the audience question: *as we find planets closer, are any at temperatures where life could exist?*

**Audience:** Amateur astronomers — comfortable with light-years, orbital periods, log scales. Want impact, not hand-holding.

**Input files:**
- `exoplanets.csv` — 1,174 planets, all have `pl_eqt`, 1,156 have `sy_dist`
- `exoplanets_data_dictionary.csv` — column reference

**Output:** `index.html` + `chart.js` + `style.css` — opens directly in browser, no build step.

---

## Library Decision: D3.js v7

Loaded from CDN. Reasons over Plotly/Vega-Lite:
- Multi-stop custom color scale anchored at habitable zone (green at 273–373K)
- Custom leader-line callout annotations
- Fine-grained control over animation enter/exit timing
- Log Y-axis with custom tick positions (40, 100, 500, 2000, 8,000 ly)
- Milestone markers that appear mid-animation

---

## Phase 1 — Data Preparation

**Deliverable:** `loadData()` function that returns a clean, annotated array.

### Steps
1. Load `exoplanets.csv` via `d3.csv()`
2. Parse numeric fields: `sy_dist`, `pl_eqt`, `pl_rade`, `disc_year`
3. Convert `sy_dist` parsecs → light-years: `ly = sy_dist * 3.26`
4. Hard-code TRAPPIST-1 distance: `sy_dist = 72.14` parsecs (235 ly) — null in dataset, published value
5. Drop remaining rows missing `sy_dist` (~11 planets, <1% of data)
6. Attach `temp_class` label per planet using thresholds:

| pl_eqt (K) | label |
|---|---|
| < 150 | Frozen |
| 150–273 | Cold |
| 273–373 | Potentially habitable |
| 373–700 | Hot |
| > 700 | Scorching |

### Verification
- [ ] Row count: 1,163+ planets after TRAPPIST-1 fix and filtering
- [ ] `disc_year` range: 2002–2025
- [ ] `ly` range: ~21–~26,000
- [ ] All rows have `pl_eqt` (no nulls)
- [ ] TRAPPIST-1 b–h all have `ly = 235`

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
  100K = sky blue, 273K = green, 323K (habitable midpoint) = light green, 700K = orange, 1500K = red

### Dot rendering
- `r = 4px`, `opacity = 0.8`, `stroke = none`
- Use `data-planet` attribute for tooltip targeting

### Axes
- X-axis: year ticks every 2 years, label "Year of Discovery"
- Y-axis: log ticks at key distances, label "Distance from Earth (light-years)"

### Verification
- [ ] Gliese 12 b visible near bottom-right (~39.8 ly, 2024)
- [ ] Direct-imaging outliers clustered top-left (far, early years)
- [ ] Log scale renders — dots not compressed at bottom
- [ ] Color gradient visible across the cloud (majority orange/red → a few greens near bottom)

---

## Phase 3 — Animation

**Deliverable:** Play/pause button + year scrubber that reveals planets chronologically.

### State
```js
let currentYear = 2002;
let playing = false;
let timer = null;
```

### Play mechanism
- `setInterval` stepping `currentYear` by 1 every **500ms**
- On each step: enter new year's planets with transition `opacity 0 → 0.8` over 350ms
- Stop at 2025, auto-pause

### Scrubber
- `<input type="range" min=2002 max=2025>` — synced bidirectionally with `currentYear`
- Dragging scrubber pauses auto-play

### Milestone markers
- Vertical dashed lines at x=2009 (Kepler launch) and x=2018 (TESS launch)
- Lines + labels fade in when animation reaches those years
- Label: "Kepler" and "TESS" in muted gray above the axis

### Verification
- [ ] Play starts from 2002, each year adds new dots
- [ ] Pause stops animation mid-sequence
- [ ] Scrubber dragged to 2024 shows all pre-2025 planets
- [ ] Milestone markers appear exactly at 2009 and 2018
- [ ] All 1,163+ dots present after reaching 2025

---

## Phase 4 — Callouts & Trend Annotation

**Deliverable:** 3 planet annotations + 1 trend annotation, appearing at the right animation year.

### Planet callouts (SVG `<text>` + `<line>` leader)
Each callout: small circle highlight + 30px leader line + label text.

| Planet | Appears at year | Label text |
|---|---|---|
| LTT 1445 A b | 2019 | "LTT 1445 A b — 22 ly" |
| Gliese 12 b | 2024 | "Gliese 12 b — 40 ly, ~42°C" |
| TRAPPIST-1 | 2017 | "TRAPPIST-1 — 7 Earth-sized worlds" |

Labels positioned to avoid axis overlap. Leader lines from dot to text box.

### Trend annotation
- Appears when animation reaches 2024
- Compute median `ly` for planets discovered in 2009 and in 2024
- Render: bracket-style annotation in bottom-right corner
  > "Median discovery: ~2,400 ly in 2009 → ~180 ly in 2024"

### Verification
- [ ] Each callout appears in the correct year during animation
- [ ] Leader lines point accurately to their dot
- [ ] Trend annotation shows correct computed medians
- [ ] No label overlaps axes or each other

---

## Phase 5 — Legend & Polish

**Deliverable:** Final visual with legend, title, subtitle.

### Color legend
- Vertical gradient bar, right side of chart (inside right margin)
- Height: 200px, width: 16px
- Labels at: 100K "Frozen", 273K "Habitable ↕", 373K "", 700K "Hot", 1500K "Scorching"
- Green zone bracket labeled "Habitable range"
- Footer note: "Temperature estimated from stellar properties for most planets"

### Title block
```
Title:    The Search Is Coming Home
Subtitle: Exoplanet discoveries by distance from Earth, 2002–2025
```

### Scope
- Desktop only: min-width 900px
- No mobile handling — out of scope

### Verification
- [ ] Gradient bar shows correct colors at correct positions
- [ ] Green zone labeled and visually distinct
- [ ] Title and subtitle readable
- [ ] Chart renders correctly in Chrome/Firefox/Safari at 1440px wide

---

## File Structure

```
plan exercise/
├── PLAN.md          ← this file (committed before implementation)
├── index.html       ← HTML shell, loads D3 v7 from CDN, mounts chart
├── chart.js         ← all D3 logic (data load, scales, animation, callouts)
└── style.css        ← minimal: body background, button styles, font
```

---

## Implementation Notes (for fresh context)

- D3 v7 from CDN: `https://d3js.org/d3.v7.min.js`
- CSV path: `./exoplanets.csv` (relative, same directory)
- TRAPPIST-1 hard-code: filter rows where `hostname === 'TRAPPIST-1'` and set `sy_dist = 72.14`
- Color scale: anchor green at 273–373K (habitable zone), clamp both ends
- Use median (not mean) for trend annotation — distance data is right-skewed
- Do not encode dot size — fixed r=4px avoids fourth visual dimension
- Animation plays on load after a 1-second delay (gives audience time to read title)

---

## Definition of Done

- [ ] All 1,163+ planets rendered
- [ ] Play/pause + scrubber functional
- [ ] Milestone markers at 2009 (Kepler) and 2018 (TESS)
- [ ] Downward drift visually obvious by 2024
- [ ] Green dots visible in lower-right quadrant (nearby habitable-range planets)
- [ ] Hover tooltip: planet name, host star, year, distance (ly), temp (K), temp classification
- [ ] 3 planet callouts + trend annotation
- [ ] Color legend with habitable zone labeled
- [ ] Renders in browser without errors
