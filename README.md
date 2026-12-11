# Booth for Two

A photobooth for two people in two places. Person one takes 4 shots and gets a
link. Person two opens it, takes their 4, and a strip prints (animated) with
both of you side by side, downloadable as JPEG or PDF.

## Run locally

```bash
npm install
npm run dev
```

Without `BLOB_READ_WRITE_TOKEN`, photos are stored in `./.data` (dev only).
The camera works on `localhost`; on other devices it needs HTTPS (Vercel gives you that).

## Deploy to Vercel (about 10 minutes)

1. Push this folder to a new GitHub repo.
2. In Vercel: **Add New → Project**, then import the repo. Defaults are fine.
3. In the project: **Storage → Create → Blob**, then connect it to the project.
   This sets `BLOB_READ_WRITE_TOKEN` automatically.
4. **Deployments → Redeploy** so the token is picked up.
5. Open your `*.vercel.app` URL on your phone and take your 4 shots.

## How it works

- `POST /api/session`: saves side A's photos and returns a booth id.
- `GET /api/session/:id`: returns the booth. The waiting screen polls this.
- `POST /api/session/:id`: saves side B once. Every side is write-once (409 if taken).
- The strip is drawn client-side on a canvas (`lib/strip.ts`); the PDF uses jsPDF at 2 in wide.

Photos live in a private Blob store and are served through `/api/photo`, so only people with a booth link can see them.
