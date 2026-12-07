# CangguSwap Testimonials

A testimonial page for CangguSwap. Visitors leave a **1–5 star rating**, a **written review** and an optional **photo**; reviews appear instantly with the average rating.

- **Next.js 16** (App Router, Server Actions)
- **Cloudflare Workers** via [OpenNext for Cloudflare](https://opennext.js.org/cloudflare)
- **Cloudflare D1** stores reviews (`migrations/`)
- **Cloudflare R2** stores uploaded photos, served from `/api/images/<file>`

## Requirements

- Node.js **22.12 or newer** (Wrangler requires it)
- A Cloudflare account

## Local development

```bash
npm install
npm run db:migrate:local   # creates the local D1 database in .wrangler/
npm run dev                # http://localhost:3000, with local D1 + R2
```

To test the real Workers runtime locally:

```bash
npm run preview
```

## First deploy

```bash
npx wrangler login
npx wrangler d1 create cangguswap-testimony
```

Copy the printed `database_id` into `wrangler.jsonc` (replace `REPLACE_WITH_YOUR_D1_DATABASE_ID`), then:

```bash
npx wrangler r2 bucket create cangguswap-testimony-images
npm run db:migrate:remote
npm run deploy
```

### Deploy on every push (optional)

In the Cloudflare dashboard → Workers & Pages → Create → Import a repository, choose this repo and set:

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`

## Project layout

| Path | What it does |
| --- | --- |
| `src/app/page.tsx` | Page layout: form + testimonials |
| `src/components/ReviewForm.tsx` | Star picker, name, review text box, photo upload |
| `src/components/ReviewList.tsx` | Average rating and review cards |
| `src/app/actions.ts` | Server Action: validates input, saves photo to R2 and review to D1 |
| `src/app/api/images/[key]/route.ts` | Serves photos from R2 |
| `src/lib/reviews.ts` | D1 queries |
| `migrations/` | D1 schema |
| `wrangler.jsonc` | Cloudflare bindings (`DB`, `IMAGES_BUCKET`) |

After changing bindings in `wrangler.jsonc`, run `npm run cf-typegen`.

## Notes

- Reviews are published immediately. A hidden honeypot field filters simple bots; add moderation or Cloudflare Turnstile if spam becomes a problem.
- Photos: JPG, PNG, WEBP or GIF, up to 5 MB.
