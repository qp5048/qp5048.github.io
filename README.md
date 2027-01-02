# Zakharii — web projects

Portfolio of websites designed and built by **Zakharii**.
Live: **https://qp5048.github.io/**

| Project | What it is | Built with |
|---|---|---|
| [Yue Lou](yue-lou/) | Chinese restaurant in Paris. The first screen says what, where and when beside a 3D bowl; four popular dishes with prices follow; the menu arrives as a ball of real paper that opens to fill the screen; quick view, pickup orders and table booking. | Three.js, GSAP ScrollTrigger, Lenis, vanilla JS |
| [Hearthnet](hearthnet/) | A studio that builds small, 90s-style social networks, built as a six-page teletext service: type a page number to jump, mosaic pictures, a spinning mosaic globe, 1998 pixel pointers, and pages that come down a slow line as you scroll (text row by row, pictures interlaced like a GIF). Live demos: guestbook, webring, forum, homepage decorator, chat room, newsletter, quote builder. | HTML, CSS, vanilla JS, canvas |
| [Valvskolan](skolan/) | A Stockholm F–9 school styled as a painted metro station, with trains that run along its three lines as you scroll. Five pages: live departure-board timetable, lunch menu with allergen marking, filterable calendar with .ics export, news with search, staff directory and visit booking. | HTML, CSS, vanilla JS (ES modules), generative SVG |
| [Hui Ji](tea/) | A Shanghai tea house as a paper collage, 4 pages. A teapot pours tea with splashes as you scroll (a liquid simulated once, drawn as one surface) and on a brewing table where the cup darkens along an extraction model; a 3D gift box with a printed band; a shop with filters, search and a bag. | Three.js, vanilla JS (ES modules), canvas textures, a position-based fluid simulation baked in Node, screen-space fluid rendering |
| [Velmont](velmont/) | Shop for six mechanical watches, each with its own page. The 3D watches show your real time and turn under your finger; try the chronograph, the dive bezel or tonight's moon phase, and engrave the back; compare models and check true-scale sizes; see how the movement runs, part by part. | Raw WebGL 2 with one hand-written shader, procedural meshes generated in Python (numpy), offline renders with moderngl |
| [Tolv](tolv/) | Swedish perfume shop, twelve scents for the twelve months, in a dark room lit in the colour of the chosen perfume. A 3D glass bottle with liquid that sloshes as you turn it throws its shadow on the big name behind, comes apart as you scroll and can be engraved. On the scent map a liquid drop stretches threads to the nearest perfumes. A sample set to fill, filters, a bag and a demo checkout. | Three.js for geometry, own GLSL shaders for light, glass, gold and liquid, WebGL 2, vanilla JS (ES modules) |

Everything is plain HTML, CSS and JavaScript: no framework and no build step.
All businesses are fictional; names, people and prices are made up. Photos from Unsplash and Wikimedia Commons (credited in the restaurant's "About this project"); Hui Ji's 3D models are from Sketchfab under CC BY 4.0, credited on its pages.

## Run locally

```bash
python -m http.server 8000   # then open http://localhost:8000
```
