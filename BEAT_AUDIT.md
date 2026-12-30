# BEAT AUDIT — PROGRAMMED TIME WINDOWS

The sequence is driven by elapsed seconds in `main.js`, not frame counts. Beat ownership is start-inclusive / end-exclusive. First programmed frame: `00:00.000`; end of sequence: `01:45.000`. The table records programmed windows and code paths; it does not claim that a full GPU-rendered film was visually captured.

| Beat | First programmed frame | Last programmed frame before transition | Camera / visual hook | Verification |
|---|---:|---:|---|---|
| 1 — THE CHASE | 00:00.000 | 00:09.999… | `cinematicCamera()` first branch; acceleration-linked cockpit motion; pursuer ships and rear-mirror silhouette | Timeline code present; visual capture not verified |
| 2 — THE APPROACH | 00:10.000 | 00:24.999… | Eased dolly toward the eclipsing shell | Timeline code present; visual capture not verified |
| 3 — DESCENT | 00:25.000 | 00:44.999… | Continuous eased interior glide, curved transit avenue, habitats, sunlets, traffic, balcony figure and rain-arc infrastructure | Timeline code present; visual capture not verified |
| 4 — ACCELERATION | 00:45.000 | 00:54.999… | Eased interior chase with accelerated camera drift, cockpit and pursuers | Timeline code present; visual capture not verified |
| 5 — ESCAPE | 00:55.000 | 01:04.999… | Off-axis pull-back completes at 01:03.500; holds still for the final 1.5 s | Timeline code present; visual capture not verified |
| 6 — THE CHARGE | 01:05.000 | 01:11.999… | Outside-shell view; 1,024 emitter instances phase up; visible beam begins at 01:08.200 and reaches the staged target at 01:11.400 | Timeline code present; visual capture not verified |
| 7 — THE STRIKE | 01:12.000 | 01:19.999… | Earth close view 72–78 s: seam/ignition ring, ejecta, crust seams, fragments and shock shell; Moon insert 78–78.6 s | Authored stages and elapsed-time code present; not a geophysical simulation |
| 8 — DEBRIS DRIFT | 01:20.000 | 01:34.999… | Slow debris flight; Mars shock-arrival insert 87.2–88.2 s; credits at 80.8–84.4, 85.4–89.0 and 90.0–93.6 | Programmed intervals present; visual capture not verified |
| 9 — MAIN TITLE | 01:35.000 | 01:44.999… | Title fades in from 95 s; handoff button after 99 s; title and scene fade to black from 103.8–105 s, with a restrained UI horizon pulse | Programmed intervals present; visual capture not verified |

## Physics timings in the cut

- Beam travel across the staged one-AU shell-to-target gap: `AU / c ≈ 499.0 s`, compressed to 3.2 screen seconds.
- Earth uniform-sphere binding-energy estimate: `3GM²/(5R) ≈ 2.24191e32 J`; at `1.4e29 W`, this requires about `1,601.36 s` of beam exposure. The 8-second strike beat compresses that interval; 8 physical seconds deliver only `1.12e30 J`.
- Shock-front screen interval: 20 seconds for the same modelled physical exposure interval. The staged 1.524 AU Earth–Mars gap takes approximately 759 physical seconds at `c`, so the Mars insert is timed near the arrival window.
- Fragment velocities use the 30–100 km/s range in the old-Earth frame and deterministic seeded directions.

## Important distinction

Shader source and render-target primitives are verified in a software GLES 3.0 context. The complete app could not be run in the available Chromium because that browser instance could not create a WebGL2 context. Therefore no true first/last GPU frame timestamps or visual pass/fail is claimed here.