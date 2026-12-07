# Saturday, 2 p.m.

You are a kid stepping into your mom’s childhood bedroom. Her music, posters, old messages and little treasures are yours to explore, with no checklist, hints, timer, or required order.

[Explore the room](https://aurora-hub122.github.io/Saturday-2pm-2010/)

## The experience

The opening is a pastel retro handheld console: a rounded blush/lilac shell, inset screen, small status light, D-pad, speaker slots and raised navigation controls. All three pages share a soft galaxy scrapbook background adapted from the user's reference, with holographic hearts, stars and a small dolphin around the edges. Floating stickers and the status light respect reduced-motion preferences. “Saturday”, “at 2 p.m.” and “in 2016” keep the same type size. The three-page story still advances only when the user clicks Next.

Inside the room, the camera sits at 1.12 scene units for a kid’s eye view. Pale pink walls, a khaki bed, Barbie-pink cabinetry, warm wood flooring and a crochet rug preserve the room’s visual direction. The four compact corner-view buttons sit on the right; larger WASD keys stay visible at the lower left. The interface uses only the pixel font DotGothic16 and the homepage title font Berkshire Swash. Both fonts and their licenses are hosted locally.

There are no object glows, hover hints, guide buttons, progress counters or to-do lists. Clicking objects opens their memories or controls. Music, headphones, mall floors, city lines, old messages, photos and packing are independent, optional interactions. The schoolbag accepts any of its keepsakes immediately, and you can take them out or close and reopen it. Mom’s phone shows a saved conversation rather than asking the child to reply to a friend.

Bedside prints now use the larger supplied Justin Bieber and Selena Gomez photographs in place of tiny crops from the room screenshot. Prints fit their original image aspect ratios, and oblique views use the renderer’s supported anisotropic filtering. Clicking a bedside print opens the specific image that was touched.

A softly glowing rainbow string-light loop follows the upper edges of all four walls. Colorful magazine-style English letters sit near the door and flower lamp. Justin Bieber and Selena Gomez clippings alternate across the wall opposite the window, with smaller photos and Tumblr-style prints continuing around the other walls. Only the picture regions of the supplied screenshots are used; phone controls and black margins are excluded. Each new photo can be clicked for a closer look or dragged along its wall.

Click the desk chair to sit at the computer, the bed to sit on the quilt, or the transparent pink armchair to sit back and relax. The armchair shows a short, gentle message instead of an object window. The camera moves to the seat and looks toward the nearby objects; the chair no longer spins. Objects remain clickable while seated. Stand up with the small button, WASD, Escape (after closing any open object window), a floor click, scrolling, or a corner-view button. Standing returns to a clear spot on the floor, even if furniture has been rearranged. Reduced-motion preferences skip the seating animation. The quilt is one continuous surface over the mattress and its rounded edges, so the print continues naturally down the sides and foot.

The desk has a small blush-and-cream pleated lamp in place of the plant. Click it to turn its warm light on or off; it can also be moved like a small prop. Mom’s phone has a white-and-silver iPhone 5-inspired body with a small screen, earpiece, side buttons and round Home button. Its saved conversation appears inside the matching phone frame.

Click a desk drawer to slide it out and inspect the actual 3D tray from above. Only one drawer opens at a time. The top drawer has a divided jewelry tray with a heart necklace, crystal studs, pearl and chain bracelets, bangles and gemstone rings. The middle drawer holds washi tape, scissors, a notebook and pencils. The bottom drawer contains three original fictional neighborhood newspapers marked Summer 2016; each opens to a readable page. Every contents group can also be inspected individually. Close drawer returns the tray to the cabinet; Escape leaves it open in the room. Open drawers extend the furniture collision, and travel is limited if the viewer is standing directly in front. The lamp and drawers reset on refresh.

A teddy bear and a long-eared plush bunny sit on the pink bedside cabinet. Its two drawers slide open independently: the top holds five tiny plush friends, and the bottom holds three folded blankets with quilt, flower and knitted patterns. Each can be inspected; open trays extend the walking collision. The booklet on the quilt is now *Flipped*, with an English-only golden-tree cover and a short original synopsis. See [asset notes](docs/asset-notes.md) for the supplied reference and cover production details.

The bed’s pink music player and headphones are joined by a cable and move or pack as one set. Clicking either opens the same four songs: Love Story (Taylor Swift), One Less Lonely Girl (Justin Bieber), Closer (The Chainsmokers ft. Halsey), and Love Confession (Jay Chou). The user-supplied MP3 files live in `public/audio/` and are copied into the static site. A native HTML audio element plays the chosen song directly, with pause/resume, headphone volume and a seekable progress bar. There is no video frame, advertising integration, external music service or third-party request. Audio loads only after selecting a song. Closing the object window stops and releases playback; reopening keeps the selected song and volume. An unavailable file or browser playback block has an inline retry/play action.

A small round crochet rug sits in the open space below the window, beside the collection cabinet. Cream, rose and teal yarn colors echo the bedside rug, with concentric scalloped rings and small floral rosettes. On it is a stylized, unfinished Star Wars LEGO Millennium Falcon: studded hull plates, twin mandibles, side cockpit, radar dish, rear vents, exposed framing, twelve loose bricks and an instruction booklet. Click the build to open a live 3D workshop. Select a loose brick and fit it to the ship, or enable camera gestures: hold a fist to pick up the piece nearest the hand cursor, then open the palm to snap it into its position. Twelve pieces can be assembled and reset; assembled pieces remain on the room model. Camera frames are processed locally in a worker. Stop, close, page hide or permission errors release the camera; a late permission response is also stopped. Mouse and touch remain available without a camera. The rug is walkable; the ship has its own small collision footprint.

## Controls

| Input | Action |
| --- | --- |
| W / A / S / D | Walk forward, left, back and right |
| Arrow keys | Walk or turn |
| Drag empty space | Look around |
| Click an object | Explore its contents or controls |
| Drag an object | Move a prop or movable furnishing |
| Click the floor / mouse wheel | Walk around the room |
| Four small buttons on the right | Visit a room corner |
| Escape | Close an object window or stop walking |

Small objects can move between the bed, desk and floor. Movable furniture updates its walking collision and cannot be placed over the viewer or other furniture. The bed stays fixed. Wall artwork stays on its wall. The window, door and wall-mounted flower lamp stay attached and retain their click actions. Click the window to raise or lower its blinds, including when the window is fully open. Dolls, CD cases, frames and other small cabinet objects can be selected and moved independently of their cabinets. The wardrobe has a sliding two-panel fabric curtain. Click its fabric to open or close it. Inside, two rails hold seven stylized garments inspired by the supplied 2010s outfit references. The upper rail has a yellow graphic baby tee, charcoal band-style tee, grey striped top with a skinny scarf and pendant, and an open black cropped jacket over an ivory cami. Below hang dark bootcut jeans with a cream studded belt, light-wash distressed jeans, and faded blue bootcut jeans with decorative pocket stitching. A schoolbag, shoulder bag and tote remain on the lower shelf. Each item opens a close-up rendered from its actual 3D model. Every garment also has a short English introduction with its cut, details and a suggested pairing. The clothes use original graphics and fabric textures drawn in code, rather than photographs of people. The pink TV displays the supplied AGT stage screenshot and can be switched on or off.

The little camera opens a Canon CCD-inspired playback interface with a silver body, LCD, direction pad, file numbers, battery indicator and memory-card menu. The five supplied screenshots are split into 24 individual photographs. Crop windows exclude social-app controls, collage seams and overlaid captions; every image keeps its own aspect ratio. Browse one photo at a time with the left/right buttons, arrow keys or a horizontal swipe. Home/End go to the first/last image. SET shows the caption, DISP. toggles screen information, and MENU opens the memory-card page. The current image is remembered while exploring, and refreshing starts again at the first photo. Camera assets load only when the camera is first opened. The former toolbar camera and room-photo capture have been removed. The laptop displays a pastel computer desktop with four illustrated icons: Temple Run, Jetpack Joyride, Fruit Ninja and Subway Surfers. Click the laptop, then any icon to open an English introduction. Close the introduction or use Back to desktop to browse the other games. These are memories of the games, rather than playable copies. The game introductions do not load an external service.

All changes live only in the current page. Refreshing restores the room and restarts the storybook. MediaPipe gesture recognition is optional and loads only after the user enables the LEGO camera controls. See [the setup and operation guide](docs/MEDIAPIPE.md).

## Run locally

Install Node.js 22 or later, then run:

~~~sh
npm install
npm run dev
~~~

Open the printed local URL. Source changes reload the preview automatically.

## Validation

~~~sh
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
~~~

Browser checks use an installed Chromium browser. Set CHROME_PATH if necessary. Checks cover story paging and back navigation, keyboard focus, kid height, the absence of hints and tasks, optional object interactions, real prop dragging, photography, walking, fresh reloads and 320px / 390px mobile controls. Unit checks cover walking collision, furniture collision updates and stable dragging above a child’s eye line. Additional checks cover the curtain, individual shelf and wardrobe objects, seven unique garment previews with cut/details/pairing introductions and 320/390px clothing windows, all four game introductions, keyboard return to the desktop, new wall-photo dragging, and narrow-screen game windows. Seating checks exercise chair and bed viewpoints, all desk props, music and headphones from the bed, fixed-bed dragging, standing and safe floor return, narrow-screen controls, and the smooth camera transition. Camera checks cover all 24 unique image crops, cyclic previous/next navigation, keyboard controls, screen information, menu return, swipe, narrow layouts and refresh reset. Desk checks cover the lamp switch, iPhone-style message frame, all three drawers and 13 contents groups, open/close visibility, narrow-screen inspection panels and refresh reset. Temporary screenshots are written to the ignored artifacts directory.

GitHub Pages builds and publishes changes to main through the repository’s Actions workflow.

## Main files

- src/main.js: room input, rendering, low camera, movement and object routing.
- src/onboarding.js: the three-page introduction.
- src/exploration.js: independent object memories and controls.
- src/object-drag.js: prop and furniture movement with surface placement and collision updates.
- src/memories.js: music, mall places, objects and fresh in-memory state.
- src/camera-album.js and src/camera.css: individual memory-photo crops and CCD-style playback.
- src/games.js and src/games.css: the computer desktop and four game introductions.
- src/wall-decor.js: perimeter string lights, magazine lettering and movable wall prints.
- src/desk-details.js: the switchable desk lamp, sliding drawers, jewelry, craft supplies and fictional newspapers.
- src/phone.js: the iPhone 5-inspired model and saved-message frame.
- src/wardrobe.js: curtain animation, garment rails, bags and keepsakes.
- src/clothes.js: seven reference-inspired garment models, original fabric/print textures and introductions.
- src/room.js and src/props.js: the bedroom and its physical objects.
- src/navigation.js: walking bounds and furniture collision.
- src/plaza.js: mall floor plans and city transit lines.
- src/story.css and src/exploration.css: the opening, typography and room controls.
