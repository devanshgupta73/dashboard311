import {readRequests} from "./csv.js";
<<<<<<< HEAD
import {fetchDashboardRequests, isApiLive, reverseGeocodeGps} from "./js/api.js";
import {
  INDORE_ZONE_COORDS,
  PROBLEM_THEMES,
  PROBLEM_THEME_ORDER,
  buildPriorityInsights,
  dailyStatusSeries,
  distinct,
  formatBoroughName,
  getOldestUnresolvedRequest,
  getProblemThemeId,
  meanElapsed,
  prepare,
  referenceTimestamp,
  summarizeAgingBuckets,
  summarizeByBoroughDetailed,
  summarizeByCategoryDetailed,
  summarizeTrendDetailed,
} from "./counts.js";
import {
  donutChart,
  horizontalCategoryChart,
  sparklineSvg,
  trendLineChart,
  verticalBoroughChart,
} from "./charts.js";

const byId = id => document.getElementById(id);
const numbers = new Intl.NumberFormat("en-IN");

const borough = byId("borough");
const problem = byId("problem");
const searchInput = byId("search");
const statusFilter = byId("status-filter");
const dateFilter = byId("date-filter");
const pageSizeSelect = byId("page-size-select");
const upload = byId("upload");

let requests = [];
let currentPage = 0;
let pageSize = 10;
let loadVersion = 0;
let sortField = "createdStamp";
let sortDirection = -1;
let activeTheme = "ALL";
let inspectedRequest = null;

const sortButtons = [...document.querySelectorAll("[data-sort]")];

const THEME_ICONS = {
  water: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  noise: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
  street: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6l4 15H5L9 3z"/><path d="M3 21h18"/></svg>`,
  sanitation: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  green: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17z"/><path d="M12 22v-3"/></svg>`,
  utility: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
};

function hoursText(hours) {
  if (!Number.isFinite(hours)) return "—";
  if (hours < 24) return hours.toFixed(1) + " hrs";
  return (hours / 24).toFixed(1) + " days";
}

function statusBadgeClass(statusNorm) {
  if (statusNorm === "Closed") return "badge-closed";
  if (statusNorm === "In Progress") return "badge-in-progress";
  if (statusNorm === "Pending") return "badge-pending";
  if (statusNorm === "Open") return "badge-open";
  return "badge-unspecified";
}

=======
import {byBorough, daily, distinct, meanElapsed, prepare} from "./counts.js";
import {boroughChart, dayChart} from "./charts.js";

const byId = id => document.getElementById(id);
const numbers = new Intl.NumberFormat("en-IN");
const pageSize = 12;
const borough = byId("borough");
const problem = byId("problem");
const upload = byId("upload");
let requests = [];
let currentPage = 0;
let loadVersion = 0;
let sortField = "createdStamp";
let sortDirection = -1;
const sortButtons = [...document.querySelectorAll("[data-sort]")];

>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
function compareRows(left, right) {
  const a = left[sortField];
  const b = right[sortField];
  if (a === b) return left.id.localeCompare(right.id);
<<<<<<< HEAD
  if (a === null || a === undefined || a === "") return 1;
  if (b === null || b === undefined || b === "") return -1;
  const step = typeof a === "number" ? a - b : String(a).localeCompare(String(b));
=======
  if (a === null || a === "") return 1;
  if (b === null || b === "") return -1;
  const step = typeof a === "number" ? a - b : a.localeCompare(b);
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
  return step * sortDirection;
}

function updateSortLabels() {
  for (const button of sortButtons) {
    const header = button.closest("th");
<<<<<<< HEAD
    if (!header) continue;
=======
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
    if (button.dataset.sort === sortField) {
      header.setAttribute("aria-sort", sortDirection === 1 ? "ascending" : "descending");
    } else {
      header.removeAttribute("aria-sort");
    }
  }
}

for (const button of sortButtons) {
  button.addEventListener("click", () => {
    const field = button.dataset.sort;
<<<<<<< HEAD
    if (field === sortField) sortDirection *= -1;
    else {
      sortField = field;
      sortDirection = field === "createdStamp" || field === "openAgeDays" ? -1 : 1;
=======
    if (field === sortField) {
      sortDirection *= -1;
    } else {
      sortField = field;
      sortDirection = 1;
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
    }
    updateSortLabels();
    newView();
  });
}

<<<<<<< HEAD
function selectOptions(select, values, placeholder, formatFn = v => v) {
  select.replaceChildren(new Option(placeholder, ""));
  for (const value of values) select.add(new Option(formatFn(value), value));
}

function getFilteredRequests() {
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const statusVal = statusFilter ? statusFilter.value : "";
  const dateVal = dateFilter ? dateFilter.value : "";

  return requests.filter(row => {
    if (borough.value && row.borough !== borough.value) return false;
    if (problem.value && row.problem !== problem.value) return false;
    if (activeTheme !== "ALL" && getProblemThemeId(row.problem) !== activeTheme) return false;
    if (dateVal && row.day !== dateVal) return false;

    if (statusVal === "__UNCLOSED__") {
      if (!row.isUnresolvedStatus) return false;
    } else if (statusVal && row.status !== statusVal) {
      return false;
    }

    if (query) {
      const haystack = (row.id + " " + row.problem + " " + row.borough + " " + row.agency + " " + row.status).toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

function renderThemeCards() {
  const grid = byId("theme-grid");
  const clearBtn = byId("clear-theme-btn");
  if (!grid) return;

  const counts = {};
  for (const r of requests) {
    const id = getProblemThemeId(r.problem);
    counts[id] = (counts[id] || 0) + 1;
  }

  const cards = PROBLEM_THEME_ORDER.map(id => {
    const t = PROBLEM_THEMES[id];
    const active = activeTheme === id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-card" + (active ? " is-active" : "");
    btn.setAttribute("aria-pressed", String(active));
    btn.style.setProperty("--theme-accent", t.accent);
    btn.style.setProperty("--theme-soft", t.accent + "40");
    btn.innerHTML =
      `<span class="theme-card__scene" style="background:linear-gradient(180deg,${t.accent}38 0%,${t.accent}00 100%);"></span>` +
      `<span class="icon-tile" style="background:${t.accent}2e;color:${t.accent};box-shadow:inset 0 0 0 1px ${t.accent}55;">${THEME_ICONS[id]}</span>` +
      `<span style="position:relative;z-index:1;min-width:0;">` +
      `<span class="theme-card-label">${t.label}</span>` +
      `<span class="theme-card-count">${numbers.format(counts[id] || 0)} requests</span>` +
      `</span>`;
    btn.addEventListener("click", () => {
      activeTheme = active ? "ALL" : id;
      newView();
    });
    return btn;
  });

  grid.replaceChildren(...cards);
  if (clearBtn) clearBtn.hidden = activeTheme === "ALL";

  const activeThemeObj = activeTheme === "ALL" ? PROBLEM_THEMES.city : PROBLEM_THEMES[activeTheme];
  const heroBand = byId("hero-band");
  const heroEyebrow = byId("hero-eyebrow");
  if (heroBand) heroBand.style.setProperty("--hero-accent", activeThemeObj.accent);
  if (heroEyebrow) heroEyebrow.textContent = `${activeThemeObj.label} · Indore Municipal 311 (22 Zones)`;
}

function renderInsights(visible) {
  const grid = byId("insights-grid");
  const oldestBtn = byId("oldest-callout");
  const oldestText = byId("oldest-callout-text");
  if (!grid) return;

  const oldest = getOldestUnresolvedRequest(visible);
  if (oldestBtn && oldestText) {
    if (oldest) {
      oldestBtn.hidden = false;
      oldestText.textContent = `#${oldest.id} · ${formatBoroughName(oldest.borough)} · ${oldest.openAgeDays.toFixed(1)} days old`;
      oldestBtn.onclick = () => openDetailsModal(oldest);
    } else {
      oldestBtn.hidden = true;
    }
  }

  const insights = buildPriorityInsights(visible);
  if (!insights.length) {
    grid.innerHTML = `<p class="no-data" style="grid-column:1/-1;">No insights available for the current filter selection.</p>`;
    return;
  }

  const labels = {high: "High priority", medium: "Needs attention", low: "Monitor"};
  grid.replaceChildren(
    ...insights.map(item => {
      const card = document.createElement("article");
      card.className = "insight-card";
      card.innerHTML =
        `<div>` +
        `<div class="insight-top">` +
        `<span class="priority-badge priority-${item.level}">${labels[item.level]}</span>` +
        `<span class="metric-pill">${item.metric}</span>` +
        `</div>` +
        `<h3 class="insight-title" style="margin-top:12px;">${item.title}</h3>` +
        `<p class="insight-detail" style="margin-top:6px;">${item.detail}</p>` +
        `</div>` +
        `<div class="insight-action">` +
        `<p class="insight-action-label">Suggested action</p>` +
        `<p class="insight-action-text">${item.action}</p>` +
        `</div>`;
      return card;
    }),
  );
}

function renderAgingAndWorkload(visible) {
  const barsEl = byId("aging-bars");
  const workloadEl = byId("borough-workload");
  const subEl = byId("aging-sub");

  const ref = referenceTimestamp(visible);
  if (subEl && ref) {
    const d = new Date(ref).toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric", timeZone: "UTC"});
    subEl.textContent = `Measured from creation date to the latest dataset date (${d}). Empty closed dates are not treated as resolved.`;
  }

  if (barsEl) {
    const buckets = summarizeAgingBuckets(visible);
    const max = Math.max(1, ...buckets.map(b => b.count));
    const colors = ["#7fb7a6", "#5aa6a0", "#e0a84a", "#e07a3f", "#d45a5a"];
    barsEl.replaceChildren(
      ...buckets.map((b, i) => {
        const row = document.createElement("div");
        row.className = "aging-bar-row";
        const pct = (b.count / max) * 100;
        const width = Math.max(pct, b.count > 0 ? 4 : 0);
        row.innerHTML =
          `<span style="font-size:13px;color:var(--text-2);">${b.label}</span>` +
          `<div class="aging-bar-track"><div class="aging-bar-fill" style="width:${width}%;min-width:${b.count > 0 ? "26px" : "0"};background:${colors[i]};">${b.count > max * 0.14 ? numbers.format(b.count) : ""}</div></div>` +
          `<span class="tabular-nums" style="text-align:right;font-size:13px;font-weight:600;">${numbers.format(b.count)}</span>`;
        return row;
      }),
    );
  }

  if (workloadEl) {
    const boros = summarizeByBoroughDetailed(visible);
    if (!boros.length) {
      workloadEl.innerHTML = `<p class="no-data">No borough workload data.</p>`;
      return;
    }
    workloadEl.replaceChildren(
      ...boros.map(b => {
        const pct = b.total ? (b.unresolved / b.total) * 100 : 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "workload-btn" + (borough.value === b.borough ? " is-active" : "");
        btn.innerHTML =
          `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">` +
          `<span style="font-size:13px;font-weight:600;">${formatBoroughName(b.borough)}</span>` +
          `<span style="font-size:12px;color:var(--text-2);"><strong>${numbers.format(b.unresolved)}</strong> unresolved</span>` +
          `</div>` +
          `<div style="margin-top:8px;display:flex;align-items:center;gap:10px;">` +
          `<div class="workload-bar-bg"><div class="workload-bar-fill" style="width:${Math.max(pct, b.unresolved > 0 ? 2 : 0)}%;"></div></div>` +
          `<span class="tabular-nums" style="width:40px;text-align:right;font-size:11px;color:var(--text-3);">${pct.toFixed(0)}%</span>` +
          `</div>`;
        btn.addEventListener("click", () => {
          borough.value = borough.value === b.borough ? "" : b.borough;
          newView();
        });
        return btn;
      }),
    );
  }
}

function openDetailsModal(request) {
  const modal = byId("detail-modal");
  const title = byId("detail-title");
  const body = byId("detail-body");
  if (!modal || !title || !body) return;

  inspectedRequest = request;
  title.textContent = "Request #" + request.id;

  const fields = [
    ["Unique key", "#" + request.id],
    ["Zone / Area", formatBoroughName(request.borough)],
    ["Complaint type", request.problem || "—"],
    ["Department", request.agency || "—"],
    ["Created date", request.created || "—"],
    ["Closed date", request.closed || "Not closed (no closed date)"],
    ["Status", request.status || "Unspecified"],
    ["Resolution time", request.elapsed !== null ? hoursText(request.elapsed) : "Not applicable (still unresolved)"],
  ];

  const grid = document.createElement("div");
  grid.className = "detail-grid";
  for (const [label, value] of fields) {
    const item = document.createElement("div");
    item.className = "detail-item";
    const s = document.createElement("span");
    s.textContent = label;
    const v = document.createElement("strong");
    v.textContent = value;
    item.append(s, v);
    grid.append(item);
  }

  if (Number.isFinite(request.lat) && Number.isFinite(request.lng)) {
    const gpsItem = document.createElement("div");
    gpsItem.className = "detail-item";
    const s = document.createElement("span");
    s.textContent = "Zone GPS centroid";
    const a = document.createElement("a");
    a.href = `https://maps.google.com/?q=${request.lat},${request.lng}`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.style.cssText = "color:var(--blue-2);font-weight:600;text-decoration:none;margin-top:4px;display:inline-block;";
    a.textContent = `${request.lat.toFixed(4)}, ${request.lng.toFixed(4)} · Open in Maps`;
    gpsItem.append(s, a);
    grid.append(gpsItem);
  }

  const analystNote = document.createElement("div");
  analystNote.className = "detail-item";
  analystNote.innerHTML =
    `<span>Analyst note</span>` +
    `<strong style="font-weight:400;line-height:1.55;margin-top:6px;">` +
    (request.isUnresolvedStatus
      ? `This request is still ${request.status.toLowerCase()}. ${Number.isFinite(request.openAgeDays) ? `It has been open for ${request.openAgeDays.toFixed(1)} days relative to the dataset snapshot.` : ""} Review for assignment or follow-up based on borough workload.`
      : `This request is closed. ${request.elapsed !== null ? `Resolution time: ${hoursText(request.elapsed)}.` : "Closed date is recorded."}`) +
    `</strong>`;

  body.replaceChildren(grid, analystNote);
  modal.hidden = false;
  byId("detail-close").focus();
}

function closeDetailsModal() {
  const modal = byId("detail-modal");
  if (modal) modal.hidden = true;
}

function requestRow(request) {
  const tr = document.createElement("tr");
  tr.className = "is-clickable";

  const idTd = document.createElement("td");
  idTd.className = "mono";
  idTd.style.color = "var(--blue-2)";
  idTd.textContent = "#" + request.id;

  const createdTd = document.createElement("td");
  createdTd.className = "mono";
  createdTd.textContent = request.created || "—";

  const boroTd = document.createElement("td");
  boroTd.textContent = formatBoroughName(request.borough);

  const catTd = document.createElement("td");
  catTd.style.fontWeight = "500";
  catTd.textContent = request.problem || "—";

  const agencyTd = document.createElement("td");
  agencyTd.textContent = request.agency || "—";

  const statusTd = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "badge " + statusBadgeClass(request.statusNorm);
  badge.textContent = request.status || "Unspecified";
  statusTd.append(badge);

  const ageTd = document.createElement("td");
  ageTd.className = "tabular-nums";
  if (!request.isUnresolvedStatus || !Number.isFinite(request.openAgeDays)) {
    ageTd.textContent = "—";
  } else {
    ageTd.textContent = request.openAgeDays < 1 ? "< 1" : request.openAgeDays.toFixed(1);
    if (request.openAgeDays >= 8) {
      ageTd.style.color = "var(--amber)";
      ageTd.style.fontWeight = "600";
    }
  }

  const closedTd = document.createElement("td");
  closedTd.className = "mono";
  closedTd.textContent = request.closed ? request.closed.slice(0, 10) : "Not closed";

  const gpsTd = document.createElement("td");
  if (Number.isFinite(request.lat) && Number.isFinite(request.lng)) {
    const link = document.createElement("a");
    link.href = `https://maps.google.com/?q=${request.lat},${request.lng}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "mono";
    link.style.cssText = "color:var(--teal);text-decoration:none;font-size:12px;";
    link.textContent = `${request.lat.toFixed(4)}, ${request.lng.toFixed(4)}`;
    link.addEventListener("click", event => event.stopPropagation());
    gpsTd.append(link);
  } else {
    gpsTd.textContent = "—";
  }

  tr.addEventListener("click", () => openDetailsModal(request));
  tr.append(idTd, createdTd, boroTd, catTd, agencyTd, statusTd, ageTd, closedTd, gpsTd);
  return tr;
=======
function selectOptions(select, values, placeholder) {
  select.replaceChildren(new Option(placeholder, ""));
  for (const value of values) select.add(new Option(value, value));
}

function hoursText(hours) {
  return Number.isFinite(hours) ? hours.toFixed(1) + " h" : "Open";
}

function requestRow(request) {
  const row = document.createElement("tr");
  const cells = [
    request.id, request.created, request.problem, request.borough, request.agency,
    request.status, hoursText(request.elapsed),
  ];
  for (const value of cells) {
    const cell = document.createElement("td");
    cell.textContent = value || "—";
    row.append(cell);
  }
  const mapCell = document.createElement("td");
  if (Number.isFinite(request.lat) && Number.isFinite(request.lng)) {
    const link = document.createElement("a");
    link.href = `https://www.google.com/maps?q=${request.lat},${request.lng}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = `${request.lat.toFixed(4)}, ${request.lng.toFixed(4)}`;
    mapCell.append(link);
  } else {
    mapCell.textContent = "—";
  }
  row.append(mapCell);
  return row;
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
}

function showTable(visible) {
  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  currentPage = Math.max(0, Math.min(currentPage, pages - 1));
  const first = currentPage * pageSize;
  const rows = [...visible].sort(compareRows).slice(first, first + pageSize).map(requestRow);
<<<<<<< HEAD

  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 9;
    td.className = "no-data";
    td.textContent = "No requests match the current filters.";
    tr.append(td);
    rows.push(tr);
  }

  byId("requests").replaceChildren(...rows);
  byId("page-label").textContent = visible.length
    ? `Showing ${numbers.format(first + 1)} to ${numbers.format(Math.min(visible.length, first + pageSize))} of ${numbers.format(visible.length)} records`
    : "0 records";
  byId("prev").disabled = currentPage === 0;
  byId("next").disabled = currentPage >= pages - 1;
}

function setSpark(elId, data, color) {
  const el = byId(elId);
  if (!el) return;
  const svg = sparklineSvg(data, color);
  if (svg) el.replaceChildren(svg);
  else el.replaceChildren();
}

function render() {
  const visible = getFilteredRequests();
  const total = visible.length;

  let open = 0;
  let inProgress = 0;
  let pending = 0;
  let closed = 0;
  for (const r of visible) {
    if (r.statusNorm === "Closed") closed++;
    else if (r.statusNorm === "In Progress") inProgress++;
    else if (r.statusNorm === "Pending") pending++;
    else open++;
  }

  // Hero stats
  const heroCount = byId("hero-count");
  const heroTotalNote = byId("hero-total-note");
  const heroDays = byId("hero-days");
  const heroAsof = byId("hero-asof");
  const ref = referenceTimestamp(requests);
  const daysSet = new Set(requests.map(r => r.day).filter(Boolean));
  if (heroCount) heroCount.textContent = numbers.format(total);
  if (heroTotalNote) heroTotalNote.textContent = requests.length ? `of ${numbers.format(requests.length)}` : "";
  if (heroDays) heroDays.textContent = String(daysSet.size || 0);
  if (heroAsof && ref) {
    heroAsof.textContent = new Date(ref).toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric", timeZone: "UTC"});
  }

  // 6 KPI cards + sparklines
  const pct = n => (total ? ((n / total) * 100).toFixed(1) + "% of filtered" : "—");
  byId("count").textContent = numbers.format(total);
  byId("count-meta").textContent = `of ${numbers.format(requests.length)} loaded`;
  byId("kpi-open").textContent = numbers.format(open);
  byId("kpi-open-note").textContent = pct(open);
  byId("kpi-progress").textContent = numbers.format(inProgress);
  byId("kpi-progress-note").textContent = pct(inProgress);
  byId("kpi-pending").textContent = numbers.format(pending);
  byId("kpi-pending-note").textContent = pct(pending);
  byId("kpi-closed").textContent = numbers.format(closed);
  byId("kpi-closed-note").textContent = pct(closed);

  const mean = meanElapsed(visible);
  byId("elapsed").textContent = hoursText(mean);

  const series = dailyStatusSeries(visible);
  setSpark("spark-total", series.total, "#4f8cff");
  setSpark("spark-open", series.open, "#f0a63a");
  setSpark("spark-progress", series.inProgress, "#6aa5ff");
  setSpark("spark-pending", series.pending, "#a78bfa");
  setSpark("spark-closed", series.closed, "#35c98a");

  // Filter status & clear button visibility
  const hasFilters = Boolean(
    borough.value || problem.value || (searchInput && searchInput.value.trim()) ||
    (statusFilter && statusFilter.value) || (dateFilter && dateFilter.value) || activeTheme !== "ALL",
  );
  const clearBtn = byId("clear-filters");
  if (clearBtn) clearBtn.hidden = !hasFilters;
  if (requests.length) {
    byId("status").textContent = `Showing ${numbers.format(total)} of ${numbers.format(requests.length)} records`;
  }

  renderThemeCards();
  renderInsights(visible);

  verticalBoroughChart(byId("borough-chart"), summarizeByBoroughDetailed(visible), {
    activeValue: borough.value,
    onSelect: val => {
      borough.value = val;
      newView();
    },
  });

  horizontalCategoryChart(byId("category-chart"), summarizeByCategoryDetailed(visible, 8), {
    activeValue: problem.value,
    onSelect: val => {
      problem.value = val;
      newView();
    },
  });

  trendLineChart(byId("day-chart"), summarizeTrendDetailed(visible), {
    onSelect: isoDay => {
      if (dateFilter) {
        dateFilter.value = dateFilter.value === isoDay ? "" : isoDay;
        newView();
      }
    },
  });

  donutChart(byId("status-donut-chart"), [
    {label: "Open", value: open, color: "#d98a1a"},
    {label: "In Progress", value: inProgress, color: "#2f7dd6"},
    {label: "Pending", value: pending, color: "#7c6bc4"},
    {label: "Closed", value: closed, color: "#1f9d6a"},
  ].filter(d => d.value > 0), {
    centerLabel: "Requests",
    onSelect: statusLabel => {
      if (statusFilter) {
        statusFilter.value = statusFilter.value === statusLabel ? "" : statusLabel;
        newView();
      }
    },
  });

  renderAgingAndWorkload(visible);
  showTable(visible);
}

function exportFilteredCSV() {
  const visible = [...getFilteredRequests()].sort(compareRows);
  const header = ["Unique Key", "Created Date", "Closed Date", "Agency", "Problem", "Borough", "Status"];
  const esc = v => {
    const s = String(v || "");
    return s.includes(",") || s.includes("\"") || s.includes("\n") ? `"${s.replace(/"/g, "\"\"")}"` : s;
  };
  const lines = [header.join(",")];
  for (const r of visible) {
    lines.push([r.id, r.created, r.closed, r.agency, r.problem, r.borough, r.status].map(esc).join(","));
  }
  const blob = new Blob([lines.join("\n")], {type: "text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "city-311-filtered-requests.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function applyRows(rawRows, title) {
  requests = prepare(rawRows);
  currentPage = 0;
  activeTheme = "ALL";
  if (searchInput) searchInput.value = "";
  if (statusFilter) statusFilter.value = "";
  if (dateFilter) dateFilter.value = "";

  selectOptions(borough, distinct(requests, "borough"), "All zones / areas", formatBoroughName);
  selectOptions(problem, distinct(requests, "problem"), "All categories");
  if (dateFilter) selectOptions(dateFilter, distinct(requests, "day"), "All snapshot dates");
  byId("source-name").textContent = title;
  render();
}

function showFile(text, title) {
  applyRows(readRequests(text), title);
=======
  if (!rows.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 8;
    cell.className = "no-data";
    cell.textContent = "No requests to show.";
    row.append(cell);
    rows.push(row);
  }
  byId("requests").replaceChildren(...rows);
  byId("page-label").textContent = visible.length
    ? (first + 1) + "–" + Math.min(visible.length, first + pageSize) + " of " + numbers.format(visible.length)
    : "0 requests";
  byId("prev").disabled = currentPage === 0;
  byId("next").disabled = currentPage === pages - 1;
}

function render() {
  const visible = requests.filter(row => (!borough.value || row.borough === borough.value) &&
    (!problem.value || row.problem === problem.value));
  byId("count").textContent = numbers.format(visible.length);
  byId("elapsed").textContent = hoursText(meanElapsed(visible));
  boroughChart(byId("borough-chart"), byBorough(visible));
  dayChart(byId("day-chart"), daily(visible));
  showTable(visible);
}

function showFile(text, title) {
  requests = prepare(readRequests(text));

  currentPage = 0;
  selectOptions(borough, distinct(requests, "borough"), "All zones / areas");
  selectOptions(problem, distinct(requests, "problem"), "All problems");
  byId("source-name").textContent = title;
  byId("status").textContent = numbers.format(requests.length) + " requests loaded";
  render();
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
}

function newView() {
  currentPage = 0;
  render();
}

byId("filters").addEventListener("submit", event => event.preventDefault());
byId("filters").addEventListener("reset", event => {
  event.preventDefault();
  borough.value = "";
  problem.value = "";
<<<<<<< HEAD
  if (searchInput) searchInput.value = "";
  if (statusFilter) statusFilter.value = "";
  if (dateFilter) dateFilter.value = "";
  activeTheme = "ALL";
  newView();
});

const clearThemeBtn = byId("clear-theme-btn");
if (clearThemeBtn) clearThemeBtn.addEventListener("click", () => { activeTheme = "ALL"; newView(); });

borough.addEventListener("change", newView);
problem.addEventListener("change", newView);
if (statusFilter) statusFilter.addEventListener("change", newView);
if (dateFilter) dateFilter.addEventListener("change", newView);
if (searchInput) searchInput.addEventListener("input", newView);
if (pageSizeSelect) {
  pageSizeSelect.addEventListener("change", () => {
    pageSize = Number(pageSizeSelect.value) || 10;
    newView();
  });
}

byId("prev").addEventListener("click", () => { currentPage--; render(); });
byId("next").addEventListener("click", () => { currentPage++; render(); });

const topbarExport = byId("topbar-export-btn");
const tableExport = byId("table-export-btn");
if (topbarExport) topbarExport.addEventListener("click", exportFilteredCSV);
if (tableExport) tableExport.addEventListener("click", exportFilteredCSV);

const refreshBtn = byId("refresh-btn");
if (refreshBtn) refreshBtn.addEventListener("click", () => { loadVersion = 0; openSample(); });

if (byId("detail-close")) byId("detail-close").addEventListener("click", closeDetailsModal);
if (byId("detail-close-footer")) byId("detail-close-footer").addEventListener("click", closeDetailsModal);
if (byId("detail-modal")) {
  byId("detail-modal").addEventListener("click", event => {
    if (event.target === byId("detail-modal")) closeDetailsModal();
  });
}
if (byId("detail-filter-btn")) {
  byId("detail-filter-btn").addEventListener("click", () => {
    if (!inspectedRequest) return;
    borough.value = inspectedRequest.borough || "";
    closeDetailsModal();
    newView();
  });
}
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && byId("detail-modal") && !byId("detail-modal").hidden) closeDetailsModal();
});

=======
  newView();
});
borough.addEventListener("change", newView);
problem.addEventListener("change", newView);
byId("prev").addEventListener("click", () => { currentPage--; render(); });
byId("next").addEventListener("click", () => { currentPage++; render(); });

>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
upload.addEventListener("change", async () => {
  const file = upload.files[0];
  if (!file) return;
  const version = ++loadVersion;
  upload.value = "";
  try {
    const text = await file.text();
    if (version === loadVersion) showFile(text, file.name);
  } catch (error) {
    if (version === loadVersion) byId("status").textContent = error.message;
  }
});

<<<<<<< HEAD
async function openSample() {
  if (isApiLive()) {
    try {
      const result = await fetchDashboardRequests();
      if (!loadVersion && Array.isArray(result.rows)) {
        applyRows(result.rows, `Live API (${numbers.format(result.rows.length)} rows)`);
        return;
      }
    } catch (apiError) {
      if (!loadVersion) byId("status").textContent = `API unavailable (${apiError.message}). Loading CSV…`;
    }
  }

  try {
    let response = await fetch("data/requests.csv");
    if (!response.ok) response = await fetch("requests.csv");
    if (!response.ok) throw new Error("Could not open the sample CSV.");
    const text = await response.text();
    if (!loadVersion) showFile(text, "Indore 311 · 22 Zones (Extract)");
=======
const gpsBtn = byId("gps-btn");
if (gpsBtn) {
  gpsBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      byId("status").textContent = "Browser GPS supported nahi hai.";
      return;
    }
    byId("status").textContent = "Live GPS location fetch ho rahi hai…";
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const {latitude, longitude} = pos.coords;
        try {
          const res = await fetch(`/api/gps/reverse?lat=${latitude}&lng=${longitude}`);
          if (!res.ok) throw new Error("API unavailable");
          const data = await res.json();
          byId("status").textContent = `GPS Detected: ${data.area} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
        } catch {
          byId("status").textContent = `GPS Coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        }
      },
      err => {
        byId("status").textContent = "GPS permission denied: " + err.message;
      },
      {enableHighAccuracy: true, timeout: 8000}
    );
  });
}

async function openSample() {
  try {
    const response = await fetch("./requests.csv");
    if (!response.ok) throw new Error("Could not open the sample CSV.");
    const text = await response.text();
    if (!loadVersion) showFile(text, "Indore Municipal 311 · Civic Request Sample");
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
  } catch (error) {
    if (!loadVersion) byId("status").textContent = error.message + " Use Open CSV to choose a file.";
  }
}

<<<<<<< HEAD
function findNearestIndoreZone(lat, lng) {
  let bestZone = null;
  let bestDist = Infinity;
  for (const [zone, coords] of Object.entries(INDORE_ZONE_COORDS)) {
    const dist = Math.hypot(lat - coords.lat, lng - coords.lng);
    if (dist < bestDist) {
      bestDist = dist;
      bestZone = zone;
    }
  }
  return bestZone;
}

const gpsBtn = byId("gps-btn");
if (gpsBtn) {
  gpsBtn.addEventListener("click", () => {
    const statusEl = byId("status");
    if (!navigator.geolocation) {
      if (statusEl) statusEl.textContent = "Browser GPS is unavailable on this device.";
      return;
    }
    const labelEl = gpsBtn.querySelector("span");
    gpsBtn.disabled = true;
    if (labelEl) labelEl.textContent = "Locating…";

    navigator.geolocation.getCurrentPosition(
      async pos => {
        const lat = Number(pos.coords.latitude);
        const lng = Number(pos.coords.longitude);
        let detectedArea = findNearestIndoreZone(lat, lng) || "";
        try {
          const geo = await reverseGeocodeGps(lat, lng);
          if (geo?.area) detectedArea = geo.area;
        } catch {
          // Local zone lookup already resolved
        }
        const matchedOption = [...borough.options].find(opt => opt.value === detectedArea);
        if (matchedOption) {
          borough.value = matchedOption.value;
          newView();
          if (statusEl) {
            statusEl.textContent = `GPS matched ${formatBoroughName(matchedOption.value)} (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
          }
        } else if (statusEl) {
          statusEl.textContent = `GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)} · Nearest: ${detectedArea || "Indore"}`;
        }
        gpsBtn.disabled = false;
        if (labelEl) labelEl.textContent = "Detect My GPS";
      },
      err => {
        if (statusEl) {
          statusEl.textContent = err.code === 1
            ? "Location permission denied. Filter manually by Zone / Area."
            : "Could not read GPS location. Filter manually by Zone / Area.";
        }
        gpsBtn.disabled = false;
        if (labelEl) labelEl.textContent = "Detect My GPS";
      },
      {enableHighAccuracy: true, timeout: 8000, maximumAge: 60000},
    );
  });
}

render();
openSample();
=======
render();
openSample();
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
