import {DEMO_COMPLAINTS, getSessionSubmissions, statusBadgeClass} from "./demo-data.js";
import {trackComplaintById} from "./api.js";

const byId = id => document.getElementById(id);

const searchForm = byId("track-search-form");
const idInput = byId("track-id-input");
const quickList = byId("quick-demo-ids");
const resultPanel = byId("tracking-result");

function allRecords() {
  return [...getSessionSubmissions(), ...DEMO_COMPLAINTS];
}

function renderTimeline(record) {
  const ul = document.createElement("ul");
  ul.className = "timeline";

  const status = record.status;
  const isRejected = status === "Rejected";

  const steps = isRejected
    ? [
        {key: "Pending", title: "Pending Review", state: "is-done", note: record.timeline?.[0]?.note || "Complaint submitted."},
        {key: "Rejected", title: "Rejected", state: "is-rejected", note: record.timeline?.[1]?.note || "Rejected After Verification."},
      ]
    : [
        {
          key: "Pending",
          title: "1. Pending",
          state: status === "Pending" ? "is-current" : "is-done",
          note: record.timeline?.[0]?.note || "Complaint submitted and logged.",
        },
        {
          key: "In Progress",
          title: "2. In Progress",
          state: status === "In Progress" ? "is-current" : (status === "Resolved" ? "is-done" : ""),
          note: record.timeline?.[1]?.note || "Verification & field unit dispatch.",
        },
        {
          key: "Resolved",
          title: "3. Resolved",
          state: status === "Resolved" ? "is-done" : "",
          note: record.timeline?.[2]?.note || "Resolution confirmed by assigned unit.",
        },
      ];

  for (const s of steps) {
    const li = document.createElement("li");
    li.className = "timeline-step " + s.state;
    const dot = document.createElement("span");
    dot.className = "timeline-dot";
    dot.setAttribute("aria-hidden", "true");
    const h4 = document.createElement("h4");
    h4.textContent = s.title;
    const p = document.createElement("p");
    p.textContent = s.note;
    li.append(dot, h4, p);
    ul.append(li);
  }
  return ul;
}

function renderRecord(record) {
  if (!record) {
    resultPanel.innerHTML =
      "<div class=\"notice-banner is-warning\"><div><strong>Demo Record Not Found:</strong> No demo complaint matched that ID. Try one of the sample IDs above (e.g., <span class=\"mono\">DEMO-311-1042</span>).</div></div>";
    return;
  }

  resultPanel.innerHTML = "";

  const header = document.createElement("div");
  header.className = "panel-head-row";
  const left = document.createElement("div");
  const title = document.createElement("h2");
  title.textContent = record.id + " · " + record.category;
  const sub = document.createElement("p");
  sub.className = "section-sub";
  sub.textContent = "Submitted " + record.submittedAt + " · Clearly labeled frontend demo record";
  left.append(title, sub);

  const badges = document.createElement("div");
  badges.className = "header-actions";
  const statusBadge = document.createElement("span");
  statusBadge.className = "badge " + statusBadgeClass(record.status);
  statusBadge.textContent = "Status: " + record.status;

  const verBadge = document.createElement("span");
  verBadge.className = "badge " + statusBadgeClass(record.verificationStatus);
  verBadge.textContent = record.verificationStatus;
  badges.append(statusBadge, verBadge);
  header.append(left, badges);

  const split = document.createElement("div");
  split.className = "split-layout";

  const detailsCard = document.createElement("div");
  detailsCard.className = "case-card";

  const grid = document.createElement("div");
  grid.className = "detail-grid";
  const fields = [
    ["Citizen Name", record.citizenName],
    ["Borough", record.borough],
    ["Location", record.location],
    ["Assigned Unit / Officer", record.assignedOfficer || record.agency || "Pending assignment"],
    ["GPS Coordinates", record.coords ? record.coords.lat + ", " + record.coords.lng : "Not supplied"],
    ["Sample Verification Note", record.backendFlagNote],
  ];

  for (const [k, v] of fields) {
    const item = document.createElement("div");
    item.className = "detail-item";
    const sp = document.createElement("span");
    sp.textContent = k;
    const st = document.createElement("strong");
    st.textContent = v;
    item.append(sp, st);
    grid.append(item);
  }

  const descBox = document.createElement("div");
  descBox.className = "detail-item";
  const descLabel = document.createElement("span");
  descLabel.textContent = "Description";
  const descText = document.createElement("strong");
  descText.textContent = record.description;
  descBox.append(descLabel, descText);

  detailsCard.append(grid, descBox);

  const timelineCard = document.createElement("div");
  timelineCard.className = "case-card";
  const tlTitle = document.createElement("h3");
  tlTitle.className = "section-subhead";
  tlTitle.textContent = "Status Timeline";
  timelineCard.append(tlTitle, renderTimeline(record));

  split.append(detailsCard, timelineCard);
  resultPanel.append(header, split);
}

function renderQuickIds() {
  const records = allRecords();
  const chips = records.map(item => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-outline btn-sm";
    btn.textContent = item.id + " (" + item.status + ")";
    btn.addEventListener("click", () => {
      idInput.value = item.id;
      renderRecord(item);
    });
    return btn;
  });
  quickList.replaceChildren(...chips);
}

async function lookupAndRender(id) {
  if (!id) {
    renderRecord(null);
    return;
  }
  try {
    const {record} = await trackComplaintById(id);
    renderRecord(record);
  } catch (error) {
    resultPanel.innerHTML =
      "<div class=\"notice-banner is-warning\"><div><strong>Lookup Error:</strong> " +
      (error.message || "Unable to fetch complaint status.") + "</div></div>";
  }
}

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  lookupAndRender(idInput.value.trim());
});

renderQuickIds();

const params = new URLSearchParams(window.location.search);
const initialId = params.get("id") || allRecords()[0]?.id || "";
if (initialId) {
  idInput.value = initialId;
  lookupAndRender(initialId);
}
