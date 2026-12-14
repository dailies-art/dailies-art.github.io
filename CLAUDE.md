# Dailies — a new web artwork every day

Static site on GitHub Pages at https://dailies-art.github.io/ (repo `dailies-art/dailies-art.github.io`, a separate personal account). `werth-code` is the default gh login and pushes as a collaborator; for repo settings use `GH_TOKEN=$(gh auth token --user dailies-art) gh api ...`. One self-contained piece per day, shown as an art piece, plus Instagram posts.

## Layout
- `index.html` — gallery, laid out as an exhibition on a plaster wall. It has:
  - a title saying what Dailies is, four facts and three doors (The Body, Wild places, Sky, music & play);
  - "Your course" for a visitor with saved progress;
  - **Today's pick**, a different work each day, hung live in a frame (an iframe of `NNN-slug/?embed`) with a wall label;
  - the three rooms of framed works, each with one plain line (the body lessons in course order, ticked from `dailies.course.v1`);
  - "Lately in the studio", a stamped log of real changes;
  - a colophon.

  New pieces go at the **top** of the `PIECES` array with these fields:
  - `room`: `body`, `wild` or `sky`. A body lesson also goes in `COURSE`, in course order.
  - `line`: one plain sentence on what it is.
  - `medium`: what it's made of, under the label's How it's made.
  - `how`: one line on playing it.

  Add a dated `LATELY` line, with `new: true`, when a work first hangs or changes in a way a visitor would notice. Bump `v` if a live thumbnail is replaced. Set `INSTAGRAM` once the account exists.
- `NNN-slug/index.html` — one folder per piece, fully self-contained (inline CSS/JS, no build step, no images unless essential).
- `assets/thumbs/NNN-slug.jpg` — 1200×750 gallery/OG thumbnail.
- `instagram/NNN-slug/` — 1080×1350 stills, branded cover/end/story cards, clips and `caption.md` for that day's post.
- `brand/` — the brand kit page (private: never link it from public pages or the README; it carries `noindex`); `assets/brand/` — logo SVG/PNGs, `brand.css` (tokens, `.dater`); `instagram/templates/card.html` — Instagram card template; `instagram/brand/` — profile pictures.

## Conventions every piece follows
- Number is 3 digits (`001`), dated, titled in one word or two.
- Brand: the rubber-stamp logo (red #a8382a on paper, vermilion #d9583f on dark). Mark top-left: `Dailies` in a small double-ruled box + `No. NNN — Title`, linking to `../`.
- Title card on load (dater stamp with number and date that thumps in, big serif title, one-line description, one interaction hint), fades after first interaction.
- Instagram post: cover card → stills → end card, made with `scripts/cards.mjs`.
- Controls never sit on the subject or where people touch it. Every piece uses the corner menu: what you play with bottom left, Menu bottom right, opening upwards, nothing across the middle (`.claude/skills/web-art-piece/corner-menu.md`).
- Guided pieces: the title of the words on screen is the action ("Pull the glowing cord"), one action per step, the next thing glows within 2 seconds, a list or bar shows progress, and explanations wait for a button, never a timer. They also offer "Just watch", which plays the whole lesson hands-free (skill section 3c). Every load starts at the beginning. The body lessons are one course (Body, Skin, Step, Hand, Heart, Blood, Defence, Lungs, Gut, Filter, Brain, Eye, Ear, Hormones, New Life): finished scenes are ticked on the device only (`dailies.course.v1`), which gives the course map under the scenes, a "Continue" button on the title card, "Next lesson" at the end and the "Find the parts" quiz (`?review`), built from the lesson's own part cards (skill section 3f). The lessons nest: pinching past the closest view on a part goes a level down (Body opens that organ's lesson on the part, with `?part=ID&from=020.ID`; a lesson opens its close-up view, such as the kidney's filters), and pinching out past the widest, or "Back out" bottom left, goes back up (skill section 3g).
- Systems together: Body's **What if** (Run, A meal, A drink, The cold, A held breath, A fright) runs one small model of the body underneath (`bs.js`) and plays a chain of links, each waiting for its effect and a Then, with the numbers live at the side; in A held breath the visitor holds their own breath on a Hold here button, in real time (skill section 3h). Its state carries down a level and back (skill section 3i): a lesson opened from a running What if shows the same body (Heart beating at the run's rate, the pupils wide in a fright) with a small "From the whole body" panel and its stop button, and Body picks the chain up again on the way back.
- Food shown in lessons is healthy, everyday food (Gut follows a bite of wholegrain toast with avocado and egg).
- Live links: an open card lights the parts it works with on the model, each joined to it by a gold thread with a name tag you can tap to open that part (skill section 3k).
- Loops: Body's **Keep it steady** (Warmth, Sugar, Water, Breathing, Blood pressure) pushes one number off; the loop draws itself on the body (Senses, Decides, Answers) as it brings the number back into a steady band, and ends with "What breaks it", stated as plain fact (skill section 3l).
- A swipe that sends things somewhere tests the whole path of the finger and, once a thing is sent, it arrives (skill section 3j).
- Idle fading of controls happens only with a mouse (`@media (hover:hover) and (pointer:fine)`): on iPhone it swallowed the first tap after a pause.
- Touch is the same everywhere: one finger never turns the subject (it does the steps and taps parts, so nothing moves under you mid-step); two fingers hold it (drag turns, pinch zooms, twist rolls); double tap resets. A long one-finger drag shows "Use two fingers to turn it". A mouse still turns it by dragging beside the glowing part. Anything that can be dragged or turned has a Reset view button (beside Menu once moved, in the Menu, key `0`). In body lessons every part can be tapped for a card: what it does, what it works with, when it is in use, and two or three of its numbers, sourced in About (skill section 3d). Body's Views include Glands (pituitary, pineal, hypothalamus, thymus, thyroid, parathyroids).
- Sound is soft and close, with no static or hiss (skill section 3b).
- Touch you can feel where it fits: a small tick or buzz on a tap, with "Touch feedback" in the Menu of the lessons (skill section 3e). Look for the one movement the visitor's finger, pulse or breath can be.
- Keyboard shortcuts. An About panel naming the techniques used.
- `H` hides UI; `?clean` starts with UI hidden; `?embed` = clean, no URL rewriting, DPR ≤ 1.25 (the gallery hangs today's piece live with it); `?frame=4x5` / `?frame=9x16` letterboxes to Instagram ratios; `?hd` forces 2× pixels.
- Photo (`P`) and 15-second clip recording (`R`, MediaRecorder → MP4 where supported) built in, for Instagram.
- Fonts: Instrument Serif + IM Fell English SC (small caps labels) + Inter. Numbers always in Instrument Serif. Must work on phones (touch, portrait) and keep 60 fps.
- Each day should use a *different* interesting technique and be interactive and fun.

## How pieces are built, rendered and published
See the `web-art-piece` skill: `.claude/skills/web-art-piece/SKILL.md` (page skeleton, rendering patterns, headless screenshots with `scripts/shoot.mjs`, thumbnail + Instagram capture, publish checks). For 3D bodies, organs and creatures, also use the personal `3d-body-modeling` skill (`~/.claude/skills/3d-body-modeling/`), and add what each round teaches to its `references/lessons.md`.

## Local preview
`python3 -m http.server 8731` from the repo root, then open http://localhost:8731/.
