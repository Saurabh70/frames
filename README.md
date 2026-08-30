# Saurabh — Photography

A cinematic photography portfolio (Next.js 16 App Router) with a Supabase backend
and a private admin CMS. Public site = an Instax-camera intro that flashes on
every load, then a Pinterest-style wall of every published photograph.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in your Supabase values
npm run dev                  # http://localhost:3000
```

`.env.local`:

| var | where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same page, `anon` `public` key |
| `NEXT_PUBLIC_SITE_URL` | your deployed URL (for OG tags) |
| `SUPABASE_SERVICE_ROLE_KEY` | same page — **secret**, only used by `scripts/` |
| `ADMIN_EMAIL` | the auth user that should own the CMS |

## First-time Supabase setup

1. **Schema** — paste `supabase/schema.sql` into the Supabase SQL editor and run
   it. Creates every table, RLS policy, function and the `portfolio` storage
   bucket. Idempotent.
2. **Admin user** — Supabase → Authentication → Users → Add user (email +
   password, auto-confirm). Put that email in `ADMIN_EMAIL`.
3. **Link the admin** — `npm run seed` links the auth user to `admin_profiles`
   and (optionally) loads sample content.

## Scripts

| command | what it does |
| --- | --- |
| `npm run seed` | link admin + load ~65 sample photos across 6 projects |
| `npm run reset` | remove all sample content (keeps your uploads) |
| `npm run reset -- --hard` | wipe **every** project / photo / message |
| `npm run db:types` | regenerate `src/lib/types/database.ts` from a linked project |
| `npm run typecheck` / `npm run build` | verify |

The only placeholder content lives in `scripts/lib/sample-data.ts`; every seed
photo is a `picsum.photos` URL tagged `image_path = seed/…` so `reset` removes
exactly that and nothing else.

## Using the CMS — `/admin`

Sign in at `/admin` with your `ADMIN_EMAIL` + password.

- **Photos** — drag a batch of files onto the dropzone (or click). Each uploads
  to Storage with a generated WebP thumbnail, then gets a row. Toggle
  *Publish now* to make them live immediately, or leave as draft and publish
  later. Click any photo to edit title / description / project / location /
  year / camera / lens / aperture / shutter / ISO / orientation / featured /
  display order, or delete it.
- **Projects** — create categories and projects, upload a cover, set
  draft/published + featured, drag to reorder. Open a project to add photos
  straight into it and arrange them.
- **About** — every field on the `/about` page, plus the portrait.
- **Settings** — hero title/subtitle/description, hero photograph, intro
  on/off + text + sound, contact heading, email, Instagram, LinkedIn.
- **Contact** — inbox for the contact form (read / unread / archive / delete).

Public pages read only *published* rows and update on the next request — no
rebuild needed.

## Deploy (Vercel)

Push to GitHub, import in Vercel, add the same env vars (mark
`SUPABASE_SERVICE_ROLE_KEY` as sensitive — it's only needed if you run the
scripts from CI, otherwise you can omit it). Set `NEXT_PUBLIC_SITE_URL` to the
production URL.

Once you've uploaded your own work you can drop the seed-only image hosts from
`next.config.ts` (`picsum.photos`, `images.unsplash.com`).
