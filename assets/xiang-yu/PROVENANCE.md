# Visual assets: Xiang Yu study

These original assets were generated on 2026-11-06 with the built-in image
generation tool for this project. The prompts below are the text submitted to
the tool. The images are separate from the MIT license for repository code;
the project owner has not declared a general reuse license for them. Determine
their rights and terms separately before redistribution.

The full-song v001 assets, reference inputs and exact combined prompt texts are
recorded in [`full-asset-prompts-v001.json`](full-asset-prompts-v001.json):
each submitted prompt is the file's `common` string followed by that asset's
`scene` string.

The motion-cut background plates and sprite atlases are documented in
[`motion-asset-prompts-v002.json`](motion-asset-prompts-v002.json) and
[`motion-detail-prompts-v002.json`](motion-detail-prompts-v002.json). Each
entry records the prompt, references and requested transparency.

The v003 alternate views, animation plates and coherent keyframe sheets are
recorded in [`motion-asset-prompts-v003.json`](motion-asset-prompts-v003.json),
including the exact prompts, reference images and requested transparency.

The v005 moonlit mounted-departure still was selected by the user. Its two
image-generation steps, input roles, prompts and output hashes are recorded in
[`motion-asset-prompts-v005.json`](motion-asset-prompts-v005.json). The user also
approved the locally composited hands action; its image prompt, scoped approval,
interpolation and silent clip hash are recorded in
[`spring-hands-motion-prompts-v005.json`](spring-hands-motion-prompts-v005.json).
Other v005 keyframe experiments remain local candidates and are not used.

The v006 shelter revision was selected after correcting the canopy coverage.
Its reference, prompts, selected image, approval and rain mask are recorded in
[`motion-asset-prompts-v006.json`](motion-asset-prompts-v006.json).

The v010 umbrella images were generated as candidates with the built-in image
tool on 2026-11-11. Their reference images and exact prompts are recorded in
[`motion-asset-prompts-v010.json`](motion-asset-prompts-v010.json), and their
digests and matching rain masks are recorded in the v010 edit manifest.

The v011 umbrella-rim corrections were created with the built-in image tool
from the v010 frames and retained in the later user-approved v017 edit. The
exact prompts and inputs are recorded in
[`motion-asset-prompts-v011.json`](motion-asset-prompts-v011.json).

## `camp-v001.png`

> Use case: illustration-story. Asset type: a shared 16:9 background plate for an original narrative pixel-art music-video prototype, to be animated with code. Primary request: create an evocative, restrained ancient Chinese riverside military encampment interior at the final night before parting. View across an empty tent toward the misty river and distant mountains, one subdued oil lamp, weathered tent drapery and an understated battle standard. There must be no people; foreground characters will be separately composited. Style: cinematic Chinese xieyi mood expressed through convincing 16-bit pixel art, deliberate visible rectangular pixel clusters, crisp edges, restrained detail, not a vector illustration or photograph. Palette: deep ink navy and slate, dusty crimson accents, warm muted amber lamp light. Framing: wide 16:9, readable space for two full-body figures in the lower middle, darker calm lower fifth for captions added later. Emotional tone: solemn, intimate, poignant, not horror. No violence, no watermark, no calligraphy, no text, no logos, no UI.

## `characters-v001.png`

> Use case: illustration-story. Asset type: transparent pixel-art character sprite sheet for an original music-video prototype. Create exactly two original full-body ancient Chinese figures inspired by the tragic story of Xiang Yu and Yu Ji: one warrior with dark blue-bronze armor and a muted red sash, one woman with an understated deep-red Han-style robe and dark hair. Historical drama, humane and dignified, slightly stylized realistic proportions, not chibi. Arrange as an exact clean sprite atlas: 4 equal columns by 2 equal rows; the four male warrior poses in the top row and the four female poses in the bottom row, each figure fully contained and centered in its cell, same approximate scale and ground line, ample transparent gap between cells. Pose columns: quietly standing, side profile toward the other person, head gently lowered, back turned. Style: coherent 16-bit pixel art with visible crisp pixel edges and a restricted palette of ink navy, slate, dusty crimson and warm parchment. Isolated sprites only: genuinely transparent background and transparent gaps, no borders, no ground, no text, no numbers, no watermark, no UI.

## `river-v001.png`

Reference input: `camp-v001.png`.

> Use case: illustration-story. Input image 1 is a style and palette reference only. Asset type: a second original 16:9 background plate for the same historical Chinese pixel-art music video. Create a solemn, wide riverbank just beyond the military tent at blue hour: gentle dark river, a distant mountain silhouette and low drifting mist, a narrow path and sparse reeds in the foreground, distant small banners. Leave a broad clear foreground where two separate full-body characters can be placed; no people. Match the reference image's exact visual family: crisp visible 16-bit pixel clusters, ink navy and slate, subdued crimson, restrained warm amber light, painterly xieyi atmosphere, cinematic framing. Keep the lower fifth calm and dark for later captions. No text, calligraphy, watermark, logos, violence or interface.

## `farewell-v001.png`

Reference inputs: `camp-v001.png`, then `characters-v001.png`.

> Use case: illustration-story. Inputs: image 1 is the environment, palette and pixel-art style reference; image 2 is the exact character design reference. Asset type: an original 16:9 cinematic close-up keyframe for the same historical Chinese pixel-art music-video. Show the warrior in the same dark blue-bronze armor and muted red sash and the woman in the same deep-red robe, waist-up, facing one another inside the lamplit riverside tent. In the center, their hands gently hold opposite ends of a single folded crimson ribbon as a restrained farewell gesture; their expressions are sorrowful and dignified, eyes lowered, with believable hands. Match their hair, clothing, age and overall features to image 2. Match the ink-navy, slate, dusty crimson and warm amber palette and crisp deliberate 16-bit pixel clusters of image 1. Medium close framing, soft lamplight, cinematic composition, calm dark lower fifth for captions to be added separately. No other characters, no text, no calligraphy, no logos, no watermark, no violence.

## `warrior-close-v002.png`

Reference inputs: `farewell-v001.png`, then `characters-v001.png`.

> Use case: illustration-story. Inputs: image 1 is the same original pixel-art music-video's character design, palette and riverside tent; image 2 is the full-body costume and hairstyle reference. Generate a NEW original cinematic 16:9 close shot for the same story, not a sprite sheet. Xiang Yu, the SAME young adult warrior with tied black hair, dark blue-bronze armor and muted red sash, is seen chest-up in three-quarter profile at the left of frame, looking tenderly but resolutely toward Yu Ji off-screen to the right. His hand rests gently on the hilt of a sheathed sword, never threatening; an oil lamp glows behind him and dark drapery frames a glimpse of the river. Match image 1's exact character identity, 16-bit pixel clusters, soft ink-navy shadows, dusty crimson and amber lamplight. He should look dignified and vulnerable, not angry. Rich cinematic composition with dark quiet lower fifth for later subtitles. No other people, no text, no logos, no watermark, no gore or violence.

## `ribbon-v002.png`

Reference inputs: `farewell-v001.png`, then `characters-v001.png`.

> Use case: illustration-story. Inputs: image 1 is the exact visual and costume reference for the same original pixel-art music video; image 2 supplies full character details. Generate a NEW 16:9 cinematic insert: a close-up of two believable hands parting over a single folded crimson ribbon, the warrior's hand emerging from the SAME dark blue-bronze armor sleeve on the left and Yu Ji's hand from the SAME deep-red robe on the right. The warrior is just beginning to let go while Yu Ji still holds the cloth; the fabric hangs naturally in a shallow arc. Frame hands and cloth large and clear, with a softly indicated lamplit tent, no faces. Match image 1's crisp painterly 16-bit pixel art, subtle ink-navy, dusty crimson and muted amber palette, historical Chinese atmosphere. Quiet lower fifth for subtitles. No lettering, no logos, no watermark, no weapons, no violence.

## `yuji-close-v002.png`

Reference inputs: `farewell-v001.png`, then `characters-v001.png`.

> Use case: illustration-story. Inputs: image 1 is the original pixel-art music-video character and style reference, image 2 is the full-body costume reference. Generate a NEW cinematic 16:9 close-up shot of the SAME Yu Ji from image 1 in the dark riverside tent, chest-up, placed on the right of frame and turned toward the empty left, watching Xiang Yu depart off-screen. She wears the SAME deep-red robe, hairstyle and small warm-gold hair ornaments; she gently holds a folded crimson ribbon near her chest. Her expression is dignified and sorrowful, eyes moist but subtle, no exaggerated crying. Dark blue river and a soft amber lamp provide context. Match the reference's original face, deliberate 16-bit pixel clusters, ink-navy/slate palette and restrained historical Chinese cinematic mood. Keep the lower fifth dark and quiet for subtitles. No other characters, no text, logos, watermark, violence or gore.

## `departure-v002.png`

Reference inputs: `river-v001.png`, then `farewell-v001.png`.

> Use case: illustration-story. Input image 1 is the same original music video's riverbank environment and visual style. Input image 2 is the exact original character design reference. Generate a NEW original wide cinematic 16:9 story frame of the parting at that moonlit riverbank: Xiang Yu, the SAME dark-haired warrior in dark blue-bronze armor and muted crimson sash, is seen from behind walking away along the path toward a misty distant camp at the far left. Yu Ji, the SAME woman in a deep-red robe with dark hair, stays near the river on the right, watching him in quiet sorrow and holding a narrow crimson ribbon. Their physical separation should be unmistakable; both figures are integrated into the environment with coherent scale, feet on the path, and no duplicate people. Match image 1's visible crisp 16-bit pixel clusters, ink-navy and slate blue, dusty crimson, muted amber accents and dignified cinematic mood. Keep the lower fifth dark and calm for later subtitles. No text, logo, watermark, violence or gore.
