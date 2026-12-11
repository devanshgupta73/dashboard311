const hour = 3600000;

const INDORE_22_ZONES = [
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

// Har borough ko Indore ke 3-4 matching zones ke pool mein map karta hai
const ZONE_POOLS = {
  BROOKLYN: [6, 7, 18, 21],       // Vijay Nagar, Mahalaxmi, Palda, Kanadia
  QUEENS: [3, 4, 9, 10],          // Sangam Nagar, Sukhliya, Palasia, Navlakha
  BRONX: [5, 8, 12, 16],          // Subhash Nagar, Malwa Mill, Bhawarkua, Sanwer Rd
  MANHATTAN: [0, 1, 2, 11],       // Qila Maidan, Lalbagh, MG Road, Rajwada
  "STATEN ISLAND": [13, 14, 19, 20], // Sudama Nagar, Dravid Nagar, Rau, Rajendra Nagar
  UNSPECIFIED: [15, 17],          // Airport Road, Mangliya Bypass
};

const INDIAN_AGENCIES = {
  NYPD: "Local Police / Traffic",
  DSNY: "Nagar Nigam (Sanitation)",
  DOT: "PWD (Roads & Transport)",
  HPD: "Housing & Urban Dev",
  DEP: "Water Supply & Drainage",
  DOB: "Building Permission Cell",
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

function timestamp(text, createdColumn = false) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/.exec(text);
  if (iso) return clock(...iso.slice(1).map(part => Number(part || 0)));

  const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([AP]M))?)?$/i.exec(text);
  if (!parts) return null;
  const [, first, second, year, h, m, s, period] = parts;
  let hours = Number(h || 0);
  if (period) {
    if (hours < 1 || hours > 12) return null;
    hours = hours % 12 + (period.toUpperCase() === "PM" ? 12 : 0);
  }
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

export function meanElapsed(rows) {
  const times = rows.map(row => row.elapsed).filter(Number.isFinite);
  if (!times.length) return null;
  return times.reduce((sum, time) => sum + time, 0) / times.length;
}