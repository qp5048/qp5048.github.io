# Yue Lou: Chinese restaurant in Paris

A concept website for a fictional Chinese restaurant in Paris, designed and built by **Zakharii**.

**Live site:** https://qp5048.github.io/yue-lou/

Plain HTML, CSS and JavaScript (ES modules). No framework and no build step.

## Features

- **The product on the first screen.** What, where and when, both main buttons and a live open sign beside a 3D noodle bowl in Three.js (model "A bowl of noodle soup" by cathole_1, CC BY 4.0) that turns with the scroll or under a finger.
- **Popular dishes.** Four dishes with photo, price and an order button; the list is `POPULAR` in `js/data.js`.
- **A menu that opens from a ball of paper.** Seven photographed poses of one real sheet play as stop motion until the paper fills the screen; the menu is printed on the same creases.
- **Flash-camera photos.** Every dish photo is a print from an old point-and-shoot: hard flash, falloff into dark corners, grain and an orange seven-segment date drawn as SVG.
- **Menu.** Category tabs (keyboard accessible), vegetarian and spicy filters, photo cards, a quick view with allergens and heat level.
- **Ordering flow.** Basket drawer saved in `localStorage`, quantities, pickup times and a demo order tracker.
- **Table booking.** Validation and time slots that follow the opening hours.
- **Live "open now" status** calculated in Paris time.
- **Pinned horizontal gallery** on desktop, swipeable strip on phones.
- **Performance and accessibility.** 3D renders only while visible, pixel ratio capped at 2, no real-time shadows on phones, lazy-loaded images, `prefers-reduced-motion` respected, focus states and ARIA patterns for tabs and dialogs.

## Stack

HTML · CSS · JavaScript · [Three.js](https://threejs.org) · [GSAP + ScrollTrigger](https://gsap.com) · [Lenis](https://lenis.darkroom.engineering) · GitHub Pages

## Project structure

```
index.html          all sections and dialogs
css/style.css       styles; colours and fonts are tokens at the top
js/main.js          boot, smooth scroll, hero/gallery animation, booking, status
js/stage3d.js       hero renderer, lights, steam, contact shadow
js/paper-menu.js    the ball of paper that opens into the menu
js/turn.js          drag to turn, with a little spin after release
js/stamp.js         camera date stamps and flash prints
js/bowl3d.js        hero 3D scene (GLB support, fallback without WebGL)
js/menu.js          menu tabs, filters, cards, quick view
js/cart.js          order basket, drawer, demo checkout
js/data.js          menu, prices, photos, opening hours
assets/paper/       the photographed paper, landscape and upright (-s)
assets/photos/      dish photos from Wikimedia Commons, 960 and 480 px
assets/             icons and fallback illustrations
```

## Run locally

ES modules need a local server (opening `index.html` directly will not work):

```bash
python -m http.server 8000      # then open http://localhost:8000
# or
npx serve .
```

Serve the whole repository, not this folder alone: the libraries are in `../vendor`. An internet connection is needed for the fonts and photos.

## Using your own 3D model

Put the model at `assets/noodle-bowl.glb` and set `modelPath: "assets/noodle-bowl.glb"` in `js/bowl3d.js`.
It is scaled, centred and given shadows automatically. Draco-compressed models are supported.
`modelRotationY`, `modelOffsetY` and `modelSize` fine-tune the placement; `hdriPath` takes an `.hdr` environment.

## Credits

Food and market photos from [Unsplash](https://unsplash.com) (Unsplash License) and Wikimedia Commons; authors and licences are listed in `CREDITS` in `js/data.js` and on the site under "About this project". The Commons photos are resized and some are cropped.
Yue Lou is fictional: the name, address, people and prices are made up.
