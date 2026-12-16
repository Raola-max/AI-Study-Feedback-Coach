// State
let activeInputMode = 'text';
let uploadedImageBase64 = null;
let uploadedImageMimeType = null;

const onboardingSelections = {
  role: 'Student',
  level: 'Secondary',
  targetScore: 75,
  studyHours: '1 hour'
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSplashAndOnboarding();
  initOptionTiles();
  initAuthForms();
  initImageUpload();
  initFeedbackForm();
});

/* ---------------- Splash & Onboarding ---------------- */
function initSplashAndOnboarding() {
  const splash = document.getElementById('splash-screen');
  setTimeout(() => {
    splash.classList.add('fade-out');
    setTimeout(() => {
      splash.remove();
      const hasOnboarded = localStorage.getItem('aisfc_onboarded');
      if (!hasOnboarded) {
        openModal('onboarding-modal');
      } else {
        applySavedOnboarding();
      }
    }, 450);
  }, 1100);
}

function initOptionTiles() {
  document.querySelectorAll('.option-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      const parent = tile.parentElement;
      parent.querySelectorAll('.option-tile').forEach((t) => t.classList.remove('selected'));
      tile.classList.add('selected');

      if (tile.dataset.role) onboardingSelections.role = tile.dataset.role;
      if (tile.dataset.level) onboardingSelections.level = tile.dataset.level;
    });
  });
}

function nextOnboardingStep(stepNumber) {
  document.querySelectorAll('.onboarding-step').forEach((step) => step.classList.add('hidden'));
  document.getElementById(`ob-step-${stepNumber}`).classList.remove('hidden');

  document.querySelectorAll('.step-dot').forEach((dot) => {
    const dotStep = Number(dot.dataset.step);
    dot.classList.toggle('active', dotStep <= stepNumber);
  });
}

function completeOnboarding() {
  const targetInput = document.getElementById('ob-target-score').value;
  const hoursInput = document.getElementById('ob-study-hours').value;

  onboardingSelections.targetScore = Number(targetInput) || 75;
  onboardingSelections.studyHours = hoursInput;

  localStorage.setItem('aisfc_onboarded', 'true');
  localStorage.setItem('aisfc_profile', JSON.stringify(onboardingSelections));

  applySavedOnboarding();
  closeModal('onboarding-modal');
}

function applySavedOnboarding() {
  const saved = JSON.parse(localStorage.getItem('aisfc_profile') || 'null');
  if (!saved) return;
  const levelSelect = document.getElementById('academic-level');
  const targetInput = document.getElementById('target-score');
  if (levelSelect && saved.level) levelSelect.value = saved.level;
  if (targetInput && saved.targetScore) targetInput.value = saved.targetScore;
}

/* ---------------- Theme Toggle (Light / Black Mode) ---------------- */
function initTheme() {
  const savedTheme = localStorage.getItem('aisfc_theme') || 'light';
  setTheme(savedTheme);

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('aisfc_theme', theme);
  document.getElementById('theme-icon').textContent = theme === 'dark' ? '☀️' : '🌙';
}

/* ---------------- Separate Sign In & Sign Up ---------------- */
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function switchAuthModal(fromId, toId) {
  closeModal(fromId);
  openModal(toId);
}

function initAuthForms() {
  const savedUser = JSON.parse(localStorage.getItem('aisfc_user') || 'null');
  if (savedUser) renderSignedInUser(savedUser);

  document.getElementById('signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = {
      name: document.getElementById('signup-name').value.trim(),
      role: document.getElementById('signup-role').value,
      email: document.getElementById('signup-email').value.trim()
    };
    localStorage.setItem('aisfc_user', JSON.stringify(user));
    renderSignedInUser(user);
    closeModal('signup-modal');
  });

  document.getElementById('signin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('signin-email').value.trim();
    const existing = JSON.parse(localStorage.getItem('aisfc_user') || 'null');
    const user = existing && existing.email === email
      ? existing
      : { name: email.split('@')[0], role: 'Student', email };

    localStorage.setItem('aisfc_user', JSON.stringify(user));
    renderSignedInUser(user);
    closeModal('signin-modal');
  });
}

function renderSignedInUser(user) {
  document.getElementById('guest-auth-buttons').classList.add('hidden');
  document.getElementById('user-profile-bar').classList.remove('hidden');
  document.getElementById('user-greeting').textContent = `${user.name} (${user.role})`;
}

function signOutUser() {
  localStorage.removeItem('aisfc_user');
  document.getElementById('user-profile-bar').classList.add('hidden');
  document.getElementById('guest-auth-buttons').classList.remove('hidden');
}

/* ---------------- Input Mode & Photo Upload ---------------- */
function switchInputMode(mode) {
  activeInputMode = mode;
  document.getElementById('tab-text').classList.toggle('active', mode === 'text');
  document.getElementById('tab-image').classList.toggle('active', mode === 'image');

  document.getElementById('text-input-panel').classList.toggle('hidden', mode !== 'text');
  document.getElementById('image-input-panel').classList.toggle('hidden', mode !== 'image');
}

function initImageUpload() {
  const fileInput = document.getElementById('script-photo');
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      uploadedImageMimeType = file.type || 'image/jpeg';
      uploadedImageBase64 = dataUrl.split(',')[1];

      document.getElementById('image-preview').src = dataUrl;
      document.getElementById('image-preview-wrap').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  });
}

function clearUploadedImage() {
  uploadedImageBase64 = null;
  uploadedImageMimeType = null;
  document.getElementById('script-photo').value = '';
  document.getElementById('image-preview-wrap').classList.add('hidden');
}

/* ---------------- Sample Script Helper ---------------- */
function loadSampleScript() {
  switchInputMode('text');
  document.getElementById('academic-level').value = 'Secondary';
  document.getElementById('subject-select').value = 'Mathematics';
  document.getElementById('course-code').value = 'SS3-MTH';
  document.getElementById('course-title').value = 'Algebra, Indices & Mensuration';
  document.getElementById('student-score').value = '44';
  document.getElementById('target-score').value = '75';
  document.getElementById('student-answer').value =
    'Q1: Simplify (2x^3)^2. My answer: 2x^6. Teacher marked X (Forgot to square 2).\n' +
    'Q2: Solve 3x - 5 = 16. My answer: 3x = 11, x = 3.67. Teacher marked X (Subtracted 5 instead of adding 5).\n' +
    'Q3: A rectangle has length 12cm and width 5cm. Find its perimeter. My answer: 12 x 5 = 60cm. Teacher marked X (Calculated area instead of perimeter).\n' +
    'Q4: State Pythagoras theorem. My answer: In a right-angled triangle, c^2 = a^2 + b^2... (Stopped halfway without defining sides).';

  document.getElementById('coach-workspace').scrollIntoView({ behavior: 'smooth' });
}

/* ---------------- Form Submission & AI Call ---------------- */
function initFeedbackForm() {
  const form = document.getElementById('feedback-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const errorBox = document.getElementById('form-error');
    errorBox.classList.add('hidden');

    const payload = {
      level: document.getElementById('academic-level').value,
      subject: document.getElementById('subject-select').value,
      courseCode: document.getElementById('course-code').value.trim(),
      courseTitle: document.getElementById('course-title').value.trim(),
      score: Number(document.getElementById('student-score').value),
      targetScore: Number(document.getElementById('target-score').value),
      answerText: document.getElementById('student-answer').value.trim(),
      imageBase64: activeInputMode === 'image' ? uploadedImageBase64 : null,
      imageMimeType: activeInputMode === 'image' ? uploadedImageMimeType : null
    };

    if (activeInputMode === 'text' && !payload.answerText) {
      showError('Please paste your exam questions and answers before analyzing.');
      return;
    }

    if (activeInputMode === 'image' && !payload.imageBase64) {
      showError('Please snap or upload a photo of your script first.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/.netlify/functions/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Server error while generating feedback.');
      }

      const data = await response.json();
      renderResults(payload, data);
    } catch (err) {
      // Fallback if running purely via VS Code Live Server without Netlify CLI
      if (window.location.protocol === 'file:' || err.message.includes('Failed to fetch') || err.message.includes('404')) {
        const localDemoData = generateLocalFallbackAnalysis(payload);
        renderResults(payload, localDemoData, true);
      } else {
        showError(err.message);
      }
    } finally {
      setLoading(false);
    }
  });
}

function setLoading(isLoading) {
  const btn = document.getElementById('analyze-btn');
  btn.disabled = isLoading;
  btn.textContent = isLoading ? 'Analyzing Script...' : 'Analyze My Errors & Build 7-Day Plan';

  document.getElementById('results-placeholder').classList.add('hidden');
  document.getElementById('results-container').classList.toggle('hidden', isLoading);
  document.getElementById('loading-state').classList.toggle('hidden', !isLoading);
}

function showError(msg) {
  const errorBox = document.getElementById('form-error');
  errorBox.textContent = msg;
  errorBox.classList.remove('hidden');
}

function renderResults(meta, data, isLocalDemo = false) {
  document.getElementById('res-course-badge').textContent = `${meta.level} • ${meta.courseCode}`;
  document.getElementById('res-course-title').textContent = `${meta.subject}: ${meta.courseTitle}`;
  document.getElementById('res-score').textContent = meta.score;

  const demoNotice = isLocalDemo
    ? ' [Local Preview Mode: Deploy to Netlify with GEMINI_API_KEY for live Gemini AI]'
    : '';
  document.getElementById('res-overall-encouragement').textContent = (data.overallEncouragement || '') + demoNotice;

  // 1. Error Classifier
  const pillsContainer = document.getElementById('error-summary-pills');
  const errorList = document.getElementById('error-list');
  pillsContainer.innerHTML = '';
  errorList.innerHTML = '';

  const counts = {
    'concept error': 0,
    'calculation error': 0,
    'misreading the question': 0,
    'incomplete answer': 0
  };

  (data.errors || []).forEach((err) => {
    const key = (err.category || '').toLowerCase();
    if (counts[key] !== undefined) counts[key]++;

    const tagClass = getTagClass(key);
    const item = document.createElement('div');
    item.className = 'error-item';
    item.innerHTML = `
      <div class="error-item-header">
        <strong>${escapeHtml(err.question || 'Question')}</strong>
        <span class="error-tag ${tagClass}">${escapeHtml(err.category || 'Error')}</span>
      </div>
      <p class="muted">${escapeHtml(err.explanation || '')}</p>
    `;
    errorList.appendChild(item);
  });

  Object.entries(counts).forEach(([label, count]) => {
    const pill = document.createElement('span');
    pill.className = `error-tag ${getTagClass(label)}`;
    pill.textContent = `${capitalize(label)}: ${count}`;
    pillsContainer.appendChild(pill);
  });

  // 2. Topic Mapper
  const topicList = document.getElementById('topic-list');
  topicList.innerHTML = '';
  (data.topics || []).forEach((t) => {
    const pct = Math.max(0, Math.min(100, Number(t.scorePercent) || 0));
    const barClass = pct >= 70 ? 'good' : pct >= 50 ? 'mid' : 'weak';
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="topic-bar">
        <span>${escapeHtml(t.topic)} (${escapeHtml(t.questions || '')})</span>
        <span>${pct}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${barClass}" style="width: ${pct}%"></div>
      </div>
    `;
    topicList.appendChild(div);
  });

  // 3. Feedback Generator
  const feedbackList = document.getElementById('feedback-list');
  feedbackList.innerHTML = '';
  (data.feedback || []).forEach((fb) => {
    const div = document.createElement('div');
    div.className = 'feedback-item';
    div.innerHTML = `
      <strong>${escapeHtml(fb.point || 'Coach Tip')}</strong>
      <p>${escapeHtml(fb.message || '')}</p>
    `;
    feedbackList.appendChild(div);
  });

  // 4. 7-Day Study Plan
  const planList = document.getElementById('study-plan-list');
  planList.innerHTML = '';
  (data.studyPlan || []).forEach((dayItem) => {
    const div = document.createElement('div');
    div.className = 'study-day-card';
    div.innerHTML = `
      <strong>Day ${escapeHtml(String(dayItem.day))}: ${escapeHtml(dayItem.focusTopic)}</strong>
      <p>${escapeHtml(dayItem.task)}</p>
    `;
    planList.appendChild(div);
  });

  document.getElementById('results-container').classList.remove('hidden');
}

function getTagClass(category) {
  if (category.includes('concept')) return 'tag-concept';
  if (category.includes('calculation')) return 'tag-calculation';
  if (category.includes('misreading')) return 'tag-misreading';
  return 'tag-incomplete';
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* Fallback generator when testing static HTML locally without Netlify CLI */
function generateLocalFallbackAnalysis(meta) {
  return {
    overallEncouragement: `You scored ${meta.score}/100 against your target of ${meta.targetScore}/100. That gap is completely fixable—most of your lost marks came from preventable habits rather than lack of ability.`,
    errors: [
      {
        question: 'Q1',
        category: 'concept error',
        explanation: 'Applied the power rule to the variable but forgot to apply the exponent to the coefficient outside the bracket.'
      },
      {
        question: 'Q2',
        category: 'calculation error',
        explanation: 'Sign transposition slip when moving -5 across the equals sign (subtracted instead of adding).'
      },
      {
        question: 'Q3',
        category: 'misreading the question',
        explanation: 'Calculated the area (length × width) when the question specifically asked for the perimeter.'
      },
      {
        question: 'Q4',
        category: 'incomplete answer',
        explanation: 'Wrote the correct formula but stopped before defining what a, b, and c represent.'
      }
    ],
    topics: [
      { topic: 'Mensuration & Word Problems', questions: 'Q3', scorePercent: 25 },
      { topic: 'Laws of Indices', questions: 'Q1', scorePercent: 40 },
      { topic: 'Linear Equations', questions: 'Q2', scorePercent: 50 },
      { topic: 'Geometry Theorems', questions: 'Q4', scorePercent: 65 }
    ],
    feedback: [
      {
        point: 'Underline what the question asks before solving',
        message: 'You know how to calculate both area and perimeter, so losing marks to misreading is easy to stop. Circle key words like "perimeter" or "simplify" first.'
      },
      {
        point: 'Double-check signs when moving terms',
        message: 'Whenever a number crosses the equals sign, pause for two seconds and check if + became - or vice versa.'
      }
    ],
    studyPlan: [
      { day: 1, focusTopic: 'Mensuration & Word Problems', task: 'Review perimeter vs. area formulas and solve 8 word problems, underlining the exact quantity requested.' },
      { day: 2, focusTopic: 'Laws of Indices', task: 'Practice 10 problems involving brackets and powers, ensuring every coefficient inside the bracket is raised to the power.' },
      { day: 3, focusTopic: 'Linear Equations', task: 'Complete 10 two-step equations and check each answer by substituting x back into the original equation.' },
      { day: 4, focusTopic: 'Geometry Theorems', task: 'Write out 5 core definitions in full sentences with labeled diagrams so no answer is left halfway.' },
      { day: 5, focusTopic: 'Mixed Weak-Topic Drill', task: 'Take a timed 30-minute mini-quiz combining indices, linear equations, and mensuration.' },
      { day: 6, focusTopic: 'Error Log Review', task: 'Re-attempt every question you missed earlier this week without looking at your notes.' },
      { day: 7, focusTopic: 'Full Practice Simulation', task: 'Complete one full past-question section under exam timing and score yourself against your target.' }
    ]
  };
}