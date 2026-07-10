<div align="center">

# 🛋️ Homely Hues

### Snap your room. Let AI redesign it. No sign-up, no credit card, no fuss.

**Homely Hues** turns a single photo of your space into personalized interior-design
recommendations — color palettes, layout ideas and styling tips — in seconds. Upload a
room, get a redesign. That's the whole vibe.

<p>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Auth_&_DB-3FCF8E?logo=supabase&logoColor=white" />
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-yellow.svg" />
</p>

<img src="docs/media/home-hero.png" alt="Homely Hues landing page" width="900" />

<!-- Record a short walkthrough and save it to assets/demo.gif to render it here:
<img src="assets/demo.gif" alt="Homely Hues walkthrough" width="900" />
-->

</div>

---

## ✨ Why it's cool

Redecorating usually means Pinterest rabbit holes, mismatched swatches and a lot of
"hmm, does the couch go there?" Homely Hues shortcuts all of it. Point your camera at a
room, upload the shot, and the AI hands you a tailored design direction. It's like having
an interior designer on speed dial — minus the invoice.

- 🖼️ **Photo-to-design** — drop in a room photo, get instant AI suggestions.
- 🎨 **Color scheme generation** — harmonious palettes that actually match your décor.
- 🧭 **Instant layout ideas** — smart furniture-arrangement recommendations.
- 🪄 **Style matching** — the AI reads your aesthetic and leans into it.
- 🛍️ **Product recommendations** — pieces that fit your look *and* your budget.
- 🔁 **Unlimited revisions** — iterate until it feels like home.
- 💾 **Save your designs** — create a free account to keep your favorite looks.
- 💳 **Free to start** — no sign-up wall, no credit card to peek at your first design.

## 🖼️ A little tour

| Landing | Design studio |
| :--: | :--: |
| <img src="docs/media/home-full.png" width="420" /> | <img src="docs/media/design.png" width="420" /> |

**Looks great on your phone, too** — because the best room photos come from the device in your pocket:

<div align="center">
<img src="docs/media/mobile-home.png" alt="Homely Hues on mobile" width="240" />
</div>

## 🚀 Live demo

Live demo — deploying soon. In the meantime, the five-minute local setup below gets you
the full experience.

## 🧰 Tech stack

Hand-built with a modern, no-nonsense front-end stack:

- ⚡ **Vite** — lightning-fast dev server & build.
- ⚛️ **React 18** + **TypeScript** — typed, component-driven UI.
- 🎨 **Tailwind CSS** + **shadcn/ui** — accessible, composable components.
- 🧭 **React Router** — client-side routing.
- 🗄️ **Supabase** — auth, database and storage.
- 🔄 **TanStack Query** — server-state that behaves.

## 🏁 Getting started (beginner-friendly, promise)

No prior React experience assumed. Copy-paste your way to a running app.

### 1. Prerequisites

You'll need **Node.js 18 or newer** and **npm**. Check what you have:

```sh
node -v   # should print v18.x or higher
npm -v
```

Don't have Node? Grab it with [nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```sh
nvm install 20
nvm use 20
```

### 2. Clone & install

```sh
git clone https://github.com/waleedsworld/homely-hues.git
cd homely-hues
npm install
```

### 3. Configure your environment (optional)

Homely Hues ships with a working demo Supabase backend, so it runs out of the box. Want
to point it at your **own** Supabase project? Copy the example env file and fill it in:

```sh
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> The anon/publishable key is designed to live in the browser — your data is protected by
> Supabase Row Level Security, not by hiding this key.

### 4. Fire it up

```sh
npm run dev
```

Open the URL it prints (usually [http://localhost:8080](http://localhost:8080)) and start
redesigning. 🎉

### 5. Build for production

```sh
npm run build     # outputs to dist/
npm run preview   # preview the production build locally
```

## 🏗️ How it fits together

Homely Hues is a single-page React app that talks directly to Supabase for auth, data and
storage — no bespoke backend to babysit. TanStack Query owns server state, React Router
owns navigation, and shadcn/ui gives every screen an accessible, consistent surface.

```mermaid
flowchart LR
    U["🧑 You"] --> UI["React SPA<br/>(Vite + TS + Tailwind)"]
    UI -->|routing| RR["React Router"]
    UI -->|server state| RQ["TanStack Query"]
    RQ --> SB["Supabase<br/>Auth · Postgres · Storage"]
    UI -->|room photo| SB
    SB -->|design suggestions| UI
```

The upload flow lives in `src/components/design`, Supabase wiring in
`src/integrations`, and subscription/payment logic in `src/services`.

## 📁 Project structure

```
homely-hues/
├── public/                 # static assets
├── src/
│   ├── components/
│   │   ├── home/           # Hero, Features
│   │   ├── design/         # Upload + AI suggestion flow
│   │   ├── layout/         # Navbar, Footer, ScrollToTop
│   │   ├── pricing/        # Pricing plans
│   │   └── ui/             # shadcn/ui primitives
│   ├── pages/              # Index, Design, Auth, Account, …
│   ├── services/           # payment + subscription logic
│   ├── integrations/       # Supabase client + types
│   └── App.tsx             # routes
├── .env.example            # environment template
└── vite.config.ts
```

## 🧑‍🍳 Scripts cheat-sheet

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint the codebase |

## 🤝 Contributing

PRs and issues are welcome. Keep components small, typed and accessible, and run
`npm run lint` before you push. New feature ideas? Open an issue and let's make homes
prettier together.

## 📄 License

Released under the MIT License — use it, remix it, make something homely.

---

<div align="center">
Made with ❤️ for cozy spaces.
</div>
