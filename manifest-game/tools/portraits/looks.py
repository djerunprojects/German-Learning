Q="masterpiece, high score, great score, absurdres"
NEG="lowres, bad anatomy, bad hands, text, error, missing finger, extra digits, fewer digits, cropped, worst quality, low quality, low score, bad score, average score, signature, watermark, username, blurry, sketch, watercolor \\(medium\\), traditional media, muted color, realistic, 3d, logo, brand name, child, loli, nsfw, suggestive, cleavage, midriff, large breasts, tight clothes, muscular, old, wrinkles, thick eyebrows, harsh shadow on face, chibi, multiple girls, extra arms"
A="1girl, solo, young adult woman, {}, safe, portrait, head and shoulders, face focus, "
ST="game cg, splash art, anime coloring, clean lineart, vivid colors, intricate details, detailed shiny hair, beautiful detailed eyes, sparkling eyes, long eyelashes, soft face lighting, rim light, glowing particles, depth of field, key visual, official art, year 2025, "
L={
'zoktay':("very long straight hair, black hair, blue streaked hair, two-tone hair, parted hair, forehead, grey eyes, black fur coat, fur-trimmed jacket, high collar, zipped jacket, black turtleneck, silver chain necklace, pale skin, nude pink lips, confident, cool expression, slight smile, looking at viewer, hair blowing in wind",
 "blue lightning, electricity, storm, night, dark blue background, thunder, glowing blue aura"),
'sueda':("very long hair, light brown hair, wavy hair, white fur hat, fluffy hat, brown eyes, winged eyeliner, full lips, glossy lips, pink lips, brown mesh turtleneck, long sleeves, denim vest, silver heart necklace, chain necklace, hoop earrings, soft pink eyeshadow, head tilt, light smile, looking at viewer, hair blowing in wind",
 "green neon lights, sound waves, glowing green rings, equalizer, concert stage, dark green background, bokeh"),
'mina':("very long hair, red hair, orange hair, wavy hair, big hair, parted hair, green eyes, large hoop earrings, navy blue football jersey, sports jersey, number 17, yellow trim, short sleeves, nude pink lips, bronze eyeshadow, one hand in own hair, confident smirk, looking at viewer, hair blowing in wind",
 "golden stars, spotlight, stage lights, confetti, golden sparkles, warm orange background, bokeh"),
'esin':("long hair, blonde hair, wavy hair, white fur hat, fluffy hat, blue eyes, light freckles, light blush, black sports jersey, red trim, v-neck, black long sleeves under shirt, bead necklace, black fingerless gloves, hands on headwear, arms up, happy, cheerful smile, closed mouth, pink lips, looking at viewer, hair blowing in wind",
 "snow, snowflakes, purple aurora, night sky, ice crystals, purple background"),
'hilal':("long hair, dark brown hair, black hair, messy wavy hair, blunt bangs, tan, green eyes, winged eyeliner, blush, glossy lips, navy blue track jacket, high collar, zipped, white piping, crescent moon necklace, arm up, hand on own head, calm mysterious expression, nude pink lips, looking at viewer, hair blowing in wind",
 "huge full moon, moonlight, night sky, starry sky, clouds, silver glow, dark blue background"),
'lidya':("very long hair, pale pink hair, platinum blonde hair, straight hair, pink knit beanie, crochet hat, silver spikes, star hair ornament, brown eyes, purple eyeshadow, nose ring, blush, lavender knit sweater, colorful knit, layered silver necklaces, v, hand up, grin, playful, looking at viewer, hair blowing in wind",
 "pink flames, magenta fire, glowing embers, floating hearts, pink neon, dark magenta background"),
}
def prompt(k,extra='',bg=True): a,b=L[k]; return A.format(k if 0 else 'original')+a+", "+(b+", " if bg else '')+extra+ST+Q
