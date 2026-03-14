# Shelby Drive

**Shelby Drive** is a submission-ready **decentralized Google Drive-like storage app** inspired by the Shelby Protocol.

It combines a familiar cloud-drive UX with a Shelby-backed upload path, aiming to show how decentralized blob storage can feel approachable to normal users.

## Project idea

The product vision is simple:

- Google Drive-style interface
- decentralized storage backend
- upload and organize files
- preview content
- control sharing modes
- keep the UX polished enough for a real product demo

This repo is meant to be strong for a **hackathon / builder submission / prototype review**.

## What works right now

This is no longer just a static mockup.
It is a real Next.js app with working UI flows.

### Working app features

- upload files from the browser
- searchable file table
- tag filtering
- file preview/details panel
- share/access modal
- remove files
- local persistence via `localStorage`
- server-side Shelby upload route

### Shelby upload mode

The current live integration path is:

- **admin / server-side upload mode**
- files are uploaded through `/api/upload`
- the server signs uploads using configured Shelby credentials

This was chosen because it is more stable for demo and submission purposes than a half-finished user-wallet flow.

## Current product scope

### Included in this prototype

- modern dashboard UI
- Google Drive-like file browsing feel
- upload flow
- metadata display
- access mode controls:
  - `Private`
  - `Link share`
  - `Restricted`
- Shelby-backed upload pipeline when env credentials are set

### Not fully implemented yet

- end-user wallet-signed uploads
- real database-backed metadata persistence
- collaborator permissions system
- real public download/share URLs from stored blobs
- production-grade auth/session model

## Why this fits Shelby

This app is designed around the idea that Shelby is a good fit for:

- decentralized blob storage
- read-heavy workloads
- media / file delivery
- verifiable infrastructure
- developer-friendly storage-backed apps

Shelby Drive turns that into a product surface that people immediately understand.

## Tech stack

- **Next.js 16**
- **TypeScript**
- **Tailwind CSS**
- **Shelby TypeScript SDK**
- **Aptos TypeScript SDK**

## Key project files

- `src/app/page.tsx` — app entry
- `src/components/app-shell.tsx` — main app UI
- `src/app/api/upload/route.ts` — server-side Shelby upload route
- `src/lib/shelby-server.ts` — Shelby server client + signer helpers
- `src/lib/shelby-client.ts` — lightweight Shelby readiness helpers for UI
- `src/lib/demo-data.ts` — seeded file data
- `src/lib/types.ts` — shared types
- `.env.example` — required environment variables

## How to run locally

### 1) Install dependencies

```bash
npm install
```

### 2) Start the dev server

```bash
npm run dev -- --hostname 0.0.0.0 --port 3000
```

### 3) Open the app

On the same machine:

```text
http://localhost:3000
```

From another machine in the same LAN:

```text
http://<your-server-ip>:3000
```

Example:

```text
http://192.168.1.26:3000
```

## How to enable real Shelby uploads

Create a local env file:

```bash
cp .env.example .env.local
```

Then set the real credentials:

```env
# Optional public key for client-side readiness indicator
NEXT_PUBLIC_SHELBY_API_KEY=...

# Required for real upload
SHELBY_API_KEY=...
SHELBY_PRIVATE_KEY=...
```

### Important

- `SHELBY_PRIVATE_KEY` is sensitive
- keep it only in `.env.local`
- do **not** commit it

## Quick test flow

Once the app is running:

1. open the dashboard
2. click **Upload files**
3. choose a file
4. if Shelby env is configured:
   - the app uploads through the server route
   - the file row updates to show Shelby upload status
5. if env is missing:
   - the file still appears in the UI
   - but remains local/demo-only

## Current integration strategy

At the moment the repo is intentionally optimized for:

- stability
- demo quality
- submission clarity

That means:

- **admin upload mode is in place now**
- **user wallet upload is intentionally postponed** until dependency and signer compatibility are solved properly

## Suggested next upgrades

1. add real DB metadata storage
2. add file/folder ownership models
3. implement user wallet-signed upload flow
4. generate real Shelby-backed download/share URLs
5. add collaboration and access control
6. prepare production auth + billing model

## Submission summary

Shelby Drive already demonstrates:

- a clear product idea
- polished UI/UX direction
- a real application structure
- a real Shelby upload route
- a practical path from prototype to usable product

For submission/demo purposes, this repo is now in a good place:

- **interactive**
- **presentable**
- **technically grounded**
- **extendable after review**
