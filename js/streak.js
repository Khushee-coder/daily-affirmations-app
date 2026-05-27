// ═══════════════════════════════════════════════
// AFFIRM — streak.js  (FIXED)
// Correct consecutive-day calculation + dot order
// ═══════════════════════════════════════════════

const Streak = (() => {

  function calculate() {
    const dates = State.getStreakDates();
    if (!dates.length) return 0;

    const unique = [...new Set(dates)].sort().reverse();
    const today  = todayStr();
    const yest   = daysAgo(1);

    // Streak must touch today or yesterday to be active
    if (unique[0] !== today && unique[0] !== yest) return 0;

    let streak = 0;
    let expect = unique[0];

    for (const d of unique) {
      if (d === expect) {
        streak++;
        expect = prevDay(expect);
      } else {
        break;
      }
    }
    return streak;
  }

  function recordAndUpdate() {
    State.recordToday();
    const current = calculate();
    if (current > State.getStreakBest()) State.setStreakBest(current);
    return current;
  }

  // ── 7-day dot row (Mon–Sun ending today) ─────
  function renderWeekDots() {
    const container = document.getElementById('weekDots');
    if (!container) return;

    const dates    = new Set(State.getStreakDates());
    const today    = todayStr();
    // Day labels in order Sun=0…Sat=6
    const dayNames = ['S','M','T','W','T','F','S'];

    // Build last 7 days oldest→newest
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d   = daysAgo(i);
      const dow = new Date(d + 'T12:00:00').getDay(); // use noon to avoid DST edge
      days.push({
        dateStr: d,
        label:   dayNames[dow],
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

  function updateUI() {
    const current = calculate();
    const best    = State.getStreakBest();

    const pill = document.getElementById('streakNum');
    if (pill) pill.textContent = current;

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

  function prevDay(dateStr) {
    const d = new Date(dateStr + 'T12:00:00');
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  }

  return { calculate, recordAndUpdate, updateUI, renderWeekDots };

})();