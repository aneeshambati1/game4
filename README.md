# THE PURPOSE OF LIFE

A procedural WebGL2 cinematic about a pursued pilot entering a colossal artificial habitat, escaping it, and witnessing its weapon turn toward Earth. The intro is timed for 105 seconds; the title handoff opens a small free-flight exploration mode in the same scene.

## Run

This repository has no build step and no runtime dependencies. Serve the directory over HTTP:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000` in a modern browser with WebGL2 enabled. Opening `index.html` directly from the filesystem may be blocked by browser policies.

## Controls

- **ESC** — skip to the title / title handoff.
- **R** — replay the cinematic from the beginning.
- **ENTER THE SPHERE** — enter free flight after the title appears.
- **W / S** — forward / reverse thrust; **A / D** — lateral thrust.
- **Q / E** — roll; **Space / Ctrl** — vertical thrust; **Shift** — higher thrust.
- **Pointer drag** — look around while in free flight.
- On narrow mobile screens, on-screen thrust / brake / strafe controls are shown in free flight.
- **SOUND: ENABLE** starts the synthesised engine bed after a user gesture. Sound is optional.
- **QUALITY** cycles internal render resolution.

## Project files

- `index.html` — viewport, accessible canvas, loading/error overlays, controls and typography.
- `main.js` — custom WebGL2 renderer, geometry, camera path, physical constants, simulation, audio and timeline.
- `shaders.js` — GLSL 300 es mesh/PBR-like lighting and post-process shaders.
- `ART_BIBLE.md` — creative thesis, references, palette and shot direction.
- `PRODUCTION.md` — timed beat sheet, execution order, risk plan, cut list and physics receipts.
- `CUTS.md` — intentionally excluded features.
- `SOURCES.md` — provenance for physical constants and rendering formulas.
- `SELF_AUDIT.md` — gate-by-gate status with code references and limitations.
- `BEAT_AUDIT.md` — authored time windows and render-verification status.

## Important limitations

This is a procedural real-time browser scene, not a film render from a commercial engine. The renderer has a floating-point target when supported, a five-level bloom pyramid, ACES-style tone mapping and a lightweight FXAA pass. It does **not** currently include shadow mapping/PCF, full Rayleigh/Mie LUT scattering, true normal maps, frustum culling, hardware instancing, or a measured 16.6 ms performance guarantee. Planet destruction is an authored cinematic model, not a hydrodynamics or N-body simulation. The 8-second screen event compresses the modelled 1,601.36-second beam-energy interval by approximately 200.17x. See `SELF_AUDIT.md` before treating any quality claim as verified.
