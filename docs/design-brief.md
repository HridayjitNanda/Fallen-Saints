# Fallen Saints — The Fitting Ritual

## Concept
A full-screen tactile fitting ritual: a persistent sculptural body wears a real-time 3D garment that can be rotated, unbound, destroyed and materialised. It must feel like handling an artefact, not browsing a carousel.

## Requirements
- Replace the static-image carousel with an interactive WebGL garment scene.
- Make the opening viewport the complete shop; no conventional product-card feed.
- Mobile-first drag rotation, vertical swipe transformation and large touch controls.
- Four products across three collections, each with distinct fabric, graphic, atmosphere and light.
- Persistent body; garments dissolve into particles and reconstruct during changes.
- Unbound mode separates the garment from the body for inspection.
- Keep size selection, sold-out states, bag, quantities and collection navigation usable.
- Respect reduced motion, provide keyboard/button alternatives and a non-WebGL fallback.

## Reference features translated into decisions
- Single-viewport generative WebGL work → canvas fills the viewport; interface exists as sparse overlays.
- Minimal typographic chrome → no cards or decorative icon containers on the main scene.
- Input-driven vertex distortion → garment fabric continuously deforms and pointer movement affects light/camera.
- Product configurator → collection and piece changes update geometry, material, graphics and lighting.
- Floating remote control → compact ritual controls remain accessible without covering the object.
- Black void and ivory type → #050505, #EEE7DA; antique gold #C9A55C retained from the supplied Fallen Saints theme.

## Scale and composition
- Figure approximately 2.9 m in scene units; garment approximately 1.5 m wide including sleeves.
- Camera front three-quarter, perspective 36–40 degrees; mobile pulls back to preserve the silhouette.
- Body occupies the centre; product copy lower left; piece rail right on desktop and lower centre on mobile.
- Grounding comes from a dark reflective ritual disc, shadows and three dimensional halo rings.

## Materials and light
- Garments: rough cotton, procedural weave, physical sheen, custom cloth displacement and dissolve shader.
- Figure: faceless smoked-chrome/stone mannequin, deliberately sculptural rather than a rigid realistic human.
- Halo: aged metallic gold with emissive accents; bloom used sparingly.
- Key: warm directional light with shadows; opposing coloured rim light changes per collection.
- Atmosphere: dark fog, suspended dust and an animated shader backdrop.

## Interaction
- Drag horizontally: rotate with inertia.
- Swipe up/down or use numbered controls: previous/next piece with particle reconstruction.
- Bind/Unbind: separate garment from figure; auto-rotation continues with inertia.
- Claim: open size interface; add to existing persistent bag.
- Index: access every piece and collection without leaving the scene.
- Keyboard: arrows change pieces, B toggles unbound, Escape closes overlays.

## Routing and performance
- Live garments, sculptural figure, particles, environment and animation are generated in Three.js because every element changes live.
- No organic realistic character is modeled; the faceless articulated display figure is intentionally mechanical/sculptural.
- Four cached garment geometries; one shadow-casting light; capped pixel ratio; instanced-style point fields; no external model downloads.
- Target smooth mobile rendering, with reduced-motion and WebGL failure states.

## Review views
- Mobile 390 × 844 and 360 × 740: initial, rotated, transformed, unbound, size, bag and index.
- Desktop 1440 × 1000: initial and alternate collection.
- Check silhouette, fabric readability, print placement, particle transitions, touch targets, overflow and browser errors.

## Supplied scan credit
- T-shirt scan supplied by the project owner from `SK_Top_TShirt_01_scan`; the included source note credits [onlyscans.gumroad.com](https://onlyscans.gumroad.com).
- The production asset retains the scanned cloth shape and folds, with the support removed, mobile topology, tailored front/back UVs and Fallen Saints artwork.
- No license terms were included with the supplied files; confirm usage rights before public commercial deployment.
