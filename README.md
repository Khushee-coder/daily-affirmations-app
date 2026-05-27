# ✦ Aura — Daily Affirmations App

> A premium mobile-first Auraation app built with pure HTML, CSS & JavaScript.
> Inspired by *I Am*, *Calm*, and *Motivation* apps.

---

## 📱 Live Demo

**[Try it live →](https://Khushee-coder.github.io/daily-affirmations-app)**

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🃏 **Swipeable Cards** | Full-screen Auraation cards with swipe gestures — right to save, left to skip |
| 🎯 **Personalization** | Choose your focus categories on first launch; app filters content for you |
| ❤️ **Favorites** | Save any card with a tap or swipe, view your collection anytime |
| 🔥 **Streak Tracker** | Daily streak counter with 7-day calendar view |
| 🔔 **Reminders** | Daily push notification at your chosen time |
| 📴 **Offline Ready** | Works without internet after first load (PWA + Service Worker) |
| 📲 **Installable** | Add to home screen on iOS and Android |

---

## 🎨 Design

Built around a **"Lotus Garden"** color palette — deep midnight greens, moss, warm beige, and dusty rose. Inspired by organic wellness aesthetics, not generic purple gradients.

- **Typography:** DM Serif Display (Affirmations) + DM Sans (UI)
- **Style:** Glassmorphism, radial gradients, smooth spring animations
- **UX:** Touch-first, haptic feedback, micro-interactions on every action

---

## 🗂 Project Structure

```
Aura-app/
├── index.html          ← App shell (single page)
├── manifest.json       ← PWA config
├── sw.js               ← Service worker (offline)
├── css/
│   ├── style.css       ← Variables, layout, topbar, buttons
│   ├── cards.css       ← Card stack and swipe animations
│   ├── panels.css      ← Favorites & settings panels
│   └── onboarding.css  ← First-run screen
├── js/
│   ├── data.js         ← 90 Affirmations across 6 categories
│   ├── state.js        ← localStorage layer
│   ├── cards.js        ← Swipe logic and card rendering
│   ├── streak.js       ← Streak calculation
│   ├── notifications.js← Notification permission & scheduling
│   └── app.js          ← Init, routing, event wiring
└── icons/              ← App icons (192px, 512px)
```

---

## 🚀 Getting Started

### Option 1 — Open directly
Just open `index.html` in any modern browser. No build step needed.

### Option 2 — Local server (recommended for PWA features)
```bash
# Python
python -m http.server 8080

# Node.js
npx serve .
```
Then visit `http://localhost:8080`

### Option 3 — Deploy to GitHub Pages
1. Push this folder to a GitHub repo
2. Go to **Settings → Pages → Deploy from branch → main → / (root)**
3. Your app is live at `https://your-username.github.io/Aura-app`

---

## 📖 How It Works

**Onboarding:** First-time users pick their focus categories from 6 options. This selection is saved and determines which Affirmations appear.

**Cards:** A stack of 3 cards is shown at all times. The top card is fully interactive — drag it left to move on, right to save it. Cards are shuffled daily so every day feels fresh.

**Streak:** Every time you open the app, today's date is recorded. The streak is calculated as the longest run of consecutive days ending today.

**Favorites:** Saved Affirmations are stored in localStorage and viewable anytime from the heart icon in the top bar.

**Notifications:** Uses the Web Notifications API. A custom pre-prompt explains why before the browser dialog appears.

---

## 🛠 Built With

- **HTML5** — semantic, accessible markup
- **CSS3** — custom properties, grid, flexbox, animations
- **Vanilla JavaScript** — no frameworks, no dependencies
- **Web APIs:** Web Notifications, Web Share, Vibration, Service Worker, localStorage

---

## 📸 Screenshots

| Onboarding | Cards | Favorites |
|-----------|-------|-----------|
| *(screenshot)* | *(screenshot)* | *(screenshot)* |

---

## 📝 License

MIT — free to use and modify.