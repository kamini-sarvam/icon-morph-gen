# Icon Morph Gen

A dot-matrix icon tool. Pick filled or line icons, or upload your own, and watch thousands of dots morph from one icon to the next.

- Dot styles: circle, square, bandhani knot, sparkle, ring, stripes, plus, dot square, cross dot, five pixel tiles, and linked dots for line icons
- Mix styles and map them by image brightness, highlight and shadow, or depth
- Halftone density gradient with a Figma-style gradient editor: drag stops, set hex and position; edits save straight into the preset, with Back to original and Duplicate
- Animation: morph between icons, or Heatmap flow, where the 3D icon holds still and only the heatmap colours flow through its dots (ramp, flow, bands, drift, dot pulse)
- 3D colour flow: colours follow the light, or a liquid heatmap: heat comes from a light sweeping over the 3D form, or from the edges and cutouts, warped by slow liquid swirls, and the gradient loops over it (heat source, liquid, light sweep, bands, flow) and Colorama, Candy glow, Thermal and Solar flare ramps
- Central Icons: put your licence key in .env and run `node tools/central.mjs`; the tool then shows only Central icons, in Central's own categories. The key and the icons stay on your computer
- 3D: inflate or extrude any icon into a spinning dot surface, with extrusion depth, bevel, taper, faces and side-wall spacing
- 3D view compass on the stage and view presets (front, back, left, right, top, bottom, iso), with X, Y and Z angle controls
- Pause and play any time (P), light and dark mode, and Copy as SVG or PNG
- Halftone effects: halftone size, stipple, ordered dither, grain, wave, ripple rings, line screen; colour ramps from the Sarvam palette, plus 22 swatch ramps (Apricot sky, Dusk, Cobalt, Orchid, Fig, Saffron and more)
- Three separate controls: Grid (how many spots), Dot density (how many spots get a dot) and Dot size, down to fine particles
- 3D light you can aim (direction, height, shadow); colours follow the light
- Filled or line icons for any dot style, switched in the source panel
- Upload colours: keep the image's own colours, or read it in black and white so the tool's colours apply
- Add your own dot style by pasting or uploading an SVG
- Particles: a toggle next to 3D that draws the lit 3D icon in fine grain only. every visible part keeps a floor of particles so the icon always reads, light adds density on the lit side, overlapping parts get a thin gap, and particles spray off every edge, most from lit ones (scatter, grain, shadow)
- Simple panel: Animation, Dots, Colour, 3D and Layer blur up front; style mix, morph timing, layout size and fine 3D controls sit under More settings
- Templates: click a template to edit its text and colours, remove elements, drag and freely scale the icon, resize the headline, and download each one as PNG
- Templates: switch the source panel to Templates to see the live icon in Tatva templates (dot empty state, social post, YouTube thumbnail), tinted to each template or in your own colours. Template text is fixed copy from the Tatva kit and does not change with the icon
- Refine smooths the dots into a solid shape; progressive layer blur packs or scatters dots between two points on the stage
- Upload, drag in or paste images and SVG code
- Export PNG, SVG or a WebM recording
- Every colour picker opens the Sarvam colour library (11 families, 50 to 950), with recent colours, a hex field and a custom picker

Open `index.html` through any static web server (it loads `icons.json` and `icons-line.json` beside it). On GitHub Pages it runs as is.

Icons: [Phosphor Icons](https://phosphoricons.com) v2.1.1, MIT licence. Brand logos are left out.

Interface styled with the [Sarvam Design System](https://system.sarvam.dev/) tokens: Inter, IBM Plex Mono, 10px radius.
