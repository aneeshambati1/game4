# BEAT AUDIT — PROGRAMMED TIME WINDOWS

The renderer uses elapsed time in seconds, not frame counts. Beat ownership is start-inclusive / end-exclusive. These are the authored windows, not a claim that captured frames were watched.

| Beat | First programmed frame | Last programmed frame before transition | Scene and camera hook | Verification |
|---|---:|---:|---|---|
| 1 — THE CHASE | 00:00.000 | 00:09.999… | `cinematicCamera()` first branch; cockpit and four pursuing craft | Code interval; visual capture not verified |
| 2 — THE APPROACH | 00:10.000 | 00:24.999… | Stabilised quintic-eased push toward the shell | Code interval; visual capture not verified |
| 3 — DESCENT | 00:25.000 | 00:44.999… | Low-altitude habitat glide; curved avenue, traffic, sunlets and balcony figure | Code interval; visual capture not verified |
| 4 — ACCELERATION | 00:45.000 | 00:54.999… | Interior chase; cockpit and pursuers return | Code interval; visual capture not verified |
| 5 — ESCAPE | 00:55.000 | 01:04.999… | Wide pull-back completes by 01:03.500 and holds | Code interval; visual capture not verified |
| 6 — THE CHARGE | 01:05.000 | 01:11.999… | Emitters phase up; beam travels shell-to-target from 01:08.200 to 01:11.400 | Code interval; visual capture not verified |
| 7 — THE STRIKE | 01:12.000 | 01:19.999… | Continuous destruction progress; Earth close-up 72–78 s, Moon escape insert 78–78.6 s; shockwave starts at 78.08 s | Code interval; visual capture not verified |
| 8 — DEBRIS DRIFT | 01:20.000 | 01:34.999… | Debris camera drift; Mars shock-arrival insert 87.2–88.2 s; title cards at 80.8–84.4, 85.4–89.0 and 90.0–93.6 | Code interval; visual capture not verified |
| 9 — MAIN TITLE | 01:35.000 | 01:44.999… | Main title fades from 95.0 s; ENTER THE SPHERE handoff appears after 99.0 s | Code interval; visual capture not verified |

## Physics timings used by the edit

- Beam propagation over the staged one-AU gap: 499.0 s physical light travel compressed into 3.2 screen seconds.
- Earth binding-energy model: approximately 1,601.36 s of beam exposure at 1.4e29 W; the destruction beat compresses that modelled exposure into 8 screen seconds.
- Shock-front travel: the 1,601.36 s model interval maps across 20 screen seconds; at the staged 1.524 AU Earth–Mars distance the front arrives after approximately 759 s physical time, about 9.5 screen seconds after shock onset.
- Debris fragments use the 30–100 km/s speed band and the declared beam-exposure time compression.

## Important distinction

This file records programmed time windows. It does **not** certify that every frame rendered or that the sequence was watched end-to-end. The container did not produce a usable WebGL frame capture. A real render audit still needs boundary and two-second sample captures from a WebGL2-capable browser.
