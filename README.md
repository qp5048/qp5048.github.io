# Zakharii — web projects

Portfolio of websites designed and built by **Zakharii**.
Live: **https://qp5048.github.io/Tsuki-Yatai/**

| Project | What it is | Built with |
|---|---|---|
| [Tsuki Yatai](tsuki-yatai/) | Night-market noodle bar. Scroll-driven 3D bowl; the menu arrives as a crumpled wad of paper with the menu printed on it and smooths out as you scroll; flash-camera dish photos, quick view, ordering flow, table booking. | Three.js, GSAP ScrollTrigger, Lenis, vanilla JS |
| [Hearthnet](hearthnet/) | A studio that builds small, 90s-style social networks, built as a six-page teletext service: type a page number to jump, mosaic pictures, 1998 pixel pointers, and pages that come down a slow line as you scroll (text row by row, pictures interlaced like a GIF). Live demos: guestbook, webring, forum, homepage decorator, chat room, newsletter, quote builder. | HTML, CSS, vanilla JS, canvas |
| [Valvskolan](skolan/) | A Stockholm F–9 school styled as a painted metro station. Five pages: live departure-board timetable, lunch menu with allergen marking, filterable calendar with .ics export, news with search, staff directory and visit booking. | HTML, CSS, vanilla JS (ES modules), generative SVG |
| [Hui Ji](tea/) | A Shanghai tea house as a paper collage, 4 pages. A teapot pours tea with splashes as you scroll (a liquid simulated once, drawn as one surface) and on a brewing table where the cup darkens along an extraction model; a 3D gift box with a printed band; a shop with filters, search and a bag. | Three.js, vanilla JS (ES modules), canvas textures, a position-based fluid simulation baked in Node, screen-space fluid rendering |
| [Velmont](velmont/) | A mechanical watch house. A scroll story takes the Nocturne apart (crystal, bezel, dial, hands, movement, caseback) and puts it back together; the watch turns by hand; a boutique with six watches in live 3D, alligator, canvas and rubber straps with a tang buckle, comparison and a bag. | Raw WebGL 2 with one hand-written shader, procedural meshes generated in Python (numpy), offline renders with moderngl |

Everything is plain HTML, CSS and JavaScript: no framework and no build step.
All businesses are fictional; names, people and prices are made up. Photos from Unsplash; Hui Ji's 3D models are from Sketchfab under CC BY 4.0, credited on its pages.

## Run locally

```bash
python -m http.server 8000   # then open http://localhost:8000
```
