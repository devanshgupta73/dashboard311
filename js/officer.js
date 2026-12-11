import {statusBadgeClass} from "./demo-data.js";
import {fetchOfficerQueue, updateOfficerCaseStatus} from "./api.js";

const byId = id => document.getElementById(id);

let assignedCases = [];
let activeCaseId = "";

const filterSelect = byId("officer-status-filter");
const listEl = byId("officer-list");
const detailEl = byId("officer-detail-panel");
const feedbackEl = byId("officer-feedback");

const countTotalEl = byId("off-total");
const countAssignedEl = byId("off-assigned");
const countProgressEl = byId("off-progress");
const countResolvedEl = byId("off-resolved");

function updateMetrics() {
  countTotalEl.textContent = String(assignedCases.length);
  countAssignedEl.textContent = String(assignedCases.filter(c => c.officerStatus === "Assigned" || c.officerStatus === "Accepted").length);
  countProgressEl.textContent = String(assignedCases.filter(c => c.officerStatus === "In Progress").length);
  countResolvedEl.textContent = String(assignedCases.filter(c => c.officerStatus === "Resolved").length);
}

function showFeedback(msg, tone = "is-success") {
  feedbackEl.hidden = false;
  feedbackEl.className = "notice-banner " + tone;
  feedbackEl.textContent = msg;
}

function filteredCases() {
  const f = filterSelect.value;
  if (!f) return assignedCases;
  return assignedCases.filter(c => c.officerStatus === f);
}

function renderList() {
  const items = filteredCases();
  if (!items.some(i => i.id === activeCaseId)) {
    activeCaseId = items[0]?.id || "";
  }

  if (!items.length) {
    listEl.innerHTML = "<p class=\"no-data\">No assigned demo complaints in this status filter.</p>";
    renderDetail(null);
    return;
  }

  const cards = items.map(item => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "aging-item" + (item.id === activeCaseId ? " is-selected-row" : "");

    const main = document.createElement("div");
    main.className = "aging-item-main";
    const title = document.createElement("div");
    title.className = "aging-item-title";
    title.textContent = item.id + " · " + item.category;
    const meta = document.createElement("div");
    meta.className = "aging-item-meta";
    meta.textContent = item.borough + " · " + item.location;
    main.append(title, meta);

    const badge = document.createElement("span");
    badge.className = "badge " + statusBadgeClass(item.officerStatus);
    badge.textContent = item.officerStatus;

    btn.append(main, badge);
    btn.addEventListener("click", () => {
      activeCaseId = item.id;
      renderAll();
    });
    return btn;
  });

  listEl.replaceChildren(...cards);
  renderDetail(assignedCases.find(c => c.id === activeCaseId) || null);
}

function renderDetail(item) {
  if (!item) {
    detailEl.innerHTML = "<p class=\"no-data\">Select an assigned complaint to inspect location, photo preview, and update status.</p>";
    return;
  }

  detailEl.innerHTML = "";

  const head = document.createElement("div");
  head.className = "panel-head-row";
  const left = document.createElement("div");
  const h3 = document.createElement("h3");
  h3.textContent = item.id + " · " + item.category;
  const sub = document.createElement("p");
  sub.className = "section-sub";
  sub.textContent = "Assigned to: " + item.assignedOfficer;
  left.append(h3, sub);

  const badge = document.createElement("span");
  badge.className = "badge " + statusBadgeClass(item.officerStatus);
  badge.textContent = "Status: " + item.officerStatus;
  head.append(left, badge);

  const grid = document.createElement("div");
  grid.className = "detail-grid";
  const fields = [
    ["Reported By", item.citizenName],
    ["Agency Unit", item.agency],
    ["Borough", item.borough],
    ["Street / Landmark", item.location],
    ["GPS Coordinates", item.coords ? item.coords.lat + ", " + item.coords.lng : "Not supplied"],
    ["Submitted At", item.submittedAt],
  ];
  for (const [k, v] of fields) {
    const d = document.createElement("div");
    d.className = "detail-item";
    const s = document.createElement("span");
    s.textContent = k;
    const st = document.createElement("strong");
    st.textContent = v;
    d.append(s, st);
    grid.append(d);
  }

  const desc = document.createElement("p");
  desc.className = "case-description";
  desc.textContent = item.description;

  detailEl.append(head, grid, desc);

  if (item.photoUrl) {
    const imgWrap = document.createElement("div");
    const imgLabel = document.createElement("span");
    imgLabel.className = "field-hint quick-id-label";
    imgLabel.textContent = "Photo Attachment Preview";
    const img = document.createElement("img");
    img.src = item.photoUrl;
    img.alt = "Uploaded complaint photo for " + item.id;
    img.className = "detail-photo";
    imgWrap.append(imgLabel, img);
    detailEl.append(imgWrap);
  }

  const noteInput = document.createElement("input");
  noteInput.type = "text";
  noteInput.placeholder = "Optional field inspection note…";
  noteInput.setAttribute("aria-label", "Optional field inspection note");

  const actions = document.createElement("div");
  actions.className = "header-actions";

  const acceptBtn = document.createElement("button");
  acceptBtn.type = "button";
  acceptBtn.className = "btn btn-outline";
  acceptBtn.textContent = "Accept Complaint";
  acceptBtn.disabled = item.officerStatus === "Accepted" || item.officerStatus === "In Progress" || item.officerStatus === "Resolved";
  acceptBtn.addEventListener("click", async () => {
    const noteText = noteInput.value.trim();
    const nextNotes = ["Accepted by field officer." + (noteText ? " Note: " + noteText : ""), ...(item.fieldNotes || [])];
    try {
      await updateOfficerCaseStatus(item.id, {status: "Accepted", note: noteText, fieldNotes: nextNotes});
      item.officerStatus = "Accepted";
      item.fieldNotes = nextNotes;
      showFeedback(item.id + " marked Accepted.");
      renderAll();
    } catch (error) {
      showFeedback("Update failed: " + error.message, "is-warning");
    }
  });

  const progressBtn = document.createElement("button");
  progressBtn.type = "button";
  progressBtn.className = "btn btn-primary";
  progressBtn.textContent = "Mark In Progress";
  progressBtn.disabled = item.officerStatus === "In Progress" || item.officerStatus === "Resolved";
  progressBtn.addEventListener("click", async () => {
    const noteText = noteInput.value.trim();
    const nextNotes = ["Marked In Progress." + (noteText ? " Note: " + noteText : ""), ...(item.fieldNotes || [])];
    try {
      await updateOfficerCaseStatus(item.id, {status: "In Progress", note: noteText, fieldNotes: nextNotes});
      item.officerStatus = "In Progress";
      item.fieldNotes = nextNotes;
      showFeedback(item.id + " marked In Progress.");
      renderAll();
    } catch (error) {
      showFeedback("Update failed: " + error.message, "is-warning");
    }
  });

  const resolveBtn = document.createElement("button");
  resolveBtn.type = "button";
  resolveBtn.className = "btn btn-success";
  resolveBtn.textContent = "Mark Resolved";
  resolveBtn.disabled = item.officerStatus === "Resolved";
  resolveBtn.addEventListener("click", async () => {
    const noteText = noteInput.value.trim();
    const nextNotes = ["Marked Resolved." + (noteText ? " Note: " + noteText : ""), ...(item.fieldNotes || [])];
    try {
      await updateOfficerCaseStatus(item.id, {status: "Resolved", note: noteText, fieldNotes: nextNotes});
      item.officerStatus = "Resolved";
      item.fieldNotes = nextNotes;
      showFeedback(item.id + " marked Resolved.");
      renderAll();
    } catch (error) {
      showFeedback("Update failed: " + error.message, "is-warning");
    }
  });

  actions.append(acceptBtn, progressBtn, resolveBtn);
  detailEl.append(noteInput, actions);

  if (item.fieldNotes.length) {
    const logTitle = document.createElement("strong");
    logTitle.className = "section-subhead";
    logTitle.textContent = "Field Activity Log";
    const ul = document.createElement("ul");
    ul.className = "log-list";
    for (const entry of item.fieldNotes) {
      const li = document.createElement("li");
      li.textContent = entry;
      ul.append(li);
    }
    detailEl.append(logTitle, ul);
  }
}

function renderAll() {
  updateMetrics();
  renderList();
}

async function loadCases() {
  try {
    const res = await fetchOfficerQueue();
    assignedCases = res.complaints || [];
    activeCaseId = assignedCases[0]?.id || "";
  } catch (error) {
    showFeedback("Could not load officer queue: " + error.message, "is-warning");
  }
  renderAll();
}

filterSelect.addEventListener("change", renderList);

loadCases();
