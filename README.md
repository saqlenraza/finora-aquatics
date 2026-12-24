# Finora Aquatics

Premium guppy fish e-commerce store built with **Next.js (App Router)**. Sells Red Mosaic Big Ear guppies (single / pair / trio / school) with live-arrival guarantee, pincode delivery checks, coupons, customer accounts, admin dashboard, care guides and more.

## Getting Started

```bash
npm install
npm run dev
# or
npm run build && npm start
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## How binary assets are stored

This repo is text-only: `public/guppy.jpg` and `app/favicon.ico` are committed as
base64 files (`public/guppy.jpg.b64`, `app/favicon.ico.b64`). The
`predev` and `prebuild` npm scripts run `scripts/decode-images.mjs`, which
restores the real binaries automatically — no manual step needed on clone,
`npm run dev` or `npm run build` (and therefore on Vercel).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- File-based JSON database (`data/db.json`) via a small data layer in `lib/`
- API routes for orders, contact, pincode checks, coupons, DOA claims, stock alerts and admin CRUD

## Deploy on Vercel

Import the repository into [Vercel](https://vercel.com) — zero config needed.
The default `npm run build` restores assets and builds automatically.
