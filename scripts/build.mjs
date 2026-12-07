import { mkdir, cp, copyFile, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = fileURLToPath(new URL('../', import.meta.url));
export async function build() {
  const dist = path.join(root, 'dist');
  await mkdir(path.join(dist, 'vendor/addons/geometries'), { recursive: true });
  await mkdir(path.join(dist, 'vendor/addons/environments'), { recursive: true });
  await Promise.all([
    copyFile(path.join(root, 'index.html'), path.join(dist, 'index.html')),
    cp(path.join(root, 'src'), path.join(dist, 'src'), { recursive: true }),
    cp(path.join(root, 'public'), dist, { recursive: true }),
    ...['three.core.js', 'three.module.js'].map(file => copyFile(path.join(root, 'node_modules/three/build', file), path.join(dist, 'vendor', file))),
    ...['geometries/RoundedBoxGeometry.js', 'environments/RoomEnvironment.js'].map(file => copyFile(path.join(root, 'node_modules/three/examples/jsm', file), path.join(dist, 'vendor/addons', file))),
    copyFile(path.join(root, 'node_modules/three/LICENSE'), path.join(dist, 'vendor/THREE-LICENSE.txt')),
  ]);
  await mkdir(path.join(dist,'vendor/mediapipe'),{recursive:true});
  await Promise.all([copyFile(path.join(root,'node_modules/@mediapipe/tasks-vision/vision_bundle.mjs'),path.join(dist,'vendor/mediapipe/vision_bundle.mjs')),cp(path.join(root,'node_modules/@mediapipe/tasks-vision/wasm'),path.join(dist,'vendor/mediapipe/wasm'),{recursive:true})]);
  // A manifest makes it straightforward to audit the small, self-contained static output.
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  await writeFile(path.join(dist, 'version.json'), JSON.stringify({ name: pkg.name, version: pkg.version }));
  await mkdir(path.join(dist, 'fonts/files'), { recursive: true });
  let fontCSS = '';
  for (const [name, sheets] of [['dotgothic16', ['latin-400.css']], ['berkshire-swash', ['latin-400.css']]]) {
    const fontRoot = path.join(root, 'node_modules/@fontsource', name);
    for (const sheet of sheets) {
      const css = await readFile(path.join(fontRoot, sheet), 'utf8'); fontCSS += css + '\n';
      const files = [...css.matchAll(/url\(\.\/files\/([^\)]+)\)/g)].map(match => match[1]);
      await Promise.all(files.map(file => copyFile(path.join(fontRoot, 'files', file), path.join(dist, 'fonts/files', file))));
    }
    await copyFile(path.join(fontRoot, 'LICENSE'), path.join(dist, 'fonts', `${name}-LICENSE.txt`));
  }
  await writeFile(path.join(dist, 'fonts/fonts.css'), fontCSS);
  console.log('Built dist/: self-contained static room, with local Three.js and assets.');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build();
