# SOURCES AND PROVENANCE

## Asset provenance

No downloaded models, images, textures, skyboxes, font files, sound files or third-party 3D engine code are used. Meshes are generated procedurally in `main.js`; surfaces, star points, lighting and post-processing are authored in `shaders.js`; sound is synthesised with the Web Audio API. The films named in `ART_BIBLE.md` are creative references only. No film still, score, model or protected asset is included.

## Physical constants

Primary values are in `main.js` near the top of the file.

| Constant | Value / derivation | Provenance |
|---|---|---|
| Newtonian gravitational constant `G` | `6.67430e-11 m³ kg⁻¹ s⁻²` | NIST CODATA 2022 / JPL astrodynamic parameters: https://pml.nist.gov/cuu/pdf/wall_2022.pdf and https://ssd.jpl.nasa.gov/astro_par.html |
| Speed of light `c` | `299792458 m/s` (exact) | NIST: https://physics.nist.gov/cuu/Constants/Value/c.html |
| Astronomical unit `AU` | `149597870700 m` | IAU Resolution B2: https://iauarchive.eso.org/public/themes/measuring/ |
| Standard gravity `g₀` | `9.80665 m/s²` | Conventional standard acceleration due to gravity; design value specified for the premise. |
| Solar mass | `1.9884e30 kg` | NASA Sun Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html |
| Solar luminosity | `3.828e26 W` | NASA Sun Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html |
| Earth mass | `5.9722e24 kg` | NASA Earth Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html |
| Earth mean radius | `6.371e6 m` | NASA Earth Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html |
| Moon mass | `7.342e22 kg` (rounded) | NASA Moon Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html |
| Earth/Mars orbital scale and periods | `1 AU`, `1.524 AU`; `365.256 d`, `686.980 d` | NASA planetary facts and Mars Fact Sheet: https://science.nasa.gov/learn/basics-of-space-flight/chapter1-2/ and https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html |
| Beam power | `1.4e29 W` | Fictional premise supplied in the project brief. |
| Earth binding-energy model | `3 G M² / (5 R)` for a uniform-density sphere; approximately `2.242e32 J` | Classical uniform-sphere gravitational binding-energy approximation, not a differentiated-Earth interior model. |

## Derived quantities and formulas

All calculations use SI units until conversion. Scale factor: **1 render unit = 1.0e9 m**.

- Shell radius: `R = AU / SCALE`.
- Shell area: `A = 4 π AU²`.
- Rotation speed for 1g at the shell: `v = sqrt(g₀ AU)`.
- Angular rate: `ω = v / AU`.
- Rotation period: `T = 2 π AU / v` (approximately 9.04 days).
- Centrifugal acceleration in rigid rotation: `a(r) = ω²r = g₀(r/AU)`. Hence `a(0.9 AU) = 0.9g₀`.
- Light time across 1 AU: `t = AU / c` (approximately 499.0 s).
- Beam energy: `E = P t`.
- Energy-limited beam duration: `t_beam = E_binding / P` (approximately 1,601.36 s at `1.4e29 W`).
- Eight-second editorial energy: `E_screen = P × 8 s` (approximately `1.12e30 J`). The screen event compresses the energy-limited interval; it does not physically deliver the binding energy in eight seconds.
- Kepler position: solve `E - e sin(E) = M` with eight Newton iterations, then `x = a(cos(E)-e)`, `z = a sqrt(1-e²) sin(E)`. These are initial orbital coordinates only, not a continuously integrated N-body system.
- Shock-front travel: `r = c × t`, with the 1,601.36 s model interval mapped to 20 screen seconds. At the staged 1.524 AU Earth–Mars distance, light-speed propagation takes about 759 s.
- Moon ejection cue: `v_escape = sqrt(2 G M_earth / r_moon)`. The displayed displacement integrates `v_escape × t / SCALE`; it is not a full post-impact Moon orbit solution.
- Free-flight thrust: `a = F/m`; position update `x += v Δt + 0.5 a Δt²`, `v += a Δt`. `PLAY_TIME_DILATION` accelerates the simulation clock for browser pacing.
- Debris travel: `distance = speed × compressed_physical_time / SCALE`, with deterministic speeds in the 30–100 km/s range.

## Rendering and mathematical references

The cinematic target is staged two shell radii from the sphere centre: the near-side emitter is at one shell radius and the Earth target one AU farther along the beam axis. The prompt also sets the shell radius equal to Earth's orbital radius; those two constraints cannot simultaneously describe a literal concentric heliocentric arrangement. The target offset is disclosed cinematic staging, not an orbital ephemeris. Earth, Moon and Mars radii themselves use their physical SI values divided by the 1e9 m scale.

The matrix, mesh and shader code is handwritten in this repository and implements commonly published equations without copying a code library.

- GGX/Trowbridge–Reitz microfacet distribution, Schlick Fresnel and Schlick-GGX geometry approximation: `shaders.js`; background reference https://learnopengl.com/PBR/Theory
- ACES fitted tone curve: compact rational fit in `shaders.js`; Krzysztof Narkowicz, “ACES Filmic Tone Mapping Curve” (2015): https://knarkowicz.wordpress.com/2016/01/06/aces-filmic-tone-mapping-curve/
- Floating-point render targets use nearest filtering when `OES_texture_float_linear` is unavailable. The laser rod is deliberately enlarged as an emissive visibility cue; its onscreen radius is not the physical 100–500 m diffraction spot.
- The final edge filter is a small FXAA-style luma-neighbour approximation, not NVIDIA's full FXAA 3.11 implementation.
- Shader target: GLSL ES 3.00 / WebGL2. No third-party renderer or shader library is imported.

## Licensing

All current project code is original. No external asset licences apply to the procedural scene. Film titles and scientific references are cited only for creative direction and factual provenance.
