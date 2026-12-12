# Portfolio: ₹0 Deployment Analysis and Recommendation

Prepared 15 Oct 2026. Based on a read-only review of your project folder and the vendors' official documentation fetched today. Nothing in your project was modified, committed, or deployed.

> **Important caveat.** No host can guarantee "lifetime free". Every plan below is a business decision that the vendor can change, tighten, or discontinue, and several already behave that way (Render tells users not to run production on Free instances; Netlify moved to a credit system; Vercel limits Hobby to non-commercial use). Treat this as "free today, with an exit plan", and keep a copy of your data and repo so you can move in an afternoon.

---

## 1. What your project is (from the code)

| Piece | What I found |
|---|---|
| Frontend | Angular 19.2, standalone components, lazy-loaded routes, Bootstrap 5. Client-side rendered only (no SSR config). Production build is about 1.3 MB. Output folder: `frontend/dist/frontend/browser`. No `404.html`. |
| Backend | Node + Express 5, Mongoose 9, JWT auth, bcryptjs, helmet, CORS allow-list from `FRONTEND_URL` (comma-separated), in-memory rate limiting, Multer memory uploads. |
| Database | MongoDB Atlas (per `.env.example`). 13 Mongoose models (profile, hero, projects, inquiries, etc.). |
| File storage | Cloudinary (images and PDF resume), 10 MB upload limit. Metadata stored in a `Media` collection. |
| Email | None. Contact-form inquiries are saved to MongoDB only. |
| Existing deploy configs | `render.yaml` (Render free web service, Singapore), `netlify.toml` (frontend), `frontend/vercel.json` (frontend), `backend/vercel.json` plus `backend/api/index.js` (serverless adapter). |
| Live API URL | `environment.prod.ts` already points to a `onrender.com` API, so the backend appears to be deployed on Render already. |
| Secrets hygiene | `backend/.env` exists locally and is git-ignored. It was never committed in the history I checked. Good. |

Two observations that matter for hosting:

1. Every page of the site loads its content from the API (profile, hero, projects, skills and so on). If the API is asleep, visitors see an empty or loading page until it wakes.
2. Admin login uses bcryptjs. That is CPU-heavy, which rules out the "rewrite the backend as a Cloudflare Worker" route on the free plan (see section 4).

---

## 2. Free-tier comparison (official docs, fetched 15 Oct 2026)

### Frontend hosting (static Angular)

| Platform | Free limits that matter | Hidden cost or catch |
|---|---|---|
| **Cloudflare Pages** | 500 builds/month, 1 concurrent build, 20-minute build timeout, 20,000 files/site, 25 MiB per file, 100 custom domains, unlimited preview deployments. No bandwidth cap is listed on the limits page. | Pages Functions count against Workers quotas (not needed for you). SPA deep links work automatically when there is no `404.html` (yours has none). |
| **Netlify** | Free plan: 300 credits/month. Production deploy = 15 credits, bandwidth = 20 credits/GB, web requests = 2 credits per 10k. | Hard cap: when credits run out the site is **paused** until next cycle, and if one project exceeds the limit, **all projects on the account pause**. Pricing page does not address commercial use; read the ToS. |
| **Vercel Hobby** | 100 GB fast data transfer, 1M function invocations, 100 deployments/day. | **Hobby is non-commercial only.** Vercel defines commercial use as any deployment used for financial gain of anyone involved, including "advertising the sale of a product or service" and being paid to create or update the site. A portfolio that advertises freelance/consulting services and has a project-inquiry form with budget ranges is, on a plain reading, in that territory. Not recommended for you. |
| **GitHub Pages** | 1 GB site, soft 100 GB/month bandwidth. | Not allowed as free hosting for running an online business. Grey area for a services portfolio, and it has no SPA fallback without a workaround. |
| **Firebase Hosting (Spark)** | 10 GB storage, 360 MB/day transfer. | The 360 MB/day cap is small. Cloud Functions and Cloud Storage are **not available** on Spark (need Blaze, which needs a card). |

### Backend (Express API)

| Platform | Free limits that matter | Hidden cost or catch |
|---|---|---|
| **Render Free web service** | 750 instance hours/month per workspace. Spins down after 15 minutes without traffic; waking takes about a minute. One instance, no persistent disk, no shell. | Docs say not to use Free for production. Outbound SMTP ports 25/465/587 are blocked (matters if you add email). Without a payment method, exceeding bandwidth or build allowances **suspends** services or disables builds rather than billing. Local files vanish on restart. |
| **Cloudflare Workers (Free)** | 100,000 requests/day, **10 ms CPU per request**, 128 MB memory, 50 subrequests/request. Node `http` server support exists, so Express can run in some cases. | 10 ms CPU is very tight for bcrypt login and Mongoose. Full rewrite risk. Not recommended without a redesign. |
| **Vercel serverless** | 1M invocations, 4 CPU-hours/month. You already have an adapter file. | Same non-commercial restriction as above. |
| **Koyeb** | Pricing page shows no free web service (lowest paid tier $29/month). A free serverless Postgres tier is listed. | Not a free backend option from what I could verify. |
| **Fly.io** | I could not retrieve the pricing page in this session. | Unverified. Check before relying on it. |
| **Railway, Oracle Cloud Always Free, Google Cloud Run** | Not checked in this session. | Verify yourself. Several of these require a card at signup. |

### Database

| Platform | Free limits | Hidden cost or catch |
|---|---|---|
| **MongoDB Atlas (free cluster)** | 0.5 GB storage, 500 connections, 100 ops/second, 10 GB in + 10 GB out per rolling 7 days, one free cluster per project. Daily snapshots (4 kept). | Auto-pauses after **30 days with zero connections** (resumable). No server-side JS (`$where`). Metrics are limited. You must open network access broadly because free hosts have no fixed outbound IP (see steps). |
| **Supabase Free** | 500 MB database, 1 GB file storage, 5 GB egress, 2 active projects. | Pauses after 1 week of inactivity. It is Postgres, so using it means rewriting all Mongoose models. Not worth it. |
| **Render free Postgres** | 1 GB. | **Expires 30 days after creation**, deleted after a 14-day grace period. Not suitable. |
| **Firebase Firestore (Spark)** | 1 GiB, 50K reads/day, 20K writes/day. | Different data model; rewrite needed. |

### File storage

| Platform | Free limits | Hidden cost or catch |
|---|---|---|
| **Cloudinary Free** | 25 credits/month. One credit = 1,000 transformations, or 1 GB storage, or 1 GB bandwidth. 3 users. Described as free forever, no card. | The pricing page does not say what happens beyond 25 credits (billing vs. throttling). Your code applies `quality:auto, fetch_format:auto` on upload, which is efficient. |
| **Cloudflare R2** | 10 GB-month storage, 1M Class A and 10M Class B ops/month, free egress. | The page does not say whether a card is required, so check at signup. You would need to rewrite `upload.js` and `media.service.js` to use an S3 client. No benefit now. |
| **Supabase Storage** | 1 GB. | See database row. |

---

## 3. Recommended architecture

```
Visitor ──► Cloudflare Pages  (Angular static build)
                 │  HTTPS (CORS allow-listed)
                 ▼
            Render Free web service  (Express API, Singapore)
              │                │
              ▼                ▼
        MongoDB Atlas      Cloudinary
        (free cluster)     (images, resume PDF)

   Optional: Cloudflare Worker cron trigger pings /api/health
   every ~10 min so Render does not go to sleep.
```

**Why this combination**

- It needs **zero backend code changes**. Your `render.yaml`, Mongoose, and Cloudinary integration already match it.
- Cloudflare Pages has the most generous published static-hosting limits, and no pause-on-quota mechanism like Netlify's.
- It avoids Vercel Hobby's non-commercial restriction.
- Each piece can be swapped independently if a vendor changes terms.

**Runner-up (if you prefer fewer vendors):** keep the frontend on Netlify, which is already configured in `netlify.toml`. Fine for a low-traffic portfolio, but watch the credit meter because pausing is all-or-nothing.

**Biggest real-world weakness:** Render's cold start. Options, cheapest first:

1. Do nothing and accept a roughly one-minute first load after 15 idle minutes. Poor for a portfolio recruiters click once.
2. Keep-warm ping every 10 minutes (Cloudflare Worker cron, steps below). One always-on service uses about 744 hours in a 31-day month, within the 750-hour allowance, but only if it is the **only** free service in that Render workspace. Docs do not forbid this, but Render can change rules at any time.
3. Longer-term and the most robust: make the public content static (build-time JSON snapshot or caching), so the page loads even if the API is asleep and only the admin and contact form need the API. This requires code changes, so I would only do it with your approval.

---

## 4. Why not move the backend to Cloudflare Workers or Vercel?

- **Workers Free:** 10 ms CPU per request. bcrypt hashing during admin login would very likely exceed that (my inference, not a documented figure), Mongoose over TCP sockets is unproven on the free plan in the docs I fetched, and 50 subrequests per request is a ceiling. You would be rewriting for a platform where your stack is a poor fit.
- **Vercel:** works technically (you have the adapter), but the Hobby plan terms fit poorly with a portfolio that advertises services.

---

## 5. Exact steps for your project

None of these have been done. Step 0 is a checklist, and each later step needs your go-ahead.

### Step 0: Before anything

1. Confirm which GitHub account owns the repo. Your remote is `github.com/nitinsharma16019/my-portfolio`, so whichever account you log into Cloudflare/Render with must be able to access that repo.
2. Check what is currently live: the Render service (URL is in `frontend/src/environments/environment.prod.ts`) and wherever the frontend is hosted today (Netlify or Vercel).
3. Rotate secrets if `.env` has ever been shared, pasted into a chat, or emailed. Keep `.env` out of git (already the case).

### Step 1: MongoDB Atlas (verify or create)

1. Atlas dashboard → create a **free** cluster (pick the region closest to Render Singapore, for example an AWS Singapore/Mumbai region).
2. Database Access → add a user with a strong password, role "Read and write to any database".
3. Network Access → allow access from anywhere (`0.0.0.0/0`). This is needed because free hosts do not give a fixed outbound IP (this is my understanding of Render; Atlas docs do not state it). Compensate with a long random DB password.
4. Connect → Drivers → copy the connection string and set the database name to `portfolio`.
5. Seed from **your own computer** (Render Free has no shell): copy the URI into `backend/.env` locally, then run `npm run seed` in `backend/`. This creates the admin user from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Skip this if your database is already seeded.

### Step 2: Cloudinary (verify)

1. Cloudinary dashboard → copy Cloud name, API key, API secret.
2. Check Dashboard → Usage to see how much of the 25 credits you use.

### Step 3: Backend on Render

If the service already exists, only verify the environment variables (below) and skip creation.

1. render.com → New → **Blueprint** → connect the GitHub repo. Render reads `render.yaml` (service `portfolio-api`, plan free, region Singapore, build `cd backend && npm install`, start `cd backend && npm start`).
2. Fill in the secrets it asks for: `MONGODB_URI`, `JWT_SECRET` (use a long random string), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `FRONTEND_URL`.
3. Set `FRONTEND_URL` to your frontend origin(s), comma-separated, no trailing slash. Example: `https://your-site.pages.dev,https://yourdomain.com`. Your CORS code does an exact string match.
4. Deploy, then open `https://<your-service>.onrender.com/api/health`. You should see `Portfolio API is running`.
5. Optional hardening I would suggest (requires your approval, because it edits files): pin Node with `NODE_VERSION=22` in Render, and add an `engines` field to `backend/package.json`.

### Step 4: Frontend on Cloudflare Pages

1. Cloudflare dashboard → Workers & Pages → Create → Pages → **Connect to Git** → pick the repo.
2. Build settings:
   - Production branch: `main`
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Build output directory: `dist/frontend/browser`
   - Environment variable: `NODE_VERSION` = `22` (the Cloudflare Angular guide I fetched does not mention this variable; I am recalling it from Cloudflare's build-image docs, so confirm it in the dashboard).
3. Save and deploy. You get `https://<project>.pages.dev`.
4. Test a deep link such as `/projects/<a-real-slug>` and `/admin/login` directly in the address bar. Pages treats the site as a SPA automatically because there is no `404.html`.
5. Go back to Render and make sure `FRONTEND_URL` includes the exact `pages.dev` origin. Redeploy or restart the API.
6. If the API URL ever changes, edit `frontend/src/environments/environment.prod.ts` (it is a hardcoded `apiUrl`) and push; Pages rebuilds automatically.
7. Custom domain: Pages → Custom domains. A `*.pages.dev` address is free; a custom domain costs whatever the registrar charges (not ₹0).

### Step 5 (optional): Keep-warm ping

1. Cloudflare dashboard → Workers & Pages → Create → Worker → name it `portfolio-keepwarm`.
2. Paste this code:

```js
export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(fetch("https://<your-service>.onrender.com/api/health"));
  },
};
```

3. Settings → Triggers → Cron Triggers → add `*/10 * * * *`.
4. Usage is about 4,300 requests/month, far below the 100,000/day Workers Free limit.
5. Check Render's Events tab after a day to confirm the service stays awake and that the free-hours counter stays under 750.

### Step 6: Smoke test

- Home page loads and shows live data from the API.
- A project detail page opens via direct URL.
- Admin login works, and an image upload to Cloudinary succeeds.
- Contact form submits, and the inquiry appears in the admin panel.

---

## 6. Hidden costs and limits to watch

- **Card-free does not mean cost-free forever.** Render, Netlify, and Cloudflare Pages docs say overages either suspend or pause without a payment method, which is safe from surprise bills but can take your site offline.
- **Render hours:** a keep-warm ping consumes about 744 of 750 hours. A second free web service in the same workspace would breach it.
- **Render suspends on abnormal traffic** and does not allow outbound SMTP. If you later want inquiry notifications by email, use an HTTPS email API with a free tier (verify its terms first).
- **Atlas:** 0.5 GB cap and 10 GB/7-day transfer. A portfolio will not approach these, but uploaded files must stay in Cloudinary, not in MongoDB.
- **Cloudinary:** 25 credits shared across storage, bandwidth and transformations. Behavior beyond the quota is not stated on the pricing page.
- **Domain name:** not free.
- **Commercial-use clauses:** Vercel Hobby explicitly bans it; GitHub Pages bars running a business; Netlify's pricing page is silent; I did not review Cloudflare's or Render's terms of service for commercial-use language, so read them if you take client work through the site.
- **Policy drift:** limits above were read on 15 Oct 2026 and can change.

---

## 7. Exit plan (because free is never guaranteed)

- Export Atlas data periodically with `mongodump` (the free cluster also keeps four daily snapshots).
- Keep the repo as the single source of truth. Your existing `netlify.toml`, `vercel.json` and `render.yaml` mean you can re-host the frontend or backend in minutes.
- Keep Cloudinary asset URLs in the DB; if you leave Cloudinary, bulk-export assets first.

---

## 8. What I did not verify

- Fly.io, Railway, Oracle Cloud and Google Cloud Run free tiers (pricing pages not retrieved or not checked).
- Whether Cloudflare R2 requires a card at signup.
- Whether Cloudflare Pages or Render terms restrict commercial portfolios.
- Netlify's exact build-minute allowance (the pricing page lists credits, not minutes).
- Web search was unavailable in this session, so everything above comes from direct fetches of vendor pages, not from search results.

## Sources

- Render free instances: https://render.com/docs/free
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare Pages to Workers migration guide: https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/
- Cloudflare Angular guide: https://developers.cloudflare.com/pages/framework-guides/deploy-an-angular-site/
- Cloudflare R2 pricing: https://developers.cloudflare.com/r2/pricing/
- Cloudflare Node http support: https://developers.cloudflare.com/workers/runtime-apis/nodejs/http/
- MongoDB Atlas free cluster limits: https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/
- Vercel Hobby plan: https://vercel.com/docs/plans/hobby
- Vercel fair use guidelines: https://vercel.com/docs/limits/fair-use-guidelines
- Netlify pricing: https://www.netlify.com/pricing/
- Cloudinary pricing: https://cloudinary.com/pricing
- GitHub Pages limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Firebase pricing: https://firebase.google.com/pricing
- Supabase pricing: https://supabase.com/pricing
- Koyeb pricing: https://www.koyeb.com/pricing
