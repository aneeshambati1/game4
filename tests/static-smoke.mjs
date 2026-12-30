import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [html, main, shaders] = await Promise.all([
  readFile(path.join(root, 'index.html'), 'utf8'),
  readFile(path.join(root, 'main.js'), 'utf8'),
  readFile(path.join(root, 'shaders.js'), 'utf8')
]);

assert.match(html, /<canvas id="gl"[^>]*role="img"[^>]*aria-label=/);
assert.match(html, /<script src="shaders\.js"><\/script>/);
assert.match(html, /<script src="main\.js"><\/script>/);
assert.match(html, /ENTER THE SPHERE/);
assert.match(html, /id=\"orbitPeriod\">8\.98 d/);
assert.doesNotMatch(html, /9\.04 d/, 'HUD orbital period must match the live derived 8.98-day value');
assert.match(html, /AUTO uses asynchronous GPU timer queries when supported, with CPU submission-time heuristics as a fallback/);
assert.match(main, /EXT_disjoint_timer_query_webgl2/);
assert.match(main, /gl\.beginQuery\(this\.timerExt\.TIME_ELAPSED_EXT,gpuQuery\)/);
assert.match(main, /gl\.getQueryParameter\(q,gl\.QUERY_RESULT_AVAILABLE\)/);
assert.match(main, /GPU_DISJOINT_EXT/);
assert.match(main, /const perfMs=this\.avgGpuMs===undefined\?this\.avgSubmitMs:this\.avgGpuMs/);
assert.match(html, /prefers-reduced-motion:reduce/);
assert.match(main, /getContext\('webgl2'/);
assert.match(main, /new Renderer\(gl\)/);
assert.match(main, /this\.scale=Math\.min\(1,1\.6\/\(window\.devicePixelRatio\|\|1\)\);this\.frame=0;this\.resize\(\)/, 'DPR-aware scale must be initialized before the first render-target resize');
assert.match(main, /function keplerPosition\(/);
assert.match(main, /const INTRO_LENGTH = 105/);
assert.match(main, /const INTRO_PLAYBACK_SECONDS = 25/);
assert.match(main, /const CINEMATIC_RATE = INTRO_LENGTH \/ INTRO_PLAYBACK_SECONDS/);
assert.match(main, /const cameraTime=playMode\?elapsed:elapsed\*CINEMATIC_RATE/);
assert.match(main, /elapsed=INTRO_PLAYBACK_SECONDS-6\/CINEMATIC_RATE/, 'skip-to-title uses the compressed playback clock');
assert.match(main, /const BEAM_SCREEN_SECONDS = 8/);
assert.match(main, /const SHOCK_SCREEN_SECONDS = 20/);
assert.match(main, /const EARTH_TARGET_Z = 2 \* R_SHELL/);
assert.match(main, /const EARTH_RADIUS_WORLD = PHYS\.EARTH_RADIUS \/ SCALE/);
assert.match(main, /const MOON_RADIUS_WORLD = 1737400 \/ SCALE/);
assert.match(main, /const MARS_RADIUS_WORLD = 3389500 \/ SCALE/);
assert.match(main, /const MARS_DISTANCE_WORLD = 1\.524 \* PHYS\.AU \/ SCALE/);
assert.match(main, /EARTH_BINDING:3\*PHYS_BASE\.G\*PHYS_BASE\.EARTH_MASS\*\*2\/\(5\*PHYS_BASE\.EARTH_RADIUS\)/);
assert.match(main, /const BEAM_SECONDS = PHYS\.EARTH_BINDING \/ PHYS\.LASER_POWER/);
assert.match(main, /const BEAM_SCREEN_ENERGY = PHYS\.LASER_POWER \* BEAM_SCREEN_SECONDS/);
assert.match(main, /const SHIP_THRUST_MPS2 = SHIP_THRUST_NEWTON \/ SHIP_MASS_KG/);
assert.match(main, /function drawEarthSystem\(time,progress\)/);
assert.match(main, /function drawDebris\(time\)/);
assert.match(main, /function updatePlayer\(dtWall\)/);
assert.match(main, /const FIXED_STEP = 1 \/ 120/);
assert.match(main, /const q=smooth\(\(t-45\)\/10\)/, 'interior chase eases at the beat boundaries');
assert.match(main, /ui\.endFade\.style\.opacity=String\(clamp\(\(t-103\.8\)\/1\.2,0,1\)\)/, 'final shot fades to black');
assert.match(main, /while\(physicsAccumulator>=FIXED_STEP&&steps<8\)/, 'flight integration uses bounded fixed substeps');
assert.match(main, /touchThrottle.*addEventListener\('input'/, 'mobile throttle slider is wired');
assert.match(main, /renderer\.render\(\(g,r,t,lvp\)=>renderScene\(g,r,t,lvp\)/, 'light projection must reach scene callbacks');
assert.match(main, /glArg\.uniformMatrix4fv\(renderer\.pLoc\.uViewProj,false,vp\)/, 'material shader must receive camera projection');
assert.match(main, /drawElementsInstanced/, 'repeated geometry uses instanced draws');
assert.match(main, /function setupHabitatInstancing\(/, 'habitat uses static instance batches');
assert.match(main, /function makeInstanceStream\(/, 'instance buffer helper exists');
assert.match(main, /function shadowPass|shadowPass=true/, 'depth shadow pass is scheduled');
assert.match(main, /for\(let i=0;i<1024;i\+\+\).*emitters\.push/s, '1,024 shell emitters are populated');
assert.match(main, /for\(let i=0;i<1200;i\+\+\).*traffic\.push/s, '1,200 traffic craft are populated');
assert.match(main, /function rainArcPath\(/, 'interior rain-return arcs are present');
assert.match(main, /function resolveHabitatCollisions\(/, 'habitat collision resolver exists');
assert.match(main, /function resolveHabitatCollisions\(/);
assert.match(main, /function orbitDelta\(/);
assert.match(main, /requestAnimationFrame\(frame\)/);
assert.match(shaders, /#version 300 es/);
assert.match(shaders, /D_GGX/);
assert.match(shaders, /sampler2DShadow uShadowMap/);
assert.match(shaders, /precision highp sampler2DShadow/);
assert.match(shaders, /for\(int y=-2;y<=2;y\+\+\)for\(int x=-2;x<=2;x\+\+\)/, 'shadow filter uses 5x5 PCF');
assert.match(shaders, /const skyFS|skyFS =/);
assert.match(shaders, /rayleigh|Rayleigh|betaR/);
assert.match(shaders, /fresnel/);
assert.match(shaders, /const fxaaFS/);
assert.match(shaders, /uEdgeThresholdMin/);
assert.match(main, /this\.postTarget=createTarget\(gl,w,h,false,false\)/, 'display-referred composite uses a validated RGBA8 intermediate target');
assert.match(main, /this\.fxaa=program\(gl,SH\.fsVS,SH\.fxaaFS\)/, 'FXAA is a dedicated shader program');
assert.match(main, /drawFullscreen\(this\.final\);gl\.bindFramebuffer\(gl\.FRAMEBUFFER,null\).*drawFullscreen\(this\.fxaa\)/, 'FXAA runs after tone-mapped composite and writes to the default framebuffer');
assert.match(shaders, /pow\(max\(col,vec3\(0\.0\)\),vec3\(1\.0\/2\.2\)\)/, 'composite encodes display-referred color before FXAA');
assert.match(shaders, /vec3 addGrain\(vec3 c\)/, 'film grain is applied after FXAA');
assert.match(shaders, /if\(range<max\(uEdgeThresholdMin,lmax\*uEdgeThreshold\)\)\{outColor=vec4\(addGrain\(m\),1\.0\);return;\}/, 'grain also remains present on low-contrast pixels');
assert.doesNotMatch(main, /9\.04/, 'runtime source must not contain the superseded orbital-period value');

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
assert.deepEqual(duplicateIds, [], `duplicate HTML ids: ${duplicateIds.join(', ')}`);
for (const id of ['accel','targetDist','orbitPeriod','au','loading','loadingSub','loadBar','error','errorText','sys','vel','thr','grav','beamRead','beatName','timelineFill','creditCard','creditMajor','creditMinor','cinemaTitle','enter','controls','modeTag','introHint','sound','quality','skip','touchFlight','touchThrottle','finalPulse','endFade']) {
  assert.ok(ids.includes(id), `required DOM id missing: ${id}`);
}

const beamPower = 1.4e29;
const earthBindingApprox = 3 * 6.67430e-11 * (5.9722e24 ** 2) / (5 * 6.371e6);
const physicalBeamSeconds = earthBindingApprox / beamPower;
const cutEnergy = beamPower * 8;
assert.ok(physicalBeamSeconds > 1600 && physicalBeamSeconds < 1602);
assert.equal(cutEnergy, 1.12e30);
console.log('PASS: HTML contract, required UI, shader markers, renderer init order, fixed-step controls, simulation formulas and 25 s playback / 105 s authored timeline.');
console.log(`Physics cross-check: Earth binding-energy approximation ${earthBindingApprox.toExponential(5)} J; at 1.4e29 W ${physicalBeamSeconds.toFixed(2)} s; 8 s cut energy ${cutEnergy.toExponential(2)} J.`);
console.log('NOTE: static smoke only; it does not compile GLSL or verify rendered frames.');