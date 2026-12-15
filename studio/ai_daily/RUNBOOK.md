# myth.scale — AI daily reel runbook

One reel a day, posted 19:30 IST by `.github/workflows/post.yml` from `queue/`.
Clips: Google Flow (free monthly credits on Maddy's account, signed in on his laptop's Chrome "Browser 1").
Voice: `voices_gemini.yml` (Gemini, narrator Algenib). Edit: `studio/ai_daily/build.py`.

## Rules (why the page wasn't growing — fix these every time)
1. HOOK in the first 2 s: a shocking question or claim, as spoken line 1 AND big yellow top text (`hook`).
2. Standalone: every reel complete on its own. Series OK ("Ramayanam", "Mahabharatam") but never needs a previous part.
3. A TWIST / reveal near the end (myth vs fact, hidden reason, unknown connection). Cite the source in first_comment.
4. About 1 minute: 55–65 s, never over ~65 s (Maddy, 14 Dec 2026: "daily one reel up to 1 min"). 12–16 voice lines, short spoken Telugu, keep the pace fast —
   a mini-twist or new reveal every ~15 s so people keep watching. Character voices only where a character speaks.
5. One fixed look: photorealistic epic Indian mythology film, rich gold ornaments, cinematic light, 9:16.
6. Flashback/past/dream shots: grey (`"grey": true`). Visions/magic can stay in colour.
7. No synth sound effects. Voices only.
8. End card: "తర్వాత: <next topic>" + FOLLOW @myth.scale. Caption ends with a comment/share question.
9. Round profile badge (badge.png, 128 px, centre 893,1740 on 1080x1920) always covers the Flow watermark sparkle.

## Series + cover style (learned from @vedastovikings, done our Telugu way — Maddy, 15 Dec 2026)
- ONE RUNNING SERIES: daily reels are **రామాయణం Part N**, in story order. Part 1 = Bangaru Jinka (13 Dec),
  Part 2 = Jatayu vs Ravana. Every part still has its own 2-second hook and works for a new viewer.
  Mahabharatam/Kurukshetra parts are a separate series (12:30 slot).
- COVER (queue/<id>.jpg is posted as the Reels cover): make it with
  `python3 studio/ai_daily/cover.py <clean clip> <t> queue/<id>.jpg --kicker "<2–3 word teaser>"
   --hook "<line 1>\N<line 2>" --source "వాల్మీకి రామాయణం · <కాండ>" --series "రామాయణం" --part <N>`
  Hook = the most shocking one-line claim of the reel, ≤ 2 short lines, gold. Use a clean clip frame (no
  captions) with the main character's face clear of the top 40 %. Look at the cover before queueing.
- SOURCE EVERYWHERE: cover source line, first line of the caption ("📖 వాల్మీకి రామాయణం, <కాండ>"), and
  first_comment with details + what's NOT in the original text.
- In the reel: hook top-text in the first 3 s, end card "తర్వాత: రామాయణం Part <N+1> — <topic>" + FOLLOW @myth.scale.
- Title format: "<hook> | రామాయణం Part N".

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

## Topic backlog — రామాయణం series, story order (each part has its own hook + twist)
- [x] 2026-12-13 Part 1 — Bangaru Jinka (golden deer)
- [x] 2026-12-14 (standalone) Why Ravana never touched Sita — Nalakubara's curse
- [ ] Part 2 — Jatayu vs Ravana: the old bird who fought the ten-headed king (clips already made 14 Dec)
  PENDING (14 Dec run): 8 Veo Lite clips ALREADY MADE (80 credits) in Flow project "Dec 14 - 14:19" — reuse them,
  do not regenerate. Voices done on branch voices-out-0jatayu (drop line 09; trim silence + atempo 1.13, gap 0.1
  → ~64 s). Blocked only because C:\Users\madhu\Downloads was not connected to the session (folder prompt unanswered).
  Now also: make the Part-2 cover with cover.py and use the title/end-card format above.
- [ ] Part 3 — Lakshmana Rekha is NOT in Valmiki Ramayana — what really happened at the ashram
- [ ] Part 4 — Shabari's berries: the woman who waited her whole life for Rama
- [ ] Part 5 — Hanuman meets Rama: why he came disguised as a brahmin
- [ ] Part 6 — Vali vs Sugriva: why Rama shot Vali from behind a tree
- [ ] Part 7 — Why Hanuman forgot his own powers — the sages' curse
- [ ] Part 8 — The 100-yojana leap: what Hanuman met over the ocean (Surasa, Simhika)
- [ ] Part 9 — Ashoka Vana: Hanuman's first words to Sita
- [ ] Part 10 — Lanka Dahanam: they set his tail on fire — mistake
- [ ] Part 11 — Vibhishana: traitor or hero?
- [ ] Part 12 — Rama Setu: the bridge built in 5 days
- [ ] Part 13 — Kumbhakarna's sleep — one wrong word to Brahma
- [ ] Part 14 — Indrajit: the son who defeated Indra
- [ ] Part 15 — Sanjeevani: Hanuman lifts the whole mountain
- [ ] Part 16 — Ravana's last day: the arrow Agastya gave Rama

## Video only + credit plan (Maddy, 14 Dec 2026)
- ONLY real AI video clips. NO still images, NO ken-burns zoom/pan shots (build.py can do them — don't use it).
- MODEL: **Veo 3.1 - Lite** = 8 s, 720p, 10 credits per clip (Flow's own price list, 14 Dec 2026).
  (Omni 1.2 Flash 720p = 3 credits/second → 4 s = 12. Too expensive; ai01 used 96 credits for 8×4 s.)
  Set Agent settings → Video defaults → Veo 3.1 - Lite, 9:16, x1. ~1 min reel = 8 clips (64 s of footage) = 80 credits.
- Cheaper fallback when credits are low: Omni 1.2 Flash at **360p**, 10 s clip = 10 credits, then the free
  "Omni - Upsampler 360p → 720p" (free for 3–10 s). Check the upscaled clip looks clean before using it.
- Never use the 1080p upscale. No start-frame images, no re-rolls unless a clip is broken.
  A clip may be used twice (different part / ≤0.8x slow-mo) to reach 60 s.
- Kling (66 one-time credits, 30 per 5 s clip on Kling 4.0 Flash) and Hailuo (80, 60 per clip) are signed in
  on Browser 1 but give only ~3 clips total and no daily refill on free plans — use only for one special shot.
  Dreamina is not available in India.
- Credits (Flow help page, checked 14 Dec 2026): EVERY account gets **50 free Flow credits per day** (refresh is
  triggered by the first generation of the day; unused daily credits don't roll over) PLUS Google AI Pro's
  1,000 monthly credits (reset on the 22nd, no rollover).
- Daily budget for one 60–70 s reel: 8 Veo Lite clips = 80 credits = 50 free daily + ~30 monthly
  (~900/month) → a reel EVERY day fits. Generate every day so the free 50 are never wasted.
- Check credits before generating. Never make a shorter or image-based reel to save credits; if there aren't
  enough for a 60 s video reel, tell Maddy how many credits are left and when they reset.

## Goa trip 18–24 Dec 2026 (laptop off)
- Credits left 14 Dec: 812 (reset 22 Dec, unused credits don't carry over).
- So on the 15, 16 and 17 Dec runs, make up to 3 reels per run and queue them on the next free days
  (each at 19:30) so that every day from 15 to 24 Dec has a reel. Keep ≥ 90 credits spare.
