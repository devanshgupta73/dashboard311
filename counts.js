const hour = 3600000;

<<<<<<< HEAD
export const INDORE_22_ZONES = [
=======
const INDORE_22_ZONES = [
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
  "ZONE 01 · QILA MAIDAN & SADAR BAZAR",
  "ZONE 02 · LALBAGH & RAJMOHALLA",
  "ZONE 03 · NAGAR NIGAM & MG ROAD",
  "ZONE 04 · SANGAM NAGAR & BAPAT SQUARE",
  "ZONE 05 · SUKHLIYA & MR-10",
  "ZONE 06 · SUBHASH NAGAR & PARDESHIPURA",
  "ZONE 07 · VIJAY NAGAR & SCHEME 54",
  "ZONE 08 · MAHALAXMI NAGAR & NIPANIA",
  "ZONE 09 · MALWA MILL & PATNIPURA",
  "ZONE 10 · PALASIA & SAKET NAGAR",
  "ZONE 11 · NAVLAKHA & GEETA BHAWAN",
  "ZONE 12 · RAJWADA & SARAFA",
  "ZONE 13 · BHAWARKUA & KHANDWA ROAD",
  "ZONE 14 · SUDAMA NAGAR & ANNAPURNA",
  "ZONE 15 · DRAVID NAGAR & CHHATRIBAGH",
  "ZONE 16 · AIRPORT ROAD & GANDHI NAGAR",
  "ZONE 17 · SANWER ROAD & BANGANGA",
  "ZONE 18 · MANGLIYA & BYPASS ROAD",
  "ZONE 19 · PALDA & MUSAKHEDI",
  "ZONE 20 · RAU & SILICON CITY",
  "ZONE 21 · RAJENDRA NAGAR & BIJALPUR",
  "ZONE 22 · KANADIA ROAD & BENGALI SQUARE",
];

<<<<<<< HEAD
export const INDORE_ZONE_COORDS = {
  "ZONE 01 · QILA MAIDAN & SADAR BAZAR": {lat: 22.7244, lng: 75.8472},
  "ZONE 02 · LALBAGH & RAJMOHALLA": {lat: 22.7076, lng: 75.8435},
  "ZONE 03 · NAGAR NIGAM & MG ROAD": {lat: 22.7196, lng: 75.8577},
  "ZONE 04 · SANGAM NAGAR & BAPAT SQUARE": {lat: 22.7582, lng: 75.8761},
  "ZONE 05 · SUKHLIYA & MR-10": {lat: 22.7654, lng: 75.8845},
  "ZONE 06 · SUBHASH NAGAR & PARDESHIPURA": {lat: 22.7421, lng: 75.8698},
  "ZONE 07 · VIJAY NAGAR & SCHEME 54": {lat: 22.7533, lng: 75.8937},
  "ZONE 08 · MAHALAXMI NAGAR & NIPANIA": {lat: 22.7628, lng: 75.9102},
  "ZONE 09 · MALWA MILL & PATNIPURA": {lat: 22.7358, lng: 75.8732},
  "ZONE 10 · PALASIA & SAKET NAGAR": {lat: 22.7248, lng: 75.8871},
  "ZONE 11 · NAVLAKHA & GEETA BHAWAN": {lat: 22.7052, lng: 75.8764},
  "ZONE 12 · RAJWADA & SARAFA": {lat: 22.7186, lng: 75.8553},
  "ZONE 13 · BHAWARKUA & KHANDWA ROAD": {lat: 22.6924, lng: 75.8676},
  "ZONE 14 · SUDAMA NAGAR & ANNAPURNA": {lat: 22.6961, lng: 75.8342},
  "ZONE 15 · DRAVID NAGAR & CHHATRIBAGH": {lat: 22.7112, lng: 75.8419},
  "ZONE 16 · AIRPORT ROAD & GANDHI NAGAR": {lat: 22.7289, lng: 75.8041},
  "ZONE 17 · SANWER ROAD & BANGANGA": {lat: 22.7685, lng: 75.8489},
  "ZONE 18 · MANGLIYA & BYPASS ROAD": {lat: 22.7891, lng: 75.9345},
  "ZONE 19 · PALDA & MUSAKHEDI": {lat: 22.7015, lng: 75.9012},
  "ZONE 20 · RAU & SILICON CITY": {lat: 22.6398, lng: 75.8145},
  "ZONE 21 · RAJENDRA NAGAR & BIJALPUR": {lat: 22.6712, lng: 75.8289},
  "ZONE 22 · KANADIA ROAD & BENGALI SQUARE": {lat: 22.7219, lng: 75.9184},
};

const ZONE_POOLS = {
  BROOKLYN: [6, 7, 18, 21],
  QUEENS: [3, 4, 9, 10],
  BRONX: [5, 8, 12, 16],
  MANHATTAN: [0, 1, 2, 11],
  "STATEN ISLAND": [13, 14, 19, 20],
  UNSPECIFIED: [15, 17],
=======
// Har borough ko Indore ke 3-4 matching zones ke pool mein map karta hai
const ZONE_POOLS = {
  BROOKLYN: [6, 7, 18, 21],       // Vijay Nagar, Mahalaxmi, Palda, Kanadia
  QUEENS: [3, 4, 9, 10],          // Sangam Nagar, Sukhliya, Palasia, Navlakha
  BRONX: [5, 8, 12, 16],          // Subhash Nagar, Malwa Mill, Bhawarkua, Sanwer Rd
  MANHATTAN: [0, 1, 2, 11],       // Qila Maidan, Lalbagh, MG Road, Rajwada
  "STATEN ISLAND": [13, 14, 19, 20], // Sudama Nagar, Dravid Nagar, Rau, Rajendra Nagar
  UNSPECIFIED: [15, 17],          // Airport Road, Mangliya Bypass
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
};

const INDIAN_AGENCIES = {
  NYPD: "Local Police / Traffic",
  DSNY: "Nagar Nigam (Sanitation)",
  DOT: "PWD (Roads & Transport)",
  HPD: "Housing & Urban Dev",
  DEP: "Water Supply & Drainage",
  DOB: "Building Permission Cell",
<<<<<<< HEAD
  DPR: "Parks & Forestry",
  DOHMH: "Health Department",
  DHS: "Social Welfare & Shelter",
  TLC: "Transport Licensing",
  DCWP: "Consumer Affairs",
=======
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
};

function stableHash(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function mapToIndianZone(row) {
  const key = (row.borough || "").trim().toUpperCase();
  const pool = ZONE_POOLS[key];
  if (!pool) return key || INDORE_22_ZONES[0];
  const seed = String(row.id || row.created || key);
  const zoneIndex = pool[stableHash(seed) % pool.length];
  return INDORE_22_ZONES[zoneIndex];
}

function mapToIndianAgency(raw) {
  const key = (raw || "").trim().toUpperCase();
  return INDIAN_AGENCIES[key] || raw;
}

function clock(year, month, day, hours, minutes, seconds) {
  const value = new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds));
  if (value.getUTCFullYear() !== year || value.getUTCMonth() !== month - 1 ||
      value.getUTCDate() !== day || hours > 23 || minutes > 59 || seconds > 59) {
    return null;
  }
  return value.getTime();
}

<<<<<<< HEAD
function timestamp(text) {
=======
function timestamp(text, createdColumn = false) {
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/.exec(text);
  if (iso) return clock(...iso.slice(1).map(part => Number(part || 0)));

  const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([AP]M))?)?$/i.exec(text);
  if (!parts) return null;
<<<<<<< HEAD
  const [, month, day, year, h, m, s, period] = parts;
=======
  const [, first, second, year, h, m, s, period] = parts;
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
  let hours = Number(h || 0);
  if (period) {
    if (hours < 1 || hours > 12) return null;
    hours = hours % 12 + (period.toUpperCase() === "PM" ? 12 : 0);
  }
<<<<<<< HEAD
  return clock(Number(year), Number(month), Number(day), hours, Number(m || 0), Number(s || 0));
}

export function normalizeStatus(status) {
  const s = (status || "").trim().toLowerCase();
  if (s === "closed" || s === "resolved") return "Closed";
  if (s === "open") return "Open";
  if (s === "in progress") return "In Progress";
  if (s === "pending" || s === "pending review") return "Pending";
  return "Other";
}

export function formatBoroughName(zone) {
  if (!zone) return "Unspecified";
  const z = zone.trim();
  const match = /^(ZONE \d+)\s*·\s*(.+)$/i.exec(z);
  if (match) {
    const title = match[2]
      .toLowerCase()
      .split(" ")
      .map(w => (w ? w[0].toUpperCase() + w.slice(1) : w))
      .join(" ");
    return `${match[1]} · ${title}`;
  }
  if (z.toUpperCase() === "UNSPECIFIED") return "Unspecified";
  return z
    .toLowerCase()
    .split(" ")
    .map(w => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

export function referenceTimestamp(rows) {
  let max = null;
  for (const row of rows) {
    if (Number.isFinite(row.createdStamp) && (max === null || row.createdStamp > max)) max = row.createdStamp;
    if (Number.isFinite(row.closedStamp) && (max === null || row.closedStamp > max)) max = row.closedStamp;
  }
  return max;
}

export function prepare(rows) {
  const prepared = rows.map(row => {
    const zone = mapToIndianZone(row);
    const coords = INDORE_ZONE_COORDS[zone] || null;
    const createdStamp = timestamp(row.created);
    const closedStamp = timestamp(row.closed);
    const hasNegativeRaw = closedStamp !== null && createdStamp !== null && closedStamp < createdStamp;
    const statusNorm = normalizeStatus(row.status);
    return {
      ...row,
      borough: zone,
      agency: mapToIndianAgency(row.agency),
      lat: Number.isFinite(row.lat) ? row.lat : coords?.lat ?? null,
      lng: Number.isFinite(row.lng) ? row.lng : coords?.lng ?? null,
      createdStamp,
      closedStamp,
      statusNorm,
      day: createdStamp === null ? "" : new Date(createdStamp).toISOString().slice(0, 10),
      elapsed: closedStamp === null || createdStamp === null
        ? null
        : Math.max(0, (closedStamp - createdStamp) / hour),
      hasNegativeRaw,
      isUnclosed: !row.closed && statusNorm !== "Closed",
      isUnresolvedStatus: statusNorm !== "Closed",
    };
  });

  let maxIntake = null;
  for (const r of prepared) {
    if (Number.isFinite(r.createdStamp) && (maxIntake === null || r.createdStamp > maxIntake)) {
      maxIntake = r.createdStamp;
    }
  }
  for (const row of prepared) {
    row.openAgeHours = row.isUnresolvedStatus && row.createdStamp !== null && maxIntake !== null
      ? Math.max(0, (maxIntake - row.createdStamp) / hour)
      : null;
    row.openAgeDays = row.openAgeHours !== null ? row.openAgeHours / 24 : null;
  }
  return prepared;
=======
  const [month, day] = createdColumn ? [second, first] : [first, second];
  return clock(Number(year), Number(month), Number(day), hours, Number(m || 0), Number(s || 0));
}

export function prepare(rows) {
  return rows.map(row => {
    const start = timestamp(row.created);
    const end = timestamp(row.closed);
    return {
      ...row,
      borough: mapToIndianZone(row),
      agency: mapToIndianAgency(row.agency),
      createdStamp: timestamp(row.created),
      day: start === null ? "" : new Date(start).toISOString().slice(0, 10),
      elapsed: end === null ? null : (end - timestamp(row.created)) / hour,
    };
  });
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
}

export function distinct(rows, field) {
  return [...new Set(rows.map(row => row[field]).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right));
}

function countBy(rows, field) {
  const counts = new Map();
  for (const row of rows) {
    const value = row[field];
    if (value) counts.set(value, (counts.get(value) || 0) + 1);
  }
  return [...counts.entries()];
}

export function daily(rows) {
  return countBy(rows, "day").sort(([left], [right]) => left.localeCompare(right));
}

export function byBorough(rows) {
  return countBy(rows, "borough").sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

<<<<<<< HEAD
export function byProblem(rows) {
  return countBy(rows, "problem").sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function byAgency(rows) {
  return countBy(rows, "agency").sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function byStatus(rows) {
  return countBy(rows, "status").sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

=======
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
export function meanElapsed(rows) {
  const times = rows.map(row => row.elapsed).filter(Number.isFinite);
  if (!times.length) return null;
  return times.reduce((sum, time) => sum + time, 0) / times.length;
<<<<<<< HEAD
}

export function agingQueue(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!row.isUnresolvedStatus) continue;
    const agency = row.agency || "UNKNOWN";
    const problem = row.problem || "Unspecified";
    const borough = row.borough || "UNSPECIFIED";
    const key = agency + "||" + problem + "||" + borough;
    let entry = groups.get(key);
    if (!entry) {
      entry = {key, agency, problem, borough, count: 0, oldestHours: 0, totalHours: 0, oldestRequest: row};
      groups.set(key, entry);
    }
    entry.count += 1;
    const age = Number.isFinite(row.openAgeHours) ? row.openAgeHours : 0;
    entry.totalHours += age;
    if (age >= entry.oldestHours) {
      entry.oldestHours = age;
      entry.oldestRequest = row;
    }
  }
  return [...groups.values()]
    .map(entry => ({...entry, avgAgeHours: entry.count ? entry.totalHours / entry.count : 0}))
    .sort((a, b) => b.oldestHours - a.oldestHours || b.count - a.count);
}

export function dataQualityStats(rows) {
  let unspecifiedBorough = 0;
  let unclosed = 0;
  let negativeRawElapsed = 0;
  const days = new Set();
  for (const row of rows) {
    if (row.borough === "UNSPECIFIED") unspecifiedBorough += 1;
    if (row.isUnclosed) unclosed += 1;
    if (row.hasNegativeRaw) negativeRawElapsed += 1;
    if (row.day) days.add(row.day);
  }
  return {
    total: rows.length,
    unspecifiedBorough,
    unclosed,
    closed: rows.length - unclosed,
    negativeRawElapsed,
    distinctDays: days.size,
  };
}

export const PROBLEM_THEMES = {
  water: {
    id: "water",
    label: "Water & Leakages",
    accent: "#0e8ba1",
    keywords: ["water", "hydrant", "sewer", "leak", "plumb", "heat", "hot water", "drain", "flooding"],
  },
  noise: {
    id: "noise",
    label: "Noise Pollution",
    accent: "#7c5cd6",
    keywords: ["noise", "loud", "music", "party", "talking", "barking"],
  },
  street: {
    id: "street",
    label: "Streets & Traffic",
    accent: "#c47a12",
    keywords: ["street", "pothole", "road", "parking", "traffic", "signal", "driveway", "sidewalk", "vehicle", "construction", "obstruction"],
  },
  sanitation: {
    id: "sanitation",
    label: "Sanitation & Hygiene",
    accent: "#0f8f6a",
    keywords: ["sanitation", "unsanitary", "dirty", "litter", "trash", "garbage", "rodent", "rat", "graffiti", "waste", "missed collection", "vendor"],
  },
  green: {
    id: "green",
    label: "Parks & Trees",
    accent: "#3d8f4f",
    keywords: ["tree", "park", "branch", "plant", "green", "overgrown"],
  },
  utility: {
    id: "utility",
    label: "Lighting & Utilities",
    accent: "#2f7dd6",
    keywords: ["light", "lamp", "power", "electric", "outage", "pole", "elevator", "boilers"],
  },
  city: {
    id: "city",
    label: "City Operations",
    accent: "#2f6bff",
    keywords: [],
  },
};

export const PROBLEM_THEME_ORDER = ["water", "noise", "street", "sanitation", "green", "utility"];

export function getProblemThemeId(category) {
  const q = (category || "").trim().toLowerCase();
  if (!q) return "city";
  for (const id of PROBLEM_THEME_ORDER) {
    if (PROBLEM_THEMES[id].keywords.some(k => q.includes(k))) return id;
  }
  return "city";
}

export function summarizeByBoroughDetailed(rows) {
  const map = new Map();
  for (const r of rows) {
    const b = r.borough || "UNSPECIFIED";
    let entry = map.get(b);
    if (!entry) {
      entry = {borough: b, total: 0, open: 0, inProgress: 0, pending: 0, closed: 0, unresolved: 0};
      map.set(b, entry);
    }
    entry.total += 1;
    if (r.statusNorm === "Closed") entry.closed += 1;
    else {
      entry.unresolved += 1;
      if (r.statusNorm === "In Progress") entry.inProgress += 1;
      else if (r.statusNorm === "Pending") entry.pending += 1;
      else entry.open += 1;
    }
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

export function summarizeByCategoryDetailed(rows, limit = 8) {
  const map = new Map();
  for (const r of rows) {
    const cat = r.problem || "Unknown";
    let entry = map.get(cat);
    if (!entry) {
      entry = {category: cat, total: 0, unresolved: 0};
      map.set(cat, entry);
    }
    entry.total += 1;
    if (r.isUnresolvedStatus) entry.unresolved += 1;
  }
  return [...map.values()].sort((a, b) => b.total - a.total).slice(0, limit);
}

export function summarizeTrendDetailed(rows) {
  const map = new Map();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (const r of rows) {
    if (!r.day) continue;
    let entry = map.get(r.day);
    if (!entry) {
      entry = {date: r.day, total: 0, closed: 0, unresolved: 0};
      map.set(r.day, entry);
    }
    entry.total += 1;
    if (r.statusNorm === "Closed") entry.closed += 1;
    else entry.unresolved += 1;
  }
  return [...map.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(item => {
      const [, mm, dd] = item.date.split("-");
      const label = (months[Number(mm) - 1] || mm) + " " + Number(dd);
      return {...item, label};
    });
}

export function dailyStatusSeries(rows) {
  const map = new Map();
  for (const r of rows) {
    if (!r.day) continue;
    let entry = map.get(r.day);
    if (!entry) {
      entry = {day: r.day, total: 0, open: 0, inProgress: 0, pending: 0, closed: 0};
      map.set(r.day, entry);
    }
    entry.total += 1;
    if (r.statusNorm === "Closed") entry.closed += 1;
    else if (r.statusNorm === "In Progress") entry.inProgress += 1;
    else if (r.statusNorm === "Pending") entry.pending += 1;
    else entry.open += 1;
  }
  const sorted = [...map.values()].sort((a, b) => a.day.localeCompare(b.day));
  return {
    total: sorted.map(d => d.total),
    open: sorted.map(d => d.open),
    inProgress: sorted.map(d => d.inProgress),
    pending: sorted.map(d => d.pending),
    closed: sorted.map(d => d.closed),
  };
}

export function summarizeAgingBuckets(rows) {
  const buckets = [
    {label: "0-1 day", count: 0},
    {label: "2-3 days", count: 0},
    {label: "4-7 days", count: 0},
    {label: "8-14 days", count: 0},
    {label: "15+ days", count: 0},
  ];
  for (const r of rows) {
    if (!r.isUnresolvedStatus || !Number.isFinite(r.openAgeDays)) continue;
    const age = r.openAgeDays;
    if (age <= 1) buckets[0].count += 1;
    else if (age <= 3) buckets[1].count += 1;
    else if (age <= 7) buckets[2].count += 1;
    else if (age <= 14) buckets[3].count += 1;
    else buckets[4].count += 1;
  }
  return buckets;
}

export function getOldestUnresolvedRequest(rows) {
  let best = null;
  for (const r of rows) {
    if (!r.isUnresolvedStatus || !Number.isFinite(r.openAgeDays)) continue;
    if (!best || r.openAgeDays > best.openAgeDays) best = r;
  }
  return best;
}

export function buildPriorityInsights(rows) {
  const insights = [];
  const total = rows.length;
  if (!total) return insights;

  const zones = summarizeByBoroughDetailed(rows);
  const categories = summarizeByCategoryDetailed(rows, 20);

  if (zones.length) {
    const top = zones[0];
    const share = ((top.total / total) * 100).toFixed(1);
    insights.push({
      level: top.total / total > 0.1 ? "high" : "medium",
      title: `${formatBoroughName(top.borough)} has the highest complaint volume`,
      detail: `${top.total.toLocaleString("en-IN")} requests (${share}% of filtered volume). ${top.unresolved.toLocaleString("en-IN")} remain unresolved in this zone.`,
      metric: `${share}% share`,
      action: "Review zone staffing and dispatch allocation for the morning shift.",
    });
  }

  const unresolvedCats = [...categories].sort((a, b) => b.unresolved - a.unresolved);
  if (unresolvedCats.length && unresolvedCats[0].unresolved > 0) {
    const top = unresolvedCats[0];
    const topZoneMap = new Map();
    for (const r of rows) {
      if (r.problem === top.category) topZoneMap.set(r.borough, (topZoneMap.get(r.borough) || 0) + 1);
    }
    let bestZone = null;
    for (const [b, c] of topZoneMap.entries()) {
      if (!bestZone || c > bestZone.count) bestZone = {borough: b, count: c};
    }
    insights.push({
      level: top.unresolved > 100 ? "high" : "medium",
      title: `${top.category} needs the most follow-up`,
      detail: `${top.unresolved.toLocaleString("en-IN")} unresolved out of ${top.total.toLocaleString("en-IN")} total.${bestZone ? ` Highest concentration: ${formatBoroughName(bestZone.borough)} (${bestZone.count.toLocaleString("en-IN")}).` : ""}`,
      metric: `${top.unresolved.toLocaleString("en-IN")} unresolved`,
      action: "Assign a focused review queue for this category and confirm field crew availability.",
    });
  }

  const aging = summarizeAgingBuckets(rows);
  const aged15 = aging[4].count;
  const aged8 = aging[3].count;
  const oldUnresolved = aged15 + aged8;
  if (oldUnresolved > 0) {
    const oldest = getOldestUnresolvedRequest(rows);
    insights.push({
      level: aged15 > 40 ? "high" : "medium",
      title: "Unresolved complaints are aging",
      detail: `${oldUnresolved.toLocaleString("en-IN")} unresolved requests are 8+ days old (${aged15.toLocaleString("en-IN")} are 15+ days).${oldest ? ` Oldest: #${oldest.id} (${formatBoroughName(oldest.borough)}, ${oldest.problem}, ${Math.floor(oldest.openAgeDays)} days).` : ""}`,
      metric: `${oldUnresolved.toLocaleString("en-IN")} aged 8+ days`,
      action: "Escalate aging cases to supervisors and confirm closure or reassignment.",
    });
  }

  const comboMap = new Map();
  for (const r of rows) {
    const key = r.borough + "||" + r.problem;
    let entry = comboMap.get(key);
    if (!entry) {
      entry = {borough: r.borough, category: r.problem, count: 0, unresolved: 0};
      comboMap.set(key, entry);
    }
    entry.count += 1;
    if (r.isUnresolvedStatus) entry.unresolved += 1;
  }
  let bestCombo = null;
  for (const entry of comboMap.values()) {
    if (!bestCombo || entry.count > bestCombo.count) bestCombo = entry;
  }
  if (bestCombo) {
    insights.push({
      level: "medium",
      title: `Hotspot: ${bestCombo.category} in ${formatBoroughName(bestCombo.borough)}`,
      detail: `${bestCombo.count.toLocaleString("en-IN")} requests in this combination (${bestCombo.unresolved.toLocaleString("en-IN")} unresolved). Densest zone-category cluster in view.`,
      metric: `${bestCombo.count.toLocaleString("en-IN")} requests`,
      action: "Inspect the underlying records and coordinate a targeted response.",
    });
  }

  return insights.slice(0, 4);
}
=======
}
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
