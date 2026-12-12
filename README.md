# Aurelia Residences — Interactive 3D Luxury Real Estate Experience

An interactive pre-construction 3D web experience for **Aurelia Residences** (*"Sculpted Glass, Suspended Serenity — Harborfront Sky Residences"*), allowing prospective buyers to explore the twin architectural towers in 3D, inspect floor-by-floor availability, step into a 3D cutaway floor view, open detailed architectural apartment plans, take a 360° virtual room tour, and book a private viewing backed by real SMTP email delivery.

- **Live Website:** https://3-d-interactive-website-dun.vercel.app
- **Live Backend API:** https://aurelia-residences-api-nsp.fly.dev (`/health`, `POST /api/contact`)

---

## Architecture & Tech Stack

```text
├── frontend/                  # Next.js 15 (App Router, TypeScript, Tailwind CSS v4)
│   ├── public/panoramas/      # 360° equirectangular room panoramas
│   └── src/
│       ├── app/               # Layout, typography, icon, global styles, home page
│       ├── components/
│       │   ├── three/         # Three.js / React Three Fiber 3D scene, camera rig & CanvasTexture sprites
│       │   ├── AureliaExperience.tsx
│       │   ├── ApartmentPlanModal.tsx
│       │   ├── RoomTour360Modal.tsx
│       │   ├── ContactModal.tsx
│       │   ├── AboutModal.tsx
│       │   └── LoadingOverlay.tsx
│       └── data/residences.ts # Towers, floors, residence specs, room plan layouts
└── backend/                   # Bun + Elysia REST API
    ├── Dockerfile             # Container image (oven/bun:1-alpine)
    ├── fly.toml               # Fly.io service config (outbound SMTP 465/587 enabled)
    └── src/
        ├── index.ts           # Elysia app, CORS, TypeBox validation, routes
        └── email.ts           # Nodemailer SMTP dispatch + confirmation email
```

### Required Stack
- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Three.js, React Three Fiber (`@react-three/fiber`), `@react-three/drei`, Lucide icons
- **Backend:** Bun + Elysia + `@elysiajs/cors` + Nodemailer (SMTP with App Password)

---

## Key Features Implemented

1. **Interactive 3D Hero & Lighting Modes**
   - Full-screen Three.js architectural site with two sculpted residential towers (**North Tower**, 20 levels; **South Tower**, 15 levels), landscaped waterfront promenade, infinity reflection pool, Level 5 glass skybridge, porte-cochère canopy, and stylized trees.
   - Smooth orbit/zoom controls (`OrbitControls` with damping) plus **Day / Sunset / Night** lighting presets.
   - Loading screen with smooth reveal once WebGL initializes.

2. **Interactive Floor Picker**
   - Hover or click floors directly on the 3D towers or pick from the side Floor Explorer (desktop) / level drawer (mobile).
   - Chosen floors illuminate in warm champagne gold on the 3D model with level metadata (`Level 10`, elevation, unit mix) and a **View floor plan** action.

3. **3D Cutaway Floor View**
   - Smooth camera glide into an interactive 3D cutaway floor plate (with **3D Cutaway** / **Top-Down** camera presets).
   - Hovering or tapping any apartment highlights its volume and displays its card: residence type (e.g., *3 Bed Corner*), area (`sq ft` / `m²`), bedrooms, bathrooms, balconies, guide price, and availability (`Available`, `Reserved`, `Sold`).

4. **Detailed Apartment Floor Plan**
   - Precision architectural SVG floor plan per unit typology with room labels, dimensions, door swings, furniture outlines, exposure compass, scale bar, key specifications, and **Take 360° Room Tour** / **Book a Viewing** CTAs.

5. **360° Room Tour**
   - Interactive Three.js equirectangular 360° panorama sphere with drag-to-look-around, scroll/pinch zoom, auto-pan toggle, and room switcher tabs (**Living + Kitchen**, **Primary Bedroom**, **Spa Bathroom**).

6. **Private Viewing Booking (SMTP + Confirmation)**
   - Contact modal with Name, Email, Phone, Preferred Date, optional pre-filled Residence of Interest, and Message.
   - Validated by Elysia TypeBox schemas (`POST /api/contact` and `POST /api/viewings`) and sent via Nodemailer over SMTP (e.g., Gmail App Password), including an automatic branded HTML + plain-text confirmation email to the visitor.

---

## Local Setup

### Prerequisites
- [Node.js 20+ (LTS)](https://nodejs.org/)
- [Bun 1.1+](https://bun.sh/)

### 1. Backend (`backend/`)
```bash
cd backend
bun install
cp .env.example .env
```
Edit `backend/.env` with your SMTP credentials (see **Environment Variables** below), then start the Elysia server:
```bash
bun run dev
```
The API listens at `http://localhost:4000` (`GET /health`, `POST /api/contact`).

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
cp .env.example .env.local
```
Ensure `NEXT_PUBLIC_API_URL=http://localhost:4000` is set in `frontend/.env.local`, then run:
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Environment Variables

> **Security:** Never commit `.env` or `.env.local` files. Only `.env.example` templates are tracked in Git.

### Backend (`backend/.env`)
| Variable | Description | Example |
|---|---|---|
| `PORT` | Port for Elysia HTTP server | `4000` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:3000,https://your-site.vercel.app` |
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port (`465` for SSL, `587` for STARTTLS) | `465` |
| `SMTP_SECURE` | `true` for port 465, `false` for 587 | `true` |
| `SMTP_USER` | SMTP login email address | `yourname@gmail.com` |
| `SMTP_PASS` | 16-character Gmail App Password (not your account password) | `abcd efgh ijkl mnop` |
| `CONTACT_RECIPIENT_EMAIL` | Destination inbox for viewing requests | `sales@yourdomain.com` |
| `SEND_CONFIRMATION_EMAIL` | Set `"false"` to disable visitor auto-reply | `true` |
| `BRAND_NAME` | Sender display name in email templates | `Aurelia Residences` |

### Setting up a Gmail App Password
1. Enable **2-Step Verification** on your Google Account.
2. Open Google Account → **Security** → **App passwords**.
3. Create an app password (e.g., `"Aurelia SMTP"`) and paste the 16-character password into `SMTP_PASS`.

### Frontend (`frontend/.env.local`)
| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the Bun + Elysia backend | `http://localhost:4000` |

---

## Deployment

### 1. Deploy the Backend (Render, Railway, or Fly.io)
A production `backend/Dockerfile` (`oven/bun:1.2-alpine`) is included.
- **Render / Railway:** Create a new Web Service pointing to `backend/` (Docker runtime or `bun install && bun run start`), set all `backend/.env` variables in the platform dashboard, and note your public backend URL (e.g., `https://aurelia-api.onrender.com`).
- **Fly.io (Recommended for SMTP):** Run `fly deploy --remote-only` inside `backend/` (uses [backend/fly.toml](backend/fly.toml)) and import SMTP secrets via `fly secrets import`. Fly.io leaves outbound SMTP ports `465` and `587` open, whereas Render's free tier blocks outbound SMTP ports `25`, `465`, and `587`.

### 2. Deploy the Frontend (Vercel)
1. Import the repository in Vercel and set **Root Directory** to `frontend`.
2. Add environment variable `NEXT_PUBLIC_API_URL` (Type: **Config**) = your live backend URL (`https://aurelia-residences-api-nsp.fly.dev`).
3. Deploy, then ensure `CORS_ORIGIN` on your backend includes your final Vercel production URL.

---

## Assets & Licenses

| Asset / Component | Source | License / Attribution |
|---|---|---|
| Twin Towers, Site, Podium & 3D Floor Cutaway Geometry | Procedural Three.js / React Three Fiber geometry authored for this project | Project source |
| `frontend/public/panoramas/living-kitchen.jpg` | AI-generated equirectangular 360° interior render (resized to 4096×2048) | Generated for this project |
| `frontend/public/panoramas/primary-bedroom.jpg` | AI-generated equirectangular 360° interior render (resized to 4096×2048) | Generated for this project |
| `frontend/public/panoramas/marble-bath.jpg` | [Poly Haven — `modern_bathroom`](https://polyhaven.com/a/modern_bathroom) tonemapped equirectangular JPG (resized to 4096×2048) | **CC0 1.0 Universal** (Public Domain) |
| Architectural Floor Plan Blueprints | Custom parametric SVG layouts in `ApartmentPlanModal.tsx` & `residences.ts` | Project source |
| UI Icons | [Lucide React](https://lucide.dev/) | ISC License |
