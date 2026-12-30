# SELF AUDIT — IMPLEMENTATION STATUS

**Audit policy:** a PASS requires both implementation and a relevant runtime check. A source line alone is not proof of a rendered image or a performance target. The checks below distinguish shader/runtime primitives from full browser integration.

| Gate | Status | Evidence | Remaining gap |
|---|---|---|---|
| G1 — Squint test | **NOT VERIFIED** | Shot schedule and camera placement `main.js` 198–211; title/credits/end fade `main.js` 226 and `index.html` 24–35 | The available Chromium build cannot create a WebGL2 context (`getContext('webgl2')` returns null). No actual frame sequence was captured, so focal hierarchy, negative space, contrast and the sphere reveal cannot be honestly graded. |
| G2 — One light story | **PARTIAL** | Light selection `main.js` 134–135; key-light shadow visibility in `shaders.js` 33, 38; analytic interior/exterior sky in `shaders.js` 48–51 | One shadow map and one shadowed key-light term; nearest practicals have no individual shadow maps, no cascades and no penumbra-size model. |
| G3 — HDR / post | **PASS — pipeline primitives verified** | Half-float scene and validated RGBA8 post-process targets `main.js` 75, 82, 85; five bloom levels and upsample `main.js` 83, 87–90; Karis threshold/downsample `shaders.js` 52–57; ACES composite in `finalFS`, dedicated post-tonemap `fxaaFS`, and final grain `shaders.js` 58–70 | No temporal AA or MSAA. sRGB output uses a simple gamma approximation. The actual browser frame is not verified. |
| G4 — Material response | **PARTIAL** | GGX, Fresnel, multi-frequency roughness, procedural bump, cavity modulation and rim term `shaders.js` 28–40; hashed shell panel layout `main.js` 106–112 | No tangent-space normal maps or dedicated geometric edge-wear/cavity-occlusion pass. Some materials are deliberately stylised rather than fully calibrated PBR. |
| G5 — No visible tiling | **NOT VERIFIED** | Deterministic seeded geometry `main.js` 60–61, 106–112; world-space procedural noise `shaders.js` 28–29, 35–39 | No visual capture. A source-level noise implementation cannot prove that no repeated period is visible at the final camera distances. |
| G6 — Grounding / geometry | **PARTIAL** | Procedural mesh construction `main.js` 68–74; 1,024² depth target and shadow pass `main.js` 76, 82, 86; 5×5 PCF `shaders.js` 33; instanced habitat batches `main.js` 121–126, 152–164 | One shadow projection, not cascaded; no dedicated contact-shadow pass, systematic bevels, frustum culling or robust geometry LOD. |
| G7 — Physics | **PARTIAL** | SI constants and scale `main.js` 9–37; Kepler solver `main.js` 62 and time-varying planet positions `main.js` 176–193; beam/target/debris math `main.js` 178–196; Newtonian thrust and fixed-step integration `main.js` 229–231 | Planet destruction is a deterministic cinematic model, not hydrodynamics or N-body fragmentation. Interior detail uses local art-directed units, not AU-scale metre-perfect placement. The target is staged one AU beyond the shell's near-side plane. Ship flight has no complete rotating-frame gravity or atmosphere-drag solver. |
| G8 — Feel and controls | **PARTIAL** | Cockpit/mirror/hand geometry `main.js` 169–175; eased camera and acceleration-linked shake `main.js` 198–211; keyboard/pointer/touch controls and re-entry/replay `main.js` 234; fixed 120 Hz step `main.js` 36, 231; optional diegetic audio `main.js` 233, 236–237; mobile slider in `index.html` 18–25 | No true motion-blur pass. Rear-view mirror is stylised geometry, not a secondary reflected camera. The 500× simulation-time multiplier is a deliberate arcade/cinematic concession. |
| G9 — Visual/UI discipline | **PARTIAL** | Five-colour art bible; responsive interface, canvas description, reduced-motion CSS, explicit WebGL2 error and mobile throttle `index.html` 1–43; film cut/final fade logic `main.js` 223–226 | Final rendered aesthetic cannot be reviewed without browser WebGL2. A few material colours are outside the strict five-swatch card. |
| G10 — Performance | **NOT VERIFIED** | Repeated traffic, building, window, tree, sunlet, emitter and debris geometry submitted as instance batches `main.js` 115–126, 152–164; quality tiers and CPU submission-time adaptive resolution `main.js` 83–90, 234 | No GPU timer/query benchmark or mid-tier mobile profile. No frustum culling, full LOD system or zero-allocation frame loop. CPU submission time is only a heuristic, not GPU frame time. |
| G11 — Provenance | **PASS — source trace documented** | Constants/formulas and target convention in `SOURCES.md`; procedural geometry `main.js` 68–74, 100–112; shader implementation `shaders.js` 1–69; no imported models, textures, image assets or renderer engine | Visual fidelity is not proven by provenance. The rendered laser rod is deliberately enlarged for legibility and is not the physical 100–500 m diffraction spot. |

## Verification performed

- `node --check main.js` — **PASS**.
- `node --check shaders.js` — **PASS**.
- `node tests/static-smoke.mjs` — **PASS**. Checks HTML/UI contract, DPR-aware renderer initialisation, projection handoff, instancing hooks and counts, shadow/sky shader markers, 120 Hz flight stepping, mobile throttle wiring, physics constants and the 105-second timeline. Static only.
- `node tests/math-check.mjs` — **PASS**. Verifies inverse view-projection composition, Kepler one-period closure, one-AU light time, Dyson rim speed, uniform-sphere Earth binding-energy duration and 0.9R rotational-gravity ratio.
- `python3 tests/gles-check.py` — **PASS** in the available ANGLE / Mesa llvmpipe environment. All eight programs (`mesh`, `depth`, `sky`, bloom down/up, tone-map composite, post-tonemap FXAA and star) compile and link. RGBA8 post-process, RGBA16F scene and depth-only shadow framebuffers report `GL_FRAMEBUFFER_COMPLETE` (`0x8CD5`). This is a software GLES integration check, not a full browser-frame capture.
- Full browser app boot — **NOT VERIFIED**. The managed Chromium runtime returns `null` for a WebGL2 context even with SwiftShader/ANGLE flags; the application correctly displays its explicit “WebGL 2 is unavailable” error. The software GLES checks compile the actual shader strings but do not prove that the browser orchestrates the whole scene correctly.
- 16:9 / 21:9 / 4:3 / portrait visual composition — **NOT VERIFIED**.
- 16.6 ms GPU budget on mid-tier hardware — **NOT VERIFIED**.

## Remaining production blockers

1. Run the app in an actual WebGL2-capable browser/GPU and capture all beat boundaries plus two-second samples. Review framing and materials from those images.
2. Add a culling/LOD strategy and GPU timer-query profiling on representative desktop and mobile GPUs.
3. Add cascaded or split-frustum shadows and true contact grounding if the wide sphere shots require them.
4. Add proper tangent-space normals/edge wear and a more complete atmosphere integration only where the captured images justify the cost.
5. Decide whether a motion-blur pass materially improves the two fast beats; it is not currently implemented.

This is a more complete implementation than the first pass, but it is not honestly certifiable as a finished AAA film until the full browser render is visually reviewed.