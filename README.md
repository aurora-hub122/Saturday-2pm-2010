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

Raise or lower the blinds, switch the TV and flower lamp on or off, or click the swivel chair to spin it. The bottom-left button opens a map of the room. The small afternoon-plan button lists the seven interactive objects and your progress.

## Follow the little glows

Interactive objects have a thin rose-and-cream glow that follows their actual visible mesh silhouettes. The renderer uses object-ID masks and room depth to keep the light against each real shape, including curved headphones, camera bodies, furniture, and openings between parts. Objects behind walls or furniture do not glow through them. There are no floating circles, ellipses, flower markers, or connecting lines.

The room stays quiet by default: action labels appear only when pointing at an object, focusing it with the keyboard, or using **Find**. Click the real object or the revealed label to use it. The guide note still suggests the next unfinished afternoon task; **Find** walks to the relevant corner and frames that object, including on narrow phones. Dismiss the note to explore freely, or use **Hints on / off** to switch contour lighting. Packed objects lose their outlines. Dialogs and photo composition hide the effect, and downloaded room photos remain clean.

## Get ready for the afternoon

Explore at your own pace. Each object has a small task, and your choices are saved in this browser.

| Object | Location | Task |
| --- | --- | --- |
| Music player | On the bed | Choose one of four songs and optionally open its official video |
| Headphones | On the bed | Try them on, hear the original ambient sound, and adjust the volume |
| Opening flyer | On the desk | Open the illustrated mall guide, explore five floor plans and ten shops, and choose a meeting place at Sunny Plaza |
| Folded map | On the desk | Explore the red, blue, gold, and green transit lines, preview new connections next year, and save today's bus route |
| Phone | On the desk | Read messages that respond to your meeting-place choice and reply to Xia |
| Camera | On the desk | Compose a shot in the viewfinder and download a real photo of the virtual room |
| Day bag | On the floor beside the bed | Drag or click to pack six prepared items, zip the bag, and export an afternoon card |

Packed objects leave their original positions and appear inside the bag. Unpacking restores them. Editing a packed choice reopens the bag and returns that object. Use the afternoon plan to revisit an item or explicitly start fresh. Only the latest photo thumbnail is kept in browser storage; sound waits for a new user gesture after reloading.

Sunny Plaza has its own sun logo and illustrated pink mall facade, used both on the physical desk flyer and in its guide. Choose a floor and click a shop on its plan to preview it, then select **Meet here** to save it. Browsing never replaces a saved meeting spot. Shops, opening-week events, a future bookshop, and a community studio tell the story of a neighbourhood gradually finding more places to gather. Your confirmed choice appears in Xia's chat, the route ticket, and the exported afternoon card.

The city map uses colored lines, station markers, and interchange rings. Solid routes are open today; dashed green and blue extensions are under construction. **Next year** previews the completed extensions, including four metro stops from Home to Sunny Plaza. Selecting a line reveals a small neighbourhood story. Today's saved journey still uses Bus 12 and the walk from South Gate. On narrow screens, swipe inside the map to read every station without shrinking the labels.

## Features and scope

- A real-time Three.js room with modeled furniture, shadows, a city view, and drifting dust.
- Warm wood planks and a crochet rug with procedural grain, stitches, borders, and patchwork motifs.
- Furniture collision detection and floor navigation that keep the camera inside the room.
- Responsive controls, touchscreen support, dialog focus management, and reduced-motion support.
- Local copies of Three.js, fonts, and reference assets; no runtime CDN requests.
- Optional original synthesized ambient sound, muted by default.
- Seven connected mouse-driven tasks, local progress persistence, physical packing, a rotating desk chair, and a downloadable afternoon card.

This release focuses on getting ready inside the bedroom. MediaPipe and the trip to the mall are not implemented. Choosing a song saves it to the plan; official music videos open in a separate tab rather than playing inside the room. The phone conversation and transit map belong to the fictional story and do not send messages or provide real travel directions. The story is set in September 2016.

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
npm run test:tasks
npm run test:maps
npm run test:guides
```

The browser checks cover walking on the rug and floor, all four views, object interactions, TV controls, keyboard movement, mouse look, help, the minimap, audio controls, PNG downloads, and mobile layout. The task checks click the real 3D props, complete the afternoon, drag items into the bag, export the card, reload progress, reset it, and check mobile dialogs. The map checks cover all ten shops, browsing versus confirming a destination, contextual messages, transit-line stories, future extensions, keyboard selection, saved progress, and map panning at 320px and 390px widths. Temporary screenshots are written to the ignored `artifacts/` directory.

## GitHub Pages deployment

Set **Settings > Pages > Source** to **GitHub Actions**. The workflow in `.github/workflows/pages.yml` installs dependencies, runs the state and navigation tests, builds `dist/`, and deploys it when `main` changes. Development branch changes are published after merging them into `main`.

Each workflow attempt uses a unique Pages artifact name and waits for the uploaded artifact to become available before publishing, so retries cannot confuse a previous build with the current one.
The availability check uses the workflow's automatically issued token with read-only Actions access to avoid anonymous API request limits.

## Source files

- `src/room.js`: room layout, furniture, lighting, decorations, and interactive objects.
- `src/textures.js`: procedural fabric, crochet, wood, and paper textures; reference artwork projection.
- `src/navigation.js`: room boundaries, furniture footprints, collisions, and pathfinding.
- `src/main.js`: camera controls, keyboard and pointer input, dialogs, switches, audio, and photo downloads.
- `src/props.js`: the seven distributed props, physical packing, and the swivel chair.
- `src/afternoon.js`: task panels, conversation, route, packing interactions, and card export.
- `src/afternoon-state.js`: task prerequisites, progress, persistence validation, and packing state.
- `src/plaza.js`: interactive mall floor plans, shop previews, and city transit artwork.
- `public/illustrations/sunny-plaza.svg`: original illustrated grand-opening flyer, shared by the room prop and its panel.
- `src/style.css`: pixel typography and interface layout.
- `src/afternoon.css`: task panels, mall directory styling, and responsive map controls.
- `src/object-contours.js`: depth-aware rendering of soft light along actual object silhouettes.
- `src/interaction-guides.js` and `src/interaction-guides.css`: quiet hover/focus labels, next-task suggestions, and guided framing.
- `scripts/`: the static build, local server, and browser checks.

## Asset credits

`public/references/` contains four user-provided visual references. Wall posters use artwork regions from those references; furniture and other patterns are generated in code. Original accounts visible in the references include sweetlikethe2000s and nostalgicmemoriez. Reference images and artwork belong to their respective creators; this repository does not grant rights to reuse them.

Three.js is distributed under the MIT License. DotGothic16 and DM Sans use the SIL Open Font License. The static build includes their license files.
