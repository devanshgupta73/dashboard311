import {fetchAdminQueue, fetchDepartments, reverseGeocodeGps, submitComplaint} from "./api.js";

const byId = id => document.getElementById(id);

const form = byId("complaint-form");
const fullNameInput = byId("full-name");
const emailInput = byId("email");
const categorySelect = byId("category");
const departmentNameEl = byId("department-name");
const departmentBadgeEl = byId("department-badge");
const duplicateAlertEl = byId("duplicate-alert");
const descriptionInput = byId("description");
const descCount = byId("desc-count");
const locationInput = byId("location");

const getLocationBtn = byId("get-location-btn");
const clearGpsBtn = byId("clear-gps-btn");
const gpsStatus = byId("gps-status");
const gpsLat = byId("gps-lat");
const gpsLng = byId("gps-lng");
const gpsAcc = byId("gps-acc");

const photoInput = byId("photo-upload");
const uploadBox = byId("upload-box");
const uploadBtnLabel = byId("upload-btn-label");
const removePhotoBtn = byId("remove-photo-btn");
const previewWrap = byId("photo-preview-wrap");
const previewImg = byId("photo-preview-img");
const photoFileName = byId("photo-file-name");
const photoFileSize = byId("photo-file-size");
const resultSection = byId("submission-result");

let capturedCoords = null;
let uploadedPhotoDataUrl = "";
let uploadedPhotoMeta = null;
let uploadedPhotoFile = null;

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const FALLBACK_DEPARTMENTS = {
  "Garbage / sanitation": "Sanitation Department",
  "UNSANITARY CONDITION": "Sanitation Department",
  "Water leakage": "Water Supply & Drainage Department",
  "Drainage / sewer": "Water Supply & Drainage Department",
  "Water Maintenance": "Water Supply & Drainage Department",
  "Pothole / road damage": "Public Works Department",
  "Street Condition": "Public Works Department",
  "Streetlight issue": "Electrical Department",
  "Traffic Signal Condition": "Electrical Department",
  "Illegal Parking": "Local Police / Traffic",
  "Blocked Driveway": "Local Police / Traffic",
  "Noise - Residential": "Local Police / Traffic",
  "Noise - Street/Sidewalk": "Local Police / Traffic",
  "Damaged Tree": "Parks & Forestry Department",
  Other: "General Administration",
};

let departmentLookup = {...FALLBACK_DEPARTMENTS};
let knownComplaints = [];

function departmentFor(category) {
  return departmentLookup[category] || "General Administration";
}

function normalizeAreaText(area) {
  return String(area || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function distanceMetres(a, b) {
  if (!a || !b || !Number.isFinite(a.lat) || !Number.isFinite(a.lng) || !Number.isFinite(b.lat) || !Number.isFinite(b.lng)) {
    return Infinity;
  }
  const toRad = d => (d * Math.PI) / 180;
  const r = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function findDuplicates(category, area, gps) {
  const cleanArea = normalizeAreaText(area);
  if (!category) return [];
  return knownComplaints.filter(item => {
    if (!item || item.status === "Rejected") return false;
    if (String(item.category || "").toLowerCase() !== String(category).toLowerCase()) return false;
    const itemArea = normalizeAreaText(item.location || item.area);
    const areaMatch = Boolean(cleanArea && itemArea && (itemArea === cleanArea || itemArea.includes(cleanArea) || cleanArea.includes(itemArea)));
    const gpsMatch = distanceMetres(gps, item.coords || item.gps) <= 250;
    return areaMatch || gpsMatch;
  });
}

function computeRiskFlags({category, area, description, gps, photo, duplicates}) {
  const flags = [];
  if (duplicates.length > 0) flags.push("duplicate_candidate");
  const cleanArea = normalizeAreaText(area);
  const recentSameArea = knownComplaints.filter(item => {
    const itemArea = normalizeAreaText(item.location || item.area);
    return cleanArea && itemArea === cleanArea && Date.now() - (Number(item.createdAt) || 0) <= 24 * 60 * 60 * 1000;
  });
  if (recentSameArea.length >= 3) flags.push("repeated_area_reports");
  if (!photo) flags.push("missing_photo_proof");
  if (!gps) flags.push("missing_gps");
  if (String(description || "").trim().length < 25) flags.push("short_description");
  return flags;
}

function updateDepartmentPreview() {
  if (!departmentNameEl) return;
  const cat = categorySelect.value;
  if (!cat) {
    departmentNameEl.textContent = "Select a complaint category to see assigned municipal department.";
    if (departmentBadgeEl) departmentBadgeEl.textContent = "Auto-routing";
    return;
  }
  const dept = departmentFor(cat);
  departmentNameEl.textContent = `Routed to ${dept}`;
  if (departmentBadgeEl) departmentBadgeEl.textContent = dept;
}

function updateDuplicateAlert() {
  if (!duplicateAlertEl) return;
  const matches = findDuplicates(categorySelect.value, locationInput.value, capturedCoords);
  if (!matches.length) {
    duplicateAlertEl.hidden = true;
    duplicateAlertEl.textContent = "";
    return;
  }
  duplicateAlertEl.hidden = false;
  duplicateAlertEl.textContent =
    `Possible duplicate: ${matches.length} similar complaint(s) found near this location (${matches.slice(0, 3).map(m => m.id).join(", ")}). You can still submit — Admin will review.`;
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const fallbackUrl = String(reader.result || "");
      const image = new Image();
      image.onload = () => {
        try {
          const maxSide = 900;
          const scale = Math.min(1, maxSide / Math.max(image.width || 1, image.height || 1));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.68));
        } catch {
          resolve(fallbackUrl);
        }
      };
      image.onerror = () => resolve(fallbackUrl);
      image.src = fallbackUrl;
    };
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

function setFieldError(inputEl, errorId, message) {
  const errEl = byId(errorId);
  if (errEl) errEl.textContent = message;
  if (inputEl) inputEl.classList.toggle("is-invalid", Boolean(message));
}

function clearAllErrors() {
  setFieldError(fullNameInput, "err-full-name", "");
  setFieldError(emailInput, "err-email", "");
  setFieldError(categorySelect, "err-category", "");
  setFieldError(descriptionInput, "err-description", "");
  setFieldError(locationInput, "err-location", "");
  setFieldError(null, "err-photo", "");
}

function updateCharCount() {
  const len = descriptionInput.value.length;
  descCount.textContent = len + " / 600 characters (min 15)";
}

descriptionInput.addEventListener("input", () => {
  updateCharCount();
  if (descriptionInput.value.trim().length >= 15) {
    setFieldError(descriptionInput, "err-description", "");
  }
});

// GPS permission requested ONLY on button click
getLocationBtn.addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    gpsStatus.textContent = "Geolocation is not supported by this browser. Please enter your location manually above.";
    return;
  }

  getLocationBtn.disabled = true;
  getLocationBtn.textContent = "Locating…";
  gpsStatus.textContent = "Requesting browser location permission…";

  navigator.geolocation.getCurrentPosition(
    async position => {
      const {latitude, longitude, accuracy} = position.coords;
      capturedCoords = {
        lat: Number(latitude.toFixed(6)),
        lng: Number(longitude.toFixed(6)),
        accuracy: Math.round(accuracy),
      };
      gpsLat.textContent = capturedCoords.lat.toFixed(6);
      gpsLng.textContent = capturedCoords.lng.toFixed(6);
      gpsAcc.textContent = "±" + capturedCoords.accuracy + " m";
      gpsStatus.textContent = "Coordinates captured. Checking address via backend GPS service…";

      let detectedText = "GPS (" + capturedCoords.lat.toFixed(5) + ", " + capturedCoords.lng.toFixed(5) + ")";
      try {
        const rev = await reverseGeocodeGps(capturedCoords.lat, capturedCoords.lng);
        if (rev && rev.area) {
          detectedText = rev.displayName || rev.area;
          gpsStatus.textContent = `GPS Detected: ${rev.area} (${capturedCoords.lat.toFixed(4)}, ${capturedCoords.lng.toFixed(4)}). You can edit the address below.`;
        } else {
          gpsStatus.textContent = "Coordinates captured. You may still edit or add street details in the Location field.";
        }
      } catch {
        gpsStatus.textContent = "Coordinates captured. You may still edit or add street details in the Location field.";
      }

      if (!locationInput.value.trim()) {
        locationInput.value = detectedText;
      }
      updateDuplicateAlert();
      clearGpsBtn.hidden = false;
      getLocationBtn.disabled = false;
      getLocationBtn.textContent = "Update Location";
    },
    error => {
      let message = "Unable to retrieve location. Please type the address manually.";
      if (error.code === error.PERMISSION_DENIED) {
        message = "Location permission was denied. Allow location access in browser settings or enter the location manually.";
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        message = "Location signal unavailable on this device. Please enter the location manually.";
      } else if (error.code === error.TIMEOUT) {
        message = "Location request timed out. Try again or type the location manually.";
      }
      gpsStatus.textContent = message;
      getLocationBtn.disabled = false;
      getLocationBtn.textContent = "Get Location";
    },
    {enableHighAccuracy: true, timeout: 10000, maximumAge: 0},
  );
});

clearGpsBtn.addEventListener("click", () => {
  capturedCoords = null;
  gpsLat.textContent = "—";
  gpsLng.textContent = "—";
  gpsAcc.textContent = "—";
  gpsStatus.textContent = "GPS coordinates cleared. Click Get Location to capture again.";
  clearGpsBtn.hidden = true;
  getLocationBtn.textContent = "Get Location";
  updateDuplicateAlert();
});

function clearPhoto() {
  uploadedPhotoDataUrl = "";
  uploadedPhotoMeta = null;
  uploadedPhotoFile = null;
  photoInput.value = "";
  previewImg.removeAttribute("src");
  previewWrap.hidden = true;
  removePhotoBtn.hidden = true;
  uploadBox.classList.remove("has-file");
  uploadBtnLabel.textContent = "Choose Image";
}

photoInput.addEventListener("change", async () => {
  setFieldError(null, "err-photo", "");
  const file = photoInput.files[0];
  if (!file) return;

  if (!ALLOWED_TYPES.has(file.type)) {
    setFieldError(null, "err-photo", "Unsupported file type. Please choose a JPG, PNG, WebP, or GIF image.");
    photoInput.value = "";
    return;
  }
  if (file.size > MAX_BYTES) {
    setFieldError(null, "err-photo", "File exceeds the 5 MB limit (" + (file.size / (1024 * 1024)).toFixed(2) + " MB).");
    photoInput.value = "";
    return;
  }

  try {
    uploadedPhotoFile = file;
    uploadedPhotoDataUrl = await compressImage(file);
    const approxKb = Math.max(1, Math.round((uploadedPhotoDataUrl.length * 0.75) / 1024));
    uploadedPhotoMeta = {name: file.name, sizeKb: approxKb};
    previewImg.src = uploadedPhotoDataUrl;
    photoFileName.textContent = uploadedPhotoMeta.name;
    photoFileSize.textContent = `${approxKb} KB compressed JPEG · Local preview`;
    previewWrap.hidden = false;
    removePhotoBtn.hidden = false;
    uploadBox.classList.add("has-file");
    uploadBtnLabel.textContent = "Replace Image";
  } catch {
    setFieldError(null, "err-photo", "Could not read or compress the selected image file.");
  }
});

removePhotoBtn.addEventListener("click", clearPhoto);

function validateForm() {
  clearAllErrors();
  let valid = true;

  if (fullNameInput.value.trim().length < 2) {
    setFieldError(fullNameInput, "err-full-name", "Please enter your full name (at least 2 characters).");
    valid = false;
  }
  const emailVal = emailInput.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
    setFieldError(emailInput, "err-email", "Please enter a valid email address.");
    valid = false;
  }
  if (!categorySelect.value) {
    setFieldError(categorySelect, "err-category", "Please select a complaint category.");
    valid = false;
  }
  if (descriptionInput.value.trim().length < 15) {
    setFieldError(descriptionInput, "err-description", "Please provide at least 15 characters describing the issue.");
    valid = false;
  }
  if (locationInput.value.trim().length < 4) {
    setFieldError(locationInput, "err-location", "Please enter a street address, intersection, or landmark.");
    valid = false;
  }
  return valid;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!validateForm()) return;

  const submitBtn = byId("submit-complaint-btn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting…";

  try {
    const category = categorySelect.value;
    const area = locationInput.value.trim();
    const description = descriptionInput.value.trim();
    const department = departmentFor(category);
    const duplicates = findDuplicates(category, area, capturedCoords);
    const duplicateIds = duplicates.map(d => d.id);
    const flags = computeRiskFlags({
      category,
      area,
      description,
      gps: capturedCoords,
      photo: uploadedPhotoDataUrl,
      duplicates,
    });

    const {source, record} = await submitComplaint({
      fullName: fullNameInput.value.trim(),
      email: emailInput.value.trim(),
      category,
      description,
      location: area,
      coords: capturedCoords,
      photoFile: uploadedPhotoFile,
      photoPreviewUrl: uploadedPhotoDataUrl,
      department,
      flags,
      duplicateIds,
    });
    knownComplaints.unshift(record);

    const refId = record.id || "SUBMITTED";
    resultSection.hidden = false;
    resultSection.innerHTML = "";

    const banner = document.createElement("div");
    banner.className = "notice-banner is-success";
    const bannerText = document.createElement("div");
    const bannerTitle = document.createElement("strong");
    bannerTitle.textContent = source === "api" ? "Complaint Submitted: " : "Demo Submission Preview Created: ";
    const refSpan = document.createElement("span");
    refSpan.className = "mono";
    refSpan.textContent = refId;
    if (source === "api") {
      bannerText.append(bannerTitle, "Reference ID ", refSpan, " has been saved via backend API.");
    } else {
      const notSaved = document.createElement("strong");
      notSaved.textContent = "not permanently saved";
      const apiCode = document.createElement("code");
      apiCode.textContent = "js/api.js";
      bannerText.append(
        bannerTitle,
        "Reference ID ",
        refSpan,
        ". This complaint is ",
        notSaved,
        " (connect ",
        apiCode,
        " to persist).",
      );
    }
    banner.append(bannerText);

    const summary = document.createElement("div");
    summary.className = "detail-grid";
    summary.style.marginTop = "0.9rem";

    const pairs = [
      ["Reference ID", refId],
      ["Reporter", (record.citizenName || fullNameInput.value.trim()) + " (" + (record.email || emailInput.value.trim()) + ")"],
      ["Category", record.category || category],
      ["Department", record.department || department],
      ["Location", record.location || area],
      ["GPS Coordinates", capturedCoords ? capturedCoords.lat + ", " + capturedCoords.lng : "Not captured"],
      ["Verification Status", record.verificationStatus || "Verified"],
      ["Review Flags", flags.length ? flags.join(", ") : "None (complete evidence)"],
      ["Photo Attached", uploadedPhotoMeta ? uploadedPhotoMeta.name + (source === "api" ? " (uploaded)" : " (browser preview only)") : "None"],
    ];

    for (const [label, value] of pairs) {
      const item = document.createElement("div");
      item.className = "detail-item";
      const s = document.createElement("span");
      s.textContent = label;
      const v = document.createElement("strong");
      v.textContent = value;
      item.append(s, v);
      summary.append(item);
    }

    const actions = document.createElement("div");
    actions.className = "header-actions";
    actions.style.marginTop = "0.9rem";
    const trackLink = document.createElement("a");
    trackLink.className = "btn btn-primary";
    trackLink.href = "tracking.html?id=" + encodeURIComponent(refId);
    trackLink.textContent = "Track This Complaint";
    actions.append(trackLink);

    resultSection.append(banner, summary, actions);
    resultSection.scrollIntoView({behavior: "smooth", block: "start"});
  } catch (error) {
    resultSection.hidden = false;
    resultSection.innerHTML = "";
    const errBanner = document.createElement("div");
    errBanner.className = "notice-banner is-warning";
    errBanner.textContent = "Submission failed: " + (error.message || "Unable to reach backend API.");
    resultSection.append(errBanner);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Complaint";
  }
});

form.addEventListener("reset", () => {
  clearAllErrors();
  clearPhoto();
  clearGpsBtn.click();
  if (resultSection) resultSection.hidden = true;
  setTimeout(() => {
    updateCharCount();
    updateDepartmentPreview();
    updateDuplicateAlert();
  }, 0);
});

categorySelect.addEventListener("change", () => {
  updateDepartmentPreview();
  updateDuplicateAlert();
});
locationInput.addEventListener("input", updateDuplicateAlert);

async function initComplaintContext() {
  updateCharCount();
  updateDepartmentPreview();
  try {
    const depts = await fetchDepartments();
    if (Array.isArray(depts)) {
      for (const item of depts) {
        if (item?.category && item?.department) {
          departmentLookup[item.category] = item.department;
        }
      }
      updateDepartmentPreview();
    }
  } catch {
    // Fallback map remains active
  }
  try {
    const queue = await fetchAdminQueue();
    if (Array.isArray(queue?.complaints)) {
      knownComplaints = queue.complaints;
      updateDuplicateAlert();
    }
  } catch {
    // Non-blocking duplicate lookup
  }
}

initComplaintContext();
