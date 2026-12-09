/*
  Daniel's catalogue.

  Every work on the site comes from this list. To add a real work:
    1. Put the image in assets/works/ (JPG or WebP, about 2000px on the long side).
    2. Add an entry below, or replace a placeholder entry.

  Fields
    id          accession number, unique. Pattern: DOD.<year>.<two digits>
    section     paintings | drawings | printmaking | archive
    title       title of the work
    date        year made (or a range, "2019–2020")
    medium      e.g. "Oil on linen"
    dimensions  optional, e.g. "38 × 56 in."
    image       optional path, e.g. "assets/works/dod-2025-01.jpg"
    ratio       width ÷ height. Needed only while there is no image;
                with an image the site measures it.
    note        optional one line (edition size, series, collection)

  Entries marked placeholder: true are stand-ins. Delete them as real work arrives.
  Order in this list is the order on the wall.
*/
window.SITE = {
  name: "Daniel Onofreichuk Demyan",
  born: "2005",
  based: "Queens, New York",
  email: "", // e.g. "studio@example.com"; the Info page shows it once filled in
  statement: [
    // Each line becomes a paragraph on the Info page.
    "Artist statement to come.",
  ],
  // Home page: a few selected works, top to bottom.
  //   { id: "DOD.2025.01" }                      a work from the list below, captioned from its record
  //   { id: "DOD.2025.01", text: "..." }         the same, with a line of description under the caption
  //   { image: "assets/works/install.jpg", text: "Installation view, Show title, Gallery, 2025." }
  //                                               a free picture, such as an installation view
  home: [
    { id: "DOD.2025.01" },
    { label: "Installation view", ratio: 1.6, text: "Installation view. Show title, venue, year. Placeholder for an installation photograph." },
    { id: "DOD.2024.02" },
    { id: "DOD.2025.05", text: "A line of description can sit under any caption, or be left out." },
    { id: "DOD.2025.07" },
  ],
  cv: [
    // { heading: "Education", items: ["2024  BFA, School name, City"] },
    // { heading: "Selected exhibitions", items: ["2025  Show title, Gallery, New York"] },
  ],
};

window.WORKS = [
  // Paintings
  { id: "DOD.2025.01", section: "paintings", title: "Untitled", date: "2025", medium: "Oil on linen", dimensions: "48 × 36 in.", ratio: 0.75, placeholder: true },
  { id: "DOD.2025.02", section: "paintings", title: "Untitled", date: "2025", medium: "Oil on canvas", dimensions: "30 × 40 in.", ratio: 1.333, placeholder: true },
  { id: "DOD.2025.03", section: "paintings", title: "Untitled", date: "2025", medium: "Acrylic on panel", dimensions: "24 × 24 in.", ratio: 1, placeholder: true },
  { id: "DOD.2024.01", section: "paintings", title: "Untitled", date: "2024", medium: "Oil on linen", dimensions: "60 × 44 in.", ratio: 0.733, placeholder: true },
  { id: "DOD.2024.02", section: "paintings", title: "Untitled", date: "2024", medium: "Oil and wax on canvas", dimensions: "36 × 60 in.", ratio: 1.667, placeholder: true },
  { id: "DOD.2024.03", section: "paintings", title: "Untitled", date: "2024", medium: "Oil on canvas", dimensions: "20 × 16 in.", ratio: 0.8, placeholder: true },
  { id: "DOD.2024.04", section: "paintings", title: "Untitled", date: "2024", medium: "Acrylic on canvas", dimensions: "40 × 30 in.", ratio: 0.75, placeholder: true },
  { id: "DOD.2023.01", section: "paintings", title: "Untitled", date: "2023", medium: "Oil on linen", dimensions: "30 × 30 in.", ratio: 1, placeholder: true },
  { id: "DOD.2023.02", section: "paintings", title: "Untitled", date: "2023", medium: "Oil on panel", dimensions: "12 × 16 in.", ratio: 1.333, placeholder: true },
  { id: "DOD.2023.03", section: "paintings", title: "Untitled", date: "2023", medium: "Oil on canvas", dimensions: "48 × 38 in.", ratio: 0.792, placeholder: true },

  // Drawings
  { id: "DOD.2025.04", section: "drawings", title: "Untitled", date: "2025", medium: "Graphite on paper", dimensions: "11 × 8.5 in.", ratio: 0.773, placeholder: true },
  { id: "DOD.2025.05", section: "drawings", title: "Untitled", date: "2025", medium: "Charcoal on paper", dimensions: "22 × 30 in.", ratio: 1.364, placeholder: true },
  { id: "DOD.2025.06", section: "drawings", title: "Untitled", date: "2025", medium: "Ink on paper", dimensions: "9 × 12 in.", ratio: 0.75, placeholder: true },
  { id: "DOD.2024.05", section: "drawings", title: "Untitled", date: "2024", medium: "Graphite and gouache on paper", dimensions: "14 × 17 in.", ratio: 0.824, placeholder: true },
  { id: "DOD.2024.06", section: "drawings", title: "Untitled", date: "2024", medium: "Colored pencil on paper", dimensions: "18 × 24 in.", ratio: 1.333, placeholder: true },
  { id: "DOD.2024.07", section: "drawings", title: "Untitled", date: "2024", medium: "Charcoal on paper", dimensions: "30 × 22 in.", ratio: 0.733, placeholder: true },
  { id: "DOD.2023.04", section: "drawings", title: "Untitled", date: "2023", medium: "Ink on paper", dimensions: "8 × 8 in.", ratio: 1, placeholder: true },
  { id: "DOD.2023.05", section: "drawings", title: "Untitled", date: "2023", medium: "Graphite on paper", dimensions: "11 × 14 in.", ratio: 0.786, placeholder: true },

  // Printmaking
  { id: "DOD.2025.07", section: "printmaking", title: "Untitled", date: "2025", medium: "Etching on Hahnemühle paper", dimensions: "12 × 9 in.", ratio: 0.75, note: "Edition of 10", placeholder: true },
  { id: "DOD.2025.08", section: "printmaking", title: "Untitled", date: "2025", medium: "Linocut", dimensions: "16 × 20 in.", ratio: 1.25, note: "Edition of 12", placeholder: true },
  { id: "DOD.2024.08", section: "printmaking", title: "Untitled", date: "2024", medium: "Screenprint", dimensions: "22 × 30 in.", ratio: 0.733, note: "Edition of 20", placeholder: true },
  { id: "DOD.2024.09", section: "printmaking", title: "Untitled", date: "2024", medium: "Monotype", dimensions: "18 × 18 in.", ratio: 1, note: "Unique", placeholder: true },
  { id: "DOD.2024.10", section: "printmaking", title: "Untitled", date: "2024", medium: "Woodcut", dimensions: "24 × 18 in.", ratio: 0.75, note: "Edition of 8", placeholder: true },
  { id: "DOD.2023.06", section: "printmaking", title: "Untitled", date: "2023", medium: "Drypoint", dimensions: "8 × 10 in.", ratio: 1.25, note: "Edition of 6", placeholder: true },

  // Archive
  { id: "DOD.2022.01", section: "archive", title: "Untitled", date: "2022", medium: "Oil on canvas", dimensions: "24 × 30 in.", ratio: 1.25, placeholder: true },
  { id: "DOD.2022.02", section: "archive", title: "Untitled", date: "2022", medium: "Mixed media on paper", dimensions: "11 × 14 in.", ratio: 0.786, placeholder: true },
  { id: "DOD.2021.01", section: "archive", title: "Untitled", date: "2021", medium: "Ceramic", dimensions: "9 × 6 × 6 in.", ratio: 0.8, placeholder: true },
  { id: "DOD.2021.02", section: "archive", title: "Untitled", date: "2021", medium: "Collage", dimensions: "12 × 12 in.", ratio: 1, placeholder: true },
  { id: "DOD.2020.01", section: "archive", title: "Untitled", date: "2020", medium: "Photograph, archival pigment print", dimensions: "16 × 20 in.", ratio: 1.25, placeholder: true },
  { id: "DOD.2019.01", section: "archive", title: "Untitled", date: "2019–2020", medium: "Sketchbook, graphite and ink", dimensions: "8.5 × 11 in.", ratio: 0.773, placeholder: true },
  { id: "DOD.2019.02", section: "archive", title: "Untitled", date: "2019", medium: "Acrylic on canvas", dimensions: "30 × 24 in.", ratio: 0.8, placeholder: true },
];
