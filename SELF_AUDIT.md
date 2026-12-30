# SELF AUDIT — IMPLEMENTATION STATUS

**Audit policy:** PASS means the feature is implemented and verified in a relevant runtime test. A source line alone is not visual or performance proof.

| Gate | Status | Evidence | Remaining gap |
|---|---|---|---|
| G1 — Squint test | **NOT VERIFIED** | Camera schedule in `main.js` 170–183; typography in `index.html` | No GPU frame capture, so focal hierarchy, negative space and the full-sphere reveal cannot be judged from images. |
| G2 — One light story | **PARTIAL** | Nearest habitat practicals / exterior key in `main.js` 109–110; GGX response in `shaders.js` 23–32 | No shadow map; lighting direction and penumbra are not shadow-validated. |
| G3 — HDR / post | **PARTIAL** | `RGBA16F` plus `RGBA8` fallback in `main.js` 73; five bloom levels in `main.js` 75–80; ACES, grain, vignette and FXAA-style filter in `shaders.js` 42–47 | Requires `EXT_color_buffer_float` for half-float scene target; compact FXAA/Karis pyramid, not production TAA/MSAA/compositor. GPU execution unverified. |
| G4 — Material response | **PARTIAL** | GGX, Fresnel, multi-frequency roughness and micro-bump in `shaders.js` 23–32; hashed shell panels in `main.js` 92–94 | No tangent-space normal maps, explicit edge-wear layer or real cavity-occlusion pass. Palette literals are not fully constrained. |
| G5 — No visible tiling | **PARTIAL** | Deterministic shell panel gaps in `main.js` 92–94; world-space noise in `shaders.js` 21–22, 27–28 | No visual capture available; no dedicated triplanar/domain-warped material path. |
| G6 — Grounding / geometry | **FAIL** | Procedural mesh generation in `main.js` 66–71, 91–96; habitat and balcony figure in `main.js` 122–139 | No shadow map/PCF, contact shadow system, systematic bevels, frustum culling or LOD; city geometry is simplified. |
| G7 — Physics | **PARTIAL** | Named constants and scale in `main.js` 10–36; Kepler solver at 60; SI-scaled planetary radii at 16–22; destruction and debris in 150–168; thrust integration at 201 | Kepler positions are initial conditions, not continuously updated orbital dynamics. Earth target uses disclosed one-AU staging convention. Fragmentation is deterministic art direction, not hydrodynamics/N-body. |
| G8 — Feel and controls | **PARTIAL** | Cockpit and hand geometry in `main.js` 141–149; eased camera/shake in 170–183; keyboard/pointer/touch handoff in 205; reduced-motion handling in 183; audio hush in 204, 207–208 | Mirror is a stylised inset, not a reflected camera. No motion-blur pass or measured operator lag. Play clock uses an explicit 500x time scale. |
| G9 — Visual/UI discipline | **PARTIAL** | Five-colour direction in `ART_BIBLE.md`; system-font UI, accessible canvas, responsive controls and reduced-motion CSS in `index.html` | Material literals extend beyond the five swatches; final appearance unreviewed in captures. |
| G10 — Performance | **FAIL** | Quality selector and render target resize in `main.js` 73–80, 205 | No measured 16.6 ms budget; no instanced submission, frustum culling or meaningful LOD; allocations and draw calls occur in render path. |
| G11 — Provenance | **PARTIAL** | Constants, formulas, shader and asset provenance in `SOURCES.md`; procedural meshes and shaders in `main.js` / `shaders.js` | No GPU evidence. Beam rod is an enlarged visibility cue, not the physical diffraction spot. |

## Verification performed

- `node --check main.js` — PASS.
- `node --check shaders.js` — PASS.
- `node tests/static-smoke.mjs` — PASS. Checks HTML/UI contract, renderer resize initialisation order, shader markers, physics relationships and timeline constants. Static only.
- Local HTTP requests for `index.html` and `main.js` — HTTP 200.
- Chromium visual run — **NOT VERIFIED**. Headless Chromium did not produce a DOM dump or frame capture in this runtime; shader compilation and rendered images remain uncertified.
- 16:9 / 21:9 / 4:3 / portrait visual layout — **NOT VERIFIED**.
- WebGL2-missing overlay — source path present but not runtime-captured.

## Next critical production fixes

1. Implement a shadow-map pass with PCF and contact grounding.
2. Implement dedicated exterior/interior Rayleigh–Mie scattering, or keep the simplified haze treatment explicitly labelled.
3. Use GPU instancing for traffic, shell panels and debris; add frustum culling and geometry LOD, then profile on a mid-tier mobile GPU.
4. Make Kepler initial conditions drive a continuous orbital model in a consistent reference frame.
5. Run on a WebGL2-capable browser, capture every beat boundary and two-second samples, then tune framing and material response from the actual frames.
