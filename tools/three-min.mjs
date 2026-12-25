// Makes vendor/three.min.js: only the parts of three.js that index.html uses, with the comments and spaces taken out (about a third of the download).
// Needs esbuild, which comes with wrangler. Run it again when index.html starts using another THREE.something (check.mjs says so) or three.js is updated:
//   node tools/three-min.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(path.join(execSync('npm root -g').toString().trim(), 'wrangler', 'package.json')), esbuild = req('esbuild');
const names = [...new Set([...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/\bTHREE\.([A-Za-z]\w*)/g)].map((m) => m[1]))].sort();
const src = path.join(root, 'tools/node_modules/three/build'), rev = fs.readFileSync(path.join(src, 'three.core.js'), 'utf8').match(/const REVISION = '(\w+)'/)[1];
const r = await esbuild.build({ stdin: { contents: `export { ${names.join(', ')} } from './three.module.js';`, resolveDir: src }, bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'none', write: false, treeShaking: true,
  banner: { js: `/* three.js r${rev}, Copyright 2010-2026 Three.js Authors, SPDX-License-Identifier: MIT. Only the parts Orbis uses; made by tools/three-min.mjs */` } });
if (r.warnings.length) console.log(r.warnings);
fs.writeFileSync(path.join(root, 'vendor/three.min.js'), r.outputFiles[0].contents); console.log(`three r${rev}: ${names.join(', ')}\n${r.outputFiles[0].contents.length} bytes`);
