# DESIGN.md — "The Search Is Coming Home"

## Goal
Show how exoplanet discoveries have trended closer to Earth over time — and that the planets now being found in our cosmic backyard include some at temperatures where liquid water isn't impossible.

## Audience
Amateur astronomers. Comfortable with light-years, orbital periods, stellar classifications. Do not need jargon explained, but do need context for less familiar concepts (e.g. equilibrium temperature, habitable zone).

## Hypothesis
As telescope technology improved from Kepler to TESS, the average discovery distance has shrunk. We are not seeing farther — we are finding more planets nearby. And some of those nearby planets sit at temperatures where liquid water could exist.

## Visualization Choice
**Animated scatter plot**

- X-axis: Discovery year (2002–2025)
- Y-axis: Distance from Earth in light-years (log scale)
- Color: Equilibrium temperature (Kelvin) — frozen/cold → habitable range → scorching
- Dot size: Fixed (uniform) — avoids four competing dimensions
- Animation: Play button / year scrubber — dots appear as planets are discovered, cloud visibly drifts downward over time

### Why this viz
A scatter plot is the only option that lets all 1,174 planets exist simultaneously as individual data points. A line chart would collapse the story into averages and hide the spread. A bar chart loses the individual planets entirely. The scatter preserves both the macro trend (downward drift) and the micro detail (individual nearby candidates).

### Why animated
The downward drift only becomes visceral when you watch it happen. A static view of 1,174 dots doesn't communicate motion. The play button makes the "coming closer" story kinetic.

### Why log scale on Y
Distance range spans ~40 ly (Gliese 12 b) to ~8,000 ly (OGLE-TR-182 b). Linear scale would compress everything below 1,000 ly into a flat line at the bottom. Log scale preserves readability across the full range while keeping the downward trend visible.

### Why equilibrium temperature for color (not density)
The original design used a density proxy (mass/radius³) to highlight "weird" ultra-puffy planets. But those planets — WASP-193 b (~1,181 ly), Kepler-51 (~2,556 ly) — are among the most distant in the dataset. Coloring by density introduces a visual story that directly contradicts the "coming home" narrative, and invites the audience to ask about far planets when the story is about close ones.

Equilibrium temperature reinforces the main thesis: as we find planets closer, are any of them at temperatures compatible with life? The answer (Gliese 12 b at 315K, GJ 414 A b at 309K) is yes — and that lands harder than a styrofoam density number. `pl_eqt` also has 100% coverage — no grey "data unavailable" dots.

## Key Columns
| Column | Role | Notes |
|---|---|---|
| `disc_year` | X-axis | 2002–2025 |
| `sy_dist` | Y-axis | Parsecs → multiply by 3.26 for light-years |
| `pl_eqt` | Color | Equilibrium temperature in Kelvin — full coverage across all 1,174 planets |
| `pl_eqt_computed` | Legend note | ~majority computed from stellar properties — note as "estimated" in legend |
| `pl_name` | Hover tooltip | Planet identifier |
| `hostname` | Hover tooltip | Host star name |
| `discoverymethod` | Hover tooltip | Context for why a planet was found where it was |
| `pl_rade` | Hover tooltip | Planet size in Earth radii |

## Interactions
1. **Play / year scrubber** — Animates planet appearances chronologically. Telescope milestone markers appear on the X-axis: Kepler launch (2009), TESS launch (2018).
2. **Hover tooltip** — Shows: planet name, host star, discovery year, distance in light-years, radius (× Earth), temperature classification (see scale below).

### Temperature classification labels (for tooltip)
| Equilibrium temp (K) | Label |
|---|---|
| < 150 | Frozen |
| 150 – 273 | Cold |
| 273 – 373 | Potentially habitable |
| 373 – 700 | Hot |
| > 700 | Scorching |

### Color scale
Diverging scale anchored at the habitable zone:
- Deep blue → teal (frozen/cold)
- Green (273–373K, habitable range)
- Orange → red (hot/scorching)

Amateur astronomers immediately read green as "could something live there?" — no legend explanation needed.

## Notable Callouts
These planets are annotated directly on the chart. All four serve the "coming closer" narrative:

| Planet | Distance | Year | Why |
|---|---|---|---|
| Gliese 12 b | 39.8 ly | 2024 | Nearest planet with near-Earth equilibrium temperature (315K). Potentially habitable. |
| LTT 1445 A b | 22.4 ly | 2019 | One of TESS's nearest rocky world finds. 22 light-years — closer than most stars you can name. |
| TRAPPIST-1 | 235 ly | 2016–2017 | Closest known system with multiple planets in the habitable zone. 7 Earth-sized worlds. Framed as "closest multi-planet habitable system," not as "nearby." |
| Trend annotation | — | — | Not a planet. A callout showing median discovery distance in 2009 (Kepler era start) vs. 2024. Makes the drift quantitative. |

**Note on TRAPPIST-1 distance:** `sy_dist` is null in the dataset for TRAPPIST-1. Hard-code 72.14 parsecs (235 ly) from the published value, or render without distance axis position and annotate separately.

## Trend Annotation
Use **median** (not mean) distance per year. Distance is right-skewed — a handful of direct-imaging planets at 5,000–8,000 ly will inflate mean early-year values and make the drift look artificially large. Median tells the honest "typical" story.

## Rejected Alternatives

**Concept A — Density spectrum only**
Rejected: Only highlights 4–5 outlier planets. The middle of the spectrum is unremarkable. Doesn't use the full dataset.

**Concept C — "Strange neighbors" (combined thesis)**
Rejected: The weirdest planets (WASP-193 b at ~1,181 ly, Kepler-51 at ~2,556 ly) are among the most distant in the dataset. Combining the "weird" and "close" threads creates a false narrative not supported by the data. Density as color encoding re-introduces this confusion at the visual level even when the narrative rejects it — so density was removed from the design entirely, not just from the callouts.

**Dot size as radius encoding**
Rejected: Adding a fourth simultaneous encoding (x, y, size, color) overloads the chart. Dropped in favor of a clean three-dimension design.

## Text Diagram

```
Distance
from Earth
(light-years, log)

8,000 |  o         o  o
      |    o   o      o   o
2,000 |  o  o o  o  o   o
      |      o  oo o  o  oo  o
 500  |          oo ooo ooo oooo  oo
      |             oo ooo ooooo ooo
 100  |                   ooo oooooo oooo
      |                         ooo ooooo [Gliese 12 b]
  40  |___________________________________________
      2002   2007   2012   2017   2022  2025
              ^Kepler              ^TESS
                                           --> Year

Color scale:  [frozen ████████████ scorching]
              Blue  Teal  Green  Orange  Red
                          ^habitable zone
```

## Risks

| Risk | Mitigation |
|---|---|
| Many `pl_eqt` values are computed from stellar properties, not measured | Note "estimated" in legend; tooltip shows `pl_eqt_computed` flag |
| Direct imaging outliers (very distant giants) sit high and right, could imply trend is upward early | Annotate or call out that imaging finds different planet types — tooltip shows method |
| Log scale may make "closer" trend less dramatic visually | Trend annotation showing median distance 2009 vs. 2024 makes the drift quantitative |
| TRAPPIST-1 missing `sy_dist` in dataset | Hard-code 72.14 parsecs from published value; document assumption in code |
| TRAPPIST-1 is 235 ly — not "close" in a human sense | Frame callout as "closest multi-planet habitable system," not "nearby neighbor" |

## What's Next
This design feeds into the Plan + Implement module. Key implementation decisions deferred:
- Chart library choice (D3, Vega-Lite, Observable, etc.)
- Mobile responsiveness of the scrubber interaction
