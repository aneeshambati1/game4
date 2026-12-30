# PRODUCTION PLAN — THE PURPOSE OF LIFE

## 1. Beat sheet and timed cut
The runtime is 105.000 seconds. Beat ranges are half-open: the outgoing beat owns its start and the next beat owns the exact boundary. The first frame is t=0.000; the final title frame ends at t=105.000.

| Beat | Start | End | Duration | Camera | Audience must read |
|---|---:|---:|---:|---|---|
| 01 — The Chase | 0.000 | 10.000 | 10.000 s | First-person cockpit, low-frequency acceleration shake, rear pursuit geometry | The pilot is being pursued; the cockpit anchors the POV |
| 02 — The Approach | 10.000 | 25.000 | 15.000 s | Stabilised eased dolly, star eclipsed by the shell | A structure too large to parse at first glance |
| 03 — Descent | 25.000 | 45.000 | 20.000 s | Continuous eased low-altitude glide down the habitat canyon | Streets, traffic, sunlets, three biomes and a human scale cue |
| 04 — Acceleration | 45.000 | 55.000 | 10.000 s | Inertial chase, quick strafe and occlusion through a service arch | The pursuers have entered the inhabited space |
| 05 — Escape | 55.000 | 65.000 | 10.000 s | Wide pull-back, then a locked hold | The complete shell and its wound, with Earth as a scale reference |
| 06 — The Charge | 65.000 | 72.000 | 7.000 s | Wide exterior composition with sequential emitter phase-up and visible beam propagation | The shell is deliberately aligning a weapon |
| 07 — The Strike | 72.000 | 80.000 | 8.000 s | Locked wide observation; staged target animation | Seam, atmospheric ignition, ejecta, fracture, fragmentation and shock shell |
| 08 — Debris Drift | 80.000 | 95.000 | 15.000 s | Slow drift among fragments; title cards are composited | Matter remains in frame; three opening credit cards pass without hard cuts |
| 09 — Main Title | 95.000 | 105.000 | 10.000 s | Almost locked; final fragment clears; restrained title fade | THE PURPOSE OF LIFE and Asterion Pictures production credit |

Credit timing within Beat 8: card 1 80.800–84.400; card 2 85.400–89.000; card 3 90.000–93.600. Each card uses a 0.8 s fade-in, 2.0 s hold, and 0.8 s fade-out. The short gaps are intentional breathing room.

## 2. Build order
1. **Grey-box survivable cut:** WebGL2 context, camera, hand-written matrix math, sphere silhouette, one key light, one pursuit craft, exact timeline, and visible error state. This is the minimum that can be shown if later work fails.
2. **Light pass:** establish key, shell bounce, artificial practicals, and depth haze before surface embellishment.
3. **Render pipeline:** floating-point scene target when supported, validated RGBA8 display-referred composite target, five-level bloom downsample/upsample, ACES tone mapping and vignette, a separate post-tonemap FXAA pass, then final film grain. Fall back to RGBA8 when float renderability is unavailable.
4. **Materials:** roughness variation, procedural mottling, micro-bump, emissive practicals and aged panel treatment.
5. **Hero dressing:** shell aperture wound, axial spine, curved transit street, backlit balcony figure, artificial sunlets and traffic paths.
6. **Chase and escape:** cockpit geometry, pursuit silhouettes, interior pursuit, breach and locked wide.
7. **Destruction and edit:** laser phase-up, propagating beam, five distinct target stages, debris drift and credit typography.
8. **Playable handoff:** same world, pointer/touch look, keyboard/touch Newtonian flight, a continuous mobile throttle and speed/thrust/gravity telemetry. Flight integrates at a bounded 120 Hz fixed step while the displayed simulation clock is accelerated 500× for playability.
9. **Production pass:** responsive composition, reduced-motion mode, keyboard skip/restart, audio opt-in, error paths, performance tiers and audits.

## 3. Risk list

| Risk | Why it can fail | Fallback |
|---|---|---|
| GPU / shader compatibility | Mobile WebGL2 implementations differ in float target support, precision and shader compiler behaviour | Visible compile errors; RGBA8 scene target; lower internal render scale; low-detail geometry tier |
| Frame budget | Habitat windows and repeated draw calls can exceed mobile budgets | Lower traffic and panel counts, reduced render scale, lower shell LOD, static distant traffic; retain hero silhouette and lighting hierarchy |
| Timeline and cut sync | Browser scheduling is not a frame-accurate video editor; hidden tabs throttle RAF | Drive all beat state from elapsed monotonic time, not frame counts; recompute after tab visibility changes; provide skip and restart |

## 4. Deliberate cuts
- No physically exhaustive planet hydrodynamics or N-body fragmentation solver; use a deterministic staged cinematic approximation and disclose energy/time compression.
- No photorealistic humans, face animation, voice-over or dialogue; human life is represented by silhouettes and environmental behaviour.
- No downloaded models, texture packs, fonts, music, skyboxes or image assets; all visual assets are procedural and all sound is synthesised in WebAudio.
- No mobile virtual analogue stick in this cut; touch uses drag-look, discrete lift/descend/strafe buttons and a continuous throttle slider. A more elaborate thumbstick is held back until touch testing demonstrates a need.
- No claims of hardware-agnostic 60 fps, full PBR global illumination, cascaded shadows or true TAA until implemented and measured.

## 5. Physics and cinematic compression receipts
World scale: **1 world unit = 1.0e9 metres**. The Dyson shell is 1 AU = 149.6 world units. The constants are kept in `main.js` and derived values are calculated from them. The cinematic places the Earth target one AU beyond the near-side shell plane so the beam has the specified one-AU propagation path. Since the prompt also sets the shell radius equal to Earth’s one-AU orbital radius, this target placement is a declared staging convention, not a literal heliocentric Earth ephemeris.

- Shell area: `4πR²`.
- Rim speed for 1g at the shell: `sqrt(gR)`.
- Rotation period: `2πR / sqrt(gR)`.
- Radial centrifugal acceleration at radius `r`: `v²/r`, so at `0.9R` it is `0.9g`.
- Beam duration to deliver the stated Earth binding energy: `2.24e32 J / 1.4e29 W = 1,601.36 s` (26 min 41 s). The screen's 8 s strike beat compresses that physical interval by approximately 200.17x. The energy delivered over a literal 8 s at the specified power is `1.12e30 J`; it is not enough to equal the stated binding energy. The HUD therefore reports the full modelled event duration and the screen-time compression separately. Earth, Moon and Mars radii remain at their SI-scaled values; Earth and Moon receive Beat 7 close camera cuts, and Mars is shown in the Beat 8 shock-arrival insert.
- Light propagation: 1 AU / c = approximately 499 s (8 min 19 s). A 3.2 s on-screen beam crossing is an editorial compression of the 499 s light-travel interval across the staged one-AU target gap. The plasma front continues across the next 20 screen seconds at the disclosed compression factor; with the 1.524 AU Earth–Mars staging distance, Mars is reached after about 759 physical seconds (roughly 9.5 screen seconds from the shock-front start), and receives a brief close camera cut during Beat 8.

These constants describe the fictional Dyson engineering premise, not a claim that such a structure or weapon is presently buildable.

## 6. Edit and review passes
- **Passive:** watch the complete 105 s cut at normal speed and record moments where the eye loses the subject.
- **Active:** inspect frames at 2 s intervals and at every beat boundary; every frame must have a readable first-read object.
- **Adversarial:** check 16:9, 21:9, 4:3 and portrait; check reduced motion; simulate low render scale; test shader compile failure and WebGL2 absence.
- **Cut rule:** remove any embellishment that competes with the shell, the human scale cue, the strike stages or the title.

## 7. Current verification state
Static checks, mathematical regression tests and the repository GLES shader/framebuffer check (`python3 tests/gles-check.py`) now pass, including the RGBA8 post-process target introduced for post-tonemap FXAA. Full WebGL2 browser playback and image-based review remain unavailable in this runtime. See `SELF_AUDIT.md` and `BEAT_AUDIT.md` for the exact split between verified implementation and unverified visuals. The implementation must not be described as fully AAA, physically complete or production-ready until the audits and browser checks support those claims.