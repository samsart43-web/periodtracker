// ============================================================
// LunaBloom – Premium Period Tracker
// Front-end logic (no external backend required)
// ============================================================

const STORAGE_KEY = "lunabloom_state_v2";
const DAY = 24 * 60 * 60 * 1000;

const defaultState = {
  userName: "Luna",
  cycleLength: 28,
  periodLength: 5,
  lastPeriodDate: null,
  lastPeriodEnd: null,
  isSetup: false,
  language: "en",
  theme: "pink",
  dailyLogs: [], // {date, flow, mood, energy, symptoms:[], sleep}
  cycleHistory: [], // {actualStart, actualEnd, predictedStart, deltaDays}
  symptomPreferences: []
};

let appData = { ...defaultState };
let currentViewDate = new Date();
let onboardingStep = 1;
let selectedFlow = null;
let selectedMood = null;
let selectedEnergy = null;
let selectedSymptoms = [];

// -------------------- Translations --------------------
// Keys mirror data-i18n attributes in index.html. Missing translations fall back to English.
const translations = {
  en: {
    onboarding_welcome_title: "Welcome to LunaBloom",
    onboarding_welcome_desc: "Your personal wellness companion for cycle tracking and health insights.",
    onboarding_cycle_title: "What's your cycle length?",
    onboarding_cycle_desc: "Most cycles are between 21-35 days.",
    onboarding_period_title: "How long is your period?",
    onboarding_period_desc: "This helps us predict your cycle accurately.",
    onboarding_date_title: "When did your last period start?",
    onboarding_date_desc: "Enter the date to start tracking your cycle.",
    onboarding_symptom_title: "Pick what you want to track",
    onboarding_symptom_desc: "Choose the signals you care about most.",
    onboarding_notify_title: "Stay informed",
    onboarding_notify_desc: "Get reminders for upcoming periods and ovulation.",
    btn_continue: "Continue",
    btn_start_tracking: "Start Tracking",
    btn_all_set: "All Set!",
    btn_save: "Save Changes",
    btn_save_tracking: "Save Today's Log",
    btn_clear_data: "Clear All Data",
    btn_mark_start: "Mark period start today",
    btn_mark_end: "Mark period end",
    days: "days",
    days_until: "Days Until",
    your_name: "Your Name",
    placeholder_name: "Enter your name",
    next_period: "Next Period",
    ovulation: "Ovulation",
    fertile_window: "Fertile Window",
    cycle_length: "Cycle Length",
    todays_insight: "Today's Insight",
    log_symptoms: "Log Today",
    see_all: "See All",
    sym_mood: "Mood",
    sym_flow: "Flow",
    sym_energy: "Energy",
    sym_sleep: "Sleep",
    nav_home: "Home",
    nav_calendar: "Calendar",
    nav_log: "Log",
    nav_insights: "Insights",
    nav_assistant: "AI",
    calendar_title: "Calendar",
    day_sun: "Sun",
    day_mon: "Mon",
    day_tue: "Tue",
    day_wed: "Wed",
    day_thu: "Thu",
    day_fri: "Fri",
    day_sat: "Sat",
    legend_period: "Period",
    legend_ovulation: "Ovulation",
    legend_fertile: "Fertile",
    legend_today: "Today",
    tracking_title: "Log Symptoms",
    tracking_subtitle: "Track how you're feeling today",
    cat_flow: "Flow",
    cat_mood: "Mood",
    cat_symptoms: "Symptoms",
    cat_energy: "Energy",
    flow_none: "None",
    flow_light: "Light",
    flow_medium: "Medium",
    flow_heavy: "Heavy",
    flow_spotting: "Spotting",
    mood_happy: "Happy",
    mood_calm: "Calm",
    mood_sad: "Sad",
    mood_anxious: "Anxious",
    mood_irritable: "Irritable",
    mood_energetic: "Energetic",
    sym_cramps: "Cramps",
    sym_headache: "Headache",
    sym_bloating: "Bloating",
    sym_fatigue: "Fatigue",
    sym_backache: "Backache",
    sym_breast_tenderness: "Tender",
    sym_acne: "Acne",
    sym_cravings: "Cravings",
    sym_nausea: "Nausea",
    energy_low: "Low",
    energy_medium: "Medium",
    energy_high: "High",
    insights_title: "Your Insights",
    insights_subtitle: "Track your cycle patterns over time",
    avg_cycle: "Avg Cycle",
    avg_period: "Avg Period",
    total_cycles: "Cycles",
    regularity: "Regularity",
    prediction_accuracy: "Prediction Accuracy",
    mood_chart_title: "Mood Distribution",
    symptoms_chart_title: "Common Symptoms",
    cycle_history_title: "Cycle History",
    assistant_title: "Cycle Assistant",
    assistant_disclaimer: "🤖 Not medical advice",
    assistant_welcome:
      "Hi! I'm your LunaBloom assistant. I can help you understand your cycle, answer health questions, and give personalized tips. What would you like to know?",
    ask_placeholder: "Ask anything about your cycle...",
    q_period: "When is my next period?",
    q_phase: "What phase am I in?",
    q_cramps: "Tips for cramps?",
    q_fertile: "Fertile window?",
    settings_title: "Settings",
    settings_theme: "Theme",
    settings_language: "Language",
    settings_cycle: "Cycle Settings",
    settings_cycle_length: "Average Cycle Length",
    settings_period_length: "Average Period Length",
    settings_privacy: "Privacy & Data",
    settings_privacy_desc: "All your data stays on this device. You can clear it anytime.",
    theme_pink: "Soft Pink",
    theme_lavender: "Lavender",
    theme_dark: "Dark",
    theme_white: "Minimal White",
    theme_pastel: "Pastel",
    theme_festival: "Festival",
    phase_menstrual: "Menstrual",
    phase_follicular: "Follicular",
    phase_ovulation: "Ovulation",
    phase_luteal: "Luteal"
  },
  hi: {
    onboarding_welcome_title: "LunaBloom में स्वागत है",
    onboarding_welcome_desc: "चक्र ट्रैकिंग और स्वास्थ्य इनसाइट्स के लिए आपका साथी।",
    onboarding_cycle_title: "आपका चक्र कितने दिन का है?",
    onboarding_cycle_desc: "ज्यादातर चक्र 21-35 दिनों के होते हैं।",
    onboarding_period_title: "मासिक धर्म कितने दिन चलता है?",
    onboarding_period_desc: "सटीक भविष्यवाणी के लिए यह ज़रूरी है।",
    onboarding_date_title: "पिछला पीरियड कब शुरू हुआ?",
    onboarding_date_desc: "शुरू करने के लिए तारीख दर्ज करें।",
    onboarding_symptom_title: "क्या ट्रैक करना चाहती हैं?",
    onboarding_symptom_desc: "उन संकेतों को चुनें जो आपके लिए अहम हैं।",
    onboarding_notify_title: "सूचित रहें",
    onboarding_notify_desc: "आने वाले पीरियड और ओव्यूलेशन अलर्ट पाएं।",
    btn_continue: "आगे बढ़ें",
    btn_start_tracking: "ट्रैकिंग शुरू करें",
    btn_all_set: "हो गया!",
    btn_save: "सहेजें",
    btn_save_tracking: "आज का लॉग सहेजें",
    btn_clear_data: "सारा डेटा हटाएं",
    btn_mark_start: "आज पीरियड शुरू दर्ज करें",
    btn_mark_end: "पीरियड समाप्त दर्ज करें",
    days: "दिन",
    days_until: "दिन बाकी",
    your_name: "आपका नाम",
    placeholder_name: "नाम दर्ज करें",
    next_period: "अगला पीरियड",
    ovulation: "ओव्यूलेशन",
    fertile_window: "फर्टाइल विंडो",
    cycle_length: "चक्र लंबाई",
    todays_insight: "आज की जानकारी",
    log_symptoms: "आज लॉग करें",
    see_all: "सभी देखें",
    sym_mood: "मूड",
    sym_flow: "फ्लो",
    sym_energy: "ऊर्जा",
    sym_sleep: "नींद",
    nav_home: "होम",
    nav_calendar: "कैलेंडर",
    nav_log: "लॉग",
    nav_insights: "इनसाइट्स",
    nav_assistant: "एआई",
    calendar_title: "कैलेंडर",
    day_sun: "रवि",
    day_mon: "सोम",
    day_tue: "मंगल",
    day_wed: "बुध",
    day_thu: "गुरु",
    day_fri: "शुक्र",
    day_sat: "शनि",
    legend_period: "पीरियड",
    legend_ovulation: "ओव्यूलेशन",
    legend_fertile: "फर्टाइल",
    legend_today: "आज",
    tracking_title: "लक्षण दर्ज करें",
    tracking_subtitle: "आज आप कैसा महसूस कर रहे हैं",
    cat_flow: "फ्लो",
    cat_mood: "मूड",
    cat_symptoms: "लक्षण",
    cat_energy: "ऊर्जा",
    flow_none: "नहीं",
    flow_light: "हल्का",
    flow_medium: "मध्यम",
    flow_heavy: "भारी",
    flow_spotting: "स्पॉटिंग",
    mood_happy: "खुश",
    mood_calm: "शांत",
    mood_sad: "उदास",
    mood_anxious: "चिंतित",
    mood_irritable: "चिड़चिड़ा",
    mood_energetic: "ऊर्जावान",
    sym_cramps: "ऐंठन",
    sym_headache: "सिरदर्द",
    sym_bloating: "पेट फूलना",
    sym_fatigue: "थकान",
    sym_backache: "पीठ दर्द",
    sym_breast_tenderness: "संवेदनशीलता",
    sym_acne: "मुंहासे",
    sym_cravings: "क्रेविंग",
    sym_nausea: "मिचली",
    energy_low: "कम",
    energy_medium: "मध्यम",
    energy_high: "उच्च",
    insights_title: "आपकी जानकारी",
    insights_subtitle: "समय के साथ पैटर्न देखें",
    avg_cycle: "औसत चक्र",
    avg_period: "औसत अवधि",
    total_cycles: "चक्र",
    regularity: "नियमितता",
    prediction_accuracy: "भविष्यवाणी सटीकता",
    mood_chart_title: "मूड वितरण",
    symptoms_chart_title: "सामान्य लक्षण",
    cycle_history_title: "चक्र इतिहास",
    assistant_title: "चक्र सहायक",
    assistant_disclaimer: "🤖 चिकित्सा सलाह नहीं",
    assistant_welcome:
      "नमस्ते! मैं आपका LunaBloom सहायक हूँ। मैं आपके चक्र के बारे में जवाब और सुझाव दे सकती हूँ।",
    ask_placeholder: "चक्र से जुड़ा कुछ भी पूछें...",
    q_period: "मेरा अगला पीरियड कब है?",
    q_phase: "मैं किस चरण में हूँ?",
    q_cramps: "ऐंठन के टिप्स?",
    q_fertile: "फर्टाइल विंडो?",
    settings_title: "सेटिंग्स",
    settings_theme: "थीम",
    settings_language: "भाषा",
    settings_cycle: "चक्र सेटिंग्स",
    settings_cycle_length: "औसत चक्र लंबाई",
    settings_period_length: "औसत अवधि लंबाई",
    settings_privacy: "गोपनीयता",
    settings_privacy_desc: "सारा डेटा आपके डिवाइस पर रहता है।",
    theme_pink: "सॉफ्ट पिंक",
    theme_lavender: "लैवेंडर",
    theme_dark: "डार्क",
    theme_white: "मिनिमल",
    theme_pastel: "पेस्टल",
    theme_festival: "फेस्टिवल",
    phase_menstrual: "मासिक",
    phase_follicular: "फॉलिक्युलर",
    phase_ovulation: "ओव्यूलेशन",
    phase_luteal: "ल्यूटियल"
  }
};

const supportedLangs = ["en", "hi", "bn", "ta", "te", "mr"];

// Bengali, Tamil, Telugu, Marathi re-use English fallback where missing for brevity.
supportedLangs.slice(2).forEach((lang) => {
  translations[lang] = { ...translations.en, ...(translations[lang] || {}) };
});

// -------------------- Init --------------------
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  bindNavigation();
  bindCalendarNav();
  bindChatInput();
  bindPreferenceChips();
  hydrateOnboardingInputs();
  syncSettingsInputs();
  applyTheme(appData.theme);
  setLanguage(appData.language, false);
  if (appData.isSetup && appData.lastPeriodDate) {
    showScreen("dashboard-screen");
  } else {
    showScreen("onboarding-screen");
  }
  renderAll();
});

// -------------------- State Persistence --------------------
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      appData = { ...defaultState, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.warn("Failed to load state", e);
    appData = { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

// -------------------- Navigation --------------------
function bindNavigation() {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      const target = item.getAttribute("data-target");
      if (target) showScreen(target);
    });
  });
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const screen = document.getElementById(id);
  if (screen) screen.classList.add("active");

  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.getAttribute("data-target") === id);
  });
}

// -------------------- Onboarding --------------------
function hydrateOnboardingInputs() {
  const cycleSlider = document.getElementById("onboarding-cycle-slider");
  const periodSlider = document.getElementById("onboarding-period-slider");
  const dateInput = document.getElementById("onboarding-date");
  updatePreferenceUI();
  if (cycleSlider) {
    cycleSlider.value = appData.cycleLength;
    updateCycleSlider(cycleSlider.value);
  }
  if (periodSlider) {
    periodSlider.value = appData.periodLength;
    updatePeriodSlider(periodSlider.value);
  }
  if (appData.lastPeriodDate && dateInput) {
    dateInput.value = appData.lastPeriodDate;
  }
}

function bindPreferenceChips() {
  document.querySelectorAll("#preference-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.pref;
      if (appData.symptomPreferences.includes(key)) {
        appData.symptomPreferences = appData.symptomPreferences.filter((p) => p !== key);
      } else {
        appData.symptomPreferences.push(key);
      }
      updatePreferenceUI();
    });
  });
}

function updatePreferenceUI() {
  document.querySelectorAll("#preference-chips .chip").forEach((chip) => {
    chip.classList.toggle("selected", appData.symptomPreferences.includes(chip.dataset.pref));
  });
}

function nextOnboardingStep() {
  const steps = document.querySelectorAll(".onboarding-step");
  onboardingStep = Math.min(steps.length, onboardingStep + 1);
  updateOnboardingUI();
}

function updateOnboardingUI() {
  document.querySelectorAll(".onboarding-step").forEach((step) => {
    step.classList.toggle("active", Number(step.dataset.step) === onboardingStep);
  });
  document.querySelectorAll(".onboarding-dot").forEach((dot) => {
    dot.classList.toggle("active", Number(dot.dataset.dot) === onboardingStep);
  });
}

function completeOnboarding() {
  const nameInput = document.getElementById("user-name");
  const dateInput = document.getElementById("onboarding-date");
  const cycleSlider = document.getElementById("onboarding-cycle-slider");
  const periodSlider = document.getElementById("onboarding-period-slider");

  appData.userName = nameInput?.value?.trim() || defaultState.userName;
  appData.cycleLength = Number(cycleSlider?.value || 28);
  appData.periodLength = Number(periodSlider?.value || 5);
  appData.lastPeriodDate = dateInput?.value || new Date().toISOString().slice(0, 10);
  appData.symptomPreferences = Array.from(
    document.querySelectorAll("#preference-chips .chip.selected"),
    (chip) => chip.dataset.pref
  );
  appData.isSetup = true;

  syncSettingsInputs();
  saveState();
  renderAll();
  showScreen("dashboard-screen");
  showToast("You're all set! Tracking has started.");
}

function updateCycleSlider(val) {
  document.getElementById("cycle-slider-value").innerText = val;
}

function updatePeriodSlider(val) {
  document.getElementById("period-slider-value").innerText = val;
}

// -------------------- Theme & Language --------------------
function applyTheme(theme) {
  document.body.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-option").forEach((opt) => {
    opt.classList.toggle("active", opt.dataset.theme === theme);
  });
}

function setTheme(theme) {
  appData.theme = theme;
  applyTheme(theme);
  saveState();
  renderAll();
}

function translatePage() {
  const dict = translations[appData.language] || translations.en;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = dict[key] || translations.en[key] || el.textContent;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.setAttribute("placeholder", dict[key] || translations.en[key] || el.placeholder);
  });
}

function setLanguage(lang, persist = true) {
  if (!translations[lang]) lang = "en";
  appData.language = lang;
  document.querySelectorAll(".language-option").forEach((opt) => {
    opt.classList.toggle("active", opt.dataset.lang === lang);
  });
  translatePage();
  if (persist) saveState();
}

// -------------------- Settings --------------------
function syncSettingsInputs() {
  const c = document.getElementById("setting-cycle-length");
  const p = document.getElementById("setting-period-length");
  if (c) c.value = appData.cycleLength;
  if (p) p.value = appData.periodLength;
}

function saveSettings() {
  const c = document.getElementById("setting-cycle-length");
  const p = document.getElementById("setting-period-length");
  appData.cycleLength = Number(c?.value || appData.cycleLength);
  appData.periodLength = Number(p?.value || appData.periodLength);
  saveState();
  renderAll();
  showToast("Settings saved");
}

function clearAllData() {
  localStorage.removeItem(STORAGE_KEY);
  appData = { ...defaultState };
  onboardingStep = 1;
  selectedFlow = selectedEnergy = selectedMood = null;
  selectedSymptoms = [];
  showScreen("onboarding-screen");
  hydrateOnboardingInputs();
  translatePage();
  applyTheme(appData.theme);
  showToast("Data cleared");
}

// -------------------- Dashboard Rendering --------------------
function renderAll() {
  translatePage();
  updateGreeting();
  renderPredictions();
  updateProgressRing();
  updatePhaseInsight();
  renderCalendar();
  renderCharts();
  renderHistory();
  updateTrackingSelections();
}

// -------------------- Period logging --------------------
function markPeriodStartToday() {
  const today = toISO(new Date());
  const infoBefore = appData.lastPeriodDate ? getCycleInfo(new Date()) : {};
  const predicted = infoBefore?.nextCycleStart ? toISO(infoBefore.nextCycleStart) : null;
  const delta =
    predicted ? Math.abs(Math.round((new Date(today) - new Date(predicted)) / DAY)) : null;

  appData.lastPeriodDate = today;
  appData.lastPeriodEnd = null;
  appData.cycleHistory.unshift({
    actualStart: today,
    actualEnd: null,
    predictedStart: predicted,
    deltaDays: delta
  });
  appData.cycleHistory = appData.cycleHistory.slice(0, 30);
  saveState();
  renderAll();
  showToast("Period start logged");
}

function markPeriodEndToday() {
  const today = toISO(new Date());
  appData.lastPeriodEnd = today;
  const current = appData.cycleHistory.find((c) => !c.actualEnd);
  if (current) current.actualEnd = today;
  saveState();
  renderAll();
  showToast("Period end logged");
}

function updateGreeting() {
  const name = document.getElementById("user-name-display");
  if (name) name.textContent = appData.userName || "User";
}

function getCycleInfo(referenceDate = new Date()) {
  if (!appData.lastPeriodDate) return {};
  const start = new Date(appData.lastPeriodDate);
  start.setHours(0, 0, 0, 0);

  const diff = referenceDate.setHours(0, 0, 0, 0) - start.getTime();
  const dayIndex = Math.floor(diff / DAY) + 1;
  const cyclesPassed = Math.floor((dayIndex - 1) / appData.cycleLength);
  const currentCycleStart = new Date(start.getTime() + cyclesPassed * appData.cycleLength * DAY);
  const nextCycleStart = new Date(currentCycleStart.getTime() + appData.cycleLength * DAY);
  const ovulation = new Date(currentCycleStart.getTime() + (appData.cycleLength - 14) * DAY);
  const fertileStart = new Date(ovulation.getTime() - 3 * DAY);
  const fertileEnd = new Date(ovulation.getTime() + 1 * DAY);

  return {
    cycleDay: dayIndex - cyclesPassed * appData.cycleLength,
    currentCycleStart,
    nextCycleStart,
    ovulation,
    fertileStart,
    fertileEnd
  };
}

function renderPredictions() {
  if (!appData.lastPeriodDate) return;
  const info = getCycleInfo(new Date());
  const fmt = (d) => d.toLocaleDateString(appData.language, { month: "short", day: "numeric" });
  setText("next-period-date", fmt(info.nextCycleStart));
  setText("ovulation-date", fmt(info.ovulation));
  setText(
    "fertile-window",
    `${fmt(info.fertileStart)} - ${fmt(info.fertileEnd)}`
  );
  setText("cycle-length-display", `${appData.cycleLength} ${t("days")}`);
  setText("days-countdown", Math.max(0, Math.ceil((info.nextCycleStart - new Date()) / DAY)));
  setText("current-cycle-day", info.cycleDay);
  setText("cycle-day-text", `${t("days_until")} ${t("next_period").toLowerCase()}`);
  updatePhaseBadge(document.getElementById("phase-badge"), info.cycleDay);
  updatePhaseBadge(document.getElementById("insight-phase-badge"), info.cycleDay);
}

function updateProgressRing() {
  const ring = document.getElementById("ring-progress");
  if (!ring || !appData.lastPeriodDate) return;
  const info = getCycleInfo(new Date());
  const percent = Math.min(1, info.cycleDay / appData.cycleLength);
  const circumference = 2 * Math.PI * 100;
  ring.style.strokeDashoffset = `${circumference - percent * circumference}`;
}

function updatePhaseBadge(el, cycleDay) {
  if (!el) return;
  const { periodLength, cycleLength } = appData;
  let phase = "phase_follicular";
  if (cycleDay <= periodLength) phase = "phase_menstrual";
  else if (cycleDay >= cycleLength - 14 - 1 && cycleDay <= cycleLength - 14 + 1) phase = "phase_ovulation";
  else if (cycleDay > cycleLength - 14 + 1) phase = "phase_luteal";
  el.textContent = t(phase);
  el.className = `phase-badge ${phase}`;
}

function updatePhaseInsight() {
  const tipEl = document.getElementById("phase-tip");
  if (!tipEl || !appData.lastPeriodDate) return;
  const { cycleDay } = getCycleInfo(new Date());
  let tip =
    "Log your symptoms daily to see smarter insights. Stay hydrated and keep moving today.";
  if (cycleDay <= appData.periodLength) {
    tip = "Rest, hydrate, and focus on gentle stretches during your menstrual days.";
  } else if (cycleDay < appData.cycleLength - 14 - 2) {
    tip = "Follicular phase: great time for creative work and strength training.";
  } else if (cycleDay >= appData.cycleLength - 15 && cycleDay <= appData.cycleLength - 13) {
    tip = "Ovulation window: energy may be higher; schedule important tasks.";
  } else {
    tip = "Luteal phase: prioritize sleep, balanced meals, and lighter workouts.";
  }
  tipEl.textContent = tip;
}

// -------------------- Calendar --------------------
function bindCalendarNav() {
  document.getElementById("prev-month")?.addEventListener("click", () => changeMonth(-1));
  document.getElementById("next-month")?.addEventListener("click", () => changeMonth(1));
}

function changeMonth(delta) {
  currentViewDate.setMonth(currentViewDate.getMonth() + delta);
  renderCalendar();
}

function renderCalendar() {
  const container = document.getElementById("calendar-days");
  if (!container) return;
  container.innerHTML = "";
  const year = currentViewDate.getFullYear();
  const month = currentViewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthYearLabel = document.getElementById("calendar-month-year");
  monthYearLabel.textContent = firstDay.toLocaleDateString(appData.language, {
    month: "long",
    year: "numeric"
  });

  const windows = buildCycleWindows();

  for (let i = 0; i < startWeekday; i++) {
    const spacer = document.createElement("div");
    spacer.className = "calendar-day empty";
    container.appendChild(spacer);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement("div");
    const date = new Date(year, month, d);
    const iso = toISO(date);
    cell.className = "calendar-day";
    cell.innerHTML = `<span>${d}</span>`;

    const todayIso = toISO(new Date());
    if (iso === todayIso) cell.classList.add("today");

    const log = appData.dailyLogs.find((l) => l.date === iso);
    if (log) cell.classList.add("logged");

    windows.forEach((win) => {
      if (date >= win.start && date <= win.end) cell.classList.add("period");
      if (date >= win.fertileStart && date <= win.fertileEnd) cell.classList.add("fertile");
      if (sameDay(date, win.ovulation)) cell.classList.add("ovulation");
    });

    container.appendChild(cell);
  }
}

function buildCycleWindows() {
  if (!appData.lastPeriodDate) return [];
  const windows = [];
  const start = new Date(appData.lastPeriodDate);
  start.setHours(0, 0, 0, 0);
  const endRange = new Date(currentViewDate);
  endRange.setMonth(endRange.getMonth() + 6);

  let cursor = new Date(start);
  while (cursor <= endRange && windows.length < 24) {
    const periodEnd = new Date(cursor.getTime() + (appData.periodLength - 1) * DAY);
    const ovulation = new Date(cursor.getTime() + (appData.cycleLength - 14) * DAY);
    const fertileStart = new Date(ovulation.getTime() - 3 * DAY);
    const fertileEnd = new Date(ovulation.getTime() + 1 * DAY);
    windows.push({
      start: new Date(cursor),
      end: periodEnd,
      ovulation,
      fertileStart,
      fertileEnd
    });
    cursor = new Date(cursor.getTime() + appData.cycleLength * DAY);
  }
  return windows;
}

// -------------------- Tracking --------------------
function selectCategory(cat) {
  document.querySelectorAll(".tracking-category").forEach((c) => {
    c.classList.toggle("active", c.dataset.category === cat);
  });
  ["flow", "mood", "symptoms", "energy"].forEach((name) => {
    const panel = document.getElementById(`${name}-options`);
    if (panel) panel.classList.toggle("hidden", name !== cat);
  });
}

function markOption(groupId, value) {
  document.querySelectorAll(`#${groupId} .tracking-option`).forEach((opt) => {
    opt.classList.toggle("selected", opt.dataset.value === value);
  });
}

function selectFlow(val) {
  selectedFlow = val;
  markOption("flow-options", val);
}

function selectMood(val) {
  selectedMood = val;
  markOption("mood-options", val);
}

function selectEnergy(val) {
  selectedEnergy = val;
  markOption("energy-options", val);
}

function toggleSymptom(val) {
  if (selectedSymptoms.includes(val)) {
    selectedSymptoms = selectedSymptoms.filter((s) => s !== val);
  } else {
    selectedSymptoms.push(val);
  }
  document.querySelectorAll("#symptoms-options .tracking-option").forEach((opt) => {
    opt.classList.toggle("selected", selectedSymptoms.includes(opt.dataset.value));
  });
}

function updateTrackingSelections() {
  markOption("flow-options", selectedFlow);
  markOption("mood-options", selectedMood);
  markOption("energy-options", selectedEnergy);
  document.querySelectorAll("#symptoms-options .tracking-option").forEach((opt) => {
    opt.classList.toggle("selected", selectedSymptoms.includes(opt.dataset.value));
  });
}

function saveTracking() {
  const today = toISO(new Date());
  const entry = {
    date: today,
    flow: selectedFlow,
    mood: selectedMood,
    energy: selectedEnergy,
    symptoms: [...selectedSymptoms]
  };
  const existingIndex = appData.dailyLogs.findIndex((l) => l.date === today);
  if (existingIndex >= 0) appData.dailyLogs[existingIndex] = entry;
  else appData.dailyLogs.push(entry);
  saveState();
  renderAll();
  showToast("Today's log saved");
}

function openMoodModal() {
  showScreen("tracking-screen");
  selectCategory("mood");
}
function openFlowModal() {
  showScreen("tracking-screen");
  selectCategory("flow");
}
function openEnergyModal() {
  showScreen("tracking-screen");
  selectCategory("energy");
}
function openSleepModal() {
  showScreen("tracking-screen");
  selectCategory("symptoms");
}

// -------------------- Insights & Charts --------------------
function renderCharts() {
  renderBarChart(
    "mood-chart",
    countBy(appData.dailyLogs, "mood"),
    ["happy", "calm", "sad", "anxious", "irritable", "energetic"]
  );
  renderBarChart(
    "symptoms-chart",
    countSymptoms(appData.dailyLogs),
    ["cramps", "headache", "bloating", "fatigue", "backache", "acne", "cravings", "nausea"]
  );
  updateStats();
}

function renderBarChart(containerId, counts, keys) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";
  const max = Math.max(1, ...keys.map((k) => counts[k] || 0));
  keys.forEach((key) => {
    const value = counts[key] || 0;
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.setProperty("--value", `${(value / max) * 100}%`);
    bar.innerHTML = `<span class="bar-label">${formatKey(key)}</span><span class="bar-value">${value}</span>`;
    container.appendChild(bar);
  });
}

function formatKey(key) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

function countBy(list, key) {
  return list.reduce((acc, item) => {
    if (item[key]) acc[item[key]] = (acc[item[key]] || 0) + 1;
    return acc;
  }, {});
}

function countSymptoms(list) {
  const acc = {};
  list.forEach((log) => {
    (log.symptoms || []).forEach((s) => {
      acc[s] = (acc[s] || 0) + 1;
    });
  });
  return acc;
}

function updateStats() {
  const measuredPeriods = appData.cycleHistory
    .filter((c) => c.actualStart && c.actualEnd)
    .map((c) => Math.max(1, Math.round((new Date(c.actualEnd) - new Date(c.actualStart)) / DAY) + 1));
  const measuredCycles = getMeasuredCycleLengths();

  const avgCycle = measuredCycles.length ? average(measuredCycles) : appData.cycleLength;
  const avgPeriod = measuredPeriods.length ? average(measuredPeriods) : appData.periodLength;
  const accuracy = computePredictionAccuracy();

  setText("avg-cycle-length", Math.round(avgCycle));
  setText("avg-period-length", Math.round(avgPeriod));
  setText("total-cycles", buildCycleWindows().length);
  setText("prediction-accuracy", accuracy);
}

function renderHistory() {
  const list = document.getElementById("cycle-history-list");
  if (!list) return;
  list.innerHTML = "";
  const entries = (appData.cycleHistory.length ? appData.cycleHistory : buildCycleWindows()).slice(
    0,
    6
  );
  entries.forEach((win, idx) => {
    const start = win.actualStart ? new Date(win.actualStart) : win.start;
    const end = win.actualEnd ? new Date(win.actualEnd) : win.end;
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
      <div>
        <div class="history-title">Cycle ${idx + 1}</div>
        <div class="history-dates">${fmtRange(start, end || start)}</div>
      </div>
      <div class="history-pill">${win.deltaDays != null ? `${win.deltaDays}d off` : t("phase_menstrual")}</div>`;
    list.appendChild(item);
  });
}

function fmtRange(start, end) {
  const fmt = (d) => d.toLocaleDateString(appData.language, { month: "short", day: "numeric" });
  return `${fmt(start)} - ${fmt(end)}`;
}

function getMeasuredCycleLengths() {
  const starts = appData.cycleHistory
    .filter((c) => c.actualStart)
    .map((c) => new Date(c.actualStart))
    .sort((a, b) => b - a);
  const lengths = [];
  for (let i = 0; i < starts.length - 1; i++) {
    lengths.push(Math.max(1, Math.round((starts[i] - starts[i + 1]) / DAY)));
  }
  return lengths;
}

function computePredictionAccuracy() {
  const deltas = appData.cycleHistory
    .map((c) => c.deltaDays)
    .filter((d) => typeof d === "number");
  if (!deltas.length) return "--";
  const avg = average(deltas);
  const score = Math.max(0, Math.min(100, Math.round(100 - avg * 8)));
  return `${score}%`;
}

// -------------------- Assistant --------------------
function bindChatInput() {
  const input = document.getElementById("chat-input");
  input?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });
}

function askQuickQuestion(q) {
  const input = document.getElementById("chat-input");
  if (input) {
    input.value = q;
    sendMessage();
  }
}

function sendMessage() {
  const input = document.getElementById("chat-input");
  const text = input?.value?.trim();
  if (!text) return;
  appendChatBubble(text, "user");
  input.value = "";
  setTimeout(() => {
    appendChatBubble(generateAssistantResponse(text), "assistant");
  }, 400);
}

function generateAssistantResponse(question) {
  const info = getCycleInfo(new Date());
  const fmt = (d) =>
    d ? d.toLocaleDateString(appData.language, { month: "short", day: "numeric" }) : "--";
  const lower = question.toLowerCase();
  if (lower.includes("next period")) {
    return `Based on your average cycle, the next period is expected around ${fmt(info.nextCycleStart)}. Track flow daily to refine predictions.`;
  }
  if (lower.includes("phase")) {
    return `You're likely in the ${phaseName(info.cycleDay)} phase. Listen to your body and adjust workload accordingly.`;
  }
  if (lower.includes("cramp")) {
    return "Try gentle stretches, a warm compress, and magnesium-rich foods to ease cramps.";
  }
  if (lower.includes("fertile")) {
    return `Your fertile window is roughly ${fmt(info.fertileStart)} to ${fmt(info.fertileEnd)} with ovulation near ${fmt(info.ovulation)}.`;
  }
  return "I can help with cycle timing, symptoms, and self-care tips. Ask me about your next period, current phase, or how to ease discomfort.";
}

function appendChatBubble(text, role = "assistant") {
  const container = document.getElementById("chat-container");
  if (!container) return;
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${role}`;
  bubble.textContent = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function phaseName(day) {
  if (!day) return t("phase_follicular");
  if (day <= appData.periodLength) return t("phase_menstrual");
  if (day >= appData.cycleLength - 15 && day <= appData.cycleLength - 13) return t("phase_ovulation");
  if (day > appData.cycleLength - 13) return t("phase_luteal");
  return t("phase_follicular");
}

// -------------------- Helpers --------------------
function average(list) {
  if (!list.length) return 0;
  return list.reduce((a, b) => a + b, 0) / list.length;
}

function t(key) {
  const dict = translations[appData.language] || translations.en;
  return dict[key] || translations.en[key] || key;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function toISO(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function sameDay(a, b) {
  return toISO(a) === toISO(b);
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add("visible"), 10);
  setTimeout(() => {
    toast.classList.remove("visible");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// Expose functions used by inline handlers
window.nextOnboardingStep = nextOnboardingStep;
window.completeOnboarding = completeOnboarding;
window.updateCycleSlider = updateCycleSlider;
window.updatePeriodSlider = updatePeriodSlider;
window.setTheme = setTheme;
window.setLanguage = setLanguage;
window.saveSettings = saveSettings;
window.clearAllData = clearAllData;
window.switchScreen = showScreen;
window.selectCategory = selectCategory;
window.selectFlow = selectFlow;
window.selectMood = selectMood;
window.selectEnergy = selectEnergy;
window.toggleSymptom = toggleSymptom;
window.saveTracking = saveTracking;
window.openMoodModal = openMoodModal;
window.openFlowModal = openFlowModal;
window.openEnergyModal = openEnergyModal;
window.openSleepModal = openSleepModal;
window.askQuickQuestion = askQuickQuestion;
window.sendMessage = sendMessage;
window.markPeriodStartToday = markPeriodStartToday;
window.markPeriodEndToday = markPeriodEndToday;
