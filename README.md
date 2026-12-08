# Saturday at 2 p.m. in 2016

*Before she was Mom, this was her little world.*

An interactive 3D bedroom about childhood, everyday optimism, and discovering who your mother was before she became your mother. You explore from a child’s point of view: sit on her bed, listen to her favorite songs, open her drawers, look through her camera, and help finish the LEGO she left unfinished.

**[Enter the room — live on GitHub Pages](https://aurora-hub122.github.io/Saturday-2pm-2010/)**

## Background: a sunny afternoon, with things to look forward to

The project begins with a feeling I associate with around 2016: economic momentum, a city growing around you, and an everyday belief that good things are ahead. A new shopping mall is opening. More transit stations are being built. A friend is waiting to meet you. There are songs to replay, places to visit, and a whole Saturday afternoon still available.

I wanted to give that feeling a physical home. The room holds the warmth of sunlight through the blinds, bright pink furniture, favorite celebrities on the walls, colorful bedding, familiar technology, and little belongings saved for no particular reason. It is a personal, nostalgic reconstruction of the mid-2010s, seen through the ordinary things that made life feel sunny and full of possibility.

**I designed the room object by object around references from roughly 2016.** The clothes, phone, camera, music, games, posters, jewelry, blankets, furniture, and small decorative choices all contribute to the same period and personality. The owner has kept favorites from earlier years, too: the room’s memories have accumulated by the afternoon in which the experience is set.

## Your role: a child meeting Mom’s younger self

You are a kid entering your mom’s childhood bedroom. The room lets you discover her as someone who had favorite songs, friends, outfit ideas, collections, and unfinished projects of her own.

The camera is deliberately low, at a child’s eye level. Furniture feels substantial, and sitting down changes what you can comfortably see and reach. A desk chair gives a clearer view of the desktop; sitting on the bed brings her book and headphones closer; the transparent pink armchair creates a quiet place to relax.

Exploration is self-directed. There is no required order, countdown, or global quest checklist. You can linger over an object, move a keepsake, open a drawer, or leave something unfinished. The small interactions let a picture of Mom’s younger life emerge through curiosity.

## Visual direction and period details

The visual style combines a soft, stylized 3D bedroom with early-to-mid-2010s pop culture and Tumblr scrapbook references. Rounded forms, handmade-looking textures, pixel typography, and gentle motion keep the different objects in one visual world.

| Design choice | How it appears in the room |
| --- | --- |
| Warm cream and dusty blush | Walls, interface panels, bedding, and soft afternoon light |
| Barbie pink | Wardrobe, cabinets, television, and playful furniture accents |
| Lilac and lavender | Knit textiles, headphones, the handheld opening, and small keepsakes |
| Teal, mint, and muted yellow | Crochet rugs, flowers, lamps, and contrasting decorative details |
| Khaki and warm oak | Bed frame and wood floor, grounding the brighter colors |
| DotGothic16 and Berkshire Swash | Pixel interface lettering and the opening’s expressive title |

The small details carry as much of the atmosphere as the larger furniture:

- **Sunlight and blind shadows.** An actual opening in the wall admits warm directional light. Individual window slats cast shadows across the room; clicking the window raises or lowers the blinds. The wardrobe’s pleated fabric curtain also casts its own shadows. Soft contact shadows anchor furniture, and subtle floating dust catches the afternoon light. A layered skyline and treetops extend the view beyond the window.
- **Textiles with their own surfaces.** The wood floor has grain and staggered plank seams. The bedside rug has crochet-like stitching and edging. Knitted pillows, flower cushions, folded blankets, and the quilt use distinct patterns and surface textures. The quilt continues over the mattress and rounded edges, with the print flowing down its sides.
- **A room decorated by its owner.** Justin Bieber and Selena Gomez photos, Tumblr-style pictures, taped prints, and magazine-cutout lettering cover the walls. A softly glowing rainbow light string follows the upper edges of all four walls. The photographs retain their proportions, including when viewed at an angle.
- **Objects that belong together.** A white-and-silver iPhone 5-inspired phone, a silver CCD-style camera, a pink music player, wired headphones, CDs, DVDs, a little TV, and a computer desktop build the room’s media culture. The music player and headphones are physically joined by a cable.
- **A carefully styled wardrobe.** The garment silhouettes, low-rise denim, bootcut hems, skinny scarf, pendant, distressed fabric, belt studs, and pocket stitching were individually developed from the outfit references. These are small 3D garments with original code-drawn graphics and textures.
- **Repeated colors with different patterns.** The round LEGO rug echoes the larger bedside rug in cream, rose, and teal, while using its own circular scalloped design. The blankets in the bedside drawer echo the bedding without all becoming the same object.

These details are part of the storytelling: the room should feel as though someone chose and lived with each thing.

## Featured experience: finish Mom’s childhood LEGO

A small round crochet rug lies below the window, beside the collection cabinet. On it sits an unfinished **Star Wars Millennium Falcon**, with exposed sections, loose bricks, and an open instruction booklet. Mom started it when she was young and never quite finished it. Now you can add the missing pieces.

Studded hull plates, twin front sections, a side cockpit, radar dish, rear vents, and exposed framing make the ship recognizable while showing where the build paused. Gray, cream, and dark-red pieces lie on the rug around it, ready for the next step.

This is the part of the website that people trying it so far have been especially enthusiastic about. That informal feedback has made the LEGO corner a central experience in the project. It brings the story and the interaction together: your own hand helps complete something left behind by Mom’s younger self.

### How to build

Click the LEGO in the room to open its live 3D workshop. The introduction explicitly invites you to **“Finish what Mom started.”** Two coordinated illustrations show the gestures from the user’s view of their right hand.

| Step | Gesture | Result |
| --- | --- | --- |
| 1 | Click **Enable camera gestures** and allow camera access | A mirrored preview and hand cursor appear |
| 2 | Move one hand toward a loose piece and **hold a fist briefly** | Pick up one brick near the cursor |
| 3 | **Open your hand and hold briefly** | Snap the brick onto its position on the ship |
| 4 | Repeat | Add the remaining pieces, at your own pace |

The corresponding instruction card highlights when a fist or open hand is recognized. Held pieces follow the hand cursor; placement gently aligns them with their prepared locations. Twelve loose pieces can be assembled. Holding a fist does not repeatedly collect extra bricks.

Mouse and touch are also supported: choose a numbered brick or click a loose piece, then choose **Fit this piece**. **Reset build** restores the loose pieces. When you close the workshop, your additions are visible on the actual model in the room for the rest of that page session.

### MediaPipe, privacy, and GitHub Pages

Gesture recognition uses **MediaPipe Gesture Recognizer** in the browser. The SDK, WebAssembly runtime, and trained model are hosted with the website on GitHub Pages. There is no separate backend, API key, or program for visitors to install.

Camera access starts only after the visitor enables it. Frames are processed on the device in a worker and are not recorded or uploaded. The model loads on demand, and inference uses resized frames at a limited rate to keep the room responsive. **Stop camera**, closing the workshop, leaving the page, or switching to the background releases the camera. Mouse and touch remain available if permission is declined.

See [the MediaPipe setup and operation guide](docs/MEDIAPIPE.md) for implementation details and test coverage. Real model inference has been checked with official fist and open-hand sample images; physical-camera results also depend on the visitor’s device, framing, and light.

## Everything you can explore

### The opening: a little handheld memory system

Three opening pages introduce the time, your role, and the invitation to explore. They sit inside a pastel retro handheld console with a rounded shell, inset screen, status light, D-pad, speaker slots, and raised navigation buttons.

All three pages share a lilac-and-pink galaxy scrapbook background with holographic hearts, stars, flowers, and a dolphin. Floating teddy-bear, lamp, book, LEGO, music-player, camera, headphone, and game-controller decorations connect the opening to the room. They bob, drift, and twinkle around readable text; reduced-motion preferences stop the decorative animation. Next and Back let visitors read at their own pace.

### Walking, sitting, and rearranging

Walk through the room, drag empty space to look around, click the floor to travel, or use the four corner-view buttons. A small room map and a controls panel are available. Clicking the room’s door opens a short reflection on this younger version of Mom.

Click the desk chair, bed, or transparent pink armchair to sit. The viewpoint moves into place and nearby objects remain usable. The armchair offers a short, gentle message about relaxing. The **Stand up** button and movement controls return you to a clear floor position.

Small props can be moved between appropriate surfaces, and movable furniture updates its collision footprint. Pictures slide along their walls. Individual shelf objects can be moved independently. The bed stays fixed; architectural pieces such as the window, door, and wall flower lamp remain attached. Rugs remain walkable, and open drawers extend the furniture’s collision area.

### Music: her afternoon mix

The bed’s pink music player and wired headphones open the same listening interface. They move and pack together as one set. Four supplied MP3 tracks play directly within the website:

| Song | Artist |
| --- | --- |
| Love Story | Taylor Swift |
| One Less Lonely Girl | Justin Bieber |
| Closer | The Chainsmokers ft. Halsey |
| Love Confession / 告白气球 | Jay Chou / 周杰伦 |

Choose a song, pause or resume it, adjust the headphone volume, or seek through its progress bar. Playback stays inside the room, with audio files served by the website. Closing the listening window stops playback; the selected song and volume are remembered during the page session. A separate ambient-sound switch offers a soft background atmosphere.

### The camera: one memory at a time

The desk camera opens a **Canon CCD-inspired playback interface** with a silver body, LCD, direction pad, file numbers, battery indicator, and memory-card menu.

Five supplied collage screenshots were separated into **24 individual images**. Picture-only crops remove social-app controls, black margins, collage seams, and overlaid captions, preserving each image’s proportions. Together they evoke the photos and visual culture Mom kept from the 2010s.

Browse with the camera’s left/right controls, keyboard arrows, or a horizontal swipe. Home and End go to the first and last photo; SET reveals captions, DISP. toggles screen information, and MENU opens the memory-card page. The album loads when first opened and remembers the current image while you explore.

### The desk: light, messages, and three drawers

The small pleated blush-and-cream desk lamp can be switched on and off. The iPhone 5-inspired phone has a round Home button, earpiece, side buttons, and a saved conversation about meeting at the newly opened mall. You read Mom’s old messages as a keepsake.

Each desk drawer slides out and presents its actual contents in a 3D inspection view:

| Drawer | Contents and interactions |
| --- | --- |
| Top: jewelry | A divided tray with a heart necklace, crystal stud earrings, pearl and chain bracelets, bangles, and gemstone rings; inspect the individual groups |
| Middle: making things | Washi tape, scissors, a notebook, and pencils, with close-up introductions |
| Bottom: neighborhood news | Three original fictional **Summer 2016** newspapers; open each to a readable page about her neighborhood |

One desk drawer opens at a time. Closing it slides the tray back; leaving its inspection window can keep the drawer open in the room. The drawer travel accounts for the viewer standing in front of it.

### The wardrobe: seven individually styled garments

Click the wardrobe’s two-panel fabric curtain to slide it open. Two rails hold seven stylized garments based on the supplied period outfit references:

| Garment | Details selected for its 2010s character |
| --- | --- |
| Yellow graphic baby tee | Fitted cropped shape and a dark scribble-style print |
| Charcoal band-style tee | Slim silhouette and an original white music-club graphic |
| Grey-and-cream striped top | Skinny scarf, wide neckline, and oval pendant |
| Black cropped jacket and ivory cami | Open front, short jacket shape, lapels, buttons, and layered top |
| Dark bootcut jeans | Low waistband, contrast seams, and a cream studded belt |
| Light-wash distressed jeans | Faded denim, narrow straight legs, and frayed patches |
| Stitched blue bootcut jeans | Soft fading, flared hems, double seams, and decorative pocket stitching |

Click any garment for a close-up of its actual model, an introduction, its cut and details, and a suggested pairing. A schoolbag, shoulder bag, and tote complete the lower-shelf collection, with a small teddy kept on the top shelf. The wardrobe is another way to meet Mom through what she liked to wear.

### The bed, bedside cabinet, and quiet corner

*Flipped* rests on the quilt, with an English-only cover showing a golden tree and two young characters. Clicking it opens a short synopsis about Juli, Bryce, growing up, and changing first impressions.

A teddy bear and long-eared plush bunny sit on the pink bedside cabinet. Its top drawer holds five tiny plush friends: a teddy, bunny, kitten, puppy, and duck. The bottom holds three folded blankets with quilt-circle, flower, and knitted patterns. Both drawers slide open, and their contents can be inspected. A flower-shaped wall lamp can also be switched on and off.

### Pop culture, collections, and the computer

The walls combine celebrity photos, magazine clippings, and Tumblr-inspired prints. Click a picture for a closer look; draggable prints remain on their wall. Shelves hold CDs, DVDs, dolls, frames, and small keepsakes that can be explored or rearranged.

The pink television can be switched on or off and displays the supplied talent-show stage image. The laptop opens a pastel desktop with four familiar game icons: **Temple Run, Jetpack Joyride, Fruit Ninja, and Subway Surfers**. Each opens an English introduction and a small memory of playing it. These are browsable game memories, not playable game recreations; the television is a still-image display.

### A growing city beyond the window

The desk’s opening flyer reveals **Sunny Plaza**, a fictional five-floor mall. Choose a floor and browse ten places, including a soda shop, bakery, camera store, stationery shop, record store, homewares shop, cinema, arcade, roof garden, and terrace. Each has its own description and opening-weekend details.

The folded city map lets you explore four transit lines and switch between **In 2016** and **A year later**, when new extensions connect more places. Along with the saved phone conversation and neighborhood newspapers, these objects give the room a wider world: new meeting places, public spaces, and small future plans make the sense of optimism tangible.

### Packing a little schoolbag

The schoolbag can be opened and closed. Put in or take out the player-and-headphones set, mall flyer, folded map, phone, and camera. Packed objects disappear from their original places and appear with the bag’s contents. Packing is optional and has no completion requirement.

## Controls and session behavior

| Input | Action |
| --- | --- |
| W / A / S / D | Walk forward, left, back, and right |
| Arrow keys | Walk or turn |
| Drag empty space | Look around |
| Click the floor / mouse wheel | Travel through the room |
| Click an object | Sit, switch it, open it, or explore its contents |
| Drag a movable object | Rearrange a prop, picture, or furnishing |
| Corner-view buttons | Move to the room, bedside, collection, or desk |
| My room / help controls | Open the room map or controls |
| Stand up | Leave the current seat |
| Escape | Close a detail window; otherwise stand up or stop movement |
| LEGO fist → open hand | Pick up a loose brick → attach it to the ship |

The interface supports keyboard focus, responsive inspection windows, touch controls, and reduced motion. Current checks include 320px and 390px layouts. The room uses WebGL; camera gestures need HTTPS or localhost and camera permission.

Changes belong to the current page session. Refreshing restores the room, restarts the introduction, and resets the LEGO build and object arrangement. There is no account or server-side save system.

## Built for the browser and GitHub Pages

The project uses **JavaScript, HTML/CSS, Three.js, MediaPipe Tasks Vision, and native browser audio**. The 3D furniture and many small objects are assembled from geometry in code. Fabric, wood, graphics, and decorative surfaces use procedural canvas textures alongside curated reference images and supplied media. The reference-based generated background and book-cover work are documented in the [asset notes](docs/asset-notes.md).

The website is a static build hosted on **GitHub Pages**. Three.js, fonts, photos, audio, and the optional MediaPipe runtime/model are served with the site. MediaPipe runs entirely in the visitor’s browser. GitHub Actions installs dependencies, runs unit checks, builds the site, and publishes changes to `main` through [.github/workflows/pages.yml](.github/workflows/pages.yml).

### Run locally

Use Node.js 22 or later:

```sh
npm ci
npm run dev
```

Open the printed localhost URL. Source changes reload the preview automatically. For a production build:

```sh
npm run build
npm run preview
```

### Validation

```sh
npm test
npm run build
npm run test:browser
npm run test:wardrobe
npm run test:games
npm run test:seating
npm run test:camera
npm run test:desk
npm run test:gestures
npm run test:finish
npm run test:cozy
npm run test:music
```

Browser checks use an installed Chromium browser; set `CHROME_PATH` when needed. The checks cover walking and collision, dragging, story navigation, seating, garment previews, camera navigation, audio playback, drawers, narrow-screen layouts, and reload behavior. Gesture checks use the real worker, WASM runtime, and pretrained model with official hand-image test streams; they also check gesture guidance, repeated gestures, permission refusal, late permission responses, and camera shutdown. These automated checks complement hands-on testing with visitors. Temporary screenshots go to the ignored `artifacts/` directory.

### Source guide

| Files | Responsibility |
| --- | --- |
| `src/main.js`, `src/navigation.js`, `src/object-drag.js` | Rendering, object routing, child viewpoint, movement, seating, collision, and rearranging |
| `src/room.js`, `src/props.js`, `src/textures.js`, `src/quilt.js` | Bedroom geometry, small props, surfaces, textiles, and draped bedding |
| `src/onboarding.js`, `src/story.css` | Three-page handheld opening and floating decorations |
| `src/lego-corner.js`, `src/lego-workshop.js`, `src/lego-workshop.css` | Millennium Falcon, loose pieces, workshop, and illustrated instructions |
| `src/hand-tracking.js`, `src/hand-tracking.worker.js`, `src/gesture-state.js` | Camera lifecycle, local MediaPipe inference, and stable gesture transitions |
| `src/exploration.js`, `src/memories.js`, `src/plaza.js` | Object memories, bag, mall, and transit map |
| `src/music.js`, `src/music.css`, `src/phone.js` | Audio playback and iPhone-style messages |
| `src/camera-album.js`, `src/camera.css` | Individual photo crops and CCD-style playback |
| `src/wardrobe.js`, `src/clothes.js` | Curtain, bags, garment models, textures, and introductions |
| `src/desk-details.js`, `src/bedside.js`, `src/wall-decor.js` | Drawers, lamps, jewelry, plush toys, blankets, lights, and wall pictures |
| `src/games.js`, `src/games.css` | Computer desktop and game-memory windows |
| `scripts/build.mjs`, `scripts/dev.mjs`, `scripts/qa-*.mjs`, `tests/` | Static build, local preview, browser checks, and unit checks |

More information: [MediaPipe guide](docs/MEDIAPIPE.md) · [Room layout](docs/ROOM.md) · [Asset and reference notes](docs/asset-notes.md).
