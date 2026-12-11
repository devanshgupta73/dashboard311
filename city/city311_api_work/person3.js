const STORAGE_KEY = "city311_person3_complaints_v2";
const API_BASE = "/api";
async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `API error (${response.status})`);
  return data;
}
async function syncComplaintsFromApi() {
  try {
    complaints = await apiRequest("/complaints");
    saveComplaints();
    updateStats();
    renderAdmin();
  } catch (error) {
    showMessage("Backend API is not connected yet. Start Flask using python app.py. " + error.message, true);
  }
}
const byId = id => document.getElementById(id);
const form = byId("complaint-form");
let complaints = loadComplaints();
let currentLocation = null;
let verifiedEmail = "";
let otpCode = "";
let otpExpires = 0;
let evidenceData = "";

const DEPARTMENT_BY_CATEGORY = {
  "Garbage / sanitation": "Sanitation Department",
  "Water leakage": "Water Supply & Drainage Department",
  "Pothole / road damage": "Public Works Department",
  "Streetlight issue": "Electrical Department",
  "Drainage / sewer": "Water Supply & Drainage Department",
  "Other": "General Administration"
};
function departmentFor(category) {
  return DEPARTMENT_BY_CATEGORY[category] || "General Administration";
}
function updateDepartmentPreview() {
  const category = byId("category").value;
  byId("department-name").textContent = category
    ? departmentFor(category)
    : "Choose a category to see the responsible department.";
}


function loadComplaints() {
  try {
    const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(current)) return current;
    // Bring forward reports created by the earlier prototype version.
    const old = JSON.parse(localStorage.getItem("city311_person3_complaints_v1") || "[]");
    return Array.isArray(old) ? old : [];
  } catch { return []; }
}
function saveComplaints() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
    return true;
  } catch {
    showMessage("Browser storage is full. Try a smaller photo or clear old demo complaints.", true);
    return false;
  }
}
function showMessage(message, error = false) {
  const node = byId("form-message");
  node.textContent = message;
  node.className = "form-message " + (error ? "error" : "success");
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}
function idForComplaint() {
  return "C311-" + (crypto.randomUUID ? crypto.randomUUID().slice(0, 6) : Math.random().toString(36).slice(2, 8)).toUpperCase();
}
function normalizeText(value) {
  return String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ");
}
function distanceMetres(a, b) {
  const rad = n => n * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(Math.max(0, 1 - x)));
}
function findDuplicates(candidate) {
  const category = normalizeText(candidate.category);
  const area = normalizeText(candidate.area);
  return complaints.filter(old => {
    if (normalizeText(old.category) !== category) return false;
    const sameArea = area && normalizeText(old.area) === area;
    const closeByGps = candidate.location && old.location &&
      Number.isFinite(candidate.location.lat) && Number.isFinite(old.location.lat) &&
      distanceMetres(candidate.location, old.location) <= 250;
    // Either matching area OR nearby GPS is enough to flag a possible duplicate.
    return Boolean(sameArea || closeByGps);
  });
}
function currentCandidate() {
  return {
    category: byId("category").value,
    area: byId("area").value,
    location: currentLocation
  };
}
function updateDuplicatePreview() {
  const alertBox = byId("duplicate-alert");
  if (!alertBox) return;
  const candidate = currentCandidate();
  if (!candidate.category || !candidate.area.trim()) {
    alertBox.hidden = true;
    alertBox.textContent = "";
    return;
  }
  const matches = findDuplicates(candidate);
  if (!matches.length) {
    alertBox.hidden = true;
    alertBox.textContent = "";
    return;
  }
  alertBox.hidden = false;
  alertBox.innerHTML = `<strong>Possible duplicate found.</strong> Similar complaint(s): ${matches.map(item => `<span>${escapeHTML(item.id)}</span>`).join(", ")}. Your report can still be submitted, but an admin will review it.`;
}
function riskFlags(candidate, duplicates) {
  const flags = [];
  if (duplicates.length) flags.push(`Possible duplicate: ${duplicates.length} similar report(s)`);
  const recentFromEmail = complaints.filter(item =>
    normalizeText(item.email) === normalizeText(candidate.email) &&
    Date.now() - Number(item.createdAt || 0) < 60 * 60 * 1000
  );
  if (recentFromEmail.length >= 1) flags.push("Repeat submission from this email in the last hour");
  if (!candidate.location) flags.push("GPS location not captured");
  if (candidate.location && candidate.location.accuracy > 100) flags.push("GPS accuracy is low (over 100 m)");
  if (candidate.description.trim().length < 30) flags.push("Very short complaint description");
  return flags;
}
function updateStats() {
  byId("stat-total").textContent = complaints.length;
  byId("stat-review").textContent = complaints.filter(c => c.status === "Pending review").length;
  byId("stat-approved").textContent = complaints.filter(c => ["Approved", "In Progress", "Resolved"].includes(c.status)).length;
  byId("stat-rejected").textContent = complaints.filter(c => c.status === "Rejected").length;
  byId("review-badge").textContent = complaints.filter(c => c.status === "Pending review").length;
}
function setTab(name) {
  document.querySelectorAll(".tab").forEach(button => button.classList.toggle("active", button.dataset.tab === name));
  document.querySelectorAll(".tab-panel").forEach(panel => {
    const active = panel.id === "panel-" + name;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  if (name === "admin") renderAdmin();
  updateStats();
}
document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => setTab(button.dataset.tab)));

byId("gps-button").addEventListener("click", () => {
  const status = byId("location-status");
  if (!navigator.geolocation) {
    status.textContent = "Geolocation is not supported by this browser.";
    return;
  }
  status.textContent = "Requesting your location permission…";
  navigator.geolocation.getCurrentPosition(position => {
    currentLocation = {
      lat: position.coords.latitude,
      lon: position.coords.longitude,
      accuracy: Math.round(position.coords.accuracy)
    };
    byId("coords").textContent = `${currentLocation.lat.toFixed(5)}, ${currentLocation.lon.toFixed(5)} · ±${currentLocation.accuracy} m`;
    status.textContent = "Location captured. Confirm this is the complaint site.";
    updateDuplicatePreview();
  }, error => {
    currentLocation = null;
    status.textContent = error.code === 1 ? "Location permission was denied. You can still submit with area details; it will be flagged." : "Could not get GPS. Check device location and try again.";
    byId("coords").textContent = "No coordinates captured";
    updateDuplicatePreview();
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
});

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("The selected file is not a valid image."));
      image.onload = () => {
        const scale = Math.min(1, 900 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Image processing is not available in this browser."));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.68));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
async function handleEvidenceFile(file, input) {
  evidenceData = "";
  byId("photo-preview").hidden = true;
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showMessage("Choose a JPG, PNG or WEBP image.", true);
    input.value = "";
    byId("photo-status").textContent = "Unsupported file type.";
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    showMessage("Photo must be 4 MB or smaller.", true);
    input.value = "";
    byId("photo-status").textContent = "File is larger than 4 MB.";
    return;
  }
  try {
    evidenceData = await compressImage(file);
    byId("photo-preview").src = evidenceData;
    byId("photo-preview").hidden = false;
    byId("photo-status").textContent = "Photo attached and compressed for this browser demo.";
    showMessage("Photo attached successfully.");
  } catch (error) {
    showMessage(error.message, true);
    byId("photo-status").textContent = "Could not process this photo.";
  }
}
byId("take-photo").addEventListener("click", () => byId("camera-evidence").click());
byId("choose-photo").addEventListener("click", () => byId("gallery-evidence").click());
["camera-evidence", "gallery-evidence"].forEach(id => {
  byId(id).addEventListener("change", event => handleEvidenceFile(event.target.files[0], event.target));
});

byId("generate-otp").addEventListener("click", () => {
  const email = byId("email").value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    byId("otp-status").textContent = "Enter a valid email address first.";
    return;
  }
  otpCode = String(Math.floor(100000 + Math.random() * 900000));
  otpExpires = Date.now() + 5 * 60 * 1000;
  verifiedEmail = "";
  byId("otp-input").value = "";
  byId("otp-status").textContent = "Demo OTP generated for " + email + ".";
  byId("otp-hint").textContent = "DEMO ONLY — Your OTP is " + otpCode + " (expires in 5 minutes). No email is sent.";
});
byId("verify-otp").addEventListener("click", () => {
  const email = byId("email").value.trim().toLowerCase();
  if (!otpCode || Date.now() > otpExpires) {
    byId("otp-status").textContent = "Generate a new OTP. The previous code is missing or expired.";
    return;
  }
  if (byId("otp-input").value.trim() === otpCode) {
    verifiedEmail = email;
    otpCode = "";
    byId("otp-status").textContent = "Email verified for this demo session.";
    byId("otp-hint").textContent = "Verification successful.";
  } else {
    byId("otp-status").textContent = "Incorrect OTP. Please try again.";
  }
});
byId("email").addEventListener("input", () => {
  if (verifiedEmail && byId("email").value.trim().toLowerCase() !== verifiedEmail) {
    verifiedEmail = "";
    byId("otp-status").textContent = "Email changed. Verify the new email address.";
  }
});
["category", "area"].forEach(id => byId(id).addEventListener("input", updateDuplicatePreview));
byId("category").addEventListener("change", () => {
  updateDuplicatePreview();
  updateDepartmentPreview();
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const email = byId("email").value.trim().toLowerCase();
  if (verifiedEmail !== email) return showMessage("Please verify the email with the demo OTP first.", true);
  if (!evidenceData) return showMessage("Please attach a photo as evidence.", true);
  const candidate = {
    id: idForComplaint(), reporter: byId("reporter").value.trim(), email,
    category: byId("category").value, department: departmentFor(byId("category").value),
    area: byId("area").value.trim(),
    description: byId("description").value.trim(), location: currentLocation,
    photo: evidenceData, createdAt: Date.now(), updatedAt: Date.now(),
    status: "Pending review", adminNote: ""
  };
  const duplicates = findDuplicates(candidate);
  candidate.flags = riskFlags(candidate, duplicates);
  candidate.duplicateIds = duplicates.map(item => item.id);
  if (!candidate.flags.length) candidate.flags.push("No automatic risk flags");
  try {
    const saved = await apiRequest("/complaints", { method: "POST", body: JSON.stringify(candidate) });
    complaints.unshift(saved);
    saveComplaints();
  } catch (error) {
    return showMessage("Could not submit to the Flask API: " + error.message + ". Check that python app.py is running.", true);
  }
  updateStats();
  const duplicateMessage = duplicates.length ? ` Possible duplicate of ${duplicates.map(item => item.id).join(", ")}; flagged for admin review.` : " It is waiting for admin review.";
  showMessage("Complaint submitted. Reference ID: " + candidate.id + "." + duplicateMessage);
  form.reset();
  byId("photo-preview").hidden = true;
  byId("camera-evidence").value = "";
  byId("gallery-evidence").value = "";
  byId("photo-status").textContent = "No photo selected.";
  byId("duplicate-alert").hidden = true;
  byId("otp-status").textContent = "Generate a demo code to verify this reporter.";
  byId("otp-hint").textContent = "";
  byId("coords").textContent = "No coordinates yet";
  byId("location-status").textContent = "GPS location has not been captured.";
  currentLocation = null; verifiedEmail = ""; otpCode = ""; evidenceData = "";
  setTab("track");
  byId("track-id").value = candidate.id;
  showTracking(candidate);
});

function statusActions(item) {
  if (item.status === "Pending review") {
    return `<div class="admin-actions"><button class="approve-btn" data-action="approve" data-id="${escapeHTML(item.id)}">Approve</button><button class="reject-btn" data-action="reject" data-id="${escapeHTML(item.id)}">Reject</button></div>`;
  }
  if (item.status === "Approved") return `<div class="admin-actions"><button class="approve-btn" data-action="progress" data-id="${escapeHTML(item.id)}">Mark in progress</button><button class="reject-btn" data-action="reject" data-id="${escapeHTML(item.id)}">Reject</button></div>`;
  if (item.status === "In Progress") return `<div class="admin-actions"><button class="approve-btn" data-action="resolve" data-id="${escapeHTML(item.id)}">Mark resolved</button></div>`;
  return `<span class="status-pill ${item.status === "Rejected" ? "rejected" : "approved"}">${escapeHTML(item.status)}</span>`;
}
function renderAdmin() {
  const container = byId("admin-list");
  if (!complaints.length) {
    container.innerHTML = '<p class="empty-state">No complaints have been submitted yet.</p>';
    return;
  }
  const selectedDepartment = byId("department-filter")?.value || "all";
  const visibleComplaints = complaints.filter(item => selectedDepartment === "all" ||
    (item.department || departmentFor(item.category)) === selectedDepartment);
  if (!visibleComplaints.length) {
    container.innerHTML = '<p class="empty-state">No complaints in this department queue yet.</p>';
    return;
  }
  const sorted = [...visibleComplaints].sort((a, b) => {
    const aFlagged = (a.flags || []).some(flag => flag !== "No automatic risk flags");
    const bFlagged = (b.flags || []).some(flag => flag !== "No automatic risk flags");
    return Number(bFlagged) - Number(aFlagged) || Number(b.createdAt) - Number(a.createdAt);
  });
  container.innerHTML = sorted.map(item => {
    const flags = (item.flags || []).map(flag => `<span class="flag ${flag === "No automatic risk flags" ? "ok" : ""}">${escapeHTML(flag)}</span>`).join("");
    const photo = item.photo ? `<img src="${item.photo}" alt="Evidence for ${escapeHTML(item.id)}">` : "";
    const coords = item.location ? `${Number(item.location.lat).toFixed(5)}, ${Number(item.location.lon).toFixed(5)} (±${Number(item.location.accuracy || 0)} m)` : "Not captured";
    const duplicateText = item.duplicateIds?.length ? `<p><strong>Similar reports:</strong> ${item.duplicateIds.map(escapeHTML).join(", ")}</p>` : "";
    return `<article class="admin-card"><div><h3>${escapeHTML(item.category)} <span class="status-pill">${escapeHTML(item.id)}</span></h3><p><strong>${escapeHTML(item.reporter)}</strong> · ${escapeHTML(item.email)} · ${new Date(item.createdAt).toLocaleString()}</p><p><strong>Routed to:</strong> ${escapeHTML(item.department || departmentFor(item.category))}</p><p>${escapeHTML(item.area)} · GPS: ${escapeHTML(coords)}</p><p>${escapeHTML(item.description)}</p>${duplicateText}<div class="flag-list">${flags}</div>${photo}</div><div>${statusActions(item)}</div></article>`;
  }).join("");
  container.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", async () => {
    const item = complaints.find(c => c.id === button.dataset.id);
    if (!item) return;
    const action = button.dataset.action;
    if (action === "reject") {
      const reason = prompt("Reason for rejection (required):");
      if (reason === null) return;
      if (!reason.trim()) { alert("Please enter a rejection reason."); return; }
      item.status = "Rejected"; item.adminNote = reason.trim();
    } else if (action === "approve") {
      item.status = "Approved"; item.adminNote = "Approved by admin reviewer.";
    } else if (action === "progress") {
      item.status = "In Progress"; item.adminNote = "Work has started.";
    } else if (action === "resolve") {
      item.status = "Resolved"; item.adminNote = "Marked resolved by admin reviewer.";
    }
    item.updatedAt = Date.now();
    try {
      const saved = await apiRequest(`/complaints/${encodeURIComponent(item.id)}`, {
        method: "PATCH", body: JSON.stringify({ status: item.status, adminNote: item.adminNote })
      });
      Object.assign(item, saved);
      saveComplaints(); updateStats(); renderAdmin();
    } catch (error) {
      showMessage("Could not update complaint on the API: " + error.message, true);
      await syncComplaintsFromApi();
    }
  }));
}
function showTracking(item) {
  const node = byId("track-result");
  if (!item) { node.innerHTML = '<p class="empty-state">No complaint found. Check the reference ID.</p>'; return; }
  const statusClass = ["Approved", "In Progress", "Resolved"].includes(item.status) ? "approved" : item.status === "Rejected" ? "rejected" : "";
  const duplicateLine = item.duplicateIds?.length ? `<p><strong>Duplicate review:</strong> Similar to ${item.duplicateIds.map(escapeHTML).join(", ")}</p>` : "";
  node.innerHTML = `<article class="track-result-card"><h3>${escapeHTML(item.id)} <span class="status-pill ${statusClass}">${escapeHTML(item.status)}</span></h3><p><strong>Category:</strong> ${escapeHTML(item.category)}</p><p><strong>Area:</strong> ${escapeHTML(item.area)}</p><p><strong>Submitted:</strong> ${new Date(item.createdAt).toLocaleString()}</p>${duplicateLine}${item.adminNote ? `<p><strong>Admin update:</strong> ${escapeHTML(item.adminNote)}</p>` : ""}</article>`;
}
byId("track-form").addEventListener("submit", async event => {
  event.preventDefault();
  const id = byId("track-id").value.trim().toUpperCase();
  try {
    showTracking(await apiRequest(`/complaints/${encodeURIComponent(id)}`));
  } catch (error) {
    showTracking(null);
  }
});

updateStats();
syncComplaintsFromApi();

byId("department-filter")?.addEventListener("change", renderAdmin);
updateDepartmentPreview();
