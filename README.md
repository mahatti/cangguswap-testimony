# CangguSwap Testimonials

Customer review links for CangguSwap orders, styled like [cangguswap.com](https://cangguswap.com).

- An **admin** signs in at `/admin`, creates a link for an order ID, and shares it (copy or WhatsApp).
- The **customer** opens `https://<your-domain>/<order-id>` and leaves a **1–5 star rating**, a **written review** and an optional **photo** (JPG, PNG, HEIC, WEBP or any other photo format, up to 15 MB). HEIC is converted to JPEG and large photos are shrunk in the browser before upload.
- Each link accepts **one** review. Unknown order IDs show a "link isn't valid" page.
- There is no public list of reviews. Reviews and photos are visible only in the admin page.

Built with **Next.js 16** on **Cloudflare Workers** ([OpenNext](https://opennext.js.org/cloudflare)), **D1** for links and reviews, and **R2** for photos.

## Requirements

- Node.js **22.12 or newer** (Wrangler requires it)
- A Cloudflare account

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars   # then set ADMIN_PASSWORD
npm run db:migrate:local
npm run dev                      # http://localhost:3000
```

Go to http://localhost:3000/admin, sign in with `ADMIN_PASSWORD`, and create a link.

To test on the real Workers runtime locally: `npm run preview`.

## First deploy

```bash
npx wrangler login
npx wrangler d1 create cangguswap-testimony
```

Copy the printed `database_id` into `wrangler.jsonc` (replace `REPLACE_WITH_YOUR_D1_DATABASE_ID`), then:

```bash
npx wrangler r2 bucket create cangguswap-testimony-images
npm run db:migrate:remote
npx wrangler secret put ADMIN_PASSWORD   # choose a long password
npm run deploy
```

Run `npm run db:migrate:remote` again whenever a new file is added to `migrations/`.

### Deploy on every push (optional)

Cloudflare dashboard → Workers & Pages → Create → Import a repository. Choose this repo and set:

- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`

## Routes

| Route | Who | What |
| --- | --- | --- |
| `/<order-id>` | Customer | Review form for that order (one review per link) |
| `/admin` | Admin | Create, copy, share and delete links; read reviews and photos |
| `/admin/login` | Admin | Password sign-in |
| `/api/images/<file>` | Admin | Review photos from R2 |
| `/` | Anyone | Short note pointing to cangguswap.com |

Order IDs: 3–64 characters, letters, numbers, `-` and `_`. `admin` and `api` are reserved.

## Project layout

| Path | What it does |
| --- | --- |
| `src/app/[orderId]/page.tsx` | Customer review page |
| `src/components/ReviewForm.tsx` | Stars, name, review text box, photo upload |
| `src/app/actions.ts` | Saves a review (checks the link, stores photo in R2, review in D1) |
| `src/app/admin/` | Admin pages and actions |
| `src/lib/auth.ts` | Admin password check and signed session cookie |
| `src/lib/reviews.ts` | D1 queries and order ID rules |
| `src/components/SiteChrome.tsx` | Header, announcement bar, hero and footer in the cangguswap.com style |
| `migrations/` | D1 schema |

After changing bindings or secrets, run `npm run cf-typegen`.
