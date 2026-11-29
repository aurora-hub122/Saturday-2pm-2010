# Saturday, 2 p.m.

An interactive web experience inspired by the optimism of the 2010s: a sunny afternoon, a room full of favorite things, and a world waiting outside.

The current prototype is an explorable 3D bedroom with pale pink walls, a khaki bed frame, Barbie-pink cabinetry, warm oak flooring, and a crochet bedside rug. Music posters, patterned bedding, a transparent armchair, and a pink TV bring the room to life. The interface, messages, object descriptions, controls, and accessibility labels are in English.

## Live website

[Explore the room](https://aurora-hub122.github.io/Saturday-2pm-2010/)

GitHub Pages builds and publishes the website whenever `main` is updated. Deployment progress is available in the repository's [Actions tab](https://github.com/aurora-hub122/Saturday-2pm-2010/actions).

## Run locally

Install Node.js 22 or later, then run these commands in the project directory:

```sh
npm install
npm run dev
```

Open the local URL printed in the terminal, usually [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Keep the terminal running while exploring. Changes to `src/`, `public/`, and `index.html` reload the page automatically.

## Controls

| Input | Action |
| --- | --- |
| Click and drag, or drag one finger | Look around |
| Click or tap the floor | Walk there, navigating around furniture |
| W / A / S / D | Move forward, left, back, and right |
| Up / down arrow | Walk forward / back |
| Left / right arrow | Turn left / right |
| Mouse wheel | Move forward / back |
| Four view buttons | Walk to the starting view, bedside, collection, or desk |
| Click an object | Open its details or use its switch |
| Camera button | Download a PNG of the current view |
| Esc | Close a dialog or stop walking |

Raise or lower the blinds, switch the TV and flower lamp on or off, read a friend's messages on the laptop, inspect the playlist, and save a photo. The bottom-left button opens a map of the room.

## Features and scope

- A real-time Three.js room with modeled furniture, shadows, a city view, and drifting dust.
- Warm wood planks and a crochet rug with procedural grain, stitches, borders, and patchwork motifs.
- Furniture collision detection and floor navigation that keep the camera inside the room.
- Responsive controls, touchscreen support, dialog focus management, and reduced-motion support.
- Local copies of Three.js, fonts, and reference assets; no runtime CDN requests.
- Optional original synthesized ambient sound, muted by default.

This release focuses on the bedroom. MediaPipe gestures, branching conversations, the trip to the mall, and song playback are planned features and are not implemented yet. The story is set in September 2016.

## Build and checks

```sh
npm test
npm run build
npm run preview
```

The build creates a self-contained static website in `dist/`. Relative asset paths support project sites hosted under a subdirectory, including GitHub Pages. The build uses Node.js file operations and does not require a native bundler.

For browser checks, start `npm run dev` first. Use an installed Chromium browser, or set `CHROME_PATH` to its executable, then run:

```sh
npm run test:browser
```

The browser checks cover walking on the rug and floor, all four views, object interactions, TV controls, keyboard movement, mouse look, help, the minimap, audio controls, PNG downloads, and mobile layout. Temporary screenshots are written to the ignored `artifacts/` directory.

## GitHub Pages deployment

Set **Settings > Pages > Source** to **GitHub Actions**. The workflow in `.github/workflows/pages.yml` installs dependencies, runs navigation checks, builds `dist/`, and deploys it when `main` changes. Changes on `codex/room-prototype` are published after merging them into `main`.

## Source files

- `src/room.js`: room layout, furniture, lighting, decorations, and interactive objects.
- `src/textures.js`: procedural fabric, crochet, wood, and paper textures; reference artwork projection.
- `src/navigation.js`: room boundaries, furniture footprints, collisions, and pathfinding.
- `src/main.js`: camera controls, keyboard and pointer input, dialogs, switches, audio, and photo downloads.
- `src/style.css`: pixel typography and interface layout.
- `scripts/`: the static build, local server, and browser checks.

## Asset credits

`public/references/` contains four user-provided visual references. Wall posters use artwork regions from those references; furniture and other patterns are generated in code. Original accounts visible in the references include sweetlikethe2000s and nostalgicmemoriez. Reference images and artwork belong to their respective creators; this repository does not grant rights to reuse them.

Three.js is distributed under the MIT License. DotGothic16 and DM Sans use the SIL Open Font License. The static build includes their license files.
