/**
 * Centralized API Client & Flask SQLite Integration for City 311 Frontend
 * ---------------------------------------------------------------------------
 * Automatically detects the local Flask server (app.py) via /api/health when
 * running in a browser. Falls back cleanly to demo/CSV mode if Flask is not running.
 */

import {
  DEMO_COMPLAINTS,
  addSessionSubmission,
  getSessionSubmissions,
} from "./demo-data.js";

const RUNTIME_OVERRIDE = typeof window !== "undefined" ? window.CITY311_API_CONFIG : null;

export const API_CONFIG = {
  mode: RUNTIME_OVERRIDE?.mode || "demo",
  baseUrl: RUNTIME_OVERRIDE?.baseUrl || "",
  autoDetect: RUNTIME_OVERRIDE?.autoDetect ?? true,
  timeoutMs: RUNTIME_OVERRIDE?.timeoutMs || 10000,
  tokenStorageKey: "city311_auth_token",
  endpoints: {
    health: "/health",
    departments: "/departments",
    gpsZones: "/gps/zones",
    gpsReverse: "/gps/reverse",
    stats: "/stats",
    requestsList: "/requests",
    complaintsList: "/complaints",
    complaintCreate: "/complaints",
    complaintTrack: id => `/complaints/${encodeURIComponent(id)}`,
    complaintUpdate: id => `/complaints/${encodeURIComponent(id)}`,
    myComplaints: "/complaints",
    authLogin: "/auth/login",
    authSignup: "/auth/signup",
    authVerifyOtp: "/auth/verify-otp",
    authResendOtp: "/auth/resend-otp",
    profileGet: "/profile",
    profileUpdate: "/profile",
    adminQueue: "/complaints",
    adminVerify: id => `/complaints/${encodeURIComponent(id)}`,
    adminAssign: id => `/complaints/${encodeURIComponent(id)}`,
    officerQueue: "/complaints",
    officerUpdateStatus: id => `/complaints/${encodeURIComponent(id)}`,
  },
};

let probePromise = null;

export class ApiError extends Error {
  constructor(message, {status = 0, code = "API_ERROR", details = null} = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isApiLive() {
  return API_CONFIG.mode === "api" && Boolean(API_CONFIG.baseUrl);
}

export function configureApi({baseUrl, mode, timeoutMs, autoDetect} = {}) {
  if (typeof baseUrl === "string") API_CONFIG.baseUrl = baseUrl.trim();
  if (mode === "demo" || mode === "api") API_CONFIG.mode = mode;
  if (Number.isFinite(timeoutMs) && timeoutMs > 0) API_CONFIG.timeoutMs = timeoutMs;
  if (typeof autoDetect === "boolean") API_CONFIG.autoDetect = autoDetect;
  probePromise = null;
  return {...API_CONFIG};
}

export function getAuthToken() {
  try {
    return sessionStorage.getItem(API_CONFIG.tokenStorageKey) || "";
  } catch {
    return "";
  }
}

export function setAuthToken(token) {
  try {
    if (token) sessionStorage.setItem(API_CONFIG.tokenStorageKey, token);
    else sessionStorage.removeItem(API_CONFIG.tokenStorageKey);
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Probes same-origin /api/health (or http://127.0.0.1:5000/api/health) once in browser
 * so starting `python app.py` connects all pages to SQLite automatically.
 */
export async function ensureBackendDetected() {
  if (isApiLive()) return true;
  if (!API_CONFIG.autoDetect || typeof window === "undefined" || typeof fetch !== "function") {
    return false;
  }
  if (probePromise) return probePromise;

  probePromise = (async () => {
    const candidates = [window.location.origin + "/api"];
    if (!window.location.origin.includes("127.0.0.1:5000") && !window.location.origin.includes("localhost:5000")) {
      candidates.push("http://127.0.0.1:5000/api");
    }

    for (const candidateBase of candidates) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1200);
      try {
        const res = await fetch(candidateBase + "/health", {signal: controller.signal});
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data && data.status === "ok") {
            API_CONFIG.baseUrl = candidateBase;
            API_CONFIG.mode = "api";
            return true;
          }
        }
      } catch {
        // Ignore probe failures and try next candidate
      } finally {
        clearTimeout(timer);
      }
    }
    return false;
  })();

  return probePromise;
}

function buildUrl(path, query) {
  const base = API_CONFIG.baseUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : "/" + path;
  const url = new URL(base + cleanPath, typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:5000");
  if (query && typeof query === "object") {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

export async function apiRequest(path, {method = "GET", body, query, headers = {}, timeoutMs = API_CONFIG.timeoutMs} = {}) {
  if (!API_CONFIG.baseUrl) {
    throw new ApiError("API baseUrl is not configured.", {code: "NO_BASE_URL"});
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const reqHeaders = new Headers(headers);
  const token = getAuthToken();
  if (token && !reqHeaders.has("Authorization")) {
    reqHeaders.set("Authorization", "Bearer " + token);
  }

  let payload = body;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && body !== null && !isFormData && typeof body !== "string") {
    if (!reqHeaders.has("Content-Type")) reqHeaders.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers: reqHeaders,
      body: method === "GET" || method === "HEAD" ? undefined : payload,
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json().catch(() => null)
      : await response.text().catch(() => "");

    if (!response.ok) {
      const msg = (data && (data.message || data.error || data.detail)) || `Request failed (${response.status})`;
      throw new ApiError(msg, {status: response.status, code: data?.code || "HTTP_ERROR", details: data});
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === "AbortError") {
      throw new ApiError("Request timed out after " + timeoutMs + " ms.", {code: "TIMEOUT"});
    }
    throw new ApiError(error.message || "Network error while contacting API.", {code: "NETWORK_ERROR"});
  } finally {
    clearTimeout(timer);
  }
}

function normalizeRequestRecord(row) {
  return {
    id: String(row.id ?? row.unique_key ?? row["Unique Key"] ?? ""),
    created: String(row.created ?? row.created_date ?? row["Created Date"] ?? ""),
    closed: String(row.closed ?? row.closed_date ?? row["Closed Date"] ?? ""),
    agency: String(row.agency ?? row["Agency"] ?? ""),
    problem: String(row.problem ?? row.complaint_type ?? row["Problem"] ?? row["Complaint Type"] ?? ""),
    borough: String(row.borough ?? row["Borough"] ?? "UNSPECIFIED"),
    status: String(row.status ?? row["Status"] ?? ""),
  };
}

/**
 * Normalizes complaints returned by Flask SQLite (app.py) so all frontend
 * views (tracking, admin, officer, profile) share one consistent object shape.
 */
export function normalizeComplaintRecord(raw) {
  if (!raw || typeof raw !== "object") return null;
  const createdMs = Number(raw.createdAt);
  const submittedAt = raw.submittedAt || (Number.isFinite(createdMs) && createdMs > 0
    ? new Date(createdMs).toLocaleString("en-US", {
        month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
      })
    : "Recent");

  const status = raw.status || "Pending";
  const adminNote = raw.adminNote || raw.backendFlagNote || "";
  const fieldNotes = Array.isArray(raw.fieldNotes) ? raw.fieldNotes : [];
  const rawTimeline = Array.isArray(raw.timeline) && raw.timeline.length
    ? raw.timeline
    : [{step: "Pending", date: submittedAt, note: "Stored in SQLite via Flask API."}];

  let timeline = [...rawTimeline];
  if (status === "Rejected" && timeline.length < 2) {
    timeline.push({step: "Rejected", date: "Updated", note: adminNote || "Rejected After Verification."});
  } else if ((status === "In Progress" || status === "Resolved") && timeline.length < 2) {
    timeline.push({
      step: "In Progress",
      date: "Updated",
      note: raw.assignedOfficer ? `Assigned to ${raw.assignedOfficer}.` : "Verification & field unit dispatch.",
    });
  }
  if (status === "Resolved" && timeline.length < 3) {
    timeline.push({
      step: "Resolved",
      date: "Updated",
      note: fieldNotes[0] || adminNote || "Resolution confirmed by assigned unit.",
    });
  }

  return {
    id: String(raw.id || ""),
    citizenName: raw.citizenName || raw.reporter || raw.fullName || "Citizen",
    email: raw.email || "",
    category: raw.category || "Other",
    borough: raw.borough || String(raw.area || raw.location || "INDORE").toUpperCase(),
    location: raw.location || raw.area || "—",
    coords: raw.coords || raw.gps || null,
    createdAt: Number(raw.createdAt) || Date.now(),
    submittedAt,
    description: raw.description || "",
    status,
    verificationStatus: raw.verificationStatus || (status === "Rejected" ? "Rejected After Verification" : "Verified"),
    backendFlagNote: raw.backendFlagNote || raw.adminNote || "Stored in SQLite via Flask API.",
    adminNote,
    assignedOfficer: raw.assignedOfficer || "",
    officerStatus: raw.officerStatus || (status === "Pending" ? "Assigned" : status),
    department: raw.department || raw.agency || "General Administration",
    agency: raw.agency || raw.department || "General Administration",
    flags: Array.isArray(raw.flags) ? raw.flags : [],
    duplicateIds: Array.isArray(raw.duplicateIds) ? raw.duplicateIds : [],
    photoUrl: raw.photoUrl || raw.photo || "",
    fieldNotes,
    timeline,
  };
}

// ---------------------------------------------------------------------------
// Domain API Service Methods
// ---------------------------------------------------------------------------

export async function fetchDashboardRequests(filters = {}) {
  if (!isApiLive()) return {source: "demo", rows: null};
  const data = await apiRequest(API_CONFIG.endpoints.requestsList, {query: filters});
  const list = Array.isArray(data) ? data : (Array.isArray(data?.requests) ? data.requests : []);
  return {source: "api", rows: list.map(normalizeRequestRecord)};
}

export async function reverseGeocodeGps(lat, lng) {
  await ensureBackendDetected();
  if (!isApiLive()) return null;
  return apiRequest(API_CONFIG.endpoints.gpsReverse, {query: {lat, lng}});
}

export async function fetchDepartments() {
  await ensureBackendDetected();
  if (!isApiLive()) return [];
  return apiRequest(API_CONFIG.endpoints.departments);
}

/**
 * Citizen Portal: Submit a new 311 complaint.
 * Sends JSON matching Flask app.py POST /api/complaints (with base64 photo & GPS coords).
 */
export async function submitComplaint({
  fullName,
  email,
  category,
  description,
  location,
  coords,
  photoPreviewUrl,
  department = "",
  flags = [],
  duplicateIds = [],
  verificationStatus = "",
}) {
  await ensureBackendDetected();

  const refId = "C311-" + Math.floor(100000 + Math.random() * 899999);
  const submittedAt = new Date().toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
  });
  const computedVerification = verificationStatus || (
    duplicateIds.length
      ? "Possible Duplicate"
      : flags.length
        ? "Suspicious – Admin Review"
        : "Verified"
  );

  if (isApiLive()) {
    const payload = {
      id: refId,
      reporter: fullName,
      fullName,
      email,
      category,
      department,
      area: location,
      location,
      description,
      gps: coords ? {lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy} : null,
      coords,
      photo: photoPreviewUrl || "",
      flags,
      duplicateIds,
      status: "Pending",
      verificationStatus: computedVerification,
      timeline: [
        {step: "Pending", date: submittedAt, note: "Submitted and persisted in Flask SQLite database."},
      ],
    };
    const created = await apiRequest(API_CONFIG.endpoints.complaintCreate, {method: "POST", body: payload});
    return {source: "api", record: normalizeComplaintRecord(created?.record || created)};
  }

  const demoRecord = {
    id: "DEMO-311-" + Math.floor(2000 + Math.random() * 7999),
    citizenName: fullName,
    email,
    category,
    department: department || "General Administration",
    borough: "DEMO SUBMISSION",
    location,
    coords,
    createdAt: Date.now(),
    submittedAt,
    description,
    status: "Pending",
    verificationStatus: computedVerification,
    flags,
    duplicateIds,
    backendFlagNote: flags.length
      ? flags.join(" • ")
      : "Session-only demo submission (start python app.py to persist in SQLite).",
    assignedOfficer: "",
    agency: department || "Pending Routing",
    photoUrl: photoPreviewUrl || "",
    timeline: [
      {step: "Pending", date: submittedAt, note: "Submitted via frontend demo form (not permanently stored)."},
    ],
  };
  addSessionSubmission(demoRecord);
  return {source: "demo", record: demoRecord};
}

/**
 * Tracking Portal: Lookup complaint by ID in SQLite API (falls back to demo records for DEMO-311-*).
 */
export async function trackComplaintById(id) {
  await ensureBackendDetected();
  const cleanId = id.trim().toUpperCase();
  if (isApiLive()) {
    try {
      const data = await apiRequest(API_CONFIG.endpoints.complaintTrack(cleanId));
      return {source: "api", record: normalizeComplaintRecord(data?.record || data)};
    } catch (error) {
      if (error.status !== 404) throw error;
      // If not in SQLite, also check built-in demo samples so quick-pick chips work
    }
  }
  const all = [...getSessionSubmissions(), ...DEMO_COMPLAINTS];
  const match = all.find(item => item.id.toUpperCase() === cleanId) || null;
  return {source: "demo", record: match};
}

/**
 * Auth: Login, Signup, OTP Verification, Profile
 * (Note: app.py does not yet expose /auth/* routes, so these stay ready for backend auth expansion.)
 */
export async function loginUser({email, password}) {
  if (API_CONFIG.mode === "api" && API_CONFIG.baseUrl && API_CONFIG.enableAuthApi) {
    const data = await apiRequest(API_CONFIG.endpoints.authLogin, {method: "POST", body: {email, password}});
    if (data?.token) setAuthToken(data.token);
    return {source: "api", data};
  }
  return {source: "demo", data: {user: {email, signedIn: true}}};
}

export async function signupUser({fullName, email, mobile, password}) {
  if (API_CONFIG.mode === "api" && API_CONFIG.baseUrl && API_CONFIG.enableAuthApi) {
    const data = await apiRequest(API_CONFIG.endpoints.authSignup, {
      method: "POST",
      body: {fullName, email, mobile, password},
    });
    return {source: "api", data};
  }
  return {source: "demo", data: {user: {name: fullName, email, mobile, verified: false}}};
}

export async function verifyOtpCode({contact, code}) {
  if (API_CONFIG.mode === "api" && API_CONFIG.baseUrl && API_CONFIG.enableAuthApi) {
    const data = await apiRequest(API_CONFIG.endpoints.authVerifyOtp, {method: "POST", body: {contact, code}});
    if (data?.token) setAuthToken(data.token);
    return {source: "api", data};
  }
  return {source: "demo", data: {verified: true}};
}

export async function resendOtpCode({contact}) {
  if (API_CONFIG.mode === "api" && API_CONFIG.baseUrl && API_CONFIG.enableAuthApi) {
    const data = await apiRequest(API_CONFIG.endpoints.authResendOtp, {method: "POST", body: {contact}});
    return {source: "api", data};
  }
  return {source: "demo", data: {resent: true}};
}

export async function fetchUserProfile() {
  return {source: "demo", profile: null};
}

export async function saveUserProfile(profilePatch) {
  return {source: "demo", profile: profilePatch};
}

export async function fetchMyComplaints(email = "") {
  await ensureBackendDetected();
  if (isApiLive()) {
    try {
      const data = await apiRequest(API_CONFIG.endpoints.myComplaints, {query: email ? {email} : undefined});
      const list = Array.isArray(data) ? data : (data?.complaints || []);
      const normalized = list.map(normalizeComplaintRecord).filter(Boolean);
      return {source: "api", complaints: [...normalized, ...DEMO_COMPLAINTS.slice(0, 3)]};
    } catch {
      // Fallback gracefully
    }
  }
  return {source: "demo", complaints: [...getSessionSubmissions(), ...DEMO_COMPLAINTS.slice(0, 4)]};
}

/**
 * Admin Portal: Load SQLite complaints + sample queue, verify/reject, assign officer
 */
export async function fetchAdminQueue() {
  await ensureBackendDetected();
  if (isApiLive()) {
    const data = await apiRequest(API_CONFIG.endpoints.adminQueue);
    const list = Array.isArray(data) ? data : (data?.complaints || []);
    const liveRecords = list.map(normalizeComplaintRecord).filter(Boolean);
    return {
      source: "api",
      complaints: [...liveRecords, ...DEMO_COMPLAINTS.map(i => ({...i}))],
    };
  }
  return {
    source: "demo",
    complaints: [...getSessionSubmissions(), ...DEMO_COMPLAINTS].map(item => ({...item})),
  };
}

export async function verifyAdminComplaint(id, {decision, note = ""}) {
  await ensureBackendDetected();
  if (isApiLive() && !String(id).startsWith("DEMO-")) {
    const isRejected = decision === "Rejected After Verification";
    const body = {
      verificationStatus: decision,
      status: isRejected ? "Rejected" : "Pending",
      adminNote: note || decision,
      backendFlagNote: note || decision,
    };
    if (isRejected) {
      body.assignedOfficer = "";
      body.officerStatus = "Rejected";
    }
    const data = await apiRequest(API_CONFIG.endpoints.adminVerify(id), {
      method: "PATCH",
      body,
    });
    return {source: "api", record: normalizeComplaintRecord(data?.record || data)};
  }
  return {source: "demo", record: {id, decision, note}};
}

export async function assignAdminOfficer(id, {officer}) {
  await ensureBackendDetected();
  if (isApiLive() && !String(id).startsWith("DEMO-")) {
    const data = await apiRequest(API_CONFIG.endpoints.adminAssign(id), {
      method: "PATCH",
      body: {
        assignedOfficer: officer,
        verificationStatus: "Verified",
        status: "In Progress",
        officerStatus: "Assigned",
      },
    });
    return {source: "api", record: normalizeComplaintRecord(data?.record || data)};
  }
  return {source: "demo", record: {id, officer}};
}

/**
 * Officer Portal: Load verified SQLite + demo cases & update status via PATCH /api/complaints/<id>
 */
export async function fetchOfficerQueue() {
  await ensureBackendDetected();
  const baseDemo = DEMO_COMPLAINTS
    .filter(item => item.verificationStatus === "Verified")
    .map(item => ({
      ...item,
      officerStatus: item.status === "Pending" ? "Assigned" : item.status,
      assignedOfficer: item.assignedOfficer || "Officer R. Alvarez (DOT Field Unit 4)",
      fieldNotes: [],
    }));

  if (isApiLive()) {
    const data = await apiRequest(API_CONFIG.endpoints.officerQueue);
    const list = Array.isArray(data) ? data : (data?.complaints || []);
    const liveCases = list
      .map(normalizeComplaintRecord)
      .filter(item => item && item.verificationStatus === "Verified");
    return {source: "api", complaints: [...liveCases, ...baseDemo]};
  }
  return {source: "demo", complaints: baseDemo};
}

export async function updateOfficerCaseStatus(id, {status, note = "", fieldNotes = []}) {
  await ensureBackendDetected();
  if (isApiLive() && !String(id).startsWith("DEMO-")) {
    const mappedStatus = status === "Accepted" ? "In Progress" : status;
    const body = {
      officerStatus: status,
      status: mappedStatus,
      fieldNotes,
    };
    if (note) body.adminNote = note;
    const data = await apiRequest(API_CONFIG.endpoints.officerUpdateStatus(id), {
      method: "PATCH",
      body,
    });
    return {source: "api", record: normalizeComplaintRecord(data?.record || data)};
  }
  return {source: "demo", record: {id, status, note}};
}

if (typeof window !== "undefined") {
  window.City311Api = {
    config: API_CONFIG,
    configure: configureApi,
    detect: ensureBackendDetected,
    isLive: isApiLive,
    request: apiRequest,
    setToken: setAuthToken,
    getToken: getAuthToken,
  };
}
