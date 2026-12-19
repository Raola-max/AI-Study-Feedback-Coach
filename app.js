const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const REPORT_KEY = "aisfc_latest_report";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

(function initAuth() {
  const authGroup = document.querySelector(".auth-button-group");
  if (!authGroup) return;

  let currentUser = null;

  function renderAuthControls() {
    if (currentUser) {
      authGroup.innerHTML = `
        <span class="nav-user" title="${escapeHtml(currentUser.email)}">${escapeHtml(currentUser.name)}</span>
        <button type="button" class="btn-nav-signin" id="signOutBtn">Sign Out</button>
      `;
      document.getElementById("signOutBtn")?.addEventListener("click", async () => {
        await fetch("/api/auth/signout", { method: "POST" }).catch(() => {});
        currentUser = null;
        renderAuthControls();
      });
      return;
    }

    authGroup.innerHTML = `
      <button type="button" class="btn-nav-signin" data-auth="signin">Sign In</button>
      <button type="button" class="btn-nav-signup" data-auth="signup">Sign Up</button>
    `;
    authGroup.querySelectorAll("[data-auth]").forEach((btn) => {
      btn.addEventListener("click", () => openAuthModal(btn.dataset.auth));
    });
  }

  function openAuthModal(initialMode = "signin") {
    let mode = initialMode === "signup" ? "signup" : "signin";
    document.getElementById("authModal")?.remove();

    const modal = document.createElement("div");
    modal.id = "authModal";
    modal.className = "auth-modal-backdrop";

    const draw = () => {
      const isSignup = mode === "signup";
      modal.innerHTML = `
        <div class="auth-modal" role="dialog" aria-modal="true" aria-label="${isSignup ? "Sign Up" : "Sign In"}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <h2 style="margin:0;">${isSignup ? "Create Account" : "Sign In"}</h2>
            <button type="button" class="btn-link" id="closeAuthModal">Close</button>
          </div>
          <div id="authError" class="status-banner hidden" role="alert"></div>
          <form id="authForm">
            ${
              isSignup
                ? `
              <label for="authName">Full Name</label>
              <input id="authName" name="name" type="text" required autocomplete="name" placeholder="e.g. Amina Bello" />
              <label for="authRole">Account Type</label>
              <select id="authRole" name="role">
                <option value="student">Student (₦1,000/mo tier)</option>
                <option value="parent">Parent (₦2,500/mo tier)</option>
                <option value="school">School / Teacher (₦30,000/term tier)</option>
              </select>
            `
                : ""
            }
            <label for="authEmail">Email</label>
            <input id="authEmail" name="email" type="email" required autocomplete="email" placeholder="you@example.com" />
            <label for="authPassword">Password</label>
            <input id="authPassword" name="password" type="password" required minlength="8" autocomplete="${isSignup ? "new-password" : "current-password"}" />
            <div class="submit-row">
              <button type="submit" class="btn btn-primary" id="authSubmitBtn">
                ${isSignup ? "Create Account" : "Sign In"}
              </button>
              <button type="button" class="btn-link" id="switchAuthMode">
                ${isSignup ? "Already have an account? Sign In" : "Need an account? Sign Up"}
              </button>
            </div>
          </form>
        </div>
      `;

      modal.querySelector("#closeAuthModal")?.addEventListener("click", () => modal.remove());
      modal.querySelector("#switchAuthMode")?.addEventListener("click", () => {
        mode = isSignup ? "signin" : "signup";
        draw();
      });

      modal.querySelector("#authForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errEl = modal.querySelector("#authError");
        const submitBtn = modal.querySelector("#authSubmitBtn");
        errEl.classList.add("hidden");
        submitBtn.disabled = true;

        const payload = {
          email: modal.querySelector("#authEmail").value.trim(),
          password: modal.querySelector("#authPassword").value,
        };
        if (isSignup) {
          payload.name = modal.querySelector("#authName").value.trim();
          payload.role = modal.querySelector("#authRole").value;
        }

        try {
          const res = await fetch(`/api/auth/${isSignup ? "signup" : "signin"}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || "Authentication failed.");

          currentUser = data.user;
          renderAuthControls();
          modal.remove();
        } catch (err) {
          errEl.textContent = err.message;
          errEl.classList.remove("hidden");
        } finally {
          submitBtn.disabled = false;
        }
      });
    };

    draw();
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.remove();
    });
    document.body.appendChild(modal);
  }

  renderAuthControls();
  fetch("/api/auth/me")
    .then((r) => (r.ok ? r.json() : { user: null }))
    .then((data) => {
      if (data?.user) {
        currentUser = data.user;
        renderAuthControls();
      }
    })
    .catch(() => {});
})();

/* ---------- Page 2: Analyze Script ---------- */
(function initAnalyzePage() {
  const form = document.getElementById("analyzeForm");
  if (!form) return;

  let activeTab = "text";
  let imageBase64 = null;
  let imageMimeType = null;

  const statusBanner = document.getElementById("statusBanner");
  const submitBtn = document.getElementById("submitBtn");
  const retryBtn = document.getElementById("retryBtn");
  const loadingNote = document.getElementById("loadingNote");
  const photoInput = document.getElementById("scriptPhoto");
  const previewWrap = document.getElementById("photoPreviewWrap");
  const previewImg = document.getElementById("photoPreviewImg");
  const photoMetaText = document.getElementById("photoMetaText");

  const showStatus = (msg) => {
    statusBanner.textContent = msg;
    statusBanner.classList.remove("hidden");
  };
  const clearStatus = () => {
    statusBanner.classList.add("hidden");
    statusBanner.textContent = "";
    retryBtn.classList.add("hidden");
  };

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      document.getElementById("tabText").classList.toggle("hidden", activeTab !== "text");
      document.getElementById("tabPhoto").classList.toggle("hidden", activeTab !== "photo");
      clearStatus();
    });
  });

  photoInput?.addEventListener("change", (e) => {
    clearStatus();
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      showStatus("Unsupported image format. Please upload a JPEG, PNG, or WebP photo.");
      photoInput.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      showStatus("Photo is larger than 5 MB. Please crop or compress it and try again.");
      photoInput.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      imageMimeType = file.type;
      imageBase64 = result.split(",")[1] || "";
      previewImg.src = result;
      photoMetaText.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB) • Ready`;
      previewWrap.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("removePhotoBtn")?.addEventListener("click", () => {
    imageBase64 = null;
    imageMimeType = null;
    photoInput.value = "";
    previewWrap.classList.add("hidden");
  });

  document.getElementById("clearFormBtn")?.addEventListener("click", () => {
    form.reset();
    imageBase64 = null;
    imageMimeType = null;
    previewWrap.classList.add("hidden");
    clearStatus();
  });

  async function runSubmission() {
    clearStatus();
    const level = document.getElementById("level").value;
    const subject = document.getElementById("subject").value.trim();
    const score = Number(document.getElementById("score").value);
    const targetScore = Number(document.getElementById("targetScore").value);
    const scriptText = document.getElementById("scriptText").value.trim();

    if (!subject) return showStatus("Please enter a subject or course name.");
    if (Number.isNaN(score) || score < 0 || score > 100) {
      return showStatus("Current score must be between 0 and 100.");
    }
    if (Number.isNaN(targetScore) || targetScore < 1 || targetScore > 100) {
      return showStatus("Target score must be between 1 and 100.");
    }
    if (activeTab === "text" && scriptText.length < 20) {
      return showStatus("Please paste at least 20 characters of your exam questions and answers.");
    }
    if (activeTab === "photo" && !imageBase64) {
      return showStatus("Please upload a clear photo of your marked script first.");
    }

    submitBtn.disabled = true;
    loadingNote.classList.remove("hidden");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level,
          subject,
          score,
          targetScore,
          scriptText: activeTab === "text" ? scriptText : "",
          imageBase64: activeTab === "photo" ? imageBase64 : null,
          imageMimeType: activeTab === "photo" ? imageMimeType : null,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Service unavailable (${response.status}).`);
      }

      sessionStorage.setItem(
        REPORT_KEY,
        JSON.stringify({ meta: { level, subject, score, targetScore }, data })
      );
      window.location.href = "report.html";
    } catch (err) {
      showStatus(
        `${err.message || "High demand right now."} Your script wasn't graded—your draft is still here, so please retry.`
      );
      retryBtn.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      loadingNote.classList.add("hidden");
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    runSubmission();
  });
  retryBtn.addEventListener("click", runSubmission);
})();

/* ---------- Page 3: Diagnostic Report ---------- */
(function initReportPage() {
  const reportContent = document.getElementById("reportContent");
  const noReportState = document.getElementById("noReportState");
  if (!reportContent || !noReportState) return;

  const raw = sessionStorage.getItem(REPORT_KEY);
  if (!raw) {
    noReportState.classList.remove("hidden");
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    noReportState.classList.remove("hidden");
    return;
  }

  const { meta = {}, data = {} } = parsed;
  reportContent.classList.remove("hidden");

  document.getElementById("reportMetaBadge").textContent = `${meta.level || ""} • ${meta.subject || ""}`;
  document.getElementById("reportScorePill").textContent = `${meta.score ?? 0}/100 → Target ${meta.targetScore ?? 75}/100`;
  document.getElementById("reportEncouragement").textContent = data.overallEncouragement || "";

  const errors = Array.isArray(data.errors) ? data.errors : [];
  document.getElementById("errorsList").innerHTML = errors.length
    ? errors
        .map(
          (e) => `<p><span class="error-tag">${escapeHtml(e.category)}</span> <strong>${escapeHtml(e.question)}:</strong> ${escapeHtml(e.explanation)}</p>`
        )
        .join("")
    : '<p class="muted-note">No error items were returned for this run.</p>';

  const topics = Array.isArray(data.topics) ? data.topics : [];
  document.getElementById("topicsList").innerHTML = topics.length
    ? topics
        .map(
          (t) => `
          <div style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;font-size:0.9rem;">
              <span><strong>${escapeHtml(t.topic)}</strong> (${escapeHtml(t.questions)})</span>
              <span>${Number(t.scorePercent) || 0}%</span>
            </div>
            <div class="topic-bar-bg"><div class="topic-bar-fill" style="width:${Math.min(100, Math.max(0, Number(t.scorePercent) || 0))}%"></div></div>
          </div>`
        )
        .join("")
    : '<p class="muted-note">No topic breakdown was returned.</p>';

  const feedback = Array.isArray(data.feedback) ? data.feedback : [];
  document.getElementById("feedbackList").innerHTML = feedback.length
    ? feedback.map((f) => `<p><strong>${escapeHtml(f.point)}:</strong> ${escapeHtml(f.message)}</p>`).join("")
    : '<p class="muted-note">No coaching tips were returned.</p>';

  const plan = Array.isArray(data.studyPlan) ? data.studyPlan : [];
  document.getElementById("studyPlanList").innerHTML = plan.length
    ? plan
        .map(
          (d) => `<p><span class="pill">Day ${escapeHtml(d.day)}</span> <strong>${escapeHtml(d.focusTopic)}:</strong> ${escapeHtml(d.task)}</p>`
        )
        .join("")
    : '<p class="muted-note">No 7-day plan was returned.</p>';

  const practice = Array.isArray(data.practiceQuestions) ? data.practiceQuestions : [];
  document.getElementById("practiceQuestionsList").innerHTML = practice.length
    ? practice
        .map(
          (item, idx) => `
          <article class="practice-card">
            <div class="practice-meta">
              <span class="pill">${escapeHtml(item.topic || "General")}</span>
              <span class="error-tag">${escapeHtml(item.targetsErrorType || "review")}</span>
            </div>
            <p><strong>Practice ${idx + 1}:</strong> ${escapeHtml(item.question || "")}</p>
            ${
              item.hint
                ? `<details class="practice-reveal"><summary>Show Hint</summary><p>${escapeHtml(item.hint)}</p></details>`
                : ""
            }
            <details class="practice-reveal">
              <summary>Reveal Worked Solution</summary>
              <p>${escapeHtml(item.workedSolution || "")}</p>
            </details>
          </article>`
        )
        .join("")
    : '<p class="muted-note">Practice drills weren\'t returned for this run—please retry analysis.</p>';
})();