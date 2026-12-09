# Daniel's website

Portfolio site for Daniel Onofreichuk Demyan: one picture on the home page, a plain list on the left (each category broken down by year), and an Info page. Clicking his name always returns home. Nothing pops up.

Live at https://daniels-website.pages.dev. Hosted free on Cloudflare Pages.

## For Daniel: the studio

Everything on the site is edited at **https://daniels-website.pages.dev/admin** with the studio password.

- **Add work:** open a section (Paintings, Drawings…) and drop photos on the big box, or click it and choose them. Then click the new work to give it a title, year, medium and size.
- **Years:** the website groups each category by the year typed on each work. The list on the left fills itself in.
- **Change the order:** drag the works around within a year. On a phone, press and hold first.
- **Edit or delete:** click a work.
- **Home picture:** the first tab. Click any work to make it the home picture, or drop in a photo that isn't one of your works (an installation view) and write a line under it. Inside a work there is also a "Use as the home picture" button.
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

## Studio password

Daniel changes it himself in the studio (Settings tab, "Change password"), any time. Only a salted PBKDF2 hash is stored, in KV under the key `auth`; changing it signs out every other browser.

Until he sets one, the starter password is the `ADMIN_PASSWORD` secret. If he forgets his, delete the `auth` key (`npx wrangler kv key delete --binding DATA auth --remote`) and the starter password works again.
