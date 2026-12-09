# Daniel's website

Portfolio site for Daniel Onofreichuk Demyan: a home page, paintings, drawings, printmaking, an archive and an Info page.

Live at https://daniels-website.pages.dev. Hosted free on Cloudflare Pages.

## For Daniel: the studio

Everything on the site is edited at **https://daniels-website.pages.dev/admin** with the studio password.

- **Add work:** open a section (Paintings, Drawings…) and drop photos on the big box, or click it and choose them. Then click the new work to give it a title, year, medium and size.
- **Change the order:** drag the works around. On a phone, press and hold first.
- **Edit or delete:** click a work.
- **Home page:** the Home tab lists what's on the front page. Drag the dots to reorder, use the × to take something off, add one of your works with "Add", or drop in a photo that only belongs on the home page (an installation view) and write a line under it.
- **Info page:** name, born, based, email, statement and CV. It saves as you type.

Everything saves by itself. The top of the studio says "Saved" when it's done.

## How it works

- `public/` is the website and the studio (`public/admin/`). Plain HTML, CSS and JavaScript, no build step.
- `functions/` are small Cloudflare Pages Functions: sign in (`/api/login`), the content (`/api/site`), photo upload (`/api/upload`) and photo serving (`/img/...`).
- Content and photos live in Cloudflare KV (binding `DATA`), on the free tier. Photos are resized in the browser before upload (2400px and 900px JPEGs), and a photo nobody uses any more is deleted when the studio saves.
- `public/seed.js` is a fallback copy of the starting content, used only if the API can't be reached.

## Running it locally

```sh
printf 'ADMIN_PASSWORD=test-pass\nSESSION_SECRET=%s\n' "$(openssl rand -hex 32)" > .dev.vars
npx wrangler kv key put --binding DATA site --path scripts/seed.json --local
npx wrangler pages dev
```

Then open http://localhost:8788 and http://localhost:8788/admin.

## Deploying code changes

```sh
npx wrangler pages deploy --branch main
```

Daniel's content does not need a deploy; it changes the moment he saves.

To change the studio password: `npx wrangler pages secret put ADMIN_PASSWORD --project-name daniels-website`, then deploy once.
