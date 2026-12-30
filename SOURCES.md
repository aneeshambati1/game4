# SOURCES AND PROVENANCE

## Asset provenance

No downloaded models, images, textures, skyboxes, font files, sound files or third-party 3D engine code are used. Meshes are generated procedurally in `main.js`; surfaces, star points, atmosphere, lighting and post-processing are authored in `shaders.js`; sound is synthesised with the Web Audio API. The films named in `ART_BIBLE.md` are creative references only. No film still, score, model or protected asset is included.

## Physical constants

Primary values are declared near the top of `main.js`.

| Constant | Value / derivation | Provenance |
|---|---|---|
| Newtonian gravitational constant `G` | `6.67430e-11 m³ kg⁻¹ s⁻²` | NIST CODATA: https://pml.nist.gov/cuu/pdf/wall_2022.pdf |
| Speed of light `c` | `299792458 m/s` (exact) | NIST: https://physics.nist.gov/cuu/Constants/Value/c.html |
| Astronomical unit `AU` | `149597870700 m` | IAU Resolution B2: https://iauarchive.eso.org/public/themes/measuring/ |
| Standard gravity `g₀` | `9.80665 m/s²` | Conventional standard acceleration due to gravity; design value supplied in the brief. |
| Solar mass | `1.9884e30 kg` | NASA Sun Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html |
| Solar luminosity | `3.828e26 W` | NASA Sun Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html |
| Earth mass | `5.9722e24 kg` | NASA Earth Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html |
| Earth mean radius | `6.371e6 m` | NASA Earth Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html |
| Moon mass | `7.342e22 kg` (rounded) | NASA Moon Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html |
| Earth / Mars orbit periods and distances | `365.256 d`, `686.98 d`; `1 AU`, `1.524 AU` | NASA/JPL solar-system data: https://ssd.jpl.nasa.gov/planets/phys_par.html and https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html |
| Beam power | `1.4e29 W` | Fictional premise supplied in the project brief. |
| Earth binding-energy model | `3 G M² / (5 R)` for a uniform-density sphere; approximately `2.24191e32 J` | Classical uniform-sphere gravitational binding-energy approximation; not a differentiated-Earth interior model. |

## Scale and coordinate conventions

- `SCALE = 1.0e9 m / world unit` applies to the Dyson shell radius, Earth/Moon/Mars radii, orbital displacements and the laser/debris propagation calculations.
- The **interior habitat detail set is art-directed in local visual units**. Buildings, roads, trees, traffic and the person silhouette are not metrically scaled to the AU shell; otherwise their dimensions would disappear at float32 precision and cinematic camera distances. The figure is a visual composition cue, not a literal 1.8 m model placed at full astronomical scale.
- The beam target is placed at `2 × R_SHELL`, i.e. one AU beyond the near-side shell plane. This provides the brief's stated one-AU visible beam path; it is a declared film-staging convention, not a heliocentric ephemeris.

## Derived quantities and formulas

- Shell area: `A = 4 π AU²`.
- Rim speed for 1g at the shell: `v = sqrt(g₀ AU)`.
- Angular rate: `ω = v / AU`.
- Rotation period: `T = 2 π AU / v` (approximately 8.98 days for the implemented `g₀ = 9.80665 m/s²` and `R = 1 AU`).
- Rigid rotation's effective acceleration: `a(r) = ω²r = g₀(r/AU)`. Hence at `0.9 AU`, `a = 0.9g₀`.
- Light time across 1 AU: `t = AU / c` (approximately 499.0 s).
- Beam energy: `E = P t`.
- Energy-limited beam duration: `t_beam = E_binding / P` (approximately 1,601.36 s at `1.4e29 W`).
- Energy delivered over the literal eight-second screen strike: `E_screen = P × 8 s` (approximately `1.12e30 J`). The film compresses the longer event; it does not claim that eight physical seconds unbind Earth.
- Kepler position: solve `E - e sin(E) = M` with eight Newton iterations, then `x = a(cos(E)-e)`, `z = a sqrt(1-e²) sin(E)`. The implementation applies Keplerian orbital offsets to Earth, Moon and Mars during the cinematic; it is not an N-body solver.
- Shock-front distance: `r = c × t`, with the 1,601.36 s model interval mapped across 20 screen seconds. The staged 1.524 AU Earth–Mars separation therefore takes about 759 s at `c`.
- Moon escape-speed cue: `v_escape = sqrt(2 G M_earth / r_moon)`. The shown displacement integrates this speed over the compressed exposure interval; it is not a complete post-impact lunar orbit.
- Free-flight thrust: `a = F/m`; `x += v Δt + 0.5 a Δt²`, `v += a Δt`. The update uses a fixed `1/120 s` wall-time accumulator (`FIXED_STEP` in `main.js`) with a bounded eight-substep catch-up. The 500× simulation clock is a cinematic/gameplay time-scale, not physical elapsed wall time.
- Debris travel: `distance = speed × compressed_physical_time / SCALE`, with deterministic speeds selected in the 30–100 km/s range.
- Shell rotation and HUD gravity are derived from the stated `g₀` and `AU`; the local flat habitat art set does not yet integrate the full rotating-frame force field into the ship dynamics.

## Rendering / mathematical references

All renderer and shader code is authored in this repository; the following sources document the underlying published equations and API behaviour.

- WebGL2 / GLSL ES 3.00 API: https://registry.khronos.org/webgl/specs/latest/2.0/ and https://registry.khronos.org/OpenGL/specs/es/3.0/GLSL_ES_Specification_3.00.pdf
- GGX / Trowbridge–Reitz microfacet distribution, Schlick Fresnel and Schlick-GGX geometry approximation: https://learnopengl.com/PBR/Theory
- ACES fitted tone curve: Narkowicz, “ACES Filmic Tone Mapping Curve” (2015): https://knarkowicz.wordpress.com/2016/01/06/aces-filmic-tone-mapping-curve/
- Shadow map depth comparison and texture sampling use WebGL2 core depth-texture and sampler comparison behaviour; 5×5 PCF taps are handwritten in `shaders.js`.
- Analytic sky uses Rayleigh and Mie phase-function shapes and exponential optical-depth approximations; there are no precomputed transmittance or multiple-scattering LUTs.
- The final edge filter is a dedicated post-tonemap FXAA-style luma-neighbour pass over the gamma-encoded composite; film grain is added after filtering. It is a lightweight approximation, not NVIDIA FXAA 3.11.
- The laser rod is deliberately enlarged as an emissive visual cue; its render radius is not the physical 100–500 m diffraction spot.

## Licensing

All current project code is original. No external asset licences apply to the procedural scene. Film titles and scientific references are cited only for creative direction and factual provenance.