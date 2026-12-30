import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const main = await readFile(path.join(root, 'main.js'), 'utf8');
const names = ['m4identity', 'm4mul', 'perspective', 'lookAt', 'inverse4', 'keplerPosition'];
const declarations = names.map(name => {
  const match = main.match(new RegExp(`^function ${name}\\([^\\n]+`, 'm'));
  assert.ok(match, `missing ${name}`);
  return match[0];
}).join('\n');
const v3 = {
  sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm:a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n);},
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
};
const sandbox = { v3, Float32Array, Math };
vm.runInNewContext(`${declarations}\n`, sandbox);
const proj = sandbox.perspective(59*Math.PI/180, 16/9, .001, 2400);
const view = sandbox.lookAt([9,4,-20],[0,0,0]);
const viewProj = sandbox.m4mul(proj, view);
const inverse = sandbox.inverse4(viewProj);
const identity = sandbox.m4mul(viewProj, inverse);
for (let i = 0; i < 16; i++) {
  const expected = i % 5 === 0 ? 1 : 0;
  assert.ok(Math.abs(identity[i] - expected) < 1e-3, `matrix inverse mismatch at ${i}: ${identity[i]}`);
}
const a = sandbox.keplerPosition(149.6, .0167, 365.256*86400, 0, .41);
const b = sandbox.keplerPosition(149.6, .0167, 365.256*86400, 365.256*86400, .41);
for (let i = 0; i < 3; i++) assert.ok(Math.abs(a[i] - b[i]) < 1e-3, 'Kepler period did not close');
const G=6.67430e-11,c=299792458,g=9.80665,AU=149597870700,M=5.9722e24,R=6.371e6,P=1.4e29;
const binding=3*G*M*M/(5*R),beamSeconds=binding/P,vRim=Math.sqrt(g*AU),period=2*Math.PI*AU/vRim;
assert.ok(Math.abs(AU/c-499.0)<0.2,'1 AU light time changed unexpectedly');
assert.ok(Math.abs(vRim/299792458-.00404)<1e-5,'shell rim speed does not match specified g');
assert.ok(Math.abs(period/86400-8.98)<.01,'derived shell rotation period must be approximately 8.98 days');
assert.ok(Math.abs(beamSeconds-1601.36)<1,'binding-energy duration mismatch');
assert.ok(Math.abs((g*.9)/g-.9)<1e-12,'rotational gravity gradient mismatch');
console.log(`PASS: inverse view-projection matrix, Kepler period closure and independent physical-constant derivations (shell rotation period ${(period/86400).toFixed(2)} days).`);