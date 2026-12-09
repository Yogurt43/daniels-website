# Daniel's website

Portfolio site for Daniel Onofreichuk Demyan: paintings, drawings, printmaking, an archive, and an Info page.

Plain HTML, CSS and JavaScript. No build step, no dependencies. Hosted on GitHub Pages.

## Adding work

Everything on the site comes from `works.js`.

1. Put the image in `assets/works/` (JPG or WebP, about 2000px on the long side, under 1 MB).
2. Open `works.js` and add an entry, or replace one of the placeholder entries:

```js
{ id: "DOD.2025.01", section: "paintings", title: "Title of the work", date: "2025",
  medium: "Oil on linen", dimensions: "48 × 36 in.", image: "assets/works/dod-2025-01.jpg" },
```

- `section` is one of `paintings`, `drawings`, `printmaking`, `archive`.
- `id` is the accession number shown on the site. Keep it unique.
- `dimensions` and `note` (edition size, series) are optional.
- Order in the list is the order on the wall.
- Delete entries marked `placeholder: true` as real work replaces them.

The statement, email and CV are at the top of `works.js` under `SITE`.

## Home page

The home page shows a few selected works in one column, each with its caption. Pick them in `works.js` under `SITE.home`:

```js
home: [
  { id: "DOD.2025.01" },                                  // a work, captioned from its entry
  { id: "DOD.2024.02", text: "A line of description." },  // with text under the caption
  { image: "assets/works/install.jpg", ratio: 1.5,
    text: "Installation view, Show title, Gallery, 2025." }, // a picture outside the catalogue
],
```

## Previewing locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Keyboard

In a work: ← and → step through the section, Esc returns to the wall. Anywhere: 1 to 5 jump between sections.
