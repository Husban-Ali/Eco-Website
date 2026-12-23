# EcoFarm Web

The EcoFarm website and the superadmin panel, built with React, TypeScript and Vite.

- `/` is the landing page. A 3D leaf (three.js) moves through the page as you scroll: it gets sick, gets scanned, and the diagnosis appears.
- `/admin` is the admin panel. It has the dashboard, expert questions inbox, users, content moderation, leaf scans and broadcast notifications. Only accounts with the `admin` role can sign in.

## Run locally

```bash
npm install
cp .env.example .env   # optional
npm run dev            # http://localhost:5173
```

## Environment variables

| Name | Purpose | Default |
| --- | --- | --- |
| `VITE_API_URL` | EcoFarm API base URL (without `/api`) | `https://husban.bigwalstudio.com` |
| `VITE_APK_URL` | Link for the "Download for Android" buttons | empty: the buttons show "being prepared" |

These are build-time values. On Vercel, set them in Project Settings → Environment Variables, then redeploy.

## Deploy on Vercel

1. Import the GitHub repository in Vercel. If the repository root is this folder, keep the root directory as is.
2. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`. `vercel.json` sets these already.
3. Add `VITE_API_URL` (and `VITE_APK_URL` if there is a download link), then deploy.

`vercel.json` sends every route to `index.html`, so `/admin/users` works after a page refresh. It also tells search engines not to index `/admin`.

## Scripts

- `npm run dev`: development server
- `npm run build`: type-check and production build
- `npm run lint`: oxlint
- `npm run preview`: serve the production build locally
