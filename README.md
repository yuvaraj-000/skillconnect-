# SkillConnect

**Find trusted local workers. Get work done.**

A job-matching platform that connects customers with local skilled workers — plumbers,
electricians, tailors, carpenters, painters and mechanics — built as one continuous
product rather than a set of demo screens.

The defining constraint: **a large share of skilled workers do not own a smartphone.**
SkillConnect is designed so those workers are first-class users — job alerts reach them
as SMS, and the UI shows exactly what lands on their phone.

---

## Quick start

```bash
npm run install:all     # installs server + client
npm run dev             # API on :5000, client on :5173
```

Then open **http://localhost:5173**.

MongoDB is optional. If `MONGODB_URI` is unreachable the API automatically falls back to
an in-memory store seeded with the same demo data, so the whole stack runs anywhere.
Copy `server/.env.example` to `server/.env` to point at a real database.

### Try the product

| Journey | How to start |
| --- | --- |
| **Customer** | Sign in with `9840099001` (Priya) — OTP is shown on screen |
| **Worker** | Sign in with `9840012001` (Ramesh, plumber) or register a new worker |
| **Admin** | Sign-in page → *"Open the admin console (demo)"* |

No SMS gateway is connected, so the API generates the OTP and echoes it back in the
response. The UI labels this clearly rather than pretending a message was sent.

---

## Architecture

```
client/                      React 19 + TypeScript + Vite + Tailwind + TanStack Router
  src/
    lib/          api.ts (single Axios instance), authStore, localDb, matching, seed
    services/     workerService, jobService, authService, reviewService, …
    context/      AuthContext, AppDataContext (one store), ToastContext
    components/   ui/ · layout/ · cards/ · feature/ · charts/ · illustrations/
    pages/        public/ · customer/ · worker/ · admin/ · shared/
    router.tsx    code-based route tree with per-role guards

server/                      Express + Mongoose (Node 20+, ESM)
  src/
    store/        repository layer — Mongo driver or in-memory fallback
    models/       Worker · Customer · Job · Review · Notification
    routes/       auth · workers · customers · jobs · reviews · notifications · admin
```

### Three decisions worth knowing

**1. One app store, not per-page fetching.** `AppDataContext` holds workers, jobs,
reviews, notifications and favourites. That is what makes the product feel connected:
posting a job immediately appears in a matching worker's alerts, accepting it updates the
customer's bookings, and submitting a review moves the worker's rating everywhere at once.

**2. Offline is a first-class state, not an error screen.** Every service call goes
through `withFallback()`, which retries against a locally cached dataset **only** when the
server is unreachable. Real validation errors (400/409) still surface properly. A banner
tells the user they are on cached data, so nothing is silently faked.

**3. The API decides the job lifecycle.** `PATCH /api/jobs/:id/status` is the single
transition point and rejects illegal moves (`open → completed` fails). Notifications are
fanned out server-side, so a job posted by curl still reaches the right workers.

### Matching

Profession is a hard filter; everything else contributes to a 0-100 score — same area,
distance, availability, rating, experience band, shared language, verification. The
matching screen shows *why* each worker was suggested ("Works in T. Nagar", "Speaks Tamil,
English") instead of presenting a black box.

Distance is derived deterministically from the worker id — the backend does not collect
coordinates yet, so this keeps the number stable per worker rather than inventing GPS.

---

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/otp/request` · `/verify` | Mobile-number auth (OTP echoed until a gateway exists) |
| `POST` | `/api/workers/register` | Worker onboarding |
| `GET` | `/api/workers` · `/api/workers/:id` | Discovery, filtering, profile + reviews |
| `PATCH` | `/api/workers/:id` | Profile and availability |
| `POST` | `/api/customers/register` | Customer onboarding |
| `POST` | `/api/customers/:id/favourites` | Save / unsave a worker |
| `POST` | `/api/jobs` | Post a job → alerts every matching available worker |
| `GET` | `/api/jobs` · `/api/jobs/:id` | Job board and booking list |
| `PATCH` | `/api/jobs/:id/status` | The one lifecycle transition point |
| `POST` | `/api/jobs/:id/hire` · `/reject` | Direct hire request · worker declines |
| `POST` | `/api/reviews` | Review a completed job, rolls the worker's rating forward |
| `GET` | `/api/notifications` | Per-user notification feed |
| `GET` | `/api/admin/stats` · `/analytics` | Admin dashboard figures |

The four endpoints named in the original brief (`POST /api/workers/register`,
`GET /api/workers`, `POST /api/jobs`, `GET /api/jobs`) keep exactly those paths and shapes.

---

## Routes

**Public** `/` · `/services` · `/about` · `/contact` · `/signin`

**Customer** `/customer/register` · `dashboard` · `find-workers` · `post-job` ·
`matching` · `bookings` · `favourites` · `settings` · `worker/$workerId`

**Worker** `/worker/register` · `dashboard` · `jobs` · `completed` · `profile` ·
`reviews` · `settings`

**Shared** `/jobs/$jobId` · `/notifications`  **Admin** `/admin` + 7 sub-pages

Guards run in `beforeLoad`, so a customer cannot open a worker screen and neither can
reach `/admin`. Session state lives outside React (`lib/authStore.ts`) so the router can
read it synchronously; swapping the simulated token for a real JWT is a single file.

---

## Design & motion

The product runs on a near-black canvas (`#04050a`) with translucent glass surfaces.
Depth comes from light, not shade: every panel carries a lit top edge (`sc-glass`), and a
film-grain overlay stops the large dark gradients from banding on 8-bit panels. Electric
indigo → violet is reserved for the logo, hero and primary CTAs; green means available,
amber means rating, red only ever means destructive.

**Motion** is built from a small set of primitives rather than ad-hoc transitions, so the
timing language stays consistent — `cubic-bezier(0.16, 1, 0.3, 1)` easing, ~90 ms list
stagger, spring physics on anything the cursor touches:

| Primitive | Used for |
| --- | --- |
| `TextReveal` / `LineReveal` | Headlines set word-by-word out of a clipping mask |
| `Reveal` / `Stagger` | Scroll-triggered entrances with blur-to-clear |
| `Magnetic` | Buttons that lean toward the cursor with distance falloff |
| `TiltCard` | Pointer-tracked 3D tilt with a specular sheen that follows the cursor |
| `Spotlight` | Cursor-following glow inside a card border |
| `useRipple` | Click ripple sized to reach the far corner |
| `CountUp` | Statistics animating from zero when scrolled into view |

Lenis drives momentum scrolling, sharing **one** RAF loop with GSAP — running two would
double the work and let ScrollTrigger read positions a frame behind what is painted.
`MotionConfig reducedMotion="user"` plus a CSS media query means the whole thing collapses
to near-instant for anyone who asks for reduced motion.

## The 3D hero

A React Three Fiber scene, not a video or a sprite: a refractive core suspended in three
counter-rotating gimbal rings, with instanced bolts riding the outer ring.

- **Lighting is authored in code.** Rather than fetching a multi-megabyte HDRI, the
  environment is built from `<Lightformer>` strips — which also means the key light can
  drift, so metal reads as *moving* under light instead of sitting in a frozen reflection.
- **Real materials.** `MeshTransmissionMaterial` for the core, `MeshReflectorMaterial` for
  the floor, ACES filmic tonemapping, bloom + depth of field + a whisper of chromatic
  aberration.
- **Quality tiers.** `useQuality` probes WebGL support, the unmasked renderer string, core
  count and device memory, then picks a budget. Software rasterisers and phones drop
  transmission and reflections; `PerformanceMonitor` downgrades a tier at runtime if
  frames start slipping. No WebGL, or reduced-motion requested, falls back to a CSS
  composition with the same silhouette.
- **Never in the entry bundle.** The scene is `lazy()`-imported and three/drei are split
  into their own chunks, so the ~1.2 MB of 3D only loads for visitors who reach the hero.

Everything else is inline SVG or CSS — no external image requests anywhere in the app.

> **Note on characters.** The brief asked for rigged photoreal workers with idle breathing
> and blink cycles. Those are authored binary assets (GLB rigs with baked animation
> clips), not something that can be written from source, and this environment has no CDN
> access to fetch them. The scene is sculptural instead — which is also the more durable
> choice, since it stays sharp at any resolution and costs nothing on the network. Dropping
> in real GLB models later is a `useGLTF` call inside `SceneContents`.

---

## Verified end to end

Driven in a real browser against the running API:

- landing → services → worker registration (4 steps + OTP) → dashboard
- the new worker is persisted via `POST /api/workers/register` and returned by `GET /api/workers`
- job alerts on the dashboard come from `GET /api/jobs`, filtered to the worker's trade
- accept → start job → mark completed transitions, and the customer's review updates the rating
- mobile at 390 px: bottom navigation, no horizontal overflow

```bash
npm run typecheck       # tsc --noEmit, clean
npm run build           # type check + production build with per-page code splitting
```

## Not built yet

Real JWT signing, an SMS/WhatsApp gateway, payments, and live geolocation. Each has a
seam already in place — `authStore`, the notification fan-out in `routes/jobs.js`, and
`distanceFor()` respectively.
