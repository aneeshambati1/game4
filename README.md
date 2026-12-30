# THE PURPOSE OF LIFE

A procedural WebGL2 cinematic about a pursued pilot entering a colossal artificial habitat, escaping it, and witnessing its weapon turn toward Earth. The nine-beat intro plays in 25 seconds. Its authored 105-second shot timeline is proportionally compressed, preserving the chase, habitat descent, escape, planetary strike, debris sequence and title handoff; the title then opens free-flight exploration in the same scene.

## Run

This repository has no build step and no runtime dependencies. Serve the directory over HTTP:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` in a modern browser with WebGL2 enabled. Opening `index.html` directly from the filesystem may be blocked by browser policies.

## Controls

- **ESC** — skip to title; in free flight, return to the title handoff.
- **R** — replay the cinematic from the beginning.
- **ENTER THE SPHERE** — enter free flight after the title appears.
- **W / S** — forward / reverse thrust; **A / D** — lateral thrust. The S key commands reverse thrust rather than applying artificial drag.
- **Q / E** — roll; **Space / Ctrl** — vertical thrust; **Shift** — higher thrust.
- **Pointer drag** — look around in free flight.
- On narrow mobile screens, on-screen lift/descend and lateral controls appear in free flight, alongside a continuous throttle slider; touch-drag controls the view.
- **SOUND: ENABLE** starts the synthesised engine bed after a user gesture. Sound is optional.
- **QUALITY** cycles AUTO, LOW and HIGH internal render scales.

## What is implemented

- Handwritten WebGL2 / GLSL ES 3.00 renderer, matrix and camera math.
- A 25-second playback of the authored nine-beat cinematic, opening cockpit, shell approach, habitat descent, interior chase, escape, emitter activation, staged planetary strike, debris credits and main title.
- Procedural nested shell geometry, panels and trusses, 1,024 emitter apertures, artificial sunlets, a curved transit road, water basin, rain-arc infrastructure, habitat towers, illuminated window bands, a small balcony silhouette and 1,200 route-driven traffic craft.
- GPU instancing for traffic, habitat masses, windows, trees, sunlets, emitters and debris fragments.
- 1,024² single depth shadow map with 5×5 PCF sampling; shadows are disabled in LOW quality. This is not cascaded shadow mapping.
- Analytic Rayleigh/Mie-style sky scattering and distance haze. This is not a multiple-scattering LUT or a full volumetric renderer.
- RGBA16F scene target when float colour rendering is supported, RGBA8 fallback otherwise; five-level Karis-weighted bloom downsample/upsample, ACES-style tone mapping and vignette in a display-referred composite, followed by a dedicated post-tonemap FXAA-style edge filter and final film grain.
- Newtonian thrust integration with a bounded 120 Hz fixed-step accumulator, Kepler equation positions for Earth/Moon/Mars, deterministic debris velocities, beam-energy calculations and shell rotation/gravity telemetry.
- Keyboard, pointer and touch free flight, continuous mobile throttle, approximate habitat/building/shell collision response, reduced-motion shake suppression, sound opt-in, skip/replay/re-entry controls, final fade-to-black and WebGL context-loss messaging.

## Important physical and visual limitations

The scale factor for the shell and planets is **1 world unit = 1.0e9 metres**. The habitat set is a deliberately art-directed interior detail environment, not a metre-accurate map of an AU-wide shell: local buildings, the road, traffic and the human silhouette are composed in local visual units to remain visible at cinematic camera distances. The HUD's shell gravity uses the declared rigid-rotation gradient, but the free-flight craft does not yet integrate a fully coupled rotating-frame gravity and atmospheric-drag model.

The cinematic target is staged one AU beyond the near-side shell to create a visible beam path. That is an explicit staging convention, since the brief simultaneously defines the shell radius and Earth's orbital radius as 1 AU.

The Earth breakup is a deterministic cinematic model, not an N-body, hydrodynamic or material-fracture simulation. At the specified `1.4e29 W`, the uniform-sphere Earth binding-energy approximation requires about 1,601 seconds. The eight-second strike beat is an editorial compression; eight physical seconds at that power is only `1.12e30 J`. The visible beam is deliberately enlarged for screen readability and is not the theoretical 100–500 m beam spot.

The AUTO quality controller samples GPU execution time asynchronously when `EXT_disjoint_timer_query_webgl2` is supported; otherwise it falls back to CPU submission-time heuristics. It is not a measured 16.6 ms guarantee. The renderer still creates temporary matrices/vectors and submits some per-object draw calls. GPU instancing reduces repeated batches, but the frame loop is not zero-allocation. The playable flight uses a fixed 120 Hz integration step and a 500× accelerated simulation clock for pacing. There is no true TAA/MSAA, no cascaded shadowing, no global illumination, no accurate local weather simulation and no relativistic flight solver.

## Project files

- `index.html` — canvas, accessible UI, loading/error overlay and controls.
- `main.js` — renderer, geometry, camera, simulation, input, audio and timeline.
- `shaders.js` — GLSL 300 es material, shadow, sky and post shaders.
- `ART_BIBLE.md` — thesis, references, palette, lighting and camera direction.
- `PRODUCTION.md` — exact timeline, build/risk plan, cut list and physics receipts.
- `CUTS.md` — deliberate feature cuts.
- `SOURCES.md` — constants, formulas and asset provenance.
- `SELF_AUDIT.md` — gate-by-gate implementation status.
- `BEAT_AUDIT.md` — programmed beat windows and render-verification status.
- `tests/` — static contract and mathematical regression checks, plus an optional software-GLES shader/framebuffer check (`python3 tests/gles-check.py`; requires EGL and GLES 3 libraries).