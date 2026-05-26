// ═══════════════════════════════════════════════
// AFFIRM — cards.js
// Card rendering, swipe gesture, stack management
// ═══════════════════════════════════════════════

const Cards = (() => {

  // ── State ────────────────────────────────────
  let currentCategory = null;
  let deck            = [];   // array of affirmation objects for active category
  let currentIndex    = 0;    // index of the top card in deck
  let isAnimating     = false;

  // ── DOM refs ─────────────────────────────────
  const stack   = () => document.getElementById('cardStack');
  const hint    = () => document.getElementById('swipeHint');
  const favBtn  = () => document.getElementById('favToggleBtn');
  const heartEl = () => document.getElementById('heartIcon');

  // ── Public: load a category ──────────────────
  function loadCategory(categoryId) {
    currentCategory = categoryId;
    // Restore saved index for this category
    currentIndex = State.getCardIndex(categoryId);
    deck = getAffirmationsByCategory(categoryId);

    // Shuffle for freshness (but keep index-based navigation)
    // We do a seeded shuffle based on the date so same day = same order
    deck = shuffleForToday(deck, categoryId);

    render();
    updateFavButton();
  }

  // ── Render top 3 cards ───────────────────────
  function render() {
    const el = stack();
    el.innerHTML = '';

    if (deck.length === 0) {
      el.innerHTML = `
        <div class="card-empty">
          <div class="card-empty-icon">🌿</div>
          <p class="card-empty-text">No affirmations for<br/>this category yet.</p>
        </div>`;
      return;
    }

    // Wrap index
    const total = deck.length;
    const idx0  = currentIndex % total;
    const idx1  = (currentIndex + 1) % total;
    const idx2  = (currentIndex + 2) % total;

    // Build 3 cards, back to front
    const card2 = buildCard(deck[idx2], 'card--behind-2');
    const card1 = buildCard(deck[idx1], 'card--behind-1');
    const card0 = buildCard(deck[idx0], 'card--top');

    el.appendChild(card2);
    el.appendChild(card1);
    el.appendChild(card0);

    // Attach swipe to top card
    attachSwipe(card0, deck[idx0]);

    // Show hint if not seen yet
    if (!State.getHintShown()) {
      hint().classList.remove('hide');
    } else {
      hint().classList.add('hide');
    }
  }

  // ── Build a single card element ──────────────
  function buildCard(affirmation, stackClass) {
    const el = document.createElement('div');
    el.className = `card ${stackClass}`;
    el.dataset.category = affirmation.category;
    el.dataset.id = affirmation.id;

    const catData = CATEGORIES.find(c => c.id === affirmation.category) || {};
    const total   = deck.length;
    const num     = (currentIndex % total) + 1;

    el.innerHTML = `
      <div class="card-inner">
        <span class="card-category">${catData.name || ''}</span>
        <div class="card-ornament">✦</div>
        <p class="card-quote">${affirmation.text}</p>
        <span class="card-num">${num} / ${total}</span>
        <div class="card-like-badge">SAVE ♥</div>
        <div class="card-skip-badge">NEXT →</div>
      </div>
    `;

    if (stackClass === 'card--top') {
      el.classList.add('entering');
    }

    return el;
  }

  // ── Swipe gesture ─────────────────────────────
  function attachSwipe(cardEl, affirmation) {
    let startX = 0, startY = 0;
    let currentX = 0;
    let isDragging = false;

    const likeBadge = cardEl.querySelector('.card-like-badge');
    const skipBadge = cardEl.querySelector('.card-skip-badge');

    // Pointer events (works for both touch and mouse)
    cardEl.addEventListener('pointerdown', onStart, { passive: true });
    cardEl.addEventListener('pointermove', onMove, { passive: true });
    cardEl.addEventListener('pointerup',   onEnd);
    cardEl.addEventListener('pointercancel', onEnd);

    function onStart(e) {
      if (isAnimating) return;
      startX    = e.clientX;
      startY    = e.clientY;
      currentX  = 0;
      isDragging = false;
      cardEl.style.transition = 'none';
    }

    function onMove(e) {
      if (isAnimating) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      // Ignore mostly-vertical scrolls
      if (!isDragging && Math.abs(dy) > Math.abs(dx)) return;

      isDragging = true;
      currentX = dx;

      const rotate = dx * 0.08; // tilt factor
      const liftY  = Math.abs(dx) * 0.04;
      cardEl.style.transform = `translateX(${dx}px) rotate(${rotate}deg) translateY(-${liftY}px)`;

      // Show direction badges
      const threshold = 40;
      if (dx > threshold) {
        likeBadge.style.opacity = Math.min((dx - threshold) / 60, 1);
        skipBadge.style.opacity = 0;
      } else if (dx < -threshold) {
        skipBadge.style.opacity = Math.min((-dx - threshold) / 60, 1);
        likeBadge.style.opacity = 0;
      } else {
        likeBadge.style.opacity = 0;
        skipBadge.style.opacity = 0;
      }
    }

    function onEnd(e) {
      if (!isDragging) return;
      isDragging = false;

      likeBadge.style.opacity = 0;
      skipBadge.style.opacity = 0;

      const SWIPE_THRESHOLD = 80;

      if (currentX > SWIPE_THRESHOLD) {
        // Swipe right → save to favorites
        flyOut(cardEl, 'right');
        hideHint();
        State.addFavorite(affirmation);
        showToast('✦ Saved to favorites');
        advanceCard();
        triggerHaptic();

      } else if (currentX < -SWIPE_THRESHOLD) {
        // Swipe left → next card
        flyOut(cardEl, 'left');
        hideHint();
        advanceCard();
        triggerHaptic();

      } else {
        // Snap back
        cardEl.style.transition = 'transform 0.35s var(--ease-spring)';
        cardEl.style.transform  = '';
      }
    }
  }

  // ── Fly out animation then re-render ─────────
  function flyOut(cardEl, direction) {
    isAnimating = true;
    cardEl.classList.add(direction === 'left' ? 'fly-left' : 'fly-right');
    setTimeout(() => {
      isAnimating = false;
    }, 450);
  }

  // ── Advance to next card ──────────────────────
  function advanceCard() {
    currentIndex = (currentIndex + 1) % deck.length;
    State.setCardIndex(currentCategory, currentIndex);

    // Small delay so fly animation is visible before re-render
    setTimeout(() => {
      render();
      updateFavButton();
    }, 260);
  }

  // ── Go back to previous card ──────────────────
  function prevCard() {
    if (isAnimating) return;
    currentIndex = (currentIndex - 1 + deck.length) % deck.length;
    State.setCardIndex(currentCategory, currentIndex);
    render();
    updateFavButton();
  }

  // ── Next card (button) ────────────────────────
  function nextCard() {
    if (isAnimating) return;
    const top = stack().querySelector('.card--top');
    if (top) {
      flyOut(top, 'left');
      hideHint();
    }
    advanceCard();
    triggerHaptic();
  }

  // ── Update heart button state ─────────────────
  function updateFavButton() {
    if (deck.length === 0) return;
    const total = deck.length;
    const current = deck[currentIndex % total];
    const isFav = State.isFavorite(current.id);

    const btn = favBtn();
    if (!btn) return;

    if (isFav) {
      btn.classList.add('is-fav');
    } else {
      btn.classList.remove('is-fav');
    }
  }

  // ── Toggle favorite on current card ──────────
  function toggleCurrentFav() {
    if (deck.length === 0) return;
    const total   = deck.length;
    const current = deck[currentIndex % total];
    const added   = State.toggleFavorite(current);

    const btn = favBtn();
    btn.classList.toggle('is-fav', added);

    // Beat animation
    btn.classList.remove('beat');
    void btn.offsetWidth; // reflow to restart
    btn.classList.add('beat');

    showToast(added ? '✦ Saved to favorites' : 'Removed from favorites');
    triggerHaptic();
    return added;
  }

  // ── Get current affirmation ───────────────────
  function getCurrent() {
    if (deck.length === 0) return null;
    return deck[currentIndex % deck.length];
  }

  // ── Helpers ───────────────────────────────────
  function hideHint() {
    const h = hint();
    if (!h) return;
    h.classList.add('hide');
    State.setHintShown();
  }

  function triggerHaptic() {
    if ('vibrate' in navigator) {
      navigator.vibrate(8);
    }
  }

  // Day-seeded shuffle — same cards each day, different each new day
  function shuffleForToday(arr, seed = '') {
    const dateNum = parseInt(todayStr().replace(/-/g, '')) + seed.charCodeAt(0);
    const copy    = [...arr];
    let s = dateNum;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      const j = Math.abs(s) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ── Public API ────────────────────────────────
  return {
    loadCategory,
    nextCard,
    prevCard,
    toggleCurrentFav,
    updateFavButton,
    getCurrent,
  };

})();