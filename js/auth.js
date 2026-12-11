import {statusBadgeClass} from "./demo-data.js";
import {
  fetchMyComplaints,
  fetchUserProfile,
  loginUser,
  resendOtpCode,
  saveUserProfile,
  setAuthToken,
  signupUser,
  verifyOtpCode,
} from "./api.js";

const byId = id => document.getElementById(id);

const DEFAULT_DEMO_USER = {
  name: "Priya Nair",
  email: "priya.nair@example.org",
  mobile: "+1 (718) 555-0148",
  borough: "BROOKLYN",
  verified: true,
  signedIn: true,
};

function getDemoUser() {
  try {
    const raw = sessionStorage.getItem("demo_311_user");
    return raw ? {...DEFAULT_DEMO_USER, ...JSON.parse(raw)} : {...DEFAULT_DEMO_USER};
  } catch {
    return {...DEFAULT_DEMO_USER};
  }
}

function saveDemoUser(user) {
  try {
    sessionStorage.setItem("demo_311_user", JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

function wirePasswordToggles() {
  for (const btn of document.querySelectorAll("[data-toggle-password]")) {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.togglePassword;
      const input = byId(targetId);
      if (!input) return;
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      btn.textContent = showing ? "Show" : "Hide";
      btn.setAttribute("aria-pressed", String(!showing));
    });
  }
}

function setError(input, errId, msg) {
  const err = byId(errId);
  if (err) err.textContent = msg;
  if (input) input.classList.toggle("is-invalid", Boolean(msg));
}

// 1. Login Page
function initLogin() {
  const form = byId("login-form");
  if (!form) return;

  const email = byId("login-email");
  const password = byId("login-password");
  const statusBox = byId("login-status");
  const forgotLink = byId("forgot-link");
  const forgotBox = byId("forgot-box");

  if (forgotLink && forgotBox) {
    forgotLink.addEventListener("click", event => {
      event.preventDefault();
      forgotBox.hidden = !forgotBox.hidden;
    });
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    setError(email, "err-login-email", "");
    setError(password, "err-login-password", "");

    let ok = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      setError(email, "err-login-email", "Enter a valid email address.");
      ok = false;
    }
    if (password.value.length < 6) {
      setError(password, "err-login-password", "Password must be at least 6 characters.");
      ok = false;
    }
    if (!ok) return;

    try {
      const {source, data} = await loginUser({
        email: email.value.trim(),
        password: password.value,
      });

      const current = getDemoUser();
      saveDemoUser({
        ...current,
        ...(data?.user || {}),
        email: email.value.trim(),
        signedIn: true,
      });

      statusBox.hidden = false;
      statusBox.className = "notice-banner is-success";
      const wrap = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = source === "api" ? "Signed In: " : "Demo Login Successful: ";
      const emailSpan = document.createElement("span");
      emailSpan.className = "mono";
      emailSpan.textContent = email.value.trim();
      const link = document.createElement("a");
      link.href = "profile.html";
      link.textContent = "Open Profile";
      wrap.append(
        strong,
        source === "api" ? "Authenticated via backend API as " : "Signed in as ",
        emailSpan,
        source === "api" ? ". " : " (session demo only). ",
        link,
      );
      statusBox.replaceChildren(wrap);
    } catch (error) {
      statusBox.hidden = false;
      statusBox.className = "notice-banner is-warning";
      statusBox.textContent = "Sign in failed: " + (error.message || "Invalid credentials or API unavailable.");
    }
  });
}

// 2. Signup Page
function initSignup() {
  const form = byId("signup-form");
  if (!form) return;

  const fullName = byId("signup-name");
  const email = byId("signup-email");
  const mobile = byId("signup-mobile");
  const password = byId("signup-password");
  const confirm = byId("signup-confirm");
  const strengthBar = byId("strength-bar");
  const strengthText = byId("strength-text");

  if (password && strengthBar && strengthText) {
    password.addEventListener("input", () => {
      const val = password.value;
      let score = 0;
      if (val.length >= 8) score++;
      if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
      if (/\d/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;
      const labels = ["Enter password", "Weak", "Fair", "Good", "Strong"];
      const colors = ["#e2e8f0", "#dc2626", "#d97706", "#2563eb", "#16a34a"];
      strengthBar.style.width = (score * 25) + "%";
      strengthBar.style.backgroundColor = colors[score];
      strengthText.textContent = "Password strength: " + labels[score];
    });
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    setError(fullName, "err-signup-name", "");
    setError(email, "err-signup-email", "");
    setError(mobile, "err-signup-mobile", "");
    setError(password, "err-signup-password", "");
    setError(confirm, "err-signup-confirm", "");

    let ok = true;
    if (fullName.value.trim().length < 2) {
      setError(fullName, "err-signup-name", "Please enter your full name.");
      ok = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      setError(email, "err-signup-email", "Please enter a valid email address.");
      ok = false;
    }
    const digits = mobile.value.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      setError(mobile, "err-signup-mobile", "Enter a valid 10–15 digit mobile number.");
      ok = false;
    }
    if (password.value.length < 8) {
      setError(password, "err-signup-password", "Password must be at least 8 characters.");
      ok = false;
    }
    if (confirm.value !== password.value) {
      setError(confirm, "err-signup-confirm", "Passwords do not match.");
      ok = false;
    }
    if (!ok) return;

    try {
      await signupUser({
        fullName: fullName.value.trim(),
        email: email.value.trim(),
        mobile: mobile.value.trim(),
        password: password.value,
      });
      saveDemoUser({
        name: fullName.value.trim(),
        email: email.value.trim(),
        mobile: mobile.value.trim(),
        borough: "BROOKLYN",
        verified: false,
        signedIn: true,
      });
      window.location.href = "verify-otp.html";
    } catch (error) {
      setError(email, "err-signup-email", error.message || "Registration failed.");
    }
  });
}

// 3. OTP Verification Page
function initOtp() {
  const form = byId("otp-form");
  if (!form) return;

  const digits = [...document.querySelectorAll(".otp-digit")];
  const resendBtn = byId("resend-otp-btn");
  const countdownEl = byId("otp-countdown");
  const destinationEl = byId("otp-destination");
  const statusEl = byId("otp-status");
  const changeToggleBtn = byId("change-contact-btn");
  const changePanel = byId("change-contact-panel");
  const changeInput = byId("new-contact-input");
  const changeSaveBtn = byId("save-contact-btn");

  const user = getDemoUser();
  if (destinationEl) {
    destinationEl.textContent = user.email + " / " + user.mobile;
  }

  let timerId = null;
  let secondsLeft = 30;

  function startCountdown() {
    clearInterval(timerId);
    secondsLeft = 30;
    resendBtn.disabled = true;
    countdownEl.textContent = "Resend available in " + secondsLeft + "s";
    timerId = setInterval(() => {
      secondsLeft--;
      if (secondsLeft <= 0) {
        clearInterval(timerId);
        resendBtn.disabled = false;
        countdownEl.textContent = "You can request a new demo OTP";
      } else {
        countdownEl.textContent = "Resend available in " + secondsLeft + "s";
      }
    }, 1000);
  }

  digits.forEach((input, idx) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(0, 1);
      if (input.value && idx < digits.length - 1) {
        digits[idx + 1].focus();
      }
    });

    input.addEventListener("keydown", event => {
      if (event.key === "Backspace" && !input.value && idx > 0) {
        digits[idx - 1].focus();
      }
    });

    input.addEventListener("paste", event => {
      const text = (event.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
      if (!text) return;
      event.preventDefault();
      text.split("").forEach((ch, i) => {
        if (digits[i]) digits[i].value = ch;
      });
      const focusIdx = Math.min(text.length, digits.length - 1);
      digits[focusIdx].focus();
    });
  });

  resendBtn.addEventListener("click", async () => {
    try {
      const {source} = await resendOtpCode({contact: getDemoUser().email});
      statusEl.hidden = false;
      statusEl.className = "notice-banner";
      statusEl.innerHTML = source === "api"
        ? "<div><strong>OTP Sent:</strong> A new verification code was requested from the backend.</div>"
        : "<div><strong>Demo OTP Refreshed:</strong> No real SMS or email was sent. Enter any 6 digits (e.g., <span class=\"mono\">123456</span>) to test verification.</div>";
      startCountdown();
    } catch (error) {
      statusEl.hidden = false;
      statusEl.className = "notice-banner is-warning";
      statusEl.textContent = "Resend failed: " + (error.message || "Unable to reach OTP service.");
    }
  });

  if (changeToggleBtn && changePanel) {
    changeToggleBtn.addEventListener("click", () => {
      changePanel.hidden = !changePanel.hidden;
      if (!changePanel.hidden && changeInput) {
        changeInput.value = getDemoUser().email;
        changeInput.focus();
      }
    });
  }

  if (changeSaveBtn && changeInput) {
    changeSaveBtn.addEventListener("click", () => {
      const nextVal = changeInput.value.trim();
      if (nextVal.length < 5) return;
      const updated = getDemoUser();
      if (nextVal.includes("@")) updated.email = nextVal;
      else updated.mobile = nextVal;
      saveDemoUser(updated);
      destinationEl.textContent = updated.email + " / " + updated.mobile;
      changePanel.hidden = true;
      statusEl.hidden = false;
      statusEl.className = "notice-banner";
      statusEl.textContent = "Updated demo contact target to " + nextVal + " (no real message sent).";
    });
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const code = digits.map(d => d.value).join("");
    setError(null, "err-otp", "");
    if (code.length !== 6) {
      setError(null, "err-otp", "Please enter all 6 digits of the verification code.");
      return;
    }

    try {
      const current = getDemoUser();
      const {source} = await verifyOtpCode({contact: current.email, code});
      current.verified = true;
      current.signedIn = true;
      saveDemoUser(current);

      statusEl.hidden = false;
      statusEl.className = "notice-banner is-success";
      const wrap = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = source === "api" ? "Account Verified: " : "Verification Simulated: ";
      const link = document.createElement("a");
      link.href = "profile.html";
      link.textContent = "Continue to User Profile";
      if (source === "api") {
        wrap.append(strong, "OTP confirmed by backend API. ", link);
      } else {
        const codeSpan = document.createElement("span");
        codeSpan.className = "mono";
        codeSpan.textContent = code;
        wrap.append(strong, "Demo code ", codeSpan, " accepted on frontend. ", link);
      }
      statusEl.replaceChildren(wrap);
    } catch (error) {
      setError(null, "err-otp", error.message || "Invalid or expired OTP code.");
    }
  });

  startCountdown();
}

// 4. Profile Page
function initProfile() {
  const profileSection = byId("profile-view");
  if (!profileSection) return;

  const user = getDemoUser();
  const avatarEl = byId("profile-avatar");
  const nameEl = byId("profile-name");
  const emailEl = byId("profile-email");
  const mobileEl = byId("profile-mobile");
  const boroughEl = byId("profile-borough");
  const badgeEl = byId("profile-verified-badge");
  const statusBanner = byId("profile-status-banner");

  const editBtn = byId("edit-profile-btn");
  const editForm = byId("profile-edit-form");
  const cancelEditBtn = byId("cancel-edit-btn");
  const editName = byId("edit-name");
  const editEmail = byId("edit-email");
  const editMobile = byId("edit-mobile");
  const editBorough = byId("edit-borough");
  const logoutBtn = byId("logout-btn");
  const myComplaintsBody = byId("my-complaints-body");

  function renderUser() {
    const current = getDemoUser();
    const initials = current.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0].toUpperCase())
      .join("") || "31";
    avatarEl.textContent = initials;
    nameEl.textContent = current.name;
    emailEl.textContent = current.email;
    mobileEl.textContent = current.mobile;
    boroughEl.textContent = current.borough;
    badgeEl.textContent = current.verified ? "Verified (Demo)" : "Unverified (Demo)";
    badgeEl.className = "badge " + (current.verified ? "badge-verified" : "badge-open");
  }

  async function renderMyComplaints() {
    let combined = [];
    try {
      const res = await fetchMyComplaints(getDemoUser().email);
      combined = res.complaints || [];
    } catch (error) {
      statusBanner.hidden = false;
      statusBanner.className = "notice-banner is-warning";
      statusBanner.textContent = "Could not load complaints from API: " + error.message;
    }
    const rows = combined.map(item => {
      const tr = document.createElement("tr");
      tr.innerHTML = "";

      const idTd = document.createElement("td");
      idTd.className = "mono";
      idTd.textContent = item.id;

      const catTd = document.createElement("td");
      catTd.textContent = item.category;

      const dateTd = document.createElement("td");
      dateTd.textContent = item.submittedAt;

      const statusTd = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "badge " + statusBadgeClass(item.status);
      badge.textContent = item.status;
      statusTd.append(badge);

      const actionTd = document.createElement("td");
      const link = document.createElement("a");
      link.className = "btn btn-outline btn-sm";
      link.href = "tracking.html?id=" + encodeURIComponent(item.id);
      link.textContent = "Track";
      actionTd.append(link);

      tr.append(idTd, catTd, dateTd, statusTd, actionTd);
      return tr;
    });
    myComplaintsBody.replaceChildren(...rows);
  }

  editBtn.addEventListener("click", () => {
    const current = getDemoUser();
    editName.value = current.name;
    editEmail.value = current.email;
    editMobile.value = current.mobile;
    if ([...editBorough.options].some(o => o.value === current.borough)) {
      editBorough.value = current.borough;
    }
    editForm.hidden = false;
  });

  cancelEditBtn.addEventListener("click", () => {
    editForm.hidden = true;
  });

  editForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (editName.value.trim().length < 2 || !editEmail.value.includes("@")) return;
    const patch = {
      name: editName.value.trim(),
      email: editEmail.value.trim(),
      mobile: editMobile.value.trim() || getDemoUser().mobile,
      borough: editBorough.value,
    };
    try {
      const {source, profile} = await saveUserProfile(patch);
      saveDemoUser({...getDemoUser(), ...(profile || patch)});
      editForm.hidden = true;
      renderUser();
      statusBanner.hidden = false;
      statusBanner.className = "notice-banner is-success";
      statusBanner.textContent = source === "api"
        ? "Profile saved via backend API."
        : "Profile updated in browser session (demo only).";
    } catch (error) {
      statusBanner.hidden = false;
      statusBanner.className = "notice-banner is-warning";
      statusBanner.textContent = "Profile update failed: " + error.message;
    }
  });

  logoutBtn.addEventListener("click", () => {
    setAuthToken("");
    const current = getDemoUser();
    saveDemoUser({...current, signedIn: false});
    renderUser();
    statusBanner.hidden = false;
    statusBanner.className = "notice-banner is-warning";
    const wrap = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = "Signed Out: ";
    const link = document.createElement("a");
    link.href = "login.html";
    link.textContent = "Sign in again";
    wrap.append(strong, "Session cleared locally. ", link);
    statusBanner.replaceChildren(wrap);
  });

  if (!user.signedIn) {
    statusBanner.hidden = false;
    statusBanner.className = "notice-banner is-warning";
    statusBanner.innerHTML =
      "<div><strong>Signed Out State:</strong> You are viewing the citizen profile while signed out. <a href=\"login.html\">Sign in</a></div>";
  }

  fetchUserProfile().then(({profile}) => {
    if (profile) saveDemoUser({...getDemoUser(), ...profile});
    renderUser();
  }).catch(() => renderUser());
  renderMyComplaints();
}

wirePasswordToggles();
initLogin();
initSignup();
initOtp();
initProfile();
