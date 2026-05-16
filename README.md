# FakeBet 🎰

> A Kalshi-style prediction market game with pretend money. Trade YES/NO contracts on 240+ real-world events, climb the leaderboard, lose nothing but pride.

**Live demo:** *(your GitHub Pages URL goes here once deployed)*

![status](https://img.shields.io/badge/status-playable-41e0a9) ![money](https://img.shields.io/badge/real%20money-%240-f5e663) ![stack](https://img.shields.io/badge/stack-vanilla%20JS%20%2B%20Firebase-ff6166)

---

## What is this

FakeBet is a static web app that lets you trade contracts on prediction markets exactly like [Kalshi](https://kalshi.com), but with completely fake money. Every player starts with **$1,000**. Markets resolve automatically (deterministically — same outcome for everyone) and you keep playing forever.

Markets cover: politics, crypto, tech launches, sports, entertainment, the economy, world events, pop culture, weather, and science. ~240 of them. Prices move every few seconds.

This is a play-money game. There is no gambling, no real currency, no wagering. Outcomes are simulated by a deterministic PRNG seeded by market ID.

---

## Quick start (5 minutes)

You need a free Firebase project to handle Google sign-in and store user balances. Everything else is static — no build step, no server.

### 1. Create a Firebase project

1. Go to https://console.firebase.google.com and **Add project**. Name it whatever (e.g. `fakebet`). You can disable Analytics.
2. Once in the project, click the **`</>`** icon to register a **Web app**. Name it `fakebet-web`. Don't enable Hosting.
3. Firebase shows you a `firebaseConfig` object — copy it.

### 2. Paste your config

Open `js/firebase-config.js` and replace the placeholder block with your real config:

```js
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "fakebet-xxxx.firebaseapp.com",
  projectId: "fakebet-xxxx",
  storageBucket: "fakebet-xxxx.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};
```

### 3. Enable Google sign-in

In the Firebase console:
- **Authentication** → **Get started** → **Sign-in method** tab → enable **Google** → save.
- (Optional but recommended) Set a support email at the bottom of the Google provider settings.

### 4. Enable Firestore

- **Firestore Database** → **Create database** → start in **Production mode** → pick a region close to you (e.g. `us-central`).
- Once it's created, go to the **Rules** tab and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // User profiles — public read (for leaderboard + profile search),
    // owner-only writes.
    match /users/{uid} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == uid;

      // Trade history is private to the owner.
      match /history/{doc} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
    }

    // Username reservations — public read (for search), owner-only writes.
    match /usernames/{name} {
      allow read: if true;
      allow create, update: if request.auth != null
                            && request.resource.data.uid == request.auth.uid;
      allow delete: if request.auth != null
                    && resource.data.uid == request.auth.uid;
    }
  }
}
```

Click **Publish**.

### 5. Run it locally

You can't just double-click `index.html` — Firebase Auth needs a real HTTP origin. Use any static server:

```bash
# Python (already installed on most machines)
python3 -m http.server 5500

# OR Node
npx serve .

# OR VS Code "Live Server" extension
```

Open http://localhost:5500 and sign in with Google. Pick a username. You should land in the trading floor with $1,000.

---

## Deploying to GitHub Pages

1. Push this folder to a GitHub repo.
2. Repo → **Settings** → **Pages** → Source = `Deploy from a branch` → Branch = `main` / `/ (root)` → Save.
3. Wait ~30 seconds. Your site is live at `https://<your-username>.github.io/<repo-name>/`.
4. **Important:** go back to Firebase → **Authentication** → **Settings** → **Authorized domains** → click **Add domain** → paste `<your-username>.github.io`. Without this, Google sign-in will fail on the deployed site.

That's it. Tell your friends the URL.

---

## How the game works

**Buying a contract.** Every market has a YES price and a NO price (they sum to 100¢). Pick a side, choose how many contracts to buy. You pay `qty × price` plus a tiny fee.

**At resolution.** When a market's deadline hits, it resolves YES or NO (weighted by its current price). Winners get **$1.00 per contract**. Losers get **$0**. Resolution happens automatically the next time you open the app — you'll see a toast summarizing winnings/losses.

**Selling early.** You can sell any holding at the current market price. Useful for locking in profit when a market moved in your favor, or cutting losses when it's tanking.

**Fees.** ~7% of expected variance per contract, with a 1¢ floor. Higher near 50/50 markets (where variance is highest), lower near the edges. Always shown in the trade preview.

**Price movement.** Each market has a base price and a volatility. Every 30 seconds (game time), prices do a mean-reverting random walk seeded deterministically by market ID + tick number, so all players see the same prices.

**Market resolution.** Deadlines are set deterministically per market ID, ranging from a few days to a few weeks from May 2026. Outcomes are also deterministic, but unknown until the deadline passes.

---

## Project structure

```
fakebet/
├── index.html          ← landing page (sign-in, animated background)
├── app.html            ← trading app shell
├── css/
│   ├── base.css        ← design tokens, buttons, shared utilities
│   ├── landing.css     ← landing page styles + ticker animation
│   └── app.css         ← trading floor, modals, profile, leaderboard
└── js/
    ├── firebase-config.js   ← YOUR config goes here
    ├── markets-data.js      ← 240+ prediction markets
    ├── markets-engine.js    ← deterministic price simulator + resolution
    ├── auth.js              ← Google sign-in, profile, usernames, leaderboard
    ├── trading.js           ← buy / sell / auto-resolve (Firestore transactions)
    └── app.js               ← UI controller (views, routing, modals)
```

No build step. No bundler. Open the files, edit, refresh.

---

## Customizing

**Want different markets?** Edit `js/markets-data.js`. Each market is just:
```js
{ id: "trump_btc_2026", title: "Will Trump say 'Bitcoin' before July?",
  category: "Politics", yesPrice: 62, volatility: 8, deadlineDays: 21, volume: 4200 }
```
- `yesPrice` is the starting YES price in cents (1–99). It's also the eventual probability YES wins.
- `volatility` controls how much prices wiggle (0–20 is reasonable).
- `deadlineDays` is roughly when the market resolves (slight randomization on top).
- `volume` is just a display number for sorting.

**Want different starting cash?** Change `STARTING_BALANCE_CENTS` at the top of `js/auth.js`.

**Want a different look?** All colors and fonts live as CSS variables in `css/base.css`. Swap `--accent`, `--yes`, `--no` and the whole game re-themes.

---

## Stack

- **Frontend:** Vanilla JS, no framework. Three small CSS files. Bricolage Grotesque + Geist + JetBrains Mono from Google Fonts.
- **Backend:** Firebase Auth (Google sign-in) + Firestore (profiles, positions, history). No Cloud Functions. No server.
- **Hosting:** Static. Works on GitHub Pages, Netlify, Cloudflare Pages, or any file server.

Firestore free tier is plenty for a friend group — you'd need thousands of daily active players to hit limits.

---

## Disclaimer

FakeBet is a free play-money game. No real money is involved. Market outcomes are simulated by a pseudo-random algorithm and have no bearing on real-world events. This is not gambling, financial advice, or a prediction service. Don't bet your house on this.
