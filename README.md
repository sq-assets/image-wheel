# Image wheel, orbit + floating gallery

Images from a blog, in one of three layouts. Clicking an image opens it full page.

- **Floating gallery** (`data-shape="float"`): a collage that sits behind the section's own content. The images drift and react to the mouse.
- **Wheel**: a ring of upright images that turns as you scroll. Click and the rest fold into a deck.
- **Orbit** (`data-shape="orbit"`): the wheel tilted back in perspective.

## Footer
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sq-assets/image-wheel@v1.0.2/effect.css">
<script src="https://cdn.jsdelivr.net/gh/sq-assets/image-wheel@v1.0.2/effect.js"></script>
```

## Floating gallery: Code Block (anywhere in the section, any size)
```html
<div class="wheel" data-shape="float" data-collection="/gallery" data-motion="drift" data-mouse="depth" data-click="page" data-size="15"></div>
```

| Setting | What it does |
|---|---|
| `data-collection` | Blog: one image per post (its thumbnail). Each links to its post, or its Source URL if set |
| `data-post` | Or every image in one blog post, e.g. `/gallery/hero`. No links, so click can be `open` or `off` |
| `data-motion` | `drift` or `static` |
| `data-mouse` | `depth`, `rotate` or `parallax` |
| `data-click` | `page` (zoom into the image, then open its page), `open` (full-page view) or `off` |
| `data-size` / `data-size-mobile` | Average image width, % of screen width (15 / 36) |
| `data-size-variety` | How much sizes vary, 0 = all the same, 1 = a lot (0.5; parallax 0.2) |
| `data-max` / `data-max-mobile` | Number of images (22 / 12) |
| `data-strength` | How strongly images react to the cursor (1.8; 1 = gentle, 3 = strong) |
| `data-drift` | How far images wander, px (45; 0 = none) |
| `data-layers` | Drifting only: images slowly swap layers so hidden ones come to the front. `fixed` = keep each image's layer |
| `data-scroll-speed` | Depth movement as you scroll past (0.3; 0 = none) |
| `data-tilt` | Image angle in degrees (rotate 7, others 0) |
| `data-depth` | `off` = don't dim far images |
| `data-height` | Minimum section height, vh (100) |
| `data-seed` | Any number = the same layout every visit. Leave out to shuffle |

## Wheel / orbit: Code Block
```html
<div class="wheel" data-collection="/portfolio" data-headline="WORK" data-headline-color="#F2AED1"></div>
```
Add `data-shape="orbit"` for the orbit. Settings: `data-max`, `data-size` / `-mobile` (image width, % of the smaller screen side), `data-radius` / `-mobile`, `data-ratio`, `data-corner`, `data-turns`, `data-scroll`, `data-direction`, `data-tilt`, `data-headline`, `data-headline-color`, `data-headline-size`, `data-hover-title`, `data-flat` (orbit), `data-bg`, `data-color`, `data-fit`, `data-link`, `data-link-text`, `data-open="page"`.

Effects switch off in Edit mode. View the page outside the editor to see them.
