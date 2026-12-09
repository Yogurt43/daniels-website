// One-off: turn the old works.js into the new single-document shape.
import fs from "node:fs";
const window = {};
new Function("window", fs.readFileSync("public/works.js", "utf8"))(window);
const S = window.SITE;
const home = [
  { id: "DOD.2024.02" },
  { key: "h-install-1", ratio: 1.6, text: "Installation view. Show title, venue, year. Placeholder for an installation photograph.", placeholder: true },
  { id: "DOD.2025.05" },
  { id: "DOD.2025.02" },
  { id: "DOD.2025.01" },
  { id: "DOD.2025.07" },
];
const doc = {
  version: 1,
  site: {
    name: S.name, born: S.born, based: S.based, email: "",
    statement: "", cv: "",
  },
  works: window.WORKS.map((w) => ({
    id: w.id, section: w.section, title: w.title, date: w.date, medium: w.medium,
    dimensions: w.dimensions || "", note: w.note || "", ratio: w.ratio, placeholder: true,
  })),
  home,
};
fs.writeFileSync("scripts/seed.json", JSON.stringify(doc, null, 1));
fs.writeFileSync("public/seed.js",
  "// Fallback content, shown only if the studio data cannot be reached.\n" +
  "// Daniel edits the real content at /admin.\nwindow.SEED = " + JSON.stringify(doc) + ";\n");
console.log(doc.works.length, "works,", doc.home.length, "home entries");
