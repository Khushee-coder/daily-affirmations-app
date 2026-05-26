// ═══════════════════════════════════════════════
// AFFIRM — state.js
// Single source of truth for all persisted data.
// Every read and write goes through these functions.
// ═══════════════════════════════════════════════

const KEYS = {
  ONBOARDED:      'affirm_onboarded',
  CATEGORIES:     'affirm_categories',
  FAVORITES:      'affirm_favorites',
  STREAK_DATES:   'affirm_streak_dates',
  STREAK_BEST:    'affirm_streak_best',
  NOTIF_ENABLED:  'affirm_notif_enabled',
  NOTIF_TIME:     'affirm_notif_time',
  CARD_INDICES:   'affirm_card_indices',
  HINT_SHOWN:     'affirm_hint_shown',
};

// ── Helpers ──────────────────────────────────
function load(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Affirm: could not save to localStorage', e);
  }
}

function remove(key) {
  localStorage.removeItem(key);
}

// ── Onboarding ───────────────────────────────
const State = {

  hasOnboarded() {
    return load(KEYS.ONBOARDED, false);
  },

  setOnboarded() {
    save(KEYS.ONBOARDED, true);
  },

  // ── Selected categories ──────────────────
  getCategories() {
    return load(KEYS.CATEGORIES, []);
  },

  setCategories(arr) {
    save(KEYS.CATEGORIES, arr);
  },

  // ── Favorites ────────────────────────────
  // Stored as array of { id, text, category }
  getFavorites() {
    return load(KEYS.FAVORITES, []);
  },

  isFavorite(id) {
    return this.getFavorites().some(f => f.id === id);
  },

  addFavorite(affirmation) {
    const favs = this.getFavorites();
    if (!favs.find(f => f.id === affirmation.id)) {
      favs.unshift(affirmation); // newest first
      save(KEYS.FAVORITES, favs);
    }
  },

  removeFavorite(id) {
    const favs = this.getFavorites().filter(f => f.id !== id);
    save(KEYS.FAVORITES, favs);
  },

  toggleFavorite(affirmation) {
    if (this.isFavorite(affirmation.id)) {
      this.removeFavorite(affirmation.id);
      return false;
    } else {
      this.addFavorite(affirmation);
      return true;
    }
  },

  // ── Streak ────────────────────────────────
  // Stored as array of date strings: ["2025-05-01", "2025-05-02", ...]
  getStreakDates() {
    return load(KEYS.STREAK_DATES, []);
  },

  recordToday() {
    const today = todayStr();
    const dates = this.getStreakDates();
    if (!dates.includes(today)) {
      dates.push(today);
      save(KEYS.STREAK_DATES, dates);
    }
  },

  getStreakBest() {
    return load(KEYS.STREAK_BEST, 0);
  },

  setStreakBest(n) {
    save(KEYS.STREAK_BEST, n);
  },

  // ── Notifications ─────────────────────────
  getNotifEnabled() {
    return load(KEYS.NOTIF_ENABLED, false);
  },

  setNotifEnabled(bool) {
    save(KEYS.NOTIF_ENABLED, bool);
  },

  getNotifTime() {
    return load(KEYS.NOTIF_TIME, '08:00');
  },

  setNotifTime(timeStr) {
    save(KEYS.NOTIF_TIME, timeStr);
  },

  // ── Card index per category ───────────────
  // So each category remembers where you left off
  getCardIndex(categoryId) {
    const indices = load(KEYS.CARD_INDICES, {});
    return indices[categoryId] || 0;
  },

  setCardIndex(categoryId, index) {
    const indices = load(KEYS.CARD_INDICES, {});
    indices[categoryId] = index;
    save(KEYS.CARD_INDICES, indices);
  },

  // ── Swipe hint ────────────────────────────
  getHintShown() {
    return load(KEYS.HINT_SHOWN, false);
  },

  setHintShown() {
    save(KEYS.HINT_SHOWN, true);
  },

  // ── Reset everything ──────────────────────
  resetAll() {
    Object.values(KEYS).forEach(k => remove(k));
  },
};

// ── Date helper ──────────────────────────────
function todayStr() {
  return new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
}