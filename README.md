# syedibad.com — Reelity

A premium, 3D-animated landing page for Reelity, the YouTube growth framework built by Syed. Black, silver and maroon; one cinematic WebGL moment; quiet chrome elsewhere.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the build
```

## Structure

```
index.html          markup, copy, sections
src/styles.css      design tokens, layout, motion, responsive rules
src/main.js         Mist renderer, hero 3D scene, page behaviour
public/logo.png     supplied logo, downscaled to 1600 × 523
public/noise.png    256 × 256 tiled grain used by the Mist shader
```

## The Mist background

`src/main.js` compiles a WebGL2 fragment shader at runtime and renders it to a
fixed full-viewport canvas behind all content. It is not a CSS gradient:

- layered value-noise (`fbm`) drifting slowly, with a diagonal band of light
- a soft radial mask plus top and bottom fades to near-black
- a faint tiled grain layer sampled from `public/noise.png` (six repeats,
  drifting a few pixels over a minute)
- pointer parallax that eases toward the cursor
- a single static frame under `prefers-reduced-motion: reduce`, and no
  animation loop at all in that mode

If WebGL2 is unavailable the canvas is replaced by a CSS fallback and the page
remains fully usable.

## The hero object

A three.js scene renders an extruded, rounded "content frame": a silver plate
with a recessed dark screen, a maroon backing plate, a thin timeline strip and
two playhead ticks. It drifts on a slow sine, eases toward pointer movement and
is paused when scrolled out of view.

## Notes

- All motion uses one easing curve (`--ease`) and staggered reveals; nothing
  loops except the ambient Mist and the hero drift.
- Maroon is the only accent: primary actions, section marks, hover rules and
  the progress line.
- Reduced-motion users get the same layout with no parallax, no drift and no
  transition.
