# Design

This repository holds six portfolio sites, each with its own visual world. This file records all six: Yue Lou (`yue-lou/`) and Velmont (`velmont/`), recorded from their shipped code; Valvskolan (`skolan/`), built from its direction contract in `.impeccable/surfaces/skolan-index-html.md`; Hui Ji (`tea/`), recorded from the shipped `tea/` code; Tolv (`tolv/`), recorded at the end; and Hearthnet (`hearthnet/`), a black-screen teletext service recorded from the shipped `hearthnet/` code and the hub card `.door--hearth` (direction contract in `.impeccable/surfaces/hearthnet-index-html.md`). Each world's tokens live in its own stylesheet (`css/style.css`, or `ui.css` for Velmont); nothing is shared between worlds.

## The hub — six doors

The hub (`index.html`, `hub/stack.css`, `hub/stack.js`) is neutral ground: warm black `#15110e`, cream `#f1e6d2`, quiet text `#b9ab95`, Onest. The only big neutral things are the name and the contact button. Everything else belongs to a door, and a door uses only its own site's palette, type and one object (bowl, teletext page, departure board, tea wrapper, watch, perfume bottle).

- **Upright phones and tablets:** a stack of cards on one sticky screen (`.is-stack`). The cover shows the name and all six doors; each swipe opens one card, the others fold to 40–46px strips that stay as navigation. A tap on a strip opens it, a tap on the open card enters the site. The script writes only transforms and custom properties while scrolling. The scroll snaps one card per swipe.
- **Wide screens:** six posters under the name, a large picture and a wordmark. The words rise on hover or keyboard focus; on touch screens the first tap opens a door and the second enters.
- **No script, reduced motion, phones on their side, very low screens:** a plain column of doors.
- **Turning models** (`.turn3d`, `hub/turn3d.js`, `hub/turn/`): the bowl, the teapot, the watch and the perfume bottle are the sites' own 3D models rendered all the way round, 48 views in a sheet, so they show on phones without WebGL. A sharp still stands at rest. Each goes once round while its card opens, on hover, and now and then by itself; with reduced motion only the still shows.
- **The cover is the name and a quiet line** in Swedish, and carries the one solid cream button, "Kontakta mig" (`hub/contact.css`, `hub/contact.js`). It opens a cream panel under the header (a bottom sheet up to 960px) with the email and Telegram; on phones a small copy stays in the top corner once the cover has scrolled away.
- **Fonts are served from `hub/fonts/`**, cut down to the letters the hub uses. A new word in a wordmark needs a new cut (see the README there). The one exception is the word "Tolv", four letters fetched from Google Fonts without holding anything up.
- Text never sits on Valvskolan's vines: the drawing is wider than its card so the stems run along the edges.
- Pages cross-fade between the hub and the sites (`@view-transition`); Hearthnet cuts, like a TV.

## Valvskolan — a school under the rock

Every page is a Stockholm metro station: whitewashed bedrock, a vault painted by an artist, and signage for everything practical.

### Colour
Restrained ground, committed paint per page.

| Token | Value | Role |
|---|---|---|
| `--rock` | `#eef0ed` | Page ground, under a generated rock-relief texture (SVG feTurbulence + feDiffuseLighting at 34% strength) |
| `--rock-2` / `--rock-edge` | `#e2e6e2` / `#c7cdc9` | Quiet panels, hairlines cut into the rock |
| `--ink` / `--ink-2` / `--ink-3` | `#1b2023` / `#4b5459` / `#626b70` | Graphite text, all ≥5:1 on rock |
| `--plate` | `#163563` | Station name plates and primary buttons |
| `--board` / `--amber` | `#0f1418` / `#ffb547` | Departure boards and their figures |
| `--line-low` / `--line-mid` / `--line-high` | `#287a3a` / `#d23b2e` / `#1f6ec4` | Year groups drawn as metro lines: F–3 green, 4–6 red, 7–9 blue |
| `--paint`, `--paint-2`, `--paint-ink` | per page | The station's painting: cobalt (home), spruce (timetable), night (calendar), sky (news), clay (about) |

Text never sits on paint without a solid plate or the rock behind it.

### Type
- **Familjen Grotesk** (Stockholm foundry Familjen) for everything: 700 for plates and headings, 400–600 for text. Scale steps `--step--1` to `--step-5` (display max 6rem).
- **Azeret Mono** only for times and dates on boards and lists, with tabular figures.

### Signature components
- **Vault** (`js/paint.js`): a seeded, rough-rimmed superellipse vault drawn in SVG, fitted to each element's shape, with a generative painting (vines, forest, stars, arcs, waves). It brushes itself on once at load; reduced motion shows it finished.
- **Station plate** (`.plate`): navy with a white inner keyline; the logo and every page title.
- **Departure board** (`.board`): dark panel, amber times, a "Now" tag, rows that flap in when the class changes.
- **Line navigation** (`.line-nav`): pages as stations on a rail; the current page is the filled stop.
- **Line bullets** (`.bullet`): year-group discs reused in filters, lists and the calendar.
- **Platform edge**: the footer opens with the yellow platform stripe.

### Shape and depth
Signs are rectangles with 8–14px radii, never pills (chips are the only round controls). Shadows are offset and soft, tinted navy or graphite.

### Motion
One authored moment per page (the painting brushing on), painted things that move once it is done (a boat sails in, birds cross, clouds drift; afterwards only with the scroll), trains that ride the three lines on the home page from stop to stop as the page scrolls and open their doors on arrival (`js/trains.js`), plus responsive motion only: board rows flapping on class change, the toast sliding up. Everything is visible before animation and respects `prefers-reduced-motion`.

### Layout
Max width 1240px, gutter `clamp(16px, 4vw, 48px)` plus safe-area insets. Lists are ruled (3px graphite rule on top, hairlines between rows) instead of cards; panels appear only where a tool needs a surface (details, allergens, booking).

## Hui Ji 汇记 — a tea shop's own paper, gathered

Hui Ji means "gathered", so every page is a Merz assemblage pasted onto kraft board: puer wrappers, kraft packets, counter receipts, tram tickets and seal-stamped tags, each torn, tilted and slightly overlapping its neighbour. Recorded from `tea/css/style.css` (`:root` at the top), `tea/js/stage.js`, `tea/js/shop.js` and the four pages in `tea/`.

### Overview

**Creative North Star: "The Counter Scrapbook"**

The board is the page; nothing floats on white. Every surface is a scrap of a named paper stock with its own tilt (between about -3.4deg and +3.4deg), a torn edge and a soft lift off the board. Controls are scraps too: they lift when pointed at and paste back down when pressed. The 3D objects (teapot, sachet, gift box, brewing table) are live cut-outs with a paper rim and a cast shadow, pasted among the scraps rather than shown in a viewer.

Density is high and layered: scraps overlap with negative margins and z-order, so the composition reads as an assemblage, not a grid of cards. Real paper texture comes from CC0 scans turned into darkening-only plates laid over the flat paper colours, so the palette in the tokens is exactly what the eye gets.

**Key Characteristics:**
- Kraft board ground with a scanned board plate; scraps in six paper stocks.
- Torn edges with a pale fibre fringe, drawn by SVG filters on the paper layer only.
- Wood-type condensed caps pressed with an uneven ink mask; typewriter for every number a customer acts on.
- Seal vermilion as the single red.
- Stepped, paste-and-lift motion; 3D cut-outs rendered on demand.
- The pot on the newspaper clippings turns with the page, redrawn in newsprint dots (`js/halftone.js`).

### Colors

Aged paper on kraft, brown inks, one vermilion.

| Token | Value | Role |
|---|---|---|
| `--board` | `#ba8f62` | Page ground, under the board plate (`board.webp`, CC0 ambientCG Paper006) at 520px |
| `--board-dark` | `#9c7347` | Scrollbar track; the darker board edge |
| `--puer` | `#ede3cd` | Default scrap: cotton puer wrapper (cotton plate). Lede, text sheets, chips, punches, the bag receipt |
| `--ticket` | `#dcc193` | Ticket stock: masthead, counter ticket, default stub, result and sum slips |
| `--news` | `#d3cdbf` | Newsprint: clippings, the brewing guide, credits (faint print + news plates) |
| `--stain` | `#c99a63` | Tea-stained stock (stain plate) |
| `--kraft` | `#b88a5a` | Kraft packet stock (kraft plate) |
| `--roast` / `--roast-2` | `#3d2618` / `#563623` | Roasted dark stock: bag stub, toast, selected chips and punches, gift and brewing tables, room info; `--roast-2` for unselected punches on roast |
| `--ink` / `--ink-2` / `--ink-3` | `#1f150e` / `#4a3626` / `#5d4532` | Graphite-brown text, secondary text, placeholders and table labels |
| `--on-roast` / `--on-roast-2` | `#f1e5cc` / `#d9c4a0` | Text and secondary text on roast |
| `--seal` / `--seal-deep` | `#a6321f` / `#872415` | Seal vermilion; `--seal-deep` for error text and the booking stamp text |
| `--on-seal` | `#f8ecd8` | Text on vermilion, and Chinese characters on roast |

Fixed literals the build reuses but does not tokenise: porcelain `#f7f2e6` (cup rims), fibre fringe `#f5eedf` (torn-edge filters), 3D paper rim `#f4ead6`, gummed tape `rgb(150 108 62 / .78)`, and per-tea liquor colours supplied by `tea/js/data.js` as `--liq`.

**The Only Red Rule.** Seal vermilion is the only red in the world. It carries seals, the current nav ticket, focus outlines, selection, caret, `accent-color`, ticket numbers, step and year numerals, range thumbs and Chinese characters on light paper. No second red, no red-orange accent.

**The Exact Palette Rule.** Paper texture is a darkening-only plate (max alpha about 0.24) layered over a flat token colour, never a photo that recolours the stock. Each scrap varies only by plate position and a brightness "age" of 0.965 to 1.025. Every shipping raster in `tea/assets/paper/` carries a `*.webp.json` provenance sidecar.

### Typography

**Display Font:** League Gothic (with Arial Narrow), uppercase wood type
**Numeral Font:** Alfa Slab One (with Georgia)
**Body Font:** Old Standard TT (with Georgia, Times New Roman)
**Label/Data Font:** Courier Prime (with Courier New)
**Seal Font:** Noto Serif SC 900 (with Songti SC, SimSun), subset to the characters the pages use

**Character:** A printer's case: condensed poster caps and a fat slab for numbers over a nineteenth-century newsprint serif, with a typewriter for the counter's paperwork and brush-weight Chinese for the seals.

Scale: `--step--1` to `--step-5`, fluid clamps from about 0.84rem to 6rem.

#### Hierarchy
- **Display** (League Gothic 400, `--step-5`, line-height .84, uppercase): hero lines and page titles, often split across scraps at mixed sizes.
- **Headline** (League Gothic 400, `--step-4` to `--step-3`, .84–.86): section cuts, the ticket name, gift and visit headings, the result word.
- **Title** (League Gothic 400, `--step-2`, .9): colour, packet, step and chart names.
- **Numerals** (Alfa Slab One 400, `--step-4` to `--step-2`, tabular): big prices, the brew timer, range outputs, step counters, years, garden numbers.
- **Body** (Old Standard TT 400, `--step-0`, 1.5–1.65; `--step-1` for the lede; italic for tasting notes and captions): running text, max about 62ch.
- **Label** (Courier Prime 700, `--step--1` or .72–.78rem, letter-spacing .04–.16em, uppercase): field and legend labels, receipts, prices and weights, data tables, ticket numbers.
- **Seal** (Noto Serif SC 900, vertical-rl in seals and packets): Chinese tea and garden characters, always vermilion on light paper and `--on-seal` on roast.

**The Pressed Ink Rule.** Every wood-type heading is masked with the ink-impression raster (`ink.webp`, generated, 300px tile) so it prints unevenly; set wood type without the mask only at nav and button sizes.

**The Receipt Rule.** Courier Prime is only for receipts, prices, weights, labels and data. Running text is never typewriter, and display numerals go to the slab, not the typewriter.

**The Subset Rule.** Noto Serif SC loads with a `text=` subset. Any page or script that adds a Chinese character must rerun `python tea/tools/zh-subset.py` to regenerate the font link.

### Layout

One wrap of max 1320px with gutter `clamp(16px, 4vw, 56px)` and safe-area insets on header, toast and footer. The home hero is a two-column grid (1.12fr / .88fr) with the 3D stage spanning both rows; sections open with large top margins (`clamp(80px, 10vw, 150px)`).

Scraps overlap by design: the six colours sit in an uneven 6-column row with -16px margins and z-order, and the shop catalogue is a 12-column dense grid of 3/4/5-column packets with -11px side and -16px bottom margins; hovered or focused items rise to the top. A packet pulled open spans the full row.

Responsive changes repack the scraps rather than shrink them: at 1100px colours go to 3 columns and packets to half width; at 860px the header wraps with the nav strip on its own row, and all two-column compositions stack; at 560px colours go to 2 columns, packets to full width, and the guide and garden tables reflow to stacked entries where every value keeps its label (`data-label`).

### Elevation & Depth

Depth is paper lifting off board: soft, brown-tinted `drop-shadow()` filters on the paper layer, offset down and slightly right, in three states. No `box-shadow` elevation on surfaces and no hard offset shadows.

#### Shadow Vocabulary
- **Rest** (`--lift-0`: `drop-shadow(0 1px 0 rgb(40 22 10 / .18)) drop-shadow(1px 4px 5px rgb(40 22 10 / .32))`): every scrap, stub and chip at rest.
- **Lifted** (`--lift-1`: `drop-shadow(0 1px 0 rgb(40 22 10 / .14)) drop-shadow(3px 12px 12px rgb(40 22 10 / .38))`): stub hover, counter ticket, toast.
- **Pressed** (`--lift-press`: `drop-shadow(0 1px 0 rgb(40 22 10 / .25)) drop-shadow(0 1px 2px rgb(40 22 10 / .3))`): stub active and disabled.
- **Cut-out cast** (`drop-shadow(5px 12px 9px rgb(40 20 8 / .45))`, darker on roast tables): the 3D canvases.
- **Receipt** (`drop-shadow(-6px 0 18px rgb(31 21 14 / .35))`): the bag sliding in from the right.

**The Paper Behind Rule.** Paper, plate, torn edge and lift all sit in `::before` (z-index -1, `isolation: isolate`), so filters never distort the text above them.

### Shapes

Rectangles with no radius, made irregular by three seeded torn-edge filters (`#tear-a`, `#tear-b`, `#tear-c`: turbulence displacement plus a dilated fibre fringe in `#f5eedf`) and by tilt. Tickets get a semicircular punch cut by a radial mask (7px on the masthead, 9px on the counter ticket). Circles appear only where paper or porcelain is round: cups, the puer wrapper disc, punched holes, infusion dots. Dashed and dotted rules mark perforations and receipt lines.

### Components

#### Scraps
The base surface. A scrap sets `--paper`, `--scan` (plate), `--tilt` and `--tear`; variants exist for puer, ticket, news, stain, kraft, roast and seal. Gummed tape strips can hold one down.

#### Buttons (stubs)
- **Shape:** a ticket stub, torn with `#tear-b`, tilted -1deg, min-height 48px (40px small), wood-type `--step-1` uppercase.
- **Primary:** ticket paper with ink text; `--seal` variant (on-seal text) for the main action, `--roast` and `--puer` variants.
- **Hover / Focus / Active:** lifts 3px with `--lift-1`, presses 1px with `--lift-press`, in `steps(2)`; focus is a 3px vermilion outline.
- **Tail:** a dashed perforation carries the arrow icon. Disabled stubs sit pressed at .55 opacity.

#### Chips
- **Filter chips:** puer scraps in wood type, alternately tilted, `aria-pressed` turns them roast with on-seal characters.
- **Punched choices:** radio chips with a dashed inner rule; the chosen one turns roast and gets a punched hole showing the board through it.

#### Ticket
The counter ticket: ticket paper, punch notch on the left, a vertical vermilion number behind a dashed perforation, wood-type name with its Chinese characters, slab price, punched weight choice and an Add stub.

#### Seal
A square vermilion stamp roughened by the `#ink` filter, tilted -4deg, with Noto Serif SC characters set vertical-rl, read right column first; size via `--seal-size`.

#### Inputs / Fields
Typewriter fields on paper: no box, a 2px ink underline on a translucent paper wash; focus and invalid turn the underline vermilion. Range inputs are an ink bar with a vermilion block thumb.

#### Navigation
The ticket masthead (top left) and a torn-ticket strip of three page tabs on puer, news and ticket stock; the current page is a vermilion tab. The bag is a roast stub with a vermilion count that bumps when something is added.

#### Bag receipt
A modal dialog: a long puer counter receipt sliding in from the right in `steps(4)`, dashed tear lines, dotted item rows, typewriter throughout, and a vermilion rubber stamp on checkout.

#### Toast
A roast slip pasted at the bottom centre, tilted -1deg, arriving in `steps(3)`.

#### 3D cut-outs
Three.js models with a paper rim from an inverted hull pushed out along view-space normals (`#f4ead6`) and a cast drop shadow. Rendering is on demand: a frame draws only when something changed and the cut-out is near the viewport, but running tweens keep ticking off-screen so state is correct on return. Without WebGL a typewriter fallback note replaces the model.

#### Gift band
The gift box band is drawn once on a 2D canvas: shown flat as a printed strip on the roast table and used as the texture wrapped around the four sides of the 3D box, so the flat proof and the wrapped band always register.

#### Brewing table
A roast table holding the 3D pot and cups, a slab-numeral timer, three tilted step cards (tea, water, steep) with ranges and a liquor-colour strip, and a ticket result slip with the cup's colour and infusion dots.

#### Motion
Interface motion is stepped (`steps(2)` to `steps(4)`, 0.12–0.5s): paste-and-lift on hover and press, the bag sliding in, the toast pasting down, the stamp landing. WebGL tweens are eased. `prefers-reduced-motion` collapses CSS animation and makes tweens jump to their end.

### Do's and Don'ts

#### Do:
- **Do** put every surface on a named paper token with a plate, a tilt and a torn edge in `::before`.
- **Do** keep vermilion `#a6321f` as the only red, and set Chinese characters in it on light paper.
- **Do** use `steps()` timing for interface motion and the three lift tokens for depth.
- **Do** overlap scraps with negative margins and z-order, and raise the hovered or focused one.
- **Do** give every new raster a provenance `*.webp.json` and rerun `zh-subset.py` after adding Chinese text.
- **Do** reflow data tables at 560px into labelled entries.

#### Don't:
- **Don't** set long running text straight on the board; the board itself carries only ink wood-type lines, short section intros and printer's-fist links, and longer text goes on a scrap.
- **Don't** add corner radii to rectangular surfaces or use pill shapes; round only what is round in the world.
- **Don't** use typewriter for running text or the newsprint serif for prices and weights.
- **Don't** add a second accent colour or recolour the paper with the plates.

## Hearthnet — a teletext service

Every page is a numbered Text-TV page on a black screen: 100 Start, 200 What we build, 300 Communities, 400 Studio, 500 Prices, 600 Guestbook. Recorded from `hearthnet/css/style.css` (`:root` at the top), `hearthnet/js/core.js` (page-number navigation, mosaic renderer, mosaic titles), `hearthnet/js/art.js` (generated by `hearthnet/tools/mosaic-art.py`), the six pages in `hearthnet/`, and the hub card `.door--hearth` in the root `index.html`.

### Overview

**Creative North Star: "Page 100, On Air"**

The screen is the page. One centred TV holds a 40-column character grid measured in `ch`, two 40-column pages side by side when there is room, and everything is set in one teletext face at one weight. Structure comes from full-strength colour bands, not lines, boxes or cards; pictures are 2x3 sextant mosaics drawn on canvas from palette digits, never photographs or vectors. The service behaves like one: you type a page number anywhere, the header counter runs through pages while it searches, and the page arrives row by row; the four Fastext keys sit fixed at the foot of every page.

Density is a teletext page's: one row height for everything, no extra leading, no section padding beyond whole rows. Emphasis is colour, never weight or slant.

**Key Characteristics:**
- True black ground and the eight SAA5050 colours at full strength; no greys, tints, gradients or transparency.
- Bedstead (public-domain SAA5050 revival) for every glyph, one weight; double height from its half-width cut set at 2em.
- Colour bands as headings, rules and containers; blue only as a background.
- Mosaic pictures and titles rendered crisp on canvas from palette digits.
- Page numbers as navigation: header input, digits typed anywhere, index dot leaders, the Fastext bar.

### Colors

The whole palette is eight colours as the teletext chip drew them. The tokens are single letters because they are the teletext colour codes.

| Token | Value | Role |
|---|---|---|
| `--k` | `#000` | The screen; page ground, Fastext bar ground, text on every coloured band, key and button |
| `--w` | `#fff` | Running text, the header row, text on blue; the disabled-button outline and the receipt total rule |
| `--y` | `#ff0` | Page numbers, figures and prices, the clock, `strong`, focus outlines, selection, caret, checked boxes, range thumbs, the third Fastext key |
| `--c` | `#0ff` | Links, labels and captions, `em`, the default button, the current page tab, dot leaders, field placeholders, the fourth Fastext key |
| `--g` | `#0f0` | Confirmations, the "searching" page counter, the open forum thread, `+` ticks, the second Fastext key |
| `--m` | `#f0f` | Names and places (credits, posters, attributions), the chat room frame |
| `--r` | `#f00` | The first Fastext key and the primary "Start a community" action, errors and the not-in-service message, invalid-field underline |
| `--b` | `#00f` | Background only: default bands, fields, chips, stations, the quote receipt, hover rows, visitor-counter digits |

Mosaic art uses the same eight colours as palette indices 0–7 (`Hearth.PALETTE` in `core.js`, `RGB` in `mosaic-art.py`), and the generator forces every 2x3 cell to two colours, the real teletext limit. The hub card repeats the literals (`#000`, `#fff`, `#ff0`, `#0ff`, `#00f`, `#f00`, plus `#f0f`/`#0f0` in its TV) rather than the tokens.

**The Eight Colours Rule.** Only `#000 #f00 #0f0 #ff0 #00f #f0f #0ff #fff`, always at full strength. No grey, no tint, no opacity, no gradient, no glow, in CSS, in canvas art or in the hub card.

**The Blue Is Ground Rule.** Blue never carries text or lines; it is a band, field or row background with white or yellow text on it (blue on black is unreadable). Every other band takes black text.

**The Colour Is Emphasis Rule.** `strong` is yellow and `em` is cyan, both at weight 400 and upright. Links in running text keep a 2px underline, because cyan alone sits too close to white.

### Typography

**Display Font:** Bedstead Double (half-width cut of Bedstead, with Bedstead, monospace), set at 2rem
**Body Font:** Bedstead (Ben Harris, public domain; with Courier New, monospace)
**Mosaic titles:** Bedstead letters rasterised at 10px and redrawn as sextant blocks on canvas

**Character:** A teletext character generator: every letter is one cell wide, one weight, no smoothing (`-webkit-font-smoothing: none`), tabular figures throughout. Fonts and provenance are in `hearthnet/assets/fonts/README.txt`.

Root size `clamp(15.5px, .55vw + 12px, 21px)` so 40 columns fit a 390px phone; one row is `--row` (1.35rem) and is the line height of everything.

#### Hierarchy
- **Mosaic title** (canvas, `data-mosaic-title`, scale 1–2, yellow by default on black): the HEARTHNET logo and page titles; the text is repeated for screen readers.
- **Double height** (Bedstead Double 400, 2rem, line-height 1.25, `text-wrap: balance`): one-line offers and section headings, tariff names and prices, the quote total, visitor-counter digits; coloured by `.dh--y/c/g/m/w/r`.
- **Band heading** (Bedstead 400, 1rem, on a colour band): every section heading inside a page, with its page number pushed right.
- **Body** (Bedstead 400, 1rem, line-height 1.35rem): running text in white; the lead at max 40ch, prose at max 64ch, FAQ answers at 60ch.
- **Label** (Bedstead 400, 1rem, cyan): field labels, legends, captions, spec terms; figures beside them in yellow.

**The One Face Rule.** One family, one weight (400), one size for text and 2rem for double height. Hierarchy comes from double height, bands and colour, never from bold, italics or intermediate sizes.

**The Cell Rule.** Measure in `ch` and `--row`: widths, gaps (1ch, 2ch, 4ch), paddings and grid columns are whole or half character cells, so text and mosaics stay on one grid.

### Layout

One centred screen, `.tv`: width `min(100%, 84ch + 2 gutters)` (`--screen` is two 40ch pages plus 4ch), gutter `max(16px, safe-area-inset-left, 3ch)`. Above it a credit row (All projects, Made by zakharii, Source); then the header row (page input, HEARTHNET and page number, date, yellow clock, a red status line), then a row of page links (yellow numbers, cyan names, the current page as a cyan tab).

Pages stack whole rows (`gap: var(--row)`). At 62rem (`min-width`) `.split` lays two 40ch pages side by side (variants `--even` and `--wide-left` with a 32ch right column), and the decorator, case studies, quote tool, guestbook and people grid go to two or three columns. The footer grid goes to three columns at 52rem. Below 40rem the Fastext keys drop their page numbers and switch to short labels, and the studio timeline narrows its cells; below 30rem the forum table drops its author column. Lists are index rows with a dot leader (label ..... 300), never cards. The body reserves the Fastext bar's height plus a row at the bottom.

### Elevation & Depth

Flat. There is no shadow and no layering: depth would be a tint the palette does not have. Separation is a change of background colour (band, field, receipt), a colour frame, or a 2px line drawn with an inset `box-shadow` (disabled button outline, webring ring, selected swatch, receipt total rule, invalid field underline). The fixed Fastext bar sits on solid black. The only lift is the hub card's TV rising 6px on hover.

**The No Depth Rule.** No drop shadows, no glows, no blur, no stacked offsets; a surface is either a solid colour or the black screen.

### Shapes

Rectangles only, `border-radius: 0` on buttons, fields, range thumbs and hub tags. Everything snaps to the character cell: keys are a 1ch by one-row colour block, checkboxes and radios are 2ch by one-row blue cells that turn yellow when checked, range thumbs are 2ch yellow blocks on a 2px cyan track. Frames (`.panel`, the chat room, the open forum thread) are thick colour bars of .35 row above and below, never four-sided boxes. Diagrams (the webring, the process weeks) are drawn on the grid with 90-degree corners only.

### Components

#### Colour bands
The system's heading, rule and container: a full-width row with 1ch side padding and .15rem block padding, blue with white text by default, or yellow, cyan, green, magenta, red or white with black text. A page or subpage number sits at the right end (yellow on blue). Links inside a band inherit its text colour with an underline.

#### Buttons and keys
- **Shape:** flat rectangle, no radius, min-height two rows, padding half a row by 2ch (`--sm`: one row by 1ch).
- **Default:** cyan with black text; variants yellow, green, red (the primary "Start a community") and magenta; `--line` is blue with white text.
- **Hover / Active / Focus:** hover turns white (`--line` hover turns cyan); active turns yellow; focus is a 2px yellow outline offset 2px. Disabled is black with a 2px white inset outline.
- **Key** (`.key`): a Fastext-style link, a 1ch colour block then the label in that colour; hover fills the row with the colour and inverts to black.

#### Fastext bar
Fixed at the bottom of every page on black, aligned to the screen width: four keys in red, green, yellow, cyan, each a colour block and a label with its page number. Hover floods the key with its colour. Below 40rem the long labels become short ones and the numbers hide.

#### Page-number header
A three-digit text input (`inputmode="numeric"`) after a "P"; focus turns it blue with a yellow figure. Typing three digits in it, or anywhere outside a form field, fetches the page: the counter rolls toward the target in green for nine 45ms frames, then the page loads. Unknown numbers print "P### is not in service" in red. While scrolling, the header shows the subpage in view (`data-sub`).

#### Index list
Rows of label, cyan dot leader and yellow page number; hover paints the row blue and underlines the label. News rows add a yellow date in front.

#### Inputs / Fields
Blue cells with white text, cyan placeholders, no border or radius, min-height 1.6 rows. Focus is a 2px yellow outline; invalid adds a 3px red underline. Labels sit above in cyan. Errors and confirmations are short black-on-red and black-on-green bands.

#### Chips (segmented choice)
Blue one-row cells with white text, 1ch gaps; the pressed or checked one turns cyan with black text. Used for EUR/SEK, the decorator and the quote.

#### Mosaic pictures and titles
Canvases holding a grid of palette digits, one per sextant block, two blocks per column and three per row, so a picture keeps the text cell's shape (`aspect-ratio` from 0.6em by 1.35em cells). They are redrawn at device pixels on resize with snapped rectangles, so edges stay crisp. Pictures come from `mosaic-art.py` (drawn at mosaic resolution, two colours per cell); titles are rasterised from Bedstead at runtime.

#### Globe
On 100 (`js/globe.js`): a 72 by 48 block globe, green land and blue sea, two colours per cell, one yellow cell on Norrköping. It turns two degrees ten times a second, follows the scroll and a finger, and has a Hold key; with reduced motion it starts held.

#### Reveal and Hold
The FAQ hides each answer behind a cyan REVEAL tag that becomes a yellow HIDE when open, with a "Reveal all" button. The rotating guestbook ticker on 100 has previous and next keys and a yellow Hold key (`aria-pressed`) that pauses the subpages, numbered 1/3 in a magenta band.

#### Receipt
The quote on 500: a blue panel with yellow heading, cyan dot leaders, yellow figures and a double-height total under a 2px white rule.

#### Hub card
`.door--hearth` on the root hub: black card in Bedstead, title in Bedstead Double yellow, blue tags and a red call-to-action with no radius, and a white-outlined miniature of page 100 (header, double-height HEARTHNET, blue band, index rows, the four key colours).

#### Motion
- **Page arrives:** the screen unclips top to bottom in `.7s steps(14, end)`, row by row.
- **Searching:** the header counter rolls through page numbers, nine frames 45ms apart, then navigates.
- **Slow line** (`slowLine()` in `js/core.js`): blocks below the first screen wait clipped (`.is-pending`, still in the accessibility tree) and arrive one at a time when scrolled to, in document order: text unclips in `steps(rows)`, mosaic pictures paint in the four GIF89a interlace passes with rows stretched down. A blue status row above the Fastext keys counts `Loading n/m` with ten yellow cells, then says `Done`. A long queue speeds up.
- **Pointers:** 1-bit 1998 desktop arrow, hand, text beam and arrow-with-hourglass (while the slow line runs), drawn in `tools/cursors.py` and kept as `--cur-*` data URIs; every `cursor:` names one, with the system cursor as fallback.
- **Marquee:** the decorator preview's marquee runs `12s linear` three times and pauses with the preview.
- Smooth scrolling only under `prefers-reduced-motion: no-preference`. With reduced motion the `motion` class is never set, pages load directly without the search, and all animation and transition is off.

### Do's and Don'ts

#### Do:
- **Do** use only the eight tokens `--k --r --g --y --b --m --c --w`, at full strength, in CSS and in mosaic art.
- **Do** head every section with a colour band and give it its page number.
- **Do** measure in `ch` and `--row` and keep text on the 40-column grid.
- **Do** mark emphasis with colour: yellow for figures and `strong`, cyan for links, labels and `em`, magenta for names.
- **Do** draw pictures as mosaics through `mosaic-art.py` (two colours per 2x3 cell) and titles with `data-mosaic-title`.
- **Do** route every internal link through a page number and keep the Fastext bar on every page.

#### Don't:
- **Don't** use greys, tints, opacity, gradients, glows or shadows; a surface is a solid teletext colour or black.
- **Don't** set text or lines in blue.
- **Don't** use bold, italic or any size other than 1rem and double height's 2rem.
- **Don't** round a corner or draw a four-sided box; frame with bands and thick colour bars.
- **Don't** use photographs, SVG illustration or smooth-scaled images; pictures are mosaics.

Where the build differs from the direction contract (the code wins): the hero computer is drawn in the eight colours (white body), not beige; the red primary action and Fastext key go to 501, not 500; double height is a separate half-width cut of Bedstead set at 2em; panels, the chat room and the open forum thread are framed with thick colour bars above and below as well as bands; and the decorator marquee scrolls linearly rather than in steps.

## Yue Lou — a Chinese restaurant on paper

A Chinese restaurant in Paris told as the paper of a street kitchen after dark. The first screen answers what, where and when; four popular dishes with prices come next. The look: the menu is thin newsprint, the photos are flash prints, the order is a thermal receipt, and everything sits on the black street.

### Colour
Dark street ground; paper is the only light surface; red is the stamp.

| Token | Value | Role |
|---|---|---|
| `--street` / `--street-2` / `--street-line` | `#16120f` / `#1f1a16` / `#3a3129` | Page ground, raised strips, rules |
| `--on-street` / `--on-street-2` | `#efe7da` / `#a99d8d` | Text on the street |
| `--news` / `--news-ink` | `#e8e2d2` / `#2b2622` | The menu sheet (newsprint) |
| `--receipt` / `--receipt-ink` | `#f6f4ee` / `#26231f` | Order drawer and booking slip (thermal paper) |
| `--red` / `--red-dark` | `#c62a1f` / `#a3211a` | Prices, the seal, the main action |
| `--veg`, `--hot-street`, `--open` | `#3f6f2c`, `#f08a74`, `#79c47e` | Vegetarian, spicy, the open sign |
| `--date` | `#ff8a2a` | The camera's burnt-in date on prints |

### Type
- **Dela Gothic One** for signs and titles.
- **Zen Kaku Gothic New** for text.
- **Noto Sans SC** 900 for the Chinese dish names; only the characters used are loaded, so extend `text=` in the page head when a dish is added.
- **Martian Mono** for small print: captions, prices, the open sign.

### Signature components
- **First screen**: "Chinese restaurant in Paris", both main buttons, open sign, address and hours on the left; a Three.js bowl (GLB by cathole_1, CC BY) on the right turns as you scroll or drag it, never pinned. Phones put the bowl above the words.
- **Popular dishes** (`.pick`): square flash prints with name, price and a red order button.
- **Address line** (`.top-line`): All projects, the address and the phone above the header. The author credit lives in the footer.
- **Paper-ball menu** (`js/paper-menu.js`, `assets/paper/`): seven photographed poses of one sheet, cut out, played as stop motion over a second when the menu reaches the top of the screen or on a tap, until the paper fills the screen; it then fades into the menu, printed on the same creases. Phones get their own upright set of frames.
- **Thumb bar** (`.thumb-bar`): phones only, Menu / Book a table / Call, shown once the first screen's buttons have scrolled away.
- **Flash prints** (`js/stamp.js`): white-bordered photos with a hand tilt per id and a seven-segment date imprint; a print shows its subject in words when the photo fails.
- **Open sign** (`.status-sign`): live open or closed state in Paris time, on the first screen and in the footer.
- **Receipt drawer**: the order as a thermal receipt.

### Motion
GSAP ScrollTrigger: the bowl turn (on phones a whole turn while it is in sight, a slow spin at rest, and the same live bowl again above "Come by tonight"), a pinned horizontal gallery where the title rides with the strip, a slow drift on the story photo. Reduced motion shows every state finished.

### Layout
Max width 1200px, gutter `clamp(16px, 4vw, 48px)`. The menu is one sheet with tabs (a fading edge on phones shows they swipe) and two dish columns on desktop.

## Velmont — a quiet dark watch shop

A shop first: the watch, its price and its straps on the first screen, all six models right after, then how it works, which size fits, and delivery terms. The watches carry all the colour.

Pages: the shop (`index.html`), one page for all six models (`watch.html?w=nocturne`), how the movement runs (`movement.html`), care and service (`care.html`).

### Colour
Flat dark grounds, one gold. No gradients, glitter or glow.

| Token | Value | Role |
|---|---|---|
| `--ground` | `#0f0e0c` | Page |
| `--plate` | `#1f1c18` | The backdrop a watch is photographed on |
| `--rule` | `#35302a` | Hairlines |
| `--ink` / `--muted` | `#f3ede2` / `#b9b0a2` | Text, secondary text |
| `--gold` | `#dcbb7d` | The chosen strap, the mark, the current page. The buy button is cream (`--ink`), so the gold on a page is the gold of the watches |

### Type
- **Cormorant** (500) for model names and headings, **Manrope** for everything else. Prices are Manrope with tabular figures. No labels above headings.

### Signature components
- **Stillness.** The watches stand still, whole and with air around them; nothing is pinned, nothing zooms in and nothing covers the words. The one movement that comes with the page is the Nocturne on the first screen turning less than an eighth of a circle as it scrolls away.
- **Turntable** (`turntable()` in `watch.js`): a watch turned by hand, live WebGL over a rendered photo. It keeps the visitor's own time. If the phone takes the graphics memory back, the photo stands in until it returns.
- **Spread** (`.spread`): a picture and its words side by side, on phones the picture first. On a model page one live watch moves to the picture nearest the middle of the screen and leaves a still behind (`place()` in `product.js`).
- **Something to try on each model page** (`product.js`): slow motion, a working chronograph, setting the time, a dive bezel, tonight's real moon phase, a second city's time. Each can be engraved, and the words appear on the metal while typing.
- **Inside the Nocturne**: one picture of the watch taken apart beside a list of its seven parts.
- **True-scale size guide**: every plate is 56 mm wide; `frame` in `shop.js` says how many millimetres each picture covers.
- **Windows**: compare, bag, information.

### Layout
Max width 1680px. Buttons and plates are square or 3px. Collection: three columns, two on phones. On phones the first screen fits watch, name, price, straps and both buttons.

## Tolv — a dark room lit by the perfume

Twelve scents for twelve months, in Swedish, prices in kronor. The page is a dark room with one lamp, a tall window to the upper right, and the lamp, the wall and the shade take their colour from the chosen scent: `--a` (where the light falls), `--b` (the wall), `--c` (the dark) and `--hi` (the liquid against the light) on `<html>`, from `tolv/js/data.js`. Words are always near-white. Cards, the product window and the map card set the same values for themselves. The bag is white, because money should look the same whatever you are smelling.

- **Light is the rule.** Everything that stands in the room throws a shadow down and to the left, and liquid lets coloured light through its shadow. In the 3D scene it is computed, in pictures it is rendered in, in plain HTML (tubes, map bottles) it is `box-shadow` and `drop-shadow` in the same direction.
- **Type:** Libre Caslon Display for names and headings, Onest for everything you read or press. The scent's name is painted on the wall: the glass bends it and the shadow falls on it.
- **Corners are cut** like crystal (`corner-shape: bevel`); browsers without it show small round ones.
- **Bottles** (`js/bottle.js`) are code, no model files: a body is a stack of rings or a flat outline with depth, the hollow inside is the same form set in from the glass. `facets()` in `js/studio.js` finds the cut edges, so the shaders can catch light on them.
- **Light, glass, gold and liquid** (`js/studio.js`) are our own shaders, not three.js materials: first a blurred shadow picture, then the wall with word and shadow and the inside of the bottle, then gold and glass, which bends that picture. The liquid is filled up to a plane that hangs on a spring: it answers every push late, swings past level and comes to rest.
- **The stage** (`js/stage.js`) is one sticky canvas behind three screens: the hero, the bottle taken apart by the scroll, and size, metal and engraving. The lamp hangs to the upper right and moves a little with the pointer. Its shafts are marched through the shadow picture at low resolution, so the bottle really stands in them; dust lights up where they pass.
- **The scent map** (`js/map.js`) is one WebGL2 shader: layers of paper with shadows, dyed by the perfumes standing on them, colours drifting into one another, light running out along the contour lines. The drop is liquid on springs and stretches threads to the three nearest perfumes. Bigger bottles last longer on the skin.
- **Pictures** are made with `tools/shots.html` under the same light: `img/` lit cards (`img/m/` the same at 540 px for phones), `img/cut/`, `img/s/` and `img/xs/` cut-outs in three sizes.
- **Phones** (`js/pace.js`): while nobody touches the page every second frame is drawn; a slow device gets fewer pixels step by step, and its sharpness back if that did not help. The bottle stands in the room the words leave free, measured, not guessed (`measure()` in `js/main.js`). Rows of choices slide sideways, the map and the perfume under the drop share one screen, a perfume opens as a sheet with price and button at the bottom edge. No backdrop blur and no page-wide colour transition where the pointer is a finger: both cost frames.
- **Without WebGL**, or when the visitor saves data, the picture and the word stay and the page scrolls normally. Reduced motion stops the sway, the liquid and the drift.
- The shop is a demo: the bag lives in `localStorage`, the checkout sends nothing and says so.
