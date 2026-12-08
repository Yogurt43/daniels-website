---
name: Daniel Onofreichuk Demyan
description: Portfolio of paintings, drawings and prints, filed like a museum's object records.
colors:
  paper: "#f4efe3"
  card: "#ebe3d1"
  card-deep: "#e2d8c2"
  ink: "#08306b"
  ink-2: "#44608a"
  rule: "#08306b"
  rule-faint: "rgba(8, 48, 107, 0.18)"
  green: "#87ab69"
typography:
  display:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  body-large:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
  caption:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
  label-section:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.06em"
  label:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    letterSpacing: "0.08em"
  numeral:
    fontFamily: "Libre Franklin, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    letterSpacing: "0.02em"
    fontFeature: "\"tnum\" 1"
rounded:
  none: "0px"
  tab: "3px"
spacing:
  u: "8px"
  gap: "32px"
  side: "40px"
  bar-h: "64px"
  row: "300px"
components:
  guide-tab:
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.tab}"
    padding: "10px 16px 0"
    height: "40px"
  guide-tab-hover:
    backgroundColor: "{colors.card}"
  guide-tab-active:
    backgroundColor: "{colors.green}"
    textColor: "{colors.ink}"
  wall-plate:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.none}"
  wall-caption:
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    padding: "12px 0 0"
  object-record:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    width: "360px"
  record-header:
    typography: "{typography.label}"
    padding: "0 16px"
    height: "40px"
  record-title:
    typography: "{typography.headline}"
    padding: "24px 16px 20px"
  record-field:
    typography: "{typography.body}"
    padding: "10px 16px"
  record-step:
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "0 16px"
    height: "56px"
  record-step-hover:
    backgroundColor: "{colors.card-deep}"
  record-back:
    textColor: "{colors.ink-2}"
    padding: "0 16px"
    height: "48px"
  record-back-hover:
    textColor: "{colors.ink}"
  index-line:
    textColor: "{colors.ink-2}"
    typography: "{typography.label-section}"
    padding: "48px 40px 24px"
---

# Design System: Daniel Onofreichuk Demyan

## Overview

**Creative North Star: "The Registrar's Card"**

Every work is filed like a museum acquisition. The site is a quiet wall of images on creme cardstock, and behind each image sits a ruled object record: accession number, title, date, medium, dimensions, each on its own hairline field. The interface borrows its vocabulary from the registrar's office and the card catalogue (drawer guide tabs, accession numerals, ruled fields, a dashed "pending" stamp) and spends almost nothing else. The work leads; the paperwork stays in one blue ink.

Density is low on the wall and tight on the record. The wall gives each piece generous air (48px between rows, 32px between columns) and shows it at its true proportion; the record packs its facts into 8px-module fields like a form. One sans family carries everything, with italics reserved for titles of works so the caption reads as a museum label.

The system rejects the template artist site: white ground, centred logo, hamburger menu and lightbox carousel. Navigation is always visible as tabs, the name sits left as a wordmark, and a work opens into a page with its record beside it rather than into an overlay.

**Key Characteristics:**
- Creme paper ground with cardstock-toned surfaces; no white anywhere.
- One type ink (deep blue) for all text and all structural rules.
- Green appears only to mark where you are.
- 1px blue hairlines draw every boundary that matters; faint blue hairlines separate fields within one.
- One 8px module sets gaps, field heights and paddings.
- Works shown at true aspect ratio in justified rows, never cropped to a uniform tile.

## Colors

A warm creme paper palette written in a single deep museum blue, with one muted green used as a location marker.

### Primary
- **Registrar Blue** (ink): every glyph on the site, the top bar rule, the record's outer border and its header and nav dividers, focus outlines, and the skip link fill. The same value serves as the rule color, so lines and letters read as one ink.

### Secondary
- **Index Green** (green): the active guide tab fill, text selection, and the hover underline on contact links in Info. It never carries text color and never fills a surface that is not "you are here".

### Neutral
- **Wall Paper** (paper): the page ground, the sticky top bar, and the browser theme color.
- **Cardstock** (card): the object record surface, plate backing before an image loads, and the hover fill of an inactive guide tab.
- **Deep Cardstock** (card-deep): hover fill of the Previous and Next steps inside the record, one step darker than the card it sits on.
- **Faded Blue Ink** (ink-2): secondary text such as accession numbers in captions, dates, counts, field labels (dt), footer text, the back link at rest, and the pending stamp. Blue-tinted, 5.4:1 on paper.
- **Faint Rule** (rule-faint): internal separators between record fields, the footer's top line, the dashed empty-section frame, and the inset frame of printmaking placeholder plates.

### Named Rules
**The One Ink Rule.** All text is Registrar Blue or Faded Blue Ink. No black, no grey, no second text hue.

**The You-Are-Here Rule.** Green marks the current location (active tab, selection) and nothing else. It is a fill or an underline, never a text color.

**The No-White Rule.** Surfaces step through paper, card and deep card. Pure white never appears.

## Typography

**Display Font:** Libre Franklin (with system-ui, sans-serif)
**Body Font:** Libre Franklin (with system-ui, sans-serif)

**Character:** A single grotesque in roman and italic, self-hosted as a variable font (weights 100 to 900). Weight and italic do the work a second family would: bold for the wordmark, italic medium for titles of works, small tracked capitals for record labels.

### Hierarchy
- **Display** (700, 19px, line-height 1, -0.015em): the wordmark in the top bar only. Drops to 18px under 860px.
- **Headline** (500 italic, 26px, line-height 1.15, -0.01em): the work's title at the head of its object record, balanced wrapping.
- **Body Large** (400, 19px, line-height 1.55): the artist statement on Info, capped at 62ch.
- **Body** (400, 15px, line-height 1.5): base text; record field values at 14px.
- **Title** (500, 14px): guide tabs (600 when active) and the Previous and Next steps.
- **Caption** (500 italic for the title, 13px, line-height 1.4): wall labels under each plate; date below in Faded Blue Ink at regular style.
- **Label Section** (600, 13px, 0.06em, uppercase): the section name on the index line and the Info heading.
- **Label** (600, 11px, 0.08em, uppercase): record header ("Object record") and field labels (Title, Date, Medium, Accession).
- **Numeral** (11px, tabular figures, 0.02em): accession numbers, tab counts, positions ("3 / 10"), date spans.

### Named Rules
**The Italic Title Rule.** A work's title is always italic medium, on the wall and on the record. Nothing else on the site is italic.

**The Tabular Numeral Rule.** Accession numbers, counts and positions use tabular figures so columns of DOD.YYYY.NN align.

## Layout

The page is a vertical stack: a sticky 64px top bar, an index line, the content, and a footer. Side margins are 40px (5 modules) on desktop and 20px under 860px.

**The wall** is a justified flex-wrap of tiles. Each tile's flex basis is its aspect ratio times a target row height (300px desktop, 240px under 1100px, 180px under 860px, 140px under 480px), and it may grow to 1.6 times that basis, so rows fill the width while every work keeps its true proportion. A greedy pseudo-element closes the last row so it does not stretch. Gaps are 48px between rows and 32px between columns (16px columns and 32px rows on small screens).

**The work view** is a two-column grid: the stage takes the remaining width and the record is fixed at 360px (320px under 1100px), with 48px between. The stage is a size container; the plate is sized to the smaller of its width and height times the ratio, so any proportion fits the viewport. The record is sticky below the bar. Under 860px both stack in one column and the record becomes static.

**Info** pairs a statement column (up to 68ch) with a 360px record on the right, spread apart; it stacks under 860px.

**The top bar** aligns wordmark and tabs to the bottom edge so the tabs sit on the bar's rule. Under 860px the wordmark stacks above a horizontally scrolling tab strip; under 480px the tabs spread across the width and counts are hidden.

### Named Rules
**The Module Rule.** Gaps, paddings and field heights are multiples or half-multiples of the 8px module (`--u`): fields 40px, steps 56px, back link 48px, record padding 16px.

**The True Proportion Rule.** A work is never cropped to fit a grid cell. Rows flex around the work's ratio.

## Elevation & Depth

The system is flat paper with hairlines. Structure comes from 1px blue rules and tonal steps between paper and cardstock. Shadows appear in two places only, both tinted with the blue ink and both soft: a lift on wall plates under hover (with a 2px rise), and a resting shadow under the enlarged plate in the work view, as if the print is laid on the table. Touch devices drop the hover lift.

### Shadow Vocabulary
- **Plate lift** (`box-shadow: 0 2px 4px rgba(8, 48, 107, 0.06), 0 12px 28px rgba(8, 48, 107, 0.1)`): wall plate on hover, with `translateY(-2px)`.
- **Plate on table** (`box-shadow: 0 1px 2px rgba(8, 48, 107, 0.08), 0 16px 40px rgba(8, 48, 107, 0.12)`): the enlarged plate in the work view, at rest.

### Named Rules
**The Paper Not Glass Rule.** Panels and records carry borders, never shadows. Only the artwork lifts.

## Shapes

Corners are square. Plates, records, the empty-state frame and the stamp have no radius. The single exception is the guide tab: 3px on the top corners only, open at the bottom, so the active tab reads as a card divider rising from the bar's rule (the tab row sits 1px into the rule to join it). Borders are solid 1px Registrar Blue for outer edges and structural dividers, 1px Faint Rule for internal field separators, and dashed for provisional states (the pending stamp and the empty-section frame). Placeholder plates carry four 10px corner crop marks (16px in the work view), drawn as 1px blue L-shapes.

## Components

### Guide Tabs (navigation)
Drawer guide tabs on the bar's rule.
- **Shape:** top corners 3px, no bottom border, 40px tall, 10px top and 16px side padding.
- **Default:** text in Registrar Blue on the paper, with a count in Numeral style beside the name.
- **Hover:** Cardstock fill, 120ms linear.
- **Active (`aria-current="page"`):** Index Green fill, 1px blue border on three sides, weight 600, count turns full ink.
- **Mobile:** scrolls horizontally under 860px; under 480px tabs spread edge to edge at 13px and counts hide.

### Index Line
A single line under the bar: section name in Label Section style left, the count and date span in Numeral style right, in Faded Blue Ink. 48px above, 24px below.

### Wall Tile and Caption
- **Plate:** Cardstock backing, square corners, image `object-fit: cover` inside a box already at the work's ratio. Hover lifts 2px with the Plate lift shadow over 260ms on the out-expo curve.
- **Caption:** a two-column grid. Accession number (11px, Faded Blue Ink, tabular) left; italic title right with the date beneath it. Title underlines (1px, 3px offset) when the tile is hovered. Under 480px the caption collapses to one column.

### Object Record (signature component)
The ruled card beside the enlarged work.
- **Surface:** Cardstock, 1px Registrar Blue border, square corners, 360px wide.
- **Header:** 40px tall, "Object record" in Label style left, position ("3 / 10") right, ruled below.
- **Title:** Headline style, 24px top, 20px bottom padding.
- **Fields:** a definition list; each field is a 104px label column and a value column, 10px by 16px padding, separated by Faint Rule hairlines.
- **Stamp:** a dashed Faded Blue Ink box (12px text) for placeholder records.
- **Steps:** Previous and Next split the width 50/50, 56px tall, ruled above and between, with 16px chevron icons drawn at 1.5px stroke. Hover fills Deep Cardstock.
- **Back:** a 48px row with a 14px grid icon and "All [section]" in Faded Blue Ink, full ink on hover.
- **Motion:** slides in from 16px right with a fade over 320ms on `cubic-bezier(0.16, 1, 0.3, 1)`. Removed under reduced motion and on Info, where the same card holds contact details with underlined links that turn green and 2px thick on hover.

### Placeholder Plate
A registrar's "photograph pending" plate: a cardstock-toned field per section, centred accession number and an uppercase "Image to come" note in Faded Blue Ink, and four corner crop marks. Printmaking plates add an inset paper sheet with a faint rule. This component exists only until real images replace it.

### Footer
Copyright left and, in the work view on desktop, the keyboard hint right; 12px Faded Blue Ink, Faint Rule above.

### Motion
Section changes are instant. The record's single slide-in is the only entrance animation. Hover feedback uses 120ms linear for fills and 260ms out-expo for the plate lift. Reduced motion removes the slide and the plate transition.

## Do's and Don'ts

### Do:
- **Do** set every text in Registrar Blue (#08306b) or Faded Blue Ink (#44608a).
- **Do** reserve Index Green (#87ab69) for the active tab, selection and the contact-link hover underline.
- **Do** build gaps and field heights from the 8px module.
- **Do** show every work at its true aspect ratio and give each one a caption with accession number, italic title and date.
- **Do** separate record fields with 1px Faint Rule hairlines and close the record with a 1px Registrar Blue border.
- **Do** keep corners square everywhere except the 3px top corners of guide tabs.

### Don't:
- **Don't** use a white ground, a centred logo, a hamburger menu or a lightbox carousel.
- **Don't** put a shadow on records, bars or panels; only artwork plates lift.
- **Don't** use green as a text color or as decoration.
- **Don't** crop works to uniform grid cells.
- **Don't** italicize anything other than titles of works.
- **Don't** animate section changes; only the record slides.
