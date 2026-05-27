// ═══════════════════════════════════════════════
// AFFIRM — app.js  (FULL REBUILD)
// Fixed: All tab, streak dots, clean routing
// ═══════════════════════════════════════════════

// ── Global toast ─────────────────────────────
function showToast(message, duration = 2600) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.classList.add('hidden'), 350);
  }, duration);
}

// ── Boot ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const splash = document.getElementById('splash');
    splash.classList.add('fade-out');
    setTimeout(() => {
      splash.classList.add('hidden');
      State.hasOnboarded() ? showApp() : showOnboarding();
    }, 650);
  }, 1700);
});

// ══════════════════════════════════════════════
// ONBOARDING
// ══════════════════════════════════════════════
function showOnboarding() {
  const screen   = document.getElementById('onboarding');
  const grid     = document.getElementById('obCategories');
  const startBtn = document.getElementById('startBtn');
  screen.classList.remove('hidden');

  let selected = new Set();

  grid.innerHTML = CATEGORIES.map(cat => `
    <button class="ob-tile" data-cat="${cat.id}" aria-pressed="false">
      <div class="ob-tile-check">✓</div>
      <span class="ob-tile-emoji">${cat.emoji}</span>
      <span class="ob-tile-name">${cat.name}</span>
      <span class="ob-tile-desc">${cat.desc}</span>
    </button>
  `).join('');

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

  startBtn.addEventListener('click', () => {
    if (!selected.size) return;
    State.setCategories([...selected]);
    State.setOnboarded();
    screen.classList.add('hidden');
    showApp();
  });
}

// ══════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════
function showApp() {
  document.getElementById('app').classList.remove('hidden');
  Streak.recordAndUpdate();
  Streak.updateUI();
  buildTabBar();
  wireButtons();
  Notifications.init();
  syncNotifToggle();
}

// ── Tab bar ───────────────────────────────────
function buildTabBar() {
  const bar      = document.getElementById('tabBar');
  const selected = State.getCategories();
  const cats     = CATEGORIES.filter(c => selected.includes(c.id));
  const tabs     = [{ id: 'all', name: 'All', emoji: '✦' }, ...cats];

  bar.innerHTML = tabs.map((c, i) => `
    <button class="tab ${i === 0 ? 'active' : ''}" data-cat="${c.id}">
      ${c.emoji} ${c.name}
    </button>
  `).join('');

  bar.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      bar.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      switchCategory(tab.dataset.cat);
    });
  });

  // Load All tab by default
  switchCategory('all');
}

// ── Switch category ───────────────────────────
// FIX: "All" now correctly merges all selected categories
function switchCategory(catId) {
  if (catId === 'all') {
    const selected = State.getCategories();
    const pool = selected.length > 0
      ? selected.flatMap(id => getAffirmationsByCategory(id))
      : getAllAffirmations();
    Cards.loadDeck(pool, 'all');
  } else {
    Cards.loadCategory(catId);
  }
}

// ── Wire buttons ──────────────────────────────
function wireButtons() {
  document.getElementById('nextBtn').addEventListener('click', () => Cards.nextCard());
  document.getElementById('prevBtn').addEventListener('click', () => Cards.prevCard());

  document.getElementById('favToggleBtn').addEventListener('click', () => {
    Cards.toggleCurrentFav();
    renderFavList();
  });

  document.getElementById('shareBtn').addEventListener('click', shareCurrentCard);

  document.getElementById('openFavBtn').addEventListener('click', () => openPanel('favPanel'));
  document.getElementById('closeFavBtn').addEventListener('click', () => closePanel('favPanel'));

  document.getElementById('openSettingsBtn').addEventListener('click', () => {
    openPanel('settingsPanel');
    renderSettingsCategories();
    Streak.updateUI();
    syncNotifToggle();
  });
  document.getElementById('closeSettingsBtn').addEventListener('click', () => closePanel('settingsPanel'));

  document.getElementById('overlay').addEventListener('click', () => {
    closePanel('favPanel');
    closePanel('settingsPanel');
  });

  document.getElementById('notifToggle').addEventListener('click', async () => {
    const toggle  = document.getElementById('notifToggle');
    const current = toggle.dataset.on === 'true';
    const time    = document.getElementById('reminderTime').value;
    const result  = await Notifications.handleToggle(!current, time);
    setToggle(result);
  });

  document.getElementById('reminderTime').addEventListener('change', e => {
    const time = e.target.value;
    State.setNotifTime(time);
    if (State.getNotifEnabled()) {
      Notifications.scheduleReminder(time);
      showToast('⏰ Reminder updated to ' + formatTime(time));
    }
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('Reset all data? This clears your streak, favorites, and settings.')) {
      State.resetAll();
      closePanel('settingsPanel');
      document.getElementById('app').classList.add('hidden');
      showOnboarding();
    }
  });
}

// ── Panels ────────────────────────────────────
function openPanel(id) {
  const panel   = document.getElementById(id);
  const overlay = document.getElementById('overlay');
  panel.classList.remove('hidden');
  overlay.classList.remove('hidden');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    panel.classList.add('open');
    overlay.classList.add('visible');
  }));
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
  }, 420);
}

// ── Favorites list ────────────────────────────
function renderFavList() {
  const list = document.getElementById('favList');
  const favs = State.getFavorites();

  if (!favs.length) {
    list.innerHTML = `
      <div class="fav-empty">
        <div class="fav-empty-icon">🌸</div>
        <p class="fav-empty-text">No favorites yet.<br/>Swipe right on a card to save it.</p>
      </div>`;
    return;
  }

  list.innerHTML = favs.map((f, i) => `
    <div class="fav-item" style="animation-delay:${i * 45}ms">
      <div class="fav-item-dot dot-${f.category}"></div>
      <p class="fav-item-text">${f.text}</p>
      <button class="fav-item-remove" data-id="${f.id}" aria-label="Remove">✕</button>
    </div>
  `).join('');

  list.querySelectorAll('.fav-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      State.removeFavorite(btn.dataset.id);
      Cards.updateFavButton();
      renderFavList();
    });
  });
}

// ── Settings categories ───────────────────────
function renderSettingsCategories() {
  const grid     = document.getElementById('settingsCategories');
  const selected = new Set(State.getCategories());

  grid.innerHTML = CATEGORIES.map(cat => `
    <button class="ob-tile ${selected.has(cat.id) ? 'selected' : ''}"
            data-cat="${cat.id}" aria-pressed="${selected.has(cat.id)}">
      <div class="ob-tile-check">✓</div>
      <span class="ob-tile-emoji">${cat.emoji}</span>
      <span class="ob-tile-name">${cat.name}</span>
      <span class="ob-tile-desc">${cat.desc}</span>
    </button>
  `).join('');

  grid.querySelectorAll('.ob-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      tile.classList.toggle('selected');
      const on = tile.classList.contains('selected');
      tile.setAttribute('aria-pressed', on);
      const newSel = [...grid.querySelectorAll('.ob-tile.selected')].map(t => t.dataset.cat);
      State.setCategories(newSel);
      buildTabBar();
    });
  });
}

// ── Notification toggle ───────────────────────
function syncNotifToggle() {
  const enabled = State.getNotifEnabled() && Notifications.isGranted();
  setToggle(enabled);
  document.getElementById('reminderTime').value = State.getNotifTime();
}

function setToggle(on) {
  const toggle  = document.getElementById('notifToggle');
  const timeRow = document.getElementById('timeRow');
  toggle.dataset.on = on ? 'true' : 'false';
  timeRow.classList.toggle('hidden', !on);
}

// ── Share ─────────────────────────────────────
function shareCurrentCard() {
  const current = Cards.getCurrent();
  if (!current) return;
  const shareData = { title: 'Aura ✦', text: `"${current.text}" — Aura` };
  if (navigator.share) {
    navigator.share(shareData).catch(() => {});
  } else {
    navigator.clipboard?.writeText(shareData.text)
      .then(() => showToast('📋 Copied to clipboard'))
      .catch(() => showToast('Share not available'));
  }
}

// ── Format time ───────────────────────────────
function formatTime(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour   = h % 12 || 12;
  return `${hour}:${String(m).padStart(2,'0')} ${period}`;
}
