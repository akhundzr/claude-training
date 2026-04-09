// ─── Data Preparation (Phase 1) ──────────────────────────────────────────────

const TEMP_THRESHOLDS = [
  { max: 150,       label: 'Frozen' },
  { max: 273,       label: 'Cold' },
  { max: 373,       label: 'Potentially habitable' },
  { max: 700,       label: 'Hot' },
  { max: Infinity,  label: 'Scorching' },
];

function getTempClass(eqt) {
  return TEMP_THRESHOLDS.find(t => eqt < t.max).label;
}

async function loadData() {
  const raw = await d3.csv('./exoplanets.csv');
  return raw
    .map(d => {
      if (d.hostname === 'TRAPPIST-1') d.sy_dist = '72.14';
      const sy_dist   = +d.sy_dist;
      const pl_eqt    = +d.pl_eqt;
      const pl_rade   = +d.pl_rade;
      const disc_year = +d.disc_year;
      return { pl_name: d.pl_name, hostname: d.hostname,
               sy_dist, pl_eqt, pl_rade, disc_year,
               ly: sy_dist * 3.26, temp_class: getTempClass(pl_eqt) };
    })
    .filter(d => d.sy_dist > 0 && !isNaN(d.sy_dist));
}

// ─── Chart Config ─────────────────────────────────────────────────────────────

const WIDTH   = 900;
const HEIGHT  = 580;
const MARGIN  = { top: 50, right: 150, bottom: 70, left: 80 };
const INNER_W = WIDTH  - MARGIN.left - MARGIN.right;
const INNER_H = HEIGHT - MARGIN.top  - MARGIN.bottom;

const colorScale = d3.scaleLinear()
  .domain([100, 273, 323, 700, 1500])
  .range(['#4fc3f7', '#4caf50', '#c5e1a5', '#ff9800', '#e53935'])
  .clamp(true);

// ─── Callout config (Phase 4) ─────────────────────────────────────────────────

const CALLOUTS = [
  { pl_name: 'LTT 1445 A b',  id: 'LTT-1445-A-b',  year: 2019, label: 'LTT 1445 A b — 22 ly',              dx: 30,   dy: -20 },
  { pl_name: 'Gliese 12 b',   id: 'Gliese-12-b',   year: 2024, label: 'Gliese 12 b — 40 ly, ~42°C',        dx: -140, dy: -30 },
  { pl_name: 'TRAPPIST-1 b',  id: 'TRAPPIST-1-b',  year: 2017, label: 'TRAPPIST-1 — 7 Earth-sized worlds', dx: 30,   dy: 30  },
];

// ─── Main render ─────────────────────────────────────────────────────────────

async function renderChart() {
  const planets = await loadData();

  // Group by year for animation
  const byYear = d3.group(planets, d => d.disc_year);

  const xScale = d3.scaleLinear().domain([2002, 2026]).range([0, INNER_W]);
  const yScale = d3.scaleLog().domain([15, 30000]).range([INNER_H, 0]);
  const yTicks = [20, 40, 100, 250, 500, 1000, 2500, 5000, 10000, 25000];

  // ── SVG shell ──────────────────────────────────────────────────────────────

  const svg = d3.select('#chart')
    .append('svg')
      .attr('width', WIDTH)
      .attr('height', HEIGHT);

  const g = svg.append('g')
    .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

  // ── Axes ───────────────────────────────────────────────────────────────────

  // X
  g.append('g')
    .attr('class', 'axis axis-x')
    .attr('transform', `translate(0,${INNER_H})`)
    .call(
      d3.axisBottom(xScale)
        .tickValues(d3.range(2002, 2027, 2))
        .tickFormat(d3.format('d'))
    )
    .call(ax => ax.select('.domain').remove())
    .call(ax => ax.selectAll('.tick line')
      .attr('stroke', '#21262d').attr('y2', -INNER_H));

  g.append('text').attr('class', 'axis-label')
    .attr('x', INNER_W / 2).attr('y', INNER_H + 50)
    .attr('text-anchor', 'middle')
    .text('Year of Discovery');

  // Y
  g.append('g')
    .attr('class', 'axis axis-y')
    .call(
      d3.axisLeft(yScale)
        .tickValues(yTicks)
        .tickFormat(d => d >= 1000 ? `${d / 1000}k` : d)
    )
    .call(ax => ax.select('.domain').remove())
    .call(ax => ax.selectAll('.tick line')
      .attr('stroke', '#21262d').attr('x2', INNER_W));

  g.append('text').attr('class', 'axis-label')
    .attr('transform', 'rotate(-90)')
    .attr('x', -INNER_H / 2).attr('y', -60)
    .attr('text-anchor', 'middle')
    .text('Distance from Earth (light-years)');

  // ── Milestone markers (Phase 3) ────────────────────────────────────────────

  const milestones = [
    { year: 2009, label: 'Kepler' },
    { year: 2018, label: 'TESS' },
  ];

  const milestoneG = g.append('g').attr('class', 'milestones');

  milestones.forEach(m => {
    const mx = xScale(m.year);
    const mg = milestoneG.append('g')
      .attr('class', `milestone milestone-${m.year}`)
      .attr('opacity', 0);

    mg.append('line')
      .attr('x1', mx).attr('x2', mx)
      .attr('y1', 0).attr('y2', INNER_H)
      .attr('stroke', '#484f58')
      .attr('stroke-dasharray', '4,3')
      .attr('stroke-width', 1);

    mg.append('text')
      .attr('x', mx + 4).attr('y', -8)
      .attr('fill', '#8b949e')
      .attr('font-size', 11)
      .text(m.label);
  });

  // ── Dots layer ─────────────────────────────────────────────────────────────

  const dotsG = g.append('g').attr('class', 'dots');

  // ── Callout layer (Phase 4) ────────────────────────────────────────────────

  const calloutG = g.append('g').attr('class', 'callouts');

  // ── Trend annotation (Phase 4) ────────────────────────────────────────────

  const trendG = g.append('g').attr('class', 'trend-annotation').attr('opacity', 0);

  const median2009 = d3.median(
    planets.filter(d => d.disc_year === 2009).map(d => d.ly)
  );
  const median2024 = d3.median(
    planets.filter(d => d.disc_year === 2024).map(d => d.ly)
  );

  const trendX = INNER_W - 10;
  const trendY = INNER_H - 10;

  trendG.append('rect')
    .attr('x', trendX - 230).attr('y', trendY - 46)
    .attr('width', 232).attr('height', 48)
    .attr('fill', '#161b22').attr('stroke', '#30363d')
    .attr('stroke-width', 1).attr('rx', 4);

  trendG.append('text')
    .attr('x', trendX - 14).attr('y', trendY - 26)
    .attr('text-anchor', 'end').attr('fill', '#8b949e').attr('font-size', 11)
    .text('Median discovery distance:');

  trendG.append('text')
    .attr('x', trendX - 14).attr('y', trendY - 10)
    .attr('text-anchor', 'end').attr('fill', '#e6edf3').attr('font-size', 11).attr('font-weight', 600)
    .text(`~${Math.round(median2009).toLocaleString()} ly in 2009  →  ~${Math.round(median2024)} ly in 2024`);

  // ── Color legend (Phase 5) ────────────────────────────────────────────────

  const legendX = INNER_W + 20;
  const legendY = 60;
  const legendH = 200;
  const legendW = 14;

  const legendG = g.append('g').attr('class', 'legend');

  // Gradient def
  const defs = svg.append('defs');
  const gradId = 'temp-gradient';
  const grad = defs.append('linearGradient')
    .attr('id', gradId)
    .attr('x1', '0%').attr('y1', '100%')
    .attr('x2', '0%').attr('y2', '0%');

  // stops mirroring colorScale domain
  [
    { offset: '0%',   color: '#4fc3f7' },  // 100 K
    { offset: '43%',  color: '#4caf50' },  // 273 K
    { offset: '55%',  color: '#c5e1a5' },  // 323 K
    { offset: '86%',  color: '#ff9800' },  // 700 K
    { offset: '100%', color: '#e53935' },  // 1500 K
  ].forEach(s => grad.append('stop').attr('offset', s.offset).attr('stop-color', s.color));

  legendG.append('rect')
    .attr('x', legendX).attr('y', legendY)
    .attr('width', legendW).attr('height', legendH)
    .attr('fill', `url(#${gradId})`);

  // Legend labels
  const legendLabels = [
    { K: 100,  text: 'Frozen',     pct: 1.0 },
    { K: 273,  text: 'Habitable ↕', pct: 0.57 },
    { K: 700,  text: 'Hot',        pct: 0.14 },
    { K: 1500, text: 'Scorching',  pct: 0.0  },
  ];

  legendLabels.forEach(l => {
    const ly = legendY + legendH * l.pct;
    legendG.append('line')
      .attr('x1', legendX + legendW).attr('x2', legendX + legendW + 5)
      .attr('y1', ly).attr('y2', ly)
      .attr('stroke', '#484f58');
    legendG.append('text')
      .attr('x', legendX + legendW + 8).attr('y', ly + 4)
      .attr('fill', '#8b949e').attr('font-size', 10)
      .text(l.text);
  });

  // Habitable bracket
  const hTop = legendY + legendH * 0.43;
  const hBot = legendY + legendH * 0.57;
  legendG.append('line')
    .attr('x1', legendX - 6).attr('x2', legendX - 6)
    .attr('y1', hTop).attr('y2', hBot)
    .attr('stroke', '#4caf50').attr('stroke-width', 1.5);
  legendG.append('text')
    .attr('x', legendX - 9).attr('y', (hTop + hBot) / 2 + 4)
    .attr('text-anchor', 'end').attr('fill', '#4caf50').attr('font-size', 9)
    .text('Habitable');

  legendG.append('text')
    .attr('x', legendX).attr('y', legendY - 8)
    .attr('fill', '#8b949e').attr('font-size', 10).attr('font-weight', 600)
    .text('Temp (K)');

  legendG.append('text')
    .attr('x', legendX).attr('y', legendY + legendH + 28)
    .attr('fill', '#484f58').attr('font-size', 9)
    .attr('text-anchor', 'start')
    .call(t => {
      t.append('tspan').attr('x', legendX).attr('dy', 0).text('Temp estimated');
      t.append('tspan').attr('x', legendX).attr('dy', 13).text('from stellar data');
    });

  // ── Tooltip ───────────────────────────────────────────────────────────────

  const tooltip = d3.select('#tooltip');

  // ── Animation (Phase 3) ──────────────────────────────────────────────────

  let currentYear = 2001;
  let playing     = false;
  let interval    = null;

  const scrubber   = document.getElementById('scrubber');
  const playBtn    = document.getElementById('play-btn');
  const yearLabel  = document.getElementById('year-label');

  function pause() {
    clearInterval(interval);
    interval = null;
    playing = false;
    playBtn.textContent = 'Play';
  }

  function showYear(year) {
    currentYear = year;
    scrubber.value = year;
    yearLabel.textContent = year;

    // Reveal all planets up to and including this year
    dotsG.selectAll('circle')
      .attr('opacity', d => d.disc_year <= year ? 0.8 : 0);

    // Milestone markers
    milestones.forEach(m => {
      milestoneG.select(`.milestone-${m.year}`)
        .attr('opacity', year >= m.year ? 1 : 0);
    });

    // Callouts
    CALLOUTS.forEach(c => {
      calloutG.select(`.callout-${c.id}`)
        .attr('opacity', year >= c.year ? 1 : 0);
    });

    // Trend annotation
    trendG.attr('opacity', year >= 2024 ? 1 : 0);
  }

  function addYearDots(year) {
    const cohort = byYear.get(year) || [];
    dotsG.selectAll(`.dot-y${year}`)
      .data(cohort)
      .join('circle')
        .attr('class', `dot-y${year}`)
        .attr('cx', d => xScale(d.disc_year))
        .attr('cy', d => yScale(Math.max(d.ly, 15)))
        .attr('r', 4)
        .attr('fill', d => colorScale(d.pl_eqt))
        .attr('opacity', 0)
        .attr('data-planet', d => d.pl_name)
        .on('mouseover', (event, d) => {
          tooltip
            .style('display', 'block')
            .html(`
              <strong>${d.pl_name}</strong><br/>
              Host: ${d.hostname}<br/>
              Year: ${d.disc_year}<br/>
              Distance: ${d.ly.toFixed(1)} ly<br/>
              Temp: ${d.pl_eqt} K<br/>
              Class: ${d.temp_class}
            `);
        })
        .on('mousemove', event => {
          tooltip
            .style('left', (event.pageX + 12) + 'px')
            .style('top',  (event.pageY - 28) + 'px');
        })
        .on('mouseout', () => tooltip.style('display', 'none'))
        .transition().duration(350)
        .attr('opacity', 0.8);
  }

  // Pre-render all dots (hidden), then animate opacity
  d3.range(2002, 2026).forEach(y => addYearDots(y));

  // Build callouts after dots exist
  CALLOUTS.forEach(c => {
    const planet = planets.find(d => d.pl_name === c.pl_name);
    if (!planet) return;

    const cx = xScale(planet.disc_year);
    const cy = yScale(Math.max(planet.ly, 15));
    const tx = cx + c.dx;
    const ty = cy + c.dy;

    const cg = calloutG.append('g')
      .attr('class', `callout callout-${c.id}`)
      .attr('opacity', 0);

    cg.append('line')
      .attr('x1', cx).attr('y1', cy)
      .attr('x2', tx).attr('y2', ty)
      .attr('stroke', '#484f58').attr('stroke-width', 1);

    cg.append('circle')
      .attr('cx', cx).attr('cy', cy).attr('r', 6)
      .attr('fill', 'none')
      .attr('stroke', '#e6edf3').attr('stroke-width', 1.5);

    cg.append('text')
      .attr('x', tx + (c.dx >= 0 ? 4 : -4))
      .attr('y', ty + 4)
      .attr('text-anchor', c.dx >= 0 ? 'start' : 'end')
      .attr('fill', '#e6edf3')
      .attr('font-size', 11)
      .text(c.label);
  });

  // Initialize to show 2002 immediately
  showYear(2002);

  function step() {
    if (currentYear >= 2025) { pause(); return; }
    const next = currentYear + 1;
    currentYear = next;
    scrubber.value = next;
    yearLabel.textContent = next;
    // Only update the new year's dots — avoids iterating all 1,163 circles every step
    dotsG.selectAll(`.dot-y${next}`).attr('opacity', 0.8);
    milestones.forEach(m => {
      if (next === m.year) milestoneG.select(`.milestone-${m.year}`).attr('opacity', 1);
    });
    CALLOUTS.forEach(c => {
      if (next === c.year) calloutG.select(`.callout-${c.id}`).attr('opacity', 1);
    });
    if (next >= 2024) trendG.attr('opacity', 1);
  }

  function togglePlay() {
    if (playing) {
      pause();
    } else {
      playing = true;
      playBtn.textContent = 'Pause';
      interval = setInterval(step, 500);
    }
  }

  playBtn.addEventListener('click', togglePlay);

  scrubber.addEventListener('input', () => {
    if (playing) pause();
    showYear(+scrubber.value);
  });

  // Auto-play after 1s delay
  setTimeout(togglePlay, 1000);
}

renderChart();
