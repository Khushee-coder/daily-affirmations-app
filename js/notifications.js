// ═══════════════════════════════════════════════
// AFFIRM — notifications.js
// Push notification permission flow + scheduling
// ═══════════════════════════════════════════════

const Notifications = (() => {

  const isSupported = () => 'Notification' in window;

  // ── Request permission with custom pre-prompt ─
  async function requestPermission() {
    if (!isSupported()) {
      showToast('Notifications not supported on this browser');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      showToast('Please enable notifications in your browser settings');
      return false;
    }

    // Ask the browser
    const result = await Notification.requestPermission();
    return result === 'granted';
  }

  // ── Schedule a daily reminder ─────────────────
  // Web Notifications can't be scheduled natively,
  // so we use a service worker + a timed trigger approach.
  // For browsers without SW scheduling, we use a sessionStorage
  // timer that fires once per session if the user has the tab open.
  function scheduleReminder(timeStr) {
    if (!isSupported() || Notification.permission !== 'granted') return;

    // Clear any existing timer
    clearExistingTimer();

    const [hours, minutes] = timeStr.split(':').map(Number);
    const now  = new Date();
    const next = new Date();
    next.setHours(hours, minutes, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1); // tomorrow

    const delay = next.getTime() - now.getTime();
    const timerId = setTimeout(() => {
      sendNotification();
      // Re-schedule for same time tomorrow
      scheduleReminder(timeStr);
    }, delay);

    // Store timer id for cleanup
    window._affirmTimerId = timerId;
  }

  function clearExistingTimer() {
    if (window._affirmTimerId) {
      clearTimeout(window._affirmTimerId);
      window._affirmTimerId = null;
    }
  }

  // ── Send the notification ─────────────────────
  function sendNotification() {
    if (!isSupported() || Notification.permission !== 'granted') return;

    const affirmations = [
      "Today is full of possibility. You are ready.",
      "You are stronger than any challenge you face.",
      "This is your moment. Begin.",
      "Your daily affirmation is waiting for you. ✦",
      "A few minutes of intention can transform your day.",
      "You deserve to feel good about who you are.",
    ];

    const text = affirmations[Math.floor(Math.random() * affirmations.length)];

    try {
      new Notification('Affirm ✦', {
        body: text,
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
        vibrate: [200, 100, 200],
        tag: 'affirm-daily',
        requireInteraction: false,
      });
    } catch (e) {
      console.warn('Notification failed:', e);
    }
  }

  // ── Toggle handler ────────────────────────────
  async function handleToggle(enabled, timeStr) {
    if (enabled) {
      const granted = await requestPermission();
      if (granted) {
        State.setNotifEnabled(true);
        scheduleReminder(timeStr);
        showToast('🔔 Reminder set for ' + formatTime(timeStr));
        return true;
      } else {
        State.setNotifEnabled(false);
        return false;
      }
    } else {
      clearExistingTimer();
      State.setNotifEnabled(false);
      showToast('Reminder turned off');
      return false;
    }
  }

  // ── Init: restore from saved state ───────────
  function init() {
    if (State.getNotifEnabled() && isSupported() && Notification.permission === 'granted') {
      scheduleReminder(State.getNotifTime());
    }
  }

  // ── Helper: 08:00 → 8:00 AM ──────────────────
  function formatTime(timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour   = h % 12 || 12;
    return `${hour}:${String(m).padStart(2,'0')} ${period}`;
  }

  return {
    init,
    handleToggle,
    scheduleReminder,
    isGranted: () => isSupported() && Notification.permission === 'granted',
  };

})();