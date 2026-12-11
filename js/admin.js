import {DEMO_OFFICERS, statusBadgeClass} from "./demo-data.js";
import {assignAdminOfficer, fetchAdminQueue, verifyAdminComplaint} from "./api.js";

const byId = id => document.getElementById(id);

let queue = [];
let selectedId = "";

const totalEl = byId("admin-total");
const pendingEl = byId("admin-pending");
const verifiedEl = byId("admin-verified");
const rejectedEl = byId("admin-rejected");
const filterSelect = byId("admin-filter");
const deptFilterSelect = byId("admin-dept-filter");
const searchInput = byId("admin-search");
const tableBody = byId("admin-table-body");
const detailPanel = byId("admin-detail-panel");
const actionFeedback = byId("admin-action-feedback");

function isPendingVerification(item) {
  return item.verificationStatus === "Possible Duplicate" ||
    item.verificationStatus === "Suspicious – Admin Review";
}

function updateCounts() {
  totalEl.textContent = String(queue.length);
  pendingEl.textContent = String(queue.filter(isPendingVerification).length);
  verifiedEl.textContent = String(queue.filter(i => i.verificationStatus === "Verified").length);
  rejectedEl.textContent = String(queue.filter(i => i.verificationStatus === "Rejected After Verification").length);
}

const AGENCY_TO_DEPARTMENT = {
  DOT: "Public Works Department",
  DSNY: "Sanitation Department",
  NYPD: "Local Police / Traffic",
  DPR: "Parks & Forestry Department",
  DEP: "Water Supply & Drainage Department",
};

function adminDeptFor(item) {
  const raw = item.department || item.agency || "General Administration";
  return AGENCY_TO_DEPARTMENT[raw] || raw;
}

function visibleItems() {
  const filter = filterSelect.value;
  const dept = deptFilterSelect ? deptFilterSelect.value : "";
  const q = searchInput.value.trim().toLowerCase();
  return queue.filter(item => {
    if (filter && item.verificationStatus !== filter) return false;
    const itemDept = adminDeptFor(item);
    if (dept && itemDept !== dept) return false;
    if (q) {
      const text = (item.id + " " + item.category + " " + item.borough + " " + itemDept + " " + item.citizenName).toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });
}

function showFeedback(message, tone = "is-success") {
  actionFeedback.hidden = false;
  actionFeedback.className = "notice-banner " + tone;
  actionFeedback.textContent = message;
}

function renderDetail(item) {
  if (!item) {
    detailPanel.innerHTML = "<p class=\"no-data\">Select a complaint row to inspect verification flags and assign an officer.</p>";
    return;
  }

  detailPanel.innerHTML = "";

  const head = document.createElement("div");
  head.className = "panel-head-row";
  const h3 = document.createElement("h3");
  h3.textContent = item.id + " · " + item.category;
  const badge = document.createElement("span");
  badge.className = "badge " + statusBadgeClass(item.verificationStatus);
  badge.textContent = item.verificationStatus;
  head.append(h3, badge);

  detailPanel.append(head);

  const appendNotice = (label, noteText) => {
    const box = document.createElement("div");
    box.className = "notice-banner is-warning";
    const wrap = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = label + " ";
    wrap.append(strong, noteText || "");
    box.append(wrap);
    detailPanel.append(box);
  };

  if (item.verificationStatus === "Possible Duplicate") {
    appendNotice("Possible Duplicate Warning:", item.backendFlagNote);
  } else if (item.verificationStatus === "Suspicious – Admin Review") {
    appendNotice("Suspicious – Admin Review:", item.backendFlagNote);
  } else if (item.verificationStatus === "Rejected After Verification") {
    appendNotice("Rejected After Verification:", item.backendFlagNote);
  }

  const grid = document.createElement("div");
  grid.className = "detail-grid";
  const pairs = [
    ["Citizen", item.citizenName],
    ["Zone / Area", item.borough],
    ["Location", item.location],
    ["Department", adminDeptFor(item)],
    ["Workflow Status", item.status],
    ["Assigned Officer", item.assignedOfficer || "Unassigned"],
    ["Submitted", item.submittedAt],
  ];
  if (Array.isArray(item.duplicateIds) && item.duplicateIds.length) {
    pairs.push(["Duplicate Candidates", item.duplicateIds.join(", ")]);
  }
  for (const [label, val] of pairs) {
    const d = document.createElement("div");
    d.className = "detail-item";
    const s = document.createElement("span");
    s.textContent = label;
    const st = document.createElement("strong");
    st.textContent = val;
    d.append(s, st);
    grid.append(d);
  }

  const desc = document.createElement("p");
  desc.className = "case-description";
  desc.textContent = item.description;

  detailPanel.append(grid, desc);

  if (Array.isArray(item.flags) && item.flags.length) {
    const flagWrap = document.createElement("div");
    flagWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;";
    for (const flag of item.flags) {
      const pill = document.createElement("span");
      pill.className = "badge badge-pending";
      pill.textContent = flag.replace(/_/g, " ");
      flagWrap.append(pill);
    }
    detailPanel.append(flagWrap);
  }

  if (item.photoUrl) {
    const img = document.createElement("img");
    img.src = item.photoUrl;
    img.alt = "Complaint attachment preview for " + item.id;
    img.className = "detail-photo";
    detailPanel.append(img);
  }

  const noteField = document.createElement("div");
  noteField.className = "form-field";
  noteField.style.marginTop = "12px";
  const noteLabel = document.createElement("label");
  noteLabel.setAttribute("for", "admin-reject-note");
  noteLabel.textContent = "Admin Review / Rejection Reason";
  const noteInput = document.createElement("input");
  noteInput.id = "admin-reject-note";
  noteInput.type = "text";
  noteInput.className = "field";
  noteInput.placeholder = "Required when rejecting (e.g., Duplicate report or insufficient evidence)";
  noteInput.value = item.adminNote && item.adminNote !== "Stored in SQLite via Flask API." ? item.adminNote : "";
  noteField.append(noteLabel, noteInput);

  const actionRow = document.createElement("div");
  actionRow.className = "header-actions";
  actionRow.style.marginTop = "10px";

  const approveBtn = document.createElement("button");
  approveBtn.type = "button";
  approveBtn.className = "btn btn-success";
  approveBtn.textContent = "Approve & Verify";
  approveBtn.addEventListener("click", async () => {
    const note = noteInput.value.trim() || "Approved by Admin desk";
    try {
      const {source} = await verifyAdminComplaint(item.id, {decision: "Verified", note});
      item.verificationStatus = "Verified";
      item.adminNote = note;
      item.backendFlagNote = source === "api" ? note : "Approved by Admin desk in frontend session.";
      if (item.status === "Rejected") item.status = "Pending";
      showFeedback("Marked " + item.id + " as Verified.");
      renderAll();
    } catch (error) {
      showFeedback("Failed to verify: " + error.message, "is-warning");
    }
  });

  const rejectBtn = document.createElement("button");
  rejectBtn.type = "button";
  rejectBtn.className = "btn btn-danger";
  rejectBtn.textContent = "Reject";
  rejectBtn.addEventListener("click", async () => {
    let reason = noteInput.value.trim();
    if (!reason) {
      const prompted = typeof window.prompt === "function" ? window.prompt("Enter rejection reason for " + item.id + ":") : "";
      reason = String(prompted || "").trim();
    }
    if (!reason) {
      noteInput.focus();
      showFeedback("Please enter a rejection reason before rejecting " + item.id + ".", "is-warning");
      return;
    }
    try {
      await verifyAdminComplaint(item.id, {decision: "Rejected After Verification", note: reason});
      item.verificationStatus = "Rejected After Verification";
      item.status = "Rejected";
      item.assignedOfficer = "";
      item.adminNote = reason;
      item.backendFlagNote = reason;
      showFeedback("Marked " + item.id + " as Rejected After Verification (" + reason + ").", "is-warning");
      renderAll();
    } catch (error) {
      showFeedback("Failed to reject: " + error.message, "is-warning");
    }
  });

  actionRow.append(approveBtn, rejectBtn);

  const assignBox = document.createElement("div");
  assignBox.className = "assign-bar";

  const officerSelect = document.createElement("select");
  officerSelect.setAttribute("aria-label", "Select officer to assign");
  officerSelect.add(new Option("Select field officer…", ""));
  for (const officer of DEMO_OFFICERS) {
    const opt = new Option(officer, officer);
    if (item.assignedOfficer === officer) opt.selected = true;
    officerSelect.add(opt);
  }

  const assignBtn = document.createElement("button");
  assignBtn.type = "button";
  assignBtn.className = "btn btn-primary";
  assignBtn.textContent = "Assign Officer";
  assignBtn.addEventListener("click", async () => {
    if (!officerSelect.value) {
      showFeedback("Choose an officer from the list before assigning.", "is-warning");
      return;
    }
    try {
      await assignAdminOfficer(item.id, {officer: officerSelect.value});
      item.assignedOfficer = officerSelect.value;
      if (item.verificationStatus !== "Rejected After Verification") {
        item.verificationStatus = "Verified";
        if (item.status === "Pending") item.status = "In Progress";
      }
      showFeedback("Assigned " + item.id + " to " + officerSelect.value + ".");
      renderAll();
    } catch (error) {
      showFeedback("Assignment failed: " + error.message, "is-warning");
    }
  });

  assignBox.append(officerSelect, assignBtn);
  detailPanel.append(noteField, actionRow, assignBox);
}

function renderTable() {
  const items = visibleItems();
  if (!items.some(i => i.id === selectedId)) {
    selectedId = items[0]?.id || "";
  }

  if (!items.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.className = "no-data";
    td.textContent = "No complaints match this verification filter.";
    tr.append(td);
    tableBody.replaceChildren(tr);
    renderDetail(null);
    return;
  }

  const rows = items.map(item => {
    const tr = document.createElement("tr");
    tr.className = "is-clickable" + (item.id === selectedId ? " is-selected-row" : "");

    const idTd = document.createElement("td");
    idTd.className = "mono";
    idTd.textContent = item.id;

    const catTd = document.createElement("td");
    catTd.textContent = item.category;

    const boroTd = document.createElement("td");
    boroTd.textContent = item.borough;

    const verTd = document.createElement("td");
    const verBadge = document.createElement("span");
    verBadge.className = "badge " + statusBadgeClass(item.verificationStatus);
    verBadge.textContent = item.verificationStatus;
    verTd.append(verBadge);

    const offTd = document.createElement("td");
    offTd.textContent = item.assignedOfficer ? item.assignedOfficer.split(" (")[0] : "Unassigned";

    const btnTd = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-outline btn-sm";
    btn.textContent = "Review";
    btn.addEventListener("click", event => {
      event.stopPropagation();
      selectedId = item.id;
      renderAll();
    });
    btnTd.append(btn);

    tr.addEventListener("click", () => {
      selectedId = item.id;
      renderAll();
    });
    tr.append(idTd, catTd, boroTd, verTd, offTd, btnTd);
    return tr;
  });

  tableBody.replaceChildren(...rows);
  renderDetail(queue.find(i => i.id === selectedId) || null);
}

function renderAll() {
  updateCounts();
  renderTable();
}

async function loadQueue() {
  try {
    const res = await fetchAdminQueue();
    queue = res.complaints || [];
    selectedId = queue[0]?.id || "";
  } catch (error) {
    showFeedback("Could not load admin queue: " + error.message, "is-warning");
  }
  renderAll();
}

filterSelect.addEventListener("change", renderTable);
if (deptFilterSelect) deptFilterSelect.addEventListener("change", renderTable);
searchInput.addEventListener("input", renderTable);

loadQueue();
