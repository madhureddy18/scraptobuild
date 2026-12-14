# myth.scale — AI daily reel runbook

One reel a day, posted 19:30 IST by `.github/workflows/post.yml` from `queue/`.
Clips: Google Flow (free monthly credits on Maddy's account, signed in on his laptop's Chrome "Browser 1").
Voice: `voices_gemini.yml` (Gemini, narrator Algenib). Edit: `studio/ai_daily/build.py`.

## Rules (why the page wasn't growing — fix these every time)
1. HOOK in the first 2 s: a shocking question or claim, as spoken line 1 AND big yellow top text (`hook`).
2. Standalone: every reel complete on its own. Series OK ("Ramayanam", "Mahabharatam") but never needs a previous part.
3. A TWIST / reveal near the end (myth vs fact, hidden reason, unknown connection). Cite the source in first_comment.
4. AT LEAST 60 s (target 60–75 s; Maddy, 14 Dec 2026). 12–16 voice lines, short spoken Telugu, keep the pace fast —
   a mini-twist or new reveal every ~15 s so people keep watching. Character voices only where a character speaks.
5. One fixed look: photorealistic epic Indian mythology film, rich gold ornaments, cinematic light, 9:16.
6. Flashback/past/dream shots: grey (`"grey": true`). Visions/magic can stay in colour.
7. No synth sound effects. Voices only.
8. End card: "తర్వాత: <next topic>" + FOLLOW @myth.scale. Caption ends with a comment/share question.
9. Round profile badge (badge.png, 128 px, centre 893,1740 on 1080x1920) always covers the Flow watermark sparkle.

## Steps
1. Pick the next unused topic from the backlog below; mark it used with the date.
2. Write `studio/voices/stb_<slug>_te.json` (copy stb_ravanacurse_te.json), push to main, dispatch
   `voices_gemini.yml` with config=<that file>, tag=<short tag>. Output branch `voices-out-0<tag>`.
3. Flow (Chrome Browser 1, https://flow.google.com → New project). Agent settings: video defaults
   Omni 1.2 Flash, 9:16, x1; Confirm before generating = Never. In the agent chat ask for exactly N separate
   videos, one per numbered prompt, same style + same character descriptions in every prompt, "No text".
   Each clip is 4 s → plan 16–18 clips for 60–75 s (ask the Flow agent in batches of up to 6; reuse a clip at most once, slowed ≤0.8x). Credits: ~908/month, check the account menu.
4. Download each clip: hover tile → ⋮ → Download → 720p (only one 1080p upscale at a time). Files land in
   C:\Users\madhu\Downloads; stage them with device_stage_files.
5. Write plan.json (see example_plan_ai01.json): lines → wavs, shots → clip/ss/src_len/len/grey, cut each shot
   ~0.1 s before its voice line. Run `python3 build.py plan.json`. Check frames + badge + -14 LUFS.
6. Queue `queue/ai<NN>_<slug>_te.{mp4,jpg,json}` with "at": "<today>T19:30:00+05:30" (copy ai01 json).
7. Append the topic to the Done log.

## Topic backlog (standalone, hook + twist)
- [x] 2026-12-14 Why Ravana never touched Sita — Nalakubara's curse
- [ ] Jatayu vs Ravana — the old bird who fought the ten-headed king (promised as next on the ai01 end card)
- [ ] Lakshmana Rekha is not in Valmiki Ramayana
- [ ] Why Hanuman forgot his own powers — the sages' curse
- [ ] Karna's last day: the three curses that killed him
- [ ] Why Krishna didn't stop the Kurukshetra war
- [ ] Barbarika — the warrior who could end the war in one minute
- [ ] Ekalavya's thumb — what Drona really wanted
- [ ] Why Bheeshma lay on a bed of arrows for 58 days
- [ ] Abhimanyu learned the Chakravyuha inside his mother's womb
- [ ] Kumbhakarna's sleep — one wrong word to Brahma
- [ ] Vibhishana: traitor or hero?
- [ ] Shurpanakha's nose — the real start of the war
- [ ] Gandhari's blindfold and the one look that made Duryodhana's body iron
- [ ] Ashwatthama is still alive? The curse of Krishna
- [ ] Why Shiva drank the poison (Neelakantha)
- [ ] Narasimha — not man, not animal, not day, not night
- [ ] Ganesha's broken tusk wrote the Mahabharata
- [ ] Shakuni's dice were made from his father's bones
- [ ] Draupadi's endless sari — who really saved her

## Stretching Flow credits (measured 14 Dec 2026)
- ai01 (8 Omni Flash clips + their start frames + one 1080p upscale) used 96 credits (908 → 812) ≈ 12 per clip.
- A 60 s reel of only video clips (~16 clips) ≈ 190 credits → the monthly ~1,000 credits last only ~5 reels.
- So for 60 s reels: ~8 real video clips for the action moments (hook, fights, reveals) + ~8–10 Flow
  IMAGES (Nano Banana, same style, 9:16) for calmer narration beats, animated in build.py with slow
  zoom/pan (ken-burns) and light parallax. Measure the image credit cost on the first run and log it here.
- Never upscale (use 720p). Before generating, check credits; if the rest won't last until the reset date
  at 1 reel/day, use fewer video clips and more images, and tell Maddy.
