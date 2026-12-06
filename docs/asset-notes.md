# Cozy bedside update / 0.17.0

## Flipped cover

Asset: `public/references/flipped-cover.png` (1024 × 1536 PNG).

Source: the user's attached photograph `ec1bd8d1b590eeffb41a21f4b121b2e0.jpg`. Edited with the built-in image generation tool in reference-image edit mode, then visually reviewed. The output is a flat English-only texture, not a photograph of the book or an official English-edition cover. The room uses it on the physical book and in its introduction.

Exact edit prompt:

> Edit the supplied photo of the Flipped book cover into a clean flat rectangular front-cover texture for a 3D book in a pastel nostalgic bedroom website. Reference is the attached Chinese edition photographed at an angle. Preserve the recognizable artwork closely: painterly golden ochre autumn leaves, large brown twisting tree trunk on the right, substantial branch across the middle, two small young characters sitting together on the branch, cream pale sky, soft lavender at the top. Rectify perspective into a straight-on flat vertical book cover with 2:3 aspect ratio, filling the entire image edge to edge. Remove ALL Chinese text, promotional belly band, other Chinese blurb, surrounding table, pen, phone screenshot UI and black margins. The only text on the cover should be the large English title 'FLIPPED' in pale cream across the lower-middle tree artwork and a small tasteful English author name 'WENDELIN VAN DRAANEN' along the bottom. Preserve the original warm painterly composition and book-cover feel; no added objects, no 3D mockup, no extra lettering, no Chinese characters. Deliver a full flat cover image ready as a texture.

The short synopsis is an original paraphrase, checked against the [publisher's description](https://www.penguinrandomhouse.com/books/182580/flipped-by-wendelin-van-draanen/). No book pages or passages are reproduced.

## Music

The existing four song IDs are retained. Official videos play in a visible, in-page [YouTube IFrame Player](https://developers.google.com/youtube/iframe_api_reference). Volume uses the player's `setVolume`; no audio recording is downloaded or bundled. The player loads only after a song is chosen, remains at least 200 × 200 pixels, and is destroyed when the details close. A provider error or browser autoplay block is explained in the panel. The top-right room-photo capture is removed; the physical desk camera and its memory album remain.

## Models

Bedside cabinet, sliding trays, teddy bear, bunny, five tiny plush toys, three folded patterned blankets, book pages and connected music cable are native Three.js geometry, using the room's existing palette and bedding textures. Drawer contents are fixed inside their trays; the two toys on the cabinet can be moved separately.
