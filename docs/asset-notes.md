# Cozy bedside update / 0.17.0

## Flipped cover

Asset: `public/references/flipped-cover.png` (1024 × 1536 PNG).

Source: the user's attached photograph `ec1bd8d1b590eeffb41a21f4b121b2e0.jpg`. Edited with the built-in image generation tool in reference-image edit mode, then visually reviewed. The output is a flat English-only texture, not a photograph of the book or an official English-edition cover. The room uses it on the physical book and in its introduction.

Exact edit prompt:

> Edit the supplied photo of the Flipped book cover into a clean flat rectangular front-cover texture for a 3D book in a pastel nostalgic bedroom website. Reference is the attached Chinese edition photographed at an angle. Preserve the recognizable artwork closely: painterly golden ochre autumn leaves, large brown twisting tree trunk on the right, substantial branch across the middle, two small young characters sitting together on the branch, cream pale sky, soft lavender at the top. Rectify perspective into a straight-on flat vertical book cover with 2:3 aspect ratio, filling the entire image edge to edge. Remove ALL Chinese text, promotional belly band, other Chinese blurb, surrounding table, pen, phone screenshot UI and black margins. The only text on the cover should be the large English title 'FLIPPED' in pale cream across the lower-middle tree artwork and a small tasteful English author name 'WENDELIN VAN DRAANEN' along the bottom. Preserve the original warm painterly composition and book-cover feel; no added objects, no 3D mockup, no extra lettering, no Chinese characters. Deliver a full flat cover image ready as a texture.

The short synopsis is an original paraphrase, checked against the [publisher's description](https://www.penguinrandomhouse.com/books/182580/flipped-by-wendelin-van-draanen/). No book pages or passages are reproduced.

## Music

Updated in 0.18.0: the four MP3 files supplied by the user are served from `public/audio/` using native HTML audio. Original file bytes are preserved; only repository filenames are simplified. The same tracks and controls are available through both the headphones and the music player. Native volume, pause/resume and seek controls replace the YouTube player entirely. No external player, video, advert or music API is loaded. Playback stops and its audio element is removed when the details close. Files are fetched only after a song is chosen.

| Supplied file | Repository asset |
| --- | --- |
| Taylor Swift - Love Story.mp3 | public/audio/love-story.mp3 |
| Justin Bieber - One Less Lonely Girl.mp3 | public/audio/one-less-lonely-girl.mp3 |
| The Chainsmokers - Closer (Lyric) ft. Halsey - ChainsmokersVEVO.mp3 | public/audio/closer.mp3 |
| 告白气球+-+周杰伦.mp3 | public/audio/love-confession.mp3 |

The user explicitly requested uploading these files to GitHub and using them in the website. The top-right room-photo capture remains removed; the physical desk camera and its memory album remain.

## Models

Bedside cabinet, sliding trays, teddy bear, bunny, five tiny plush toys, three folded patterned blankets, book pages and connected music cable are native Three.js geometry, using the room's existing palette and bedding textures. Drawer contents are fixed inside their trays; the two toys on the cabinet can be moved separately.


## Homepage, prints and window build / 0.19.0

The cover fills its navigation footer, and its three title lines share the same type size. The plum/gold Next control keeps its contrast on desktop and mobile.

Bedside prints use the previously supplied higher-resolution pop photographs, cropped to picture-only regions up to 1024 pixels wide. Their 3D paper dimensions fit the image aspect ratio instead of stretching images across arbitrary rectangles. The new circular rug and LEGO scene are drawn directly in canvas and Three.js geometry; no generated bitmap, third-party 3D model, or new network asset is used. The user's Millennium Falcon photograph guides the recognizable shape and unfinished construction. The round rug is centered at (0.72, 0, -2.12), below the window and in front of the collection cabinet.


## Handheld scrapbook screen / 0.20.0

Asset: `public/illustrations/galaxy-scrapbook.png`. Reference: the supplied `e33522be557337839b2b6e63d8b4ae84.jpg`. Created with the built-in image tool in reference-image edit mode; the selected output is saved in the project and visually reviewed. All three console pages use this background. The hardware frame, D-pad, navigation, status light and existing music/game stickers are native HTML, CSS and SVG.

Exact prompt:

> Transform this reference collage into a clean landscape background texture for the screen of a pastel retro handheld game console on a nostalgic 2010s bedroom website. Preserve the soft cloudy lilac, dusty pink and muted blue galaxy paper, tiny grain, faint glitter, iridescent hearts and little star motifs of the reference. Remove all black phone margins, photographs of people, products, logos, crosses, labels, words and numbers. Recompose as a horizontal 3:2 landscape background filling edge to edge. Keep the central 65 percent quiet, pale and uncluttered for readable overlaid website headings. Along the outer edges only, scatter a restrained scrapbook arrangement of a small holographic dolphin, glitter stars, pearly hearts, little pink flower stickers and tiny mint/lavender sparkles. Soft handmade cut-paper scrapbook texture, gently aged early-2010s Tumblr mood, warm cream highlights, harmonized with blush pink cabinetry and teal crochet textiles. No text whatsoever, no interface controls, no console frame, no border, no watermark. This must be a usable full-bleed raster background, not a mockup.
