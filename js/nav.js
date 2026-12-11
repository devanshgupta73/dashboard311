// Shared AppShell behavior: theme toggle, mobile sidebar drawer, live topbar clock, and Ctrl+K quick search

function applySavedTheme() {
  let theme = "dark";
  try {
    const saved = localStorage.getItem("city311_theme");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch {
    // Ignore storage restriction
  }
  document.documentElement.dataset.theme = theme;
  return theme;
}

function updateThemeButton(btn, theme) {
  if (!btn) return;
  const isDark = theme === "dark";
  btn.setAttribute("aria-pressed", String(!isDark));
  btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  const label = btn.querySelector("[data-theme-label]");
  if (label) label.textContent = isDark ? "Light" : "Dark";
  const sun = btn.querySelector("[data-icon-sun]");
  const moon = btn.querySelector("[data-icon-moon]");
  if (sun) sun.style.display = isDark ? "block" : "none";
  if (moon) moon.style.display = isDark ? "none" : "block";
}

function initThemeToggle() {
  const initial = applySavedTheme();
  const btn = document.querySelector("[data-theme-toggle]");
  updateThemeButton(btn, initial);
  if (!btn) return;
  btn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    updateThemeButton(btn, next);
    try {
      localStorage.setItem("city311_theme", next);
    } catch {
      // Ignore storage restriction
    }
  });
}

function initSidebarDrawer() {
  const toggleBtn = document.querySelector("[data-nav-toggle]");
  const closeBtn = document.querySelector("[data-nav-close]");
  const backdrop = document.querySelector("[data-nav-backdrop]");

  const setOpen = open => {
    document.body.classList.toggle("nav-open", open);
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(open));
  };

  if (toggleBtn) toggleBtn.addEventListener("click", () => setOpen(!document.body.classList.contains("nav-open")));
  if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
  if (backdrop) backdrop.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && document.body.classList.contains("nav-open")) setOpen(false);
  });
}

function initClock() {
  const dateEl = document.getElementById("topbar-date-text");
  const timeEl = document.getElementById("topbar-time-text");
  if (!dateEl || !timeEl) return;

  const update = () => {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric"});
    timeEl.textContent = now.toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit"});
  };
  update();
  setInterval(update, 30000);
}

function initQuickSearch() {
  const input = document.getElementById("topbar-search");
  const dropdown = document.getElementById("topbar-search-dropdown");
  if (!input || !dropdown) return;

  const inPagesDir = window.location.pathname.includes("/pages/");
  const prefix = inPagesDir ? "" : "pages/";
  const homeHref = inPagesDir ? "../index.html" : "index.html";

  const pages = [
    {label: "Dashboard", hint: "Analytics & morning operations", href: homeHref},
    {label: "Complaints", hint: "Submit a service request", href: prefix + "complaints.html"},
    {label: "Tracking", hint: "Track complaint status", href: prefix + "tracking.html"},
    {label: "Admin Portal", hint: "Verify & dispatch queue", href: prefix + "admin.html"},
    {label: "Officer Portal", hint: "Field officer assignments", href: prefix + "officer.html"},
    {label: "Profile", hint: "Account & complaint history", href: prefix + "profile.html"},
  ];

  const renderSuggestions = () => {
    const q = input.value.trim();
    const qLow = q.toLowerCase();
    const matches = pages.filter(p => !qLow || p.label.toLowerCase().includes(qLow) || p.hint.toLowerCase().includes(qLow));
    const list = matches.slice(0, 5);
    if (q.length >= 3) {
      list.unshift({
        label: `Track “${q}”`,
        hint: "Complaint reference lookup",
        href: prefix + "tracking.html?id=" + encodeURIComponent(q),
      });
    }

    if (!list.length) {
      dropdown.hidden = true;
      return;
    }

    dropdown.replaceChildren(
      ...list.map(item => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        const titleSpan = document.createElement("span");
        titleSpan.className = "search-dropdown-title";
        titleSpan.textContent = item.label;
        const hintSpan = document.createElement("span");
        hintSpan.className = "search-dropdown-hint";
        hintSpan.textContent = item.hint;
        const wrap = document.createElement("span");
        wrap.append(titleSpan, hintSpan);
        btn.append(wrap);
        btn.addEventListener("mousedown", e => {
          e.preventDefault();
          window.location.href = item.href;
        });
        li.append(btn);
        return li;
      }),
    );
    dropdown.hidden = false;
  };

  input.addEventListener("focus", renderSuggestions);
  input.addEventListener("input", renderSuggestions);
  input.addEventListener("keydown", e => {
    if (e.key === "Escape") dropdown.hidden = true;
    if (e.key === "Enter") {
      const firstBtn = dropdown.querySelector("button");
      if (firstBtn) firstBtn.dispatchEvent(new MouseEvent("mousedown", {bubbles: true}));
    }
  });

  document.addEventListener("mousedown", e => {
    if (!input.contains(e.target) && !dropdown.contains(e.target)) dropdown.hidden = true;
  });

  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      input.focus();
      renderSuggestions();
    }
  });
}

initThemeToggle();
initSidebarDrawer();
initClock();
initQuickSearch();
