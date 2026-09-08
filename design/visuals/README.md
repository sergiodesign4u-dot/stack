# Own visuals

The product's own images: one colour treatment, one light, one surface. Generated, not stocked, so
the style is reproducible - a new banner six months from now has to sit next to these without
looking borrowed.

**One file in here is neither** (`coach-session-shot.png`, 12.17): it is a CAPTURE of a screen of
this product, taken with `tools/crop.mjs`. The recipe below does not apply to it and cannot - there
is no light to match, because there is no scene. What applies instead is a rule of its own: **a
capture is true on the day it is taken and goes stale silently.** It carries its command in the
register so the next person can re-take it rather than retouch it, and the row names the screen it
came from so a change to that screen is a change to this file.

- **Version:** v1.0 (2026-08-04)
- **Shown on:** the screens themselves; the register below is the source of truth for how a new one
  is made.
- **Split from `design/concept/assets/` on 2026-08-04.** The two folders answer different questions.
  `design/concept/assets/` = **how the language was found** (brand plates, logo files, mascot poses and
  faces used as generation references). `visuals/` = **what the product shows** (banners, trust
  photos, blog photos, product renders, brand marks, the auth panel photograph). Anything the buyer
  sees belongs here.

## The recipe

Every image in this folder was generated with **Magnific on Google Nano Banana 2**, 4k, using an
already-approved render as the visual reference so the light matches. **From 02.09.2026 the tool may
also be Codex's own image generation** (`codex exec -i <reference>`, the feature is `image_generation`
and it is stable) - the tool is not the recipe, the three rules below are, and a file that keeps them
belongs here whichever generator made it. Three rules make them one set:

1. **One warm seamless surface** for anything shot "on a table" - the same backdrop as the product
   renders. Product renders themselves come on their own white ground.
2. **One light**: soft key from the upper left, no hard shadow, no coloured rim.
3. **No text baked into the image.** The claim is HTML on a scrim, so it can be translated, edited
   and read by a screen reader. An image with a headline drawn into it is a dead end.

Failing any of the three, regenerate rather than colour-correct: the point is that the recipe
reproduces, not that one file is rescued.

## Register

| File | Where it stands | Note |
|---|---|---|
| `banner-new-a.jpg`, `-b.jpg` | home hero, "Новинки" | b is the alternative crop |
| `banner-promo-a.jpg`, `-b.jpg` | home, promo of the week | wide banner, claim sits left on a warm scrim, **no timer** |
| `trust-cert.jpg` · `trust-delivery.jpg` · `trust-pay.jpg` · `trust-return.jpg` | home trust strip | four of the five mini-banners; each one links to the page that proves it |
| `blog-protein.jpg` · `blog-creatine.jpg` · `blog-goals.jpg` | home blog cards | cropped by height, blended with `multiply` |
| `product-whey.png` · `product-creatine.png` · `product-preworkout.png` | product cards, PDP, kit | the three pack renders that stand in for the whole catalogue |
| `coach-session-shot.png` | `coach-landing`, under «Як це працює» | **not generated and not stocked - CAPTURED.** `node tools/crop.mjs 1440 coach-session .cs-grid`, cropped to the top 2:1 (2392 x 1196 at the tool's 2x). It is a photograph of the running product, so every number in it is the screen's own and it goes stale the day `coach-session` changes - which is the price of it being true. png and not jpg: the subject is UI type, and jpg smears type |
| `coach-cta-mascot.png` | `coach-landing`, the closing dark band | a CUT-OUT, and it took a repair to become one. The generator draws no transparency, so it drew a GREEN SCREEN; the keying pass that came with it used `0x00FF00` while the green in the frame is `#17E923`, the key missed, and the file came back **RGBA and fully opaque** - an alpha channel that meant nothing. Re-keyed at the sampled colour with a despill pass and checked by counting: green-spill pixels **0.00%**. Scaled to 800 for a slot that is never wider than 240 |
| `coach-box-wait.jpg` | `coach-landing`, the scroll story, reel 1; `kit/scrollstory` | **THE OPENING SHOT, 12.21**, and the only one in the set where nothing is touched: the empty box stands on the bench and only the light moves across it, with dust drifting in the window beam. It exists because the film became the page's FIRST SCREEN and a title card needs something to be laid on that does not fight it. 41 frames tiled 6x7 at 800x450 a cell, 4800x3150, **865 KB**. Its start frame is the same anchor the filling reel starts from, so `coach-box-empty.jpg` is frame zero of the story as well as the poster |
| `coach-box-fill.jpg` | `coach-landing`, the scroll story, reel 2; `kit/scrollstory` | **a FILM, and the third thing this folder has never held before.** 41 frames of a five-second Kling 2.5 clip, tiled 6x7 at 800x450 a cell, 4800x3150 in one file. It is not shown as a picture: `scrollstory.js` copies one cell per frame and scroll position picks which. Weighed against its two alternatives before it was chosen - **1006 KB** here, **2190 KB** as the mp4 it came from, **1280 KB** as 41 separate jpgs - so it is the lightest of the three AND one request instead of forty-one. The recipe's rule 2 does not apply: the scene is lit by the gym's own window, on the right, exactly as `mascot-gym-a.jpg` is. Rule 3 does, and it cost three runs to keep - see the note below |
| `coach-box-split.jpg` | `coach-landing`, the scroll story, reel 3; `kit/scrollstory` | **12.21.** A blank white card settles on the lid of every tub, one per tub: the beat is «одна сесія - усі клієнти», and this is what «each product is tagged to a client» looks like without a single printed word. Started from the REAL last frame of the filling reel rather than from a drawn reference, which is why the box, the bench and the light match exactly across the handover. 4800x3150, **1057 KB**. The prompt asked for cardboard dividers between the tubs and the generator put cards on the lids instead - the result reads BETTER than the brief did, so it was kept and the brief is recorded as what was asked rather than as what happened |
| `coach-box-close.jpg` | `coach-landing`, the scroll story, reel 4; `kit/scrollstory` | **12.21, and it took two runs.** The four flaps fold down and the box is shut. The first run left the flaps standing half-folded at the end and, worse, redrew the box TALLER - a low wide carton became a cube - so the handover would have shown the box growing. The repair was in the prompt and it is two sentences rather than one: «completely shut by the MIDDLE of the shot, then nothing moves», because a five-second clip that starts a fold does not finish it; and «the same size, the same low wide shape, the same position - it does not grow, it does not get taller, it does not become a cube», because a generator asked to fold a box will re-imagine the box. 4800x3150, **957 KB** |
| `coach-box-tape.jpg` | `coach-landing`, the scroll story, reel 5; `kit/scrollstory` | **12.21.** One band of orange tape runs along the seam and one blank white label settles on the top: the box is sealed, and the beat it carries is «одна доставка на тренера». The tape is the only place in the whole set where the brand's own orange appears IN the photograph rather than in the interface, and it appears as a ribbon of flat colour with nothing written on it - the same rule that keeps the tubs unprinted. 4800x3150, **930 KB** |
| `coach-box-gone.jpg` | `coach-landing`, the scroll story, reel 6; `kit/scrollstory` | the closing reel: two hands come in from below, lift the sealed box off the bench and carry it out of frame, leaving the gym quiet. 4800x3150, **920 KB**. **Reshot at 12.21 and the reason is the chain.** The first edition of this reel was the only one in the set that started from a DRAWN anchor - a generated picture of a sealed box - so the box it lifted was not quite the box the previous reel had just taped: a different label, a different band of tape. The overlap hid it, which is exactly the kind of thing an overlap should not be asked to do. This edition starts from the real last frame of `coach-box-tape.jpg`, so the tape, the label, the bench and the light carry straight through the handover and the crossfade only has to hide MOVEMENT.
| `coach-box-empty.jpg` | `coach-landing`, the scroll story; `kit/scrollstory` | the film's FIRST FRAME, extracted rather than generated, so the poster and frame zero are the same pixels and no one can see the canvas take over. It is what a person without JavaScript, on a phone, or with `prefers-reduced-motion` sees instead of the film, which is why it carries the real `alt` and the canvas above it carries `aria-hidden` |
| `coach-hero.jpg` | `coach-landing` hero, the right half | the mascot as the COACH beside a bulk order laid out on a bench. Six blank containers - the recipe's third rule forbids printed copy, so nothing on them reads. Generated from `mascot-gym-a.jpg` as the light reference, cropped once from 1536x1024 to **1365x1024** at 85px in from the left, which is the ratio the slot is written at |
| `mascot-gym-a.jpg`, `-b.jpg` | auth dialog, left panel | full-bleed photograph, two scrims (light under the wordmark, ink under the promise card) |
| `mascot-face-reassure.png` · `-concern.png` · `-curious.png` | empty states, PDP notes | the mascot answers where a person would |
| `np-mark.png` | delivery rows | Nova Poshta mark |
| `brands/*.png` | home brand showcase | **not ours.** See the warning below. |

## Warning: `brands/`

Those are **other companies' trade marks**, pulled from a competitor's CDN while building the
showcase. They are fine for an internal prototype and **must be replaced with official files before
any public showing**. The six were chosen from our own brand pool (`category-matrix.md`) among the
marks that were actually available; BSN was dropped because a yellow-on-white mark disappears in
greyscale.

They are desaturated by default and regain brand colour on hover: real marks arrive in six different
styles, and desaturation is what makes them one row. The slot is failure-tolerant - `onerror` removes
the image and a wordmark shows instead - so a missing logo degrades rather than breaks.

## Adding one

1. Generate with the recipe above, referencing an existing file for light.
2. Drop it here, add a row to the register with **where it stands**.
3. If it needs a new CSS rule, that rule goes into `design/system/` by the contribution rule in
   `CLAUDE.md`, never on the page. `kit.css` was this address until stage 08 step 8 deleted it.

An image with no row here, or a row with no screen, is the same defect in two directions.

## The lettering that had to be beaten out of a film

`coach-box-fill.jpg` took **three runs**, and the two failures are worth more than the file.

**Run one** filled the box with «plain unlabelled white, grey and matte black tubs» and got exactly
that: no-name jars that say nothing about the shop. The owner ruled on 03.09.2026 that Stack has its
own line, so the pack had to be ours.

**Run two** described the pack - matte black body, black lid, one orange band - and the pack came out
right. Enlarged, the orange band read **DEEARO** and **BEBACH**. The prompt had forbidden text four
different ways and the model printed it anyway.

**Why.** The prompt said what not to write, and never removed the place to write it. A wide orange
band on a supplement tub IS a label everywhere the model has ever looked, and a label with nothing on
it is unfinished. The ban lost to the composition.

**Run three** deleted the place instead of the text: the band became «a thin solid band of pure flat
colour, a smooth empty ribbon of paint», the tubs became «completely unprinted blanks, like packaging
samples straight from the factory before anything is printed on them», and one line was added that
the earlier bans had all missed - **«any letter-like shape anywhere on a tub is wrong»**, because
«no text» is heard as «no sentences» rather than as «no squiggles». Clean.

**The check is a crop, not a glance.** At page scale the fake lettering is about six pixels tall and
invisible on the contact strip; it was found only by cropping the last frame at 2x on the tubs. Any
new film for this folder is inspected the same way, on the frame where the subject is largest.
