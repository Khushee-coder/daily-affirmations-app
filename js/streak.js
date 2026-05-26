// ═══════════════════════════════════════════════
// AFFIRM — streak.js
// Streak calculation and 7-day calendar dots
// ═══════════════════════════════════════════════

const Streak = (() => {

  // ── Calculate current streak ──────────────────
  // A streak = consecutive days ending today (or yesterday)
  function calculate() {
    const dates = State.getStreakDates();
    if (dates.length === 0) return 0;

    // Sort descending
    const sorted = [...new Set(dates)].sort().reverse();
    const today  = todayStr();

    // Streak must include today or yesterday to be "active"
    if (sorted[0] !== today && sorted[0] !== yesterday()) return 0;

    let streak = 0;
    let check  = sorted[0] === today ? today : yesterday();

    for (const d of sorted) {
      if (d === check) {
        streak++;
        check = prevDay(check);
      } else if (d < check) {
        break;
      }
    }

    return streak;
  }

  // ── Record today's visit and update best ──────
  function recordAndUpdate() {
    State.recordToday();
    const current = calculate();
    const best    = State.getStreakBest();
    if (current > best) {
      State.setStreakBest(current);
    }
    return current;
  }

  // ── Render the 7-day dot row ──────────────────
  function renderWeekDots() {
    const container = document.getElementById('weekDots');
    if (!container) return;

    const dates    = new Set(State.getStreakDates());
    const today    = todayStr();
    const dayNames = ['S','M','T','W','T','F','S'];
    const days     = [];

    // Build last 7 days oldest → newest
    for (let i = 6; i >= 0; i--) {
      const d     = daysAgo(i);
      const jsDay = new Date(d + 'T00:00:00').getDay(); // 0=Sun
      days.push({
        dateStr: d,
        label:   dayNames[jsDay],
        active:  dates.has(d),
        isToday: d === today,
      });
    }

    container.innerHTML = days.map(d => `
      <div class="week-dot">
        <span class="week-dot-label">${d.label}</span>
        <div class="week-dot-circle ${d.active ? 'active' : ''} ${d.isToday ? 'today' : ''}">
          ${d.active ? '✓' : ''}
        </div>
      </div>
    `).join('');
  }

  // ── Update all streak UI ──────────────────────
  function updateUI() {
    const current = calculate();
    const best    = State.getStreakBest();

    // Top bar pill
    const pill = document.getElementById('streakNum');
    if (pill) pill.textContent = current;

    // Settings panel
    const bigNum = document.getElementById('streakBigNum');
    if (bigNum) bigNum.textContent = current;

    const bestEl = document.getElementById('streakBest');
    if (bestEl) bestEl.textContent = best;

    renderWeekDots();
    return current;
  }

  // ── Date helpers ─────────────────────────────
  function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
  }

  function yesterday() {
    return daysAgo(1);
  }

  function prevDay(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  }

  // ── Public API ───────────────────────────────
  return {
    calculate,
    recordAndUpdate,
    updateUI,
    renderWeekDots,
  };

})();