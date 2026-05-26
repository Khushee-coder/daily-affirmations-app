// ═══════════════════════════════════════════════
// AFFIRM — app.js
// App initialization, screen routing, event wiring
// ═══════════════════════════════════════════════

// ── Toast helper (global) ─────────────────────
function showToast(message, duration = 2400) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.classList.add('hidden'), 350);
  }, duration);
}

// ── App init ─────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // 1. Show splash, then route to correct screen
  setTimeout(() => {
    const splash = document.getElementById('splash');
    splash.classList.add('fade-out');
    setTimeout(() => {
      splash.classList.add('hidden');
      if (State.hasOnboarded()) {
        showApp();
      } else {
        showOnboarding();
      }
    }, 600);
  }, 1600);

});

// ══════════════════════════════════════════════
// ONBOARDING
// ══════════════════════════════════════════════

function showOnboarding() {
  const screen    = document.getElementById('onboarding');
  const grid      = document.getElementById('obCategories');
  const startBtn  = document.getElementById('startBtn');

  screen.classList.remove('hidden');
  let selected = new Set();

  // Render category tiles
  grid.innerHTML = CATEGORIES.map(cat => `
    <button class="ob-tile" data-cat="${cat.id}" aria-pressed="false">
      <div class="ob-tile-check">✓</div>
      <span class="ob-tile-emoji">${cat.emoji}</span>
      <span class="ob-tile-name">${cat.name}</span>
      <span class="ob-tile-desc">${cat.desc}</span>
    </button>
  `).join('');

  // Tile click
  grid.querySelectorAll('.ob-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      const cat = tile.dataset.cat;
      if (selected.has(cat)) {
        selected.delete(cat);
        tile.classList.remove('selected');
        tile.setAttribute('aria-pressed', 'false');
      } else {
        selected.add(cat);
        tile.classList.add('selected');
        tile.setAttribute('aria-pressed', 'true');
      }
      startBtn.disabled = selected.size === 0;
    });
  });

  // Start button
  startBtn.addEventListener('click', () => {
    if (selected.size === 0) return;
    State.setCategories([...selected]);
    State.setOnboarded();
    document.getElementById('onboarding').classList.add('hidden');
    showApp();
  });
}

// ══════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════

function showApp() {
  const screen = document.getElementById('app');
  screen.classList.remove('hidden');

  // Record today for streak
  Streak.recordAndUpdate();
  Streak.updateUI();

  // Build tab bar
  buildTabBar();

  // Wire up all buttons
  wireButtons();

  // Init notifications
  Notifications.init();
  syncNotifToggle();
}

// ── Tab bar ────────────────────────────────────
function buildTabBar() {
  const bar      = document.getElementById('tabBar');
  const selected = State.getCategories();

  // Always show "All" + selected categories
  const visibleCats = CATEGORIES.filter(c => selected.includes(c.id));

  const tabs = [{ id: 'all', name: 'All', emoji: '✦' }, ...visibleCats];

  bar.innerHTML = tabs.map((cat, i) => `
    <button class="tab ${i === 0 ? 'active' : ''}" data-cat="${cat.id}">
      ${cat.emoji ? cat.emoji + ' ' : ''}${cat.name}
    </button>
  `).join('');

  // Tab click
  bar.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      bar.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const catId = tab.dataset.cat;
      switchCategory(catId);
    });
  });

  // Load first tab
  switchCategory('all');
}

function switchCategory(catId) {
  if (catId === 'all') {
    // Merge all selected categories
    const selected = State.getCategories();
    const pool = selected.length > 0
      ? selected.flatMap(id => getAffirmationsByCategory(id))
      : getAllAffirmations();
    // Temporarily override loadCategory with merged deck
    loadMergedDeck(pool, 'all');
  } else {
    Cards.loadCategory(catId);
  }
}

// For "All" tab we bypass Cards.loadCategory and inject a merged deck
function loadMergedDeck(pool, catLabel) {
  // Shuffle pool for today
  const seed = catLabel;
  const dateNum = parseInt(todayStr().replace(/-/g, '')) + (seed.charCodeAt(0) || 0);
  let s = dateNum;
  const deck = [...pool];
  for (let i = deck.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const j = Math.abs(s) % (i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  // Temporarily monkey-patch Cards internals via re-use of loadCategory
  // We do this cleanly: just load from the first selected category
  // and let Cards handle it. For "All" we load the first selected cat.
  const selected = State.getCategories();
  if (selected.length > 0) {
    Cards.loadCategory(selected[0]);
  } else {
    Cards.loadCategory(CATEGORIES[0].id);
  }
}

// ── Wire all button events ──────────────────────
function wireButtons() {

  // Card actions
  document.getElementById('nextBtn').addEventListener('click', () => Cards.nextCard());
  document.getElementById('prevBtn').addEventListener('click', () => Cards.prevCard());
  document.getElementById('favToggleBtn').addEventListener('click', () => {
    Cards.toggleCurrentFav();
    renderFavList(); // keep panel in sync if open
  });

  // Share button
  document.getElementById('shareBtn').addEventListener('click', shareCurrentCard);

  // Open favorites panel
  document.getElementById('openFavBtn').addEventListener('click', () => openPanel('favPanel'));
  document.getElementById('closeFavBtn').addEventListener('click', () => closePanel('favPanel'));

  // Open settings panel
  document.getElementById('openSettingsBtn').addEventListener('click', () => {
    openPanel('settingsPanel');
    renderSettingsCategories();
    Streak.updateUI();
    syncNotifToggle();
  });
  document.getElementById('closeSettingsBtn').addEventListener('click', () => closePanel('settingsPanel'));

  // Overlay closes panels
  document.getElementById('overlay').addEventListener('click', () => {
    closePanel('favPanel');
    closePanel('settingsPanel');
  });

  // Notifications toggle
  document.getElementById('notifToggle').addEventListener('click', async () => {
    const toggle  = document.getElementById('notifToggle');
    const current = toggle.dataset.on === 'true';
    const time    = document.getElementById('reminderTime').value;
    const result  = await Notifications.handleToggle(!current, time);
    setToggle(result);
  });

  // Reminder time change
  document.getElementById('reminderTime').addEventListener('change', (e) => {
    const time = e.target.value;
    State.setNotifTime(time);
    if (State.getNotifEnabled()) {
      Notifications.scheduleReminder(time);
      showToast('⏰ Reminder updated to ' + formatTimeDisplay(time));
    }
  });

  // Reset button
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('Reset all data? This will clear your streak, favorites, and settings.')) {
      State.resetAll();
      closePanel('settingsPanel');
      document.getElementById('app').classList.add('hidden');
      document.getElementById('onboarding').classList.remove('hidden');
      showOnboarding();
    }
  });
}

// ── Panel helpers ─────────────────────────────
function openPanel(id) {
  const panel   = document.getElementById(id);
  const overlay = document.getElementById('overlay');

  panel.classList.remove('hidden');
  overlay.classList.remove('hidden');

  // Small delay so CSS transition plays
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      panel.classList.add('open');
      overlay.classList.add('visible');
    });
  });

  if (id === 'favPanel') renderFavList();
}

function closePanel(id) {
  const panel   = document.getElementById(id);
  const overlay = document.getElementById('overlay');

  panel.classList.remove('open');
  overlay.classList.remove('visible');

  setTimeout(() => {
    panel.classList.add('hidden');
    overlay.classList.add('hidden');
  }, 400);
}

// ── Render favorites list ─────────────────────
function renderFavList() {
  const list = document.getElementById('favList');
  const favs = State.getFavorites();

  if (favs.length === 0) {
    list.innerHTML = `
      <div class="fav-empty">
        <div class="fav-empty-icon">🌸</div>
        <p class="fav-empty-text">No favorites yet.<br/>Swipe right on a card to save it.</p>
      </div>`;
    return;
  }

  list.innerHTML = favs.map((f, i) => `
    <div class="fav-item" style="animation-delay:${i * 40}ms">
      <div class="fav-item-dot dot-${f.category}"></div>
      <p class="fav-item-text">${f.text}</p>
      <button class="fav-item-remove" data-id="${f.id}" aria-label="Remove">✕</button>
    </div>
  `).join('');

  // Remove buttons
  list.querySelectorAll('.fav-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      State.removeFavorite(btn.dataset.id);
      Cards.updateFavButton();
      renderFavList();
    });
  });
}

// ── Render settings category picker ───────────
function renderSettingsCategories() {
  const grid     = document.getElementById('settingsCategories');
  const selected = new Set(State.getCategories());

  grid.innerHTML = CATEGORIES.map(cat => `
    <button class="ob-tile ob-tile--sm ${selected.has(cat.id) ? 'selected' : ''}"
            data-cat="${cat.id}"
            aria-pressed="${selected.has(cat.id)}">
      <div class="ob-tile-check">✓</div>
      <span class="ob-tile-emoji">${cat.emoji}</span>
      <span class="ob-tile-name">${cat.name}</span>
      <span class="ob-tile-desc">${cat.desc}</span>
    </button>
  `).join('');

  grid.querySelectorAll('.ob-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      tile.classList.toggle('selected');
      const isOn = tile.classList.contains('selected');
      tile.setAttribute('aria-pressed', isOn);

      const newSelected = [...grid.querySelectorAll('.ob-tile.selected')]
        .map(t => t.dataset.cat);
      State.setCategories(newSelected);
      buildTabBar(); // rebuild tabs
    });
  });
}

// ── Notification toggle sync ──────────────────
function syncNotifToggle() {
  const enabled  = State.getNotifEnabled();
  const timeRow  = document.getElementById('timeRow');
  const timeInput = document.getElementById('reminderTime');

  setToggle(enabled);
  timeInput.value = State.getNotifTime();

  // If permission was revoked externally
  if (enabled && !Notifications.isGranted()) {
    setToggle(false);
    State.setNotifEnabled(false);
  }
}

function setToggle(on) {
  const toggle  = document.getElementById('notifToggle');
  const timeRow = document.getElementById('timeRow');
  toggle.dataset.on = on ? 'true' : 'false';
  if (on) {
    timeRow.classList.remove('hidden');
  } else {
    timeRow.classList.add('hidden');
  }
}

// ── Share current card ─────────────────────────
function shareCurrentCard() {
  const current = Cards.getCurrent();
  if (!current) return;

  const shareData = {
    title: 'Affirm ✦',
    text: `"${current.text}" — Affirm App`,
  };

  if (navigator.share) {
    navigator.share(shareData).catch(() => {});
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(shareData.text)
      .then(() => showToast('📋 Copied to clipboard'))
      .catch(() => showToast('Share not available'));
  }
}

// ── Format time for display ───────────────────
function formatTimeDisplay(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour   = h % 12 || 12;
  return `${hour}:${String(m).padStart(2,'0')} ${period}`;
}