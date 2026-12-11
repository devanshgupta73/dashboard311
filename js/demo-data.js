// Clearly labeled frontend-only demo records for citizen, tracking, admin, and officer portals.
// Separate from the NYC Open Data CSV sample in data/requests.csv.

function samplePhotoDataUrl(title, subtitle, accentColor) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320">
      <rect width="640" height="320" fill="#f1f5f9"/>
      <rect x="18" y="18" width="604" height="284" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="34" y="34" width="572" height="178" rx="6" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
      <rect x="52" y="54" width="120" height="138" rx="6" fill="${accentColor}" opacity="0.12"/>
      <circle cx="94" cy="100" r="14" fill="${accentColor}" opacity="0.45"/>
      <path d="M64 168 L94 128 L120 156 L136 138 L160 168 Z" fill="${accentColor}" opacity="0.75"/>
      <text x="194" y="108" font-family="system-ui, sans-serif" font-size="20" font-weight="700" fill="#0f172a">${title}</text>
      <text x="194" y="136" font-family="system-ui, sans-serif" font-size="14" fill="#475569">${subtitle}</text>
      <text x="194" y="164" font-family="monospace" font-size="12" fill="#64748b">Sample attachment preview · Local frontend placeholder</text>
      <text x="34" y="248" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#334155">Image storage and metadata verification require backend integration</text>
      <text x="34" y="274" font-family="monospace" font-size="12" fill="#64748b">Format: SVG Demo Preview · 640x320</text>
    </svg>
  `.trim();
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

export const DEMO_OFFICERS = [
  "Officer R. Alvarez (DOT Field Unit 4)",
  "Officer M. Chen (DSNY District 7)",
  "Officer S. Patel (NYPD Precinct 44)",
  "Officer D. Brooks (DPR Forestry Crew 2)",
  "Officer L. Gomez (HPD Inspection Team)",
];

export const DEMO_COMPLAINTS = [
  {
    id: "DEMO-311-1042",
    citizenName: "Priya Nair",
    email: "priya.nair@example.org",
    category: "Street Condition",
    borough: "BROOKLYN",
    location: "Flatbush Ave & Atlantic Ave (Northbound Curb Lane)",
    coords: {lat: 40.6844, lng: -73.9776},
    submittedAt: "Aug 30, 2026 · 07:45 AM",
    description: "Deep pavement depression forming in the northbound bus lane causing vehicles to swerve onto the crosswalk.",
    status: "Pending",
    verificationStatus: "Verified",
    backendFlagNote: "Sample backend result: Verified submission with matching coordinates.",
    assignedOfficer: "",
    agency: "DOT",
    photoUrl: samplePhotoDataUrl("Pavement Hazard", "Flatbush Ave northbound lane · Brooklyn", "#0f766e"),
    timeline: [
      {step: "Pending", date: "Aug 30, 2026 · 07:45 AM", note: "Complaint submitted through citizen portal (Demo)."},
      {step: "In Progress", date: "Awaiting dispatch", note: "Pending agency queue review and officer acceptance."},
      {step: "Resolved", date: "Pending", note: "Field repair verification pending."},
    ],
  },
  {
    id: "DEMO-311-1038",
    citizenName: "Marcus Vance",
    email: "m.vance@example.org",
    category: "Overgrown Tree/Branches",
    borough: "QUEENS",
    location: "Queens Blvd & 71st Ave, Forest Hills",
    coords: {lat: 40.7216, lng: -73.8448},
    submittedAt: "Aug 29, 2026 · 04:18 PM",
    description: "Split tree branch hanging over pedestrian walkway and blocking streetlamp illumination.",
    status: "In Progress",
    verificationStatus: "Verified",
    backendFlagNote: "Sample backend result: Verified; routed to Parks Forestry unit.",
    assignedOfficer: "Officer D. Brooks (DPR Forestry Crew 2)",
    agency: "DPR",
    photoUrl: samplePhotoDataUrl("Hanging Tree Limb", "Queens Blvd & 71st Ave · Queens", "#0b2545"),
    timeline: [
      {step: "Pending", date: "Aug 29, 2026 · 04:18 PM", note: "Submitted with coordinates and site photo."},
      {step: "In Progress", date: "Aug 30, 2026 · 06:30 AM", note: "Accepted by Officer D. Brooks; crew en route."},
      {step: "Resolved", date: "Pending", note: "Awaiting branch removal confirmation."},
    ],
  },
  {
    id: "DEMO-311-1019",
    citizenName: "Elena Rostova",
    email: "elena.r@example.org",
    category: "Traffic Signal Condition",
    borough: "MANHATTAN",
    location: "W 34th St & 8th Ave Intersection",
    coords: {lat: 40.7522, lng: -73.9934},
    submittedAt: "Aug 28, 2026 · 09:10 AM",
    description: "Eastbound pedestrian walk signal light burned out while countdown timer remains active.",
    status: "Resolved",
    verificationStatus: "Verified",
    backendFlagNote: "Sample backend result: Verified signal maintenance request.",
    assignedOfficer: "Officer R. Alvarez (DOT Field Unit 4)",
    agency: "DOT",
    photoUrl: samplePhotoDataUrl("Signal Head Outage", "W 34th St & 8th Ave · Manhattan", "#15803d"),
    timeline: [
      {step: "Pending", date: "Aug 28, 2026 · 09:10 AM", note: "Complaint logged in demo portal."},
      {step: "In Progress", date: "Aug 28, 2026 · 10:05 AM", note: "Assigned to DOT Field Unit 4."},
      {step: "Resolved", date: "Aug 28, 2026 · 02:40 PM", note: "Signal lamp module replaced and tested."},
    ],
  },
  {
    id: "DEMO-311-1051",
    citizenName: "Devon Morales",
    email: "d.morales@example.org",
    category: "Illegal Parking",
    borough: "BRONX",
    location: "Grand Concourse & E 161st St",
    coords: {lat: 40.8273, lng: -73.9226},
    submittedAt: "Aug 30, 2026 · 08:02 AM",
    description: "Commercial box truck parked inside fire hydrant zone since 5:00 AM blocking corner sightline.",
    status: "Pending",
    verificationStatus: "Possible Duplicate",
    backendFlagNote: "Sample backend result: 2 similar Illegal Parking reports within 80m in the past 45 minutes.",
    assignedOfficer: "",
    agency: "NYPD",
    photoUrl: samplePhotoDataUrl("Blocked Hydrant Zone", "Grand Concourse · Bronx", "#b45309"),
    timeline: [
      {step: "Pending", date: "Aug 30, 2026 · 08:02 AM", note: "Flagged by sample backend queue as Possible Duplicate for admin review."},
    ],
  },
  {
    id: "DEMO-311-1064",
    citizenName: "Unverified Account",
    email: "temp992@example.net",
    category: "UNSANITARY CONDITION",
    borough: "STATEN ISLAND",
    location: "Bay St Ferry Terminal Plaza",
    coords: {lat: 40.6437, lng: -74.0736},
    submittedAt: "Aug 30, 2026 · 08:15 AM",
    description: "Bulk construction dumping reported; attached image metadata does not match the stated plaza coordinates.",
    status: "Pending",
    verificationStatus: "Suspicious – Admin Review",
    backendFlagNote: "Sample backend result: Flagged for manual admin review prior to dispatch.",
    assignedOfficer: "",
    agency: "DSNY",
    photoUrl: samplePhotoDataUrl("Metadata Review Required", "Bay St Ferry Plaza · Staten Island", "#c2410c"),
    timeline: [
      {step: "Pending", date: "Aug 30, 2026 · 08:15 AM", note: "Held in Admin Verification queue (Suspicious – Admin Review)."},
    ],
  },
  {
    id: "DEMO-311-1007",
    citizenName: "Jordan Lee",
    email: "jordan.lee@example.org",
    category: "Noise - Commercial",
    borough: "MANHATTAN",
    location: "E Houston St & Ludlow St",
    coords: {lat: 40.7224, lng: -73.9879},
    submittedAt: "Aug 26, 2026 · 11:50 PM",
    description: "Submitted without valid street unit and repeated automated text attached.",
    status: "Rejected",
    verificationStatus: "Rejected After Verification",
    backendFlagNote: "Sample backend result: Rejected after verification review.",
    assignedOfficer: "",
    agency: "NYPD",
    photoUrl: samplePhotoDataUrl("Closed After Review", "E Houston St · Manhattan", "#dc2626"),
    timeline: [
      {step: "Pending", date: "Aug 26, 2026 · 11:50 PM", note: "Complaint received."},
      {step: "Rejected", date: "Aug 27, 2026 · 08:12 AM", note: "Rejected After Verification by morning review desk."},
    ],
  },
];

export function statusBadgeClass(status) {
  const s = (status || "").toLowerCase();
  if (s.includes("closed") || s.includes("resolved") || s === "verified") return "badge-closed";
  if (s.includes("progress") || s === "accepted") return "badge-in-progress";
  if (s.includes("duplicate")) return "badge-duplicate";
  if (s.includes("suspicious")) return "badge-suspicious";
  if (s.includes("reject")) return "badge-rejected";
  if (s.includes("open") || s.includes("pending") || s.includes("assigned")) return "badge-open";
  return "badge-unspecified";
}

export function getSessionSubmissions() {
  try {
    const raw = sessionStorage.getItem("demo_311_submissions");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addSessionSubmission(item) {
  try {
    const existing = getSessionSubmissions();
    existing.unshift(item);
    sessionStorage.setItem("demo_311_submissions", JSON.stringify(existing.slice(0, 10)));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}
