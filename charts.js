const NS = "http://www.w3.org/2000/svg";

<<<<<<< HEAD
function svgNode(tag, attrs = {}, label) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
=======
function svgNode(tag, attrs, label) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
  if (label !== undefined) node.textContent = label;
  return node;
}

function empty(target, text) {
<<<<<<< HEAD
  const box = document.createElement("div");
  box.className = "no-data";
  box.textContent = text;
  target.replaceChildren(box);
}

function niceCeil(value) {
  if (value <= 0) return 10;
  const pow = Math.pow(10, Math.floor(Math.log10(value)));
  const n = value / pow;
  let nice = 10;
  if (n <= 1) nice = 1;
  else if (n <= 2) nice = 2;
  else if (n <= 2.5) nice = 2.5;
  else if (n <= 5) nice = 5;
  return nice * pow;
}

function formatBoroughLabel(label) {
  if (!label || label.toUpperCase() === "UNSPECIFIED") return "Unspecified";
  const zoneMatch = /^(ZONE \d+)\s*·\s*(.+)$/i.exec(label.trim());
  if (zoneMatch) return zoneMatch[1];
  return label
    .toLowerCase()
    .split(" ")
    .map(w => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

function truncate(text, n) {
  return text.length > n ? text.slice(0, n - 1) + "…" : text;
}

export function sparklineSvg(data, color) {
  if (!data || data.length < 2) return null;
  const w = 72;
  const h = 28;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * (w - 4) + 2,
    h - 3 - ((v - min) / range) * (h - 9),
  ]);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L ${(w - 2).toFixed(1)} ${h} L 2 ${h} Z`;
  const last = pts[pts.length - 1];
  const svg = svgNode("svg", {viewBox: `0 0 ${w} ${h}`, class: "kpi-spark", "aria-hidden": "true"});
  svg.append(
    svgNode("path", {d: area, fill: color, opacity: "0.16"}),
    svgNode("path", {d: line, fill: "none", stroke: color, "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round"}),
    svgNode("circle", {cx: last[0].toFixed(1), cy: last[1].toFixed(1), r: "2.5", fill: color}),
  );
  return svg;
}

// 1. Vertical Borough Bar Chart (Total + Unresolved overlay)
export function verticalBoroughChart(target, items, options = {}) {
  if (!items.length) {
    empty(target, "No zone data for the current filters.");
    return;
  }
  const {onSelect, activeValue = "", limit = 10} = options;
  const shown = items.slice(0, limit);
  const width = 620;
  const height = 264;
  const margin = {top: 22, right: 18, bottom: 48, left: 52};
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;
  const niceMax = niceCeil(Math.max(1, ...shown.map(d => d.total)));
  const groupW = innerW / shown.length;
  const barW = Math.min(46, groupW * 0.58);

  const svg = svgNode("svg", {viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Complaints by borough"});

  [0, 0.25, 0.5, 0.75, 1].forEach(t => {
    const y = margin.top + innerH - t * innerH;
    svg.append(
      svgNode("line", {
        x1: margin.left,
        x2: width - margin.right,
        y1: y,
        y2: y,
        stroke: t === 0 ? "#cfdbe7" : "#e7eef5",
        "stroke-dasharray": t === 0 ? "" : "4 4",
      }),
      svgNode("text", {x: margin.left - 10, y: y + 4, "text-anchor": "end", "font-size": "11", fill: "#6b7f92"},
        Math.round(niceMax * t).toLocaleString("en-US")),
    );
  });

  shown.forEach((d, i) => {
    const x = margin.left + i * groupW + (groupW - barW) / 2;
    const barH = (d.total / niceMax) * innerH;
    const y = margin.top + innerH - barH;
    const secH = (d.unresolved / niceMax) * innerH;
    const secY = margin.top + innerH - secH;
    const isActive = activeValue && activeValue === d.borough;

    const g = svgNode("g", {
      class: "chart-row" + (onSelect ? " is-interactive" : ""),
      tabindex: onSelect ? "0" : "-1",
      role: onSelect ? "button" : "presentation",
    });

    const totalRect = svgNode("rect", {
      x,
      y,
      width: barW,
      height: Math.max(2, barH),
      rx: 4,
      fill: isActive ? "#4f8cff" : "#163a5f",
      opacity: isActive ? "0.48" : "0.28",
    });
    const secRect = svgNode("rect", {
      x,
      y: secY,
      width: barW,
      height: Math.max(d.unresolved > 0 ? 2 : 0, secH),
      rx: 4,
      fill: isActive ? "#d98a1a" : "#0f8f85",
    });

    g.append(
      svgNode("rect", {x: margin.left + i * groupW, y: margin.top, width: groupW, height: innerH, fill: "transparent"}),
      totalRect,
      secRect,
      svgNode("text", {x: x + barW / 2, y: y - 6, "text-anchor": "middle", "font-size": "10.5", "font-weight": "600", fill: "#334e68"},
        d.total.toLocaleString("en-IN")),
      svgNode("text", {x: x + barW / 2, y: margin.top + innerH + 18, "text-anchor": "middle", "font-size": "10", fill: "#5f7288"},
        truncate(formatBoroughLabel(d.borough), 10)),
      svgNode("title", {}, `${d.borough}: ${d.total.toLocaleString("en-IN")} total, ${d.unresolved.toLocaleString("en-IN")} unresolved`),
    );

    if (onSelect) {
      const trigger = () => onSelect(isActive ? "" : d.borough);
      g.addEventListener("click", trigger);
      g.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
    }
    svg.append(g);
  });

  const legend = document.createElement("div");
  legend.style.cssText = "margin-top:6px;display:flex;gap:16px;font-size:12px;color:var(--text-3);";
  legend.innerHTML =
    "<span style=\"display:inline-flex;align-items:center;gap:6px;\"><span style=\"width:10px;height:10px;border-radius:2px;background:#3f7fbe;opacity:0.4;display:inline-block;\"></span>Total volume</span>" +
    "<span style=\"display:inline-flex;align-items:center;gap:6px;\"><span style=\"width:10px;height:10px;border-radius:2px;background:#2ec4b6;display:inline-block;\"></span>Unresolved</span>";

  target.replaceChildren(svg, legend);
}

// 2. Horizontal Category Bar Chart (Top 8, Total + Unresolved)
export function horizontalCategoryChart(target, items, options = {}) {
  if (!items.length) {
    empty(target, "No category data for the current filters.");
    return;
  }
  const {onSelect, activeValue = ""} = options;
  const width = 620;
  const rowH = 33;
  const margin = {top: 8, right: 88, bottom: 18, left: 168};
  const height = margin.top + margin.bottom + items.length * rowH;
  const innerW = width - margin.left - margin.right;
  const niceMax = niceCeil(Math.max(1, ...items.map(d => d.total)));

  const svg = svgNode("svg", {viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Top complaint categories"});

  [0, 0.25, 0.5, 0.75, 1].forEach(t => {
    const x = margin.left + t * innerW;
    svg.append(
      svgNode("line", {
        x1: x,
        x2: x,
        y1: margin.top,
        y2: height - margin.bottom,
        stroke: t === 0 ? "#cfdbe7" : "#e7eef5",
        "stroke-dasharray": t === 0 ? "" : "4 4",
      }),
      svgNode("text", {x, y: height - 3, "text-anchor": "middle", "font-size": "9.5", fill: "#8297aa"},
        t > 0 ? Math.round(niceMax * t).toLocaleString("en-US") : ""),
    );
  });

  items.forEach((d, i) => {
    const y = margin.top + i * rowH + 6;
    const barH = 17;
    const w = (d.total / niceMax) * innerW;
    const sw = (d.unresolved / niceMax) * innerW;
    const isActive = activeValue && activeValue === d.category;

    const g = svgNode("g", {
      class: "chart-row" + (onSelect ? " is-interactive" : ""),
      tabindex: onSelect ? "0" : "-1",
      role: onSelect ? "button" : "presentation",
    });

    const valText = svgNode("text", {
      x: margin.left + Math.max(w, sw) + 7,
      y: y + barH / 2 + 4,
      "font-size": "11",
      "font-weight": "600",
      fill: "#334e68",
    }, d.total.toLocaleString("en-US") + (d.unresolved > 0 ? ` (${d.unresolved} open)` : ""));

    g.append(
      svgNode("rect", {x: margin.left, y: y - 4, width: innerW, height: rowH - 4, fill: "transparent"}),
      svgNode("text", {
        x: margin.left - 10,
        y: y + barH / 2 + 4,
        "text-anchor": "end",
        "font-size": "11",
        fill: isActive ? "#102a43" : "#4a6278",
        "font-weight": isActive ? "700" : "400",
      }, truncate(d.category, 23)),
      svgNode("rect", {
        x: margin.left,
        y,
        width: Math.max(2, w),
        height: barH,
        rx: 4,
        fill: "#163a5f",
        opacity: "0.28",
      }),
      svgNode("rect", {
        x: margin.left,
        y,
        width: Math.max(d.unresolved > 0 ? 2 : 0, sw),
        height: barH,
        rx: 4,
        fill: isActive ? "#2f6bff" : "#d98a1a",
      }),
      valText,
      svgNode("title", {}, `${d.category}: ${d.total.toLocaleString("en-US")} total, ${d.unresolved.toLocaleString("en-US")} unresolved`),
    );

    if (onSelect) {
      const trigger = () => onSelect(isActive ? "" : d.category);
      g.addEventListener("click", trigger);
      g.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
    }
    svg.append(g);
  });

  target.replaceChildren(svg);
}

// 3. Multi-Series Trend Line Chart (Total, Unresolved, Closed)
export function trendLineChart(target, points, options = {}) {
  if (!points.length) {
    empty(target, "No trend data for the current filters.");
    return;
  }
  const {onSelect} = options;
  const width = 620;
  const height = 250;
  const margin = {top: 20, right: 26, bottom: 38, left: 52};
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;
  const max = Math.max(1, ...points.map(p => Math.max(p.total, p.unresolved, p.closed)));
  const niceMax = niceCeil(max);

  const xFor = i => margin.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const yFor = v => margin.top + innerH - (v / niceMax) * innerH;

  const linePath = key => points.map((d, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(d[key]).toFixed(1)}`).join(" ");
  const areaPath = key => {
    const top = linePath(key);
    const last = xFor(points.length - 1).toFixed(1);
    const first = xFor(0).toFixed(1);
    const base = (margin.top + innerH).toFixed(1);
    return `${top} L ${last} ${base} L ${first} ${base} Z`;
  };

  const svg = svgNode("svg", {viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Requests over time"});

  [0, 0.25, 0.5, 0.75, 1].forEach(t => {
    const y = margin.top + innerH - t * innerH;
    svg.append(
      svgNode("line", {
        x1: margin.left,
        x2: width - margin.right,
        y1: y,
        y2: y,
        stroke: t === 0 ? "#cfdbe7" : "#e7eef5",
        "stroke-dasharray": t === 0 ? "" : "4 4",
      }),
      svgNode("text", {x: margin.left - 10, y: y + 4, "text-anchor": "end", "font-size": "11", fill: "#6b7f92"},
        Math.round(niceMax * t).toLocaleString("en-US")),
    );
  });

  svg.append(
    svgNode("path", {d: areaPath("total"), fill: "#163a5f", opacity: "0.08"}),
    svgNode("path", {d: areaPath("unresolved"), fill: "#d98a1a", opacity: "0.1"}),
    svgNode("path", {d: linePath("total"), fill: "none", stroke: "#163a5f", "stroke-width": "2.5", "stroke-linejoin": "round", "stroke-linecap": "round"}),
    svgNode("path", {d: linePath("unresolved"), fill: "none", stroke: "#d98a1a", "stroke-width": "2.5", "stroke-linejoin": "round", "stroke-linecap": "round"}),
    svgNode("path", {d: linePath("closed"), fill: "none", stroke: "#1f9d6a", "stroke-width": "2", "stroke-dasharray": "5 4", "stroke-linejoin": "round", "stroke-linecap": "round"}),
  );

  points.forEach((d, i) => {
    const x = xFor(i);
    const g = svgNode("g", {class: onSelect ? "chart-row is-interactive" : ""});
    g.append(
      svgNode("rect", {x: x - 28, y: margin.top, width: 56, height: innerH + 28, fill: "transparent"}),
      svgNode("circle", {cx: x, cy: yFor(d.total), r: 4, fill: "#163a5f", stroke: "#fff", "stroke-width": "1.5"}),
      svgNode("circle", {cx: x, cy: yFor(d.unresolved), r: 4, fill: "#d98a1a", stroke: "#fff", "stroke-width": "1.5"}),
      svgNode("circle", {cx: x, cy: yFor(d.closed), r: 3.5, fill: "#1f9d6a", stroke: "#fff", "stroke-width": "1.5"}),
      svgNode("text", {x, y: margin.top + innerH + 20, "text-anchor": "middle", "font-size": "11", fill: "#5f7288"}, d.label),
      svgNode("title", {}, `${d.label}: ${d.total.toLocaleString("en-US")} total · ${d.closed.toLocaleString("en-US")} closed · ${d.unresolved.toLocaleString("en-US")} unresolved`),
    );
    if (onSelect) g.addEventListener("click", () => onSelect(d.date));
    svg.append(g);
  });

  const legend = document.createElement("div");
  legend.style.cssText = "margin-top:6px;display:flex;flex-wrap:wrap;gap:14px;font-size:12px;color:var(--text-3);";
  legend.innerHTML =
    "<span style=\"display:inline-flex;align-items:center;gap:6px;\"><span style=\"width:14px;height:2px;background:#6aa5ff;display:inline-block;\"></span>Total</span>" +
    "<span style=\"display:inline-flex;align-items:center;gap:6px;\"><span style=\"width:14px;height:2px;background:#f0a63a;display:inline-block;\"></span>Unresolved</span>" +
    "<span style=\"display:inline-flex;align-items:center;gap:6px;\"><span style=\"width:14px;height:2px;border-bottom:2px dashed #35c98a;display:inline-block;\"></span>Closed</span>";

  target.replaceChildren(svg, legend);
}

// 4. Interactive Donut Status Breakdown Chart
export function donutChart(target, segments, options = {}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  if (!total) {
    empty(target, "No status data for the current filters.");
    return;
  }
  const {centerLabel = "Requests", onSelect} = options;
  const size = 210;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 74;
  const strokeW = 24;
  const circumference = 2 * Math.PI * radius;

  const wrap = document.createElement("div");
  wrap.className = "donut-wrap";

  const svgBox = document.createElement("div");
  svgBox.className = "donut-svg-box";

  const svg = svgNode("svg", {viewBox: `0 0 ${size} ${size}`, role: "img", "aria-label": "Status breakdown"});
  svg.append(svgNode("circle", {cx, cy, r: radius, fill: "none", stroke: "#edf2f7", "stroke-width": strokeW}));

  const centerVal = svgNode("text", {x: cx, y: cy - 3, "text-anchor": "middle", "font-size": "21", "font-weight": "700", fill: "#102a43"},
    total.toLocaleString("en-US"));
  const centerSub = svgNode("text", {x: cx, y: cy + 15, "text-anchor": "middle", "font-size": "10", fill: "#6b7f92", "letter-spacing": "0.05em"},
    centerLabel.toUpperCase());

  let offset = 0;
  const segArcs = [];
  segments.forEach(seg => {
    const fraction = seg.value / total;
    const dash = fraction * circumference;
    const arc = svgNode("circle", {
      cx,
      cy,
      r: radius,
      fill: "none",
      stroke: seg.color,
      "stroke-width": strokeW,
      "stroke-dasharray": `${Math.max(dash - 2, 0)} ${circumference - dash + 2}`,
      "stroke-dashoffset": -offset,
      transform: `rotate(-90 ${cx} ${cy})`,
      style: "transition: stroke-width 0.15s ease; cursor: pointer;",
    });
    const enter = () => {
      arc.setAttribute("stroke-width", String(strokeW + 4));
      centerVal.textContent = seg.value.toLocaleString("en-US");
      centerSub.textContent = seg.label.toUpperCase() + ` (${(fraction * 100).toFixed(1)}%)`;
    };
    const leave = () => {
      arc.setAttribute("stroke-width", String(strokeW));
      centerVal.textContent = total.toLocaleString("en-US");
      centerSub.textContent = centerLabel.toUpperCase();
    };
    arc.addEventListener("mouseenter", enter);
    arc.addEventListener("mouseleave", leave);
    if (onSelect) arc.addEventListener("click", () => onSelect(seg.label));
    svg.append(arc);
    segArcs.push({seg, fraction, enter, leave});
    offset += dash;
  });

  svg.append(centerVal, centerSub);
  svgBox.append(svg);

  const legend = document.createElement("div");
  legend.className = "donut-legend";
  segArcs.forEach(({seg, fraction, enter, leave}) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "donut-legend-row";
    btn.innerHTML =
      `<span style="width:10px;height:10px;border-radius:50%;background:${seg.color};flex-shrink:0;"></span>` +
      `<span style="flex:1;font-size:13px;color:var(--text-2);">${seg.label}</span>` +
      `<span style="font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;">${seg.value.toLocaleString("en-US")}</span>` +
      `<span style="width:46px;text-align:right;font-size:11.5px;color:var(--text-3);font-variant-numeric:tabular-nums;">${(fraction * 100).toFixed(1)}%</span>`;
    btn.addEventListener("mouseenter", enter);
    btn.addEventListener("mouseleave", leave);
    if (onSelect) btn.addEventListener("click", () => onSelect(seg.label));
    legend.append(btn);
  });

  wrap.append(svgBox, legend);
  target.replaceChildren(wrap);
}

// Keep legacy exports compatible
export function boroughChart(target, entries, options = {}) {
  const mapped = entries.map(([borough, total]) => ({borough, total, unresolved: 0}));
  verticalBoroughChart(target, mapped, options);
}

export function categoryChart(target, entries, options = {}) {
  const mapped = entries.map(([category, total]) => ({category, total, unresolved: 0}));
  horizontalCategoryChart(target, mapped, options);
}

export function dayChart(target, entries, options = {}) {
  const mapped = entries.map(([date, total]) => ({date, label: date.slice(5), total, unresolved: 0, closed: total}));
  trendLineChart(target, mapped, options);
}
=======
  const item = document.createElement("p");
  item.className = "no-data";
  item.textContent = text;
  target.replaceChildren(item);
}

function countLabel(count) {
  return count.toLocaleString("en-IN");
}

export function boroughChart(target, entries) {
  if (!entries.length) {
    empty(target, "No zones in this view.");
    return;
  }
  const available = 205;
  const rowHeight = 32;
  const left = 195;
  const top = 14;
  const bottom = top + rowHeight * entries.length;
  const min = 0;
  const max = Math.max(min + 1, ...entries.map(([, count]) => count));
  const chart = svgNode("svg", {
    viewBox: "0 0 460 " + (bottom + 30),
    role: "img",
    "aria-label": entries.map(([name, count]) => name + ": " + count).join(", "),
  });

  for (let tick = 0; tick <= 4; tick++) {
    const x = left + available * tick / 4;
    chart.append(
      svgNode("line", {x1: x, x2: x, y1: 0, y2: bottom, class: "guide"}),
      svgNode("text", {x, y: bottom + 19, "text-anchor": "middle", class: "axis"},
        countLabel(Math.round(min + (max - min) * tick / 4))),
    );
  }

  entries.forEach(([name, count], index) => {
    const y = top + index * rowHeight;
    const width = available * (count - min) / (max - min);
    const label = name.toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase());
    const bar = svgNode("rect", {x: left, y, width, height: 20, rx: 2, class: "borough-bar"});
    bar.append(svgNode("title", {}, label + ": " + countLabel(count)));
    chart.append(
      svgNode("text", {x: left - 10, y: y + 14, "text-anchor": "end", class: "axis"}, label),
      bar,
      svgNode("text", {x: left + width + 6, y: y + 14, class: "axis"}, countLabel(count)),
    );
  });
  target.replaceChildren(chart);
}

export function dayChart(target, entries) {
  if (!entries.length) {
    empty(target, "No readable dates in this view.");
    return;
  }
  const shown = entries.slice(-20);
  const left = 48;
  const top = 16;
  const floor = 162;
  const width = 386;
  const max = Math.max(...shown.map(([, count]) => count));
  const step = width / shown.length;
  const chart = svgNode("svg", {
    viewBox: "0 0 450 198",
    role: "img",
    "aria-label": shown.map(([day, count]) => day + ": " + count).join(", "),
  });

  for (let tick = 0; tick <= 3; tick++) {
    const y = floor - (floor - top) * tick / 3;
    chart.append(
      svgNode("line", {x1: left, x2: left + width, y1: y, y2: y, class: "guide"}),
      svgNode("text", {x: left - 8, y: y + 4, "text-anchor": "end", class: "axis"},
        countLabel(Math.round(max * tick / 3))),
    );
  }

  shown.forEach(([day, count], index) => {
    const x = left + index * step + step / 2;
    const barWidth = Math.min(step * .72, 46);
    const height = (floor - top) * count / max;
    const bar = svgNode("rect", {
      x: x - barWidth / 2, y: floor - height, width: barWidth, height, rx: 2, class: "day-bar",
    });
    bar.append(svgNode("title", {}, day + ": " + countLabel(count)));
    chart.append(bar);
    if (index % Math.ceil(shown.length / 7) === 0) {
      chart.append(svgNode("text", {x, y: floor + 20, "text-anchor": "middle", class: "axis"},
        day.slice(5).replace("-", "/")));
    }
  });
  target.replaceChildren(chart);
}
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
