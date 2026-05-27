// ═══════════════════════════════════════════════
// AFFIRM — cards.js  (FULL REBUILD)
// Clean transitions — no text overlap
// ═══════════════════════════════════════════════

const Cards = (() => {

  let deck         = [];
  let currentIndex = 0;
  let catId        = null;
  let isAnimating  = false;

  const stackEl  = () => document.getElementById('cardStack');
  const hintEl   = () => document.getElementById('swipeHint');
  const favBtnEl = () => document.getElementById('favToggleBtn');

  // ── Load a category ──────────────────────────
  function loadCategory(categoryId) {
    catId        = categoryId;
    deck         = shuffleForToday(getAffirmationsByCategory(categoryId), categoryId);
    currentIndex = State.getCardIndex(categoryId) % Math.max(deck.length, 1);
    isAnimating  = false;
    render();
    updateFavButton();
  }

  // ── Load an arbitrary deck (for "All" tab) ───
  function loadDeck(affirmations, deckId) {
    catId        = deckId;
    deck         = shuffleForToday(affirmations, deckId);
    currentIndex = 0;
    isAnimating  = false;
    render();
    updateFavButton();
  }

  // ── Render the 3-card stack ──────────────────
  function render() {
    const el = stackEl();
    el.innerHTML = '';

    if (!deck.length) {
      el.innerHTML = `
        <div class="card-empty">
          <div class="card-empty-icon">🌸</div>
          <p class="card-empty-text">No affirmations here yet.<br/>Select more categories in Settings.</p>
        </div>`;
      return;
    }

    const total = deck.length;
    const i0 = currentIndex % total;
    const i1 = (currentIndex + 1) % total;
    const i2 = (currentIndex + 2) % total;

    // Append back→front so z-index stacking works
    el.appendChild(buildCard(deck[i2], 'card--behind-2', i0, total));
    el.appendChild(buildCard(deck[i1], 'card--behind-1', i0, total));
    const topCard = buildCard(deck[i0], 'card--top', i0, total);
    el.appendChild(topCard);

    attachSwipe(topCard, deck[i0]);

    // Hint
    if (!State.getHintShown()) {
      hintEl().classList.remove('hide');
    } else {
      hintEl().classList.add('hide');
    }
  }

  // ── Build one card element ───────────────────
  function buildCard(affirmation, stackClass, topIdx, total) {
    const el  = document.createElement('div');
    el.className      = `card ${stackClass}`;
    el.dataset.category = affirmation.category;
    el.dataset.id       = affirmation.id;

    const catData = CATEGORIES.find(c => c.id === affirmation.category) || {};
    const num     = (topIdx % total) + 1;

    el.innerHTML = `
      <div class="card-inner">
        <span class="card-category">${catData.name || ''}</span>
        <div class="card-ornament">✦</div>
        <p class="card-quote">${affirmation.text}</p>
        <span class="card-num">${num} / ${total}</span>
        <div class="card-like-badge">SAVE ♥</div>
        <div class="card-skip-badge">NEXT →</div>
      </div>`;
    return el;
  }

  // ── Swipe gesture ────────────────────────────
  function attachSwipe(cardEl, affirmation) {
    let startX = 0, startY = 0, dx = 0;
    let dragging = false, lockAxis = false, isVertical = false;

    const likeBadge = cardEl.querySelector('.card-like-badge');
    const skipBadge = cardEl.querySelector('.card-skip-badge');

    cardEl.addEventListener('pointerdown', e => {
      if (isAnimating) return;
      startX = e.clientX; startY = e.clientY;
      dx = 0; dragging = true; lockAxis = false; isVertical = false;
      cardEl.setPointerCapture(e.pointerId);
      cardEl.style.transition = 'none';
    }, { passive: true });

    cardEl.addEventListener('pointermove', e => {
      if (!dragging || isAnimating) return;
      const mx = e.clientX - startX;
      const my = e.clientY - startY;

      if (!lockAxis) {
        if (Math.abs(mx) < 5 && Math.abs(my) < 5) return;
        lockAxis = true;
        isVertical = Math.abs(my) > Math.abs(mx);
      }

      if (isVertical) return;

      dx = mx;
      const rot  = dx * 0.07;
      const lift = Math.min(Math.abs(dx) * 0.03, 10);
      cardEl.style.transform = `translateX(${dx}px) rotate(${rot}deg) translateY(-${lift}px)`;

      const threshold = 45;
      if (dx > threshold) {
        likeBadge.style.opacity = Math.min((dx - threshold) / 55, 1);
        skipBadge.style.opacity = 0;
      } else if (dx < -threshold) {
        skipBadge.style.opacity = Math.min((-dx - threshold) / 55, 1);
        likeBadge.style.opacity = 0;
      } else {
        likeBadge.style.opacity = 0;
        skipBadge.style.opacity = 0;
      }
    }, { passive: true });

    cardEl.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      likeBadge.style.opacity = 0;
      skipBadge.style.opacity = 0;

      if (isVertical) return;

      if (dx > 80) {
        dismissCard(cardEl, 'right');
        State.addFavorite(affirmation);
        showToast('♥ Saved to favorites');
        triggerHaptic();
      } else if (dx < -80) {
        dismissCard(cardEl, 'left');
        triggerHaptic();
      } else {
        // snap back
        cardEl.style.transition = 'transform 0.38s var(--ease-spring)';
        cardEl.style.transform  = '';
      }
    });

    cardEl.addEventListener('pointercancel', () => {
      dragging = false;
      cardEl.style.transition = 'transform 0.38s var(--ease-spring)';
      cardEl.style.transform  = '';
      likeBadge.style.opacity = 0;
      skipBadge.style.opacity = 0;
    });
  }

  // ── Dismiss top card then advance ────────────
  function dismissCard(cardEl, direction) {
    if (isAnimating) return;
    isAnimating = true;

    hideHint();

    // Fly the top card out
    cardEl.classList.add(direction === 'left' ? 'card--fly-left' : 'card--fly-right');

    // Promote the two behind cards simultaneously
    const behind1 = stackEl().querySelector('.card--behind-1');
    const behind2 = stackEl().querySelector('.card--behind-2');

    if (behind1) {
      behind1.style.transition = 'transform 0.42s var(--ease-spring), opacity 0.42s';
      behind1.style.transform  = 'scale(1) translateY(0px)';
      behind1.style.opacity    = '1';
      behind1.style.zIndex     = '3';
    }
    if (behind2) {
      behind2.style.transition = 'transform 0.42s var(--ease-spring), opacity 0.42s';
      behind2.style.transform  = 'scale(0.94) translateY(18px)';
      behind2.style.opacity    = '0.75';
      behind2.style.zIndex     = '2';
    }

    // After animation completes, rebuild cleanly
    setTimeout(() => {
      currentIndex = (currentIndex + 1) % deck.length;
      State.setCardIndex(catId, currentIndex);
      isAnimating = false;
      render();
      updateFavButton();
    }, 420);
  }

  // ── Button: next ─────────────────────────────
  function nextCard() {
    if (isAnimating) return;
    const top = stackEl().querySelector('.card--top');
    if (top) dismissCard(top, 'left');
  }

  // ── Button: prev ─────────────────────────────
  function prevCard() {
    if (isAnimating) return;
    currentIndex = (currentIndex - 1 + deck.length) % deck.length;
    State.setCardIndex(catId, currentIndex);
    render();
    updateFavButton();
  }

  // ── Toggle fav on current card ───────────────
  function toggleCurrentFav() {
    if (!deck.length) return;
    const current = deck[currentIndex % deck.length];
    const added   = State.toggleFavorite(current);

    const btn = favBtnEl();
    if (!btn) return;
    btn.classList.toggle('is-fav', added);
    btn.classList.remove('beat');
    void btn.offsetWidth;
    btn.classList.add('beat');

    showToast(added ? '♥ Saved to favorites' : 'Removed from favorites');
    triggerHaptic();
  }

  // ── Update heart button ───────────────────────
  function updateFavButton() {
    if (!deck.length) return;
    const current = deck[currentIndex % deck.length];
    const btn     = favBtnEl();
    if (!btn) return;
    btn.classList.toggle('is-fav', State.isFavorite(current.id));
  }

  // ── Get current affirmation ───────────────────
  function getCurrent() {
    if (!deck.length) return null;
    return deck[currentIndex % deck.length];
  }

  // ── Helpers ───────────────────────────────────
  function hideHint() {
    const h = hintEl();
    if (!h) return;
    h.classList.add('hide');
    State.setHintShown();
  }

  function triggerHaptic() {
    if ('vibrate' in navigator) navigator.vibrate(10);
  }

  function shuffleForToday(arr, seed = 'x') {
    const dateNum = parseInt(todayStr().replace(/-/g, '')) + (seed.charCodeAt(0) || 0);
    const copy    = [...arr];
    let s = dateNum;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      const j = Math.abs(s) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  return { loadCategory, loadDeck, nextCard, prevCard, toggleCurrentFav, updateFavButton, getCurrent };

})();
