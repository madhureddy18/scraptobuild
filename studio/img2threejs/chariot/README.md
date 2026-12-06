# Chariot rebuilt with img2threejs (7 Dec 2026)

Tool: [img2threejs](https://github.com/img2threejs/img2threejs) v2.0.1 (Apache-2.0), run from its own checkout (not installed as a skill).
Reference: Maddy's Krishna–Arjuna chariot painting (not committed; the factory contains no pixels of it).

## What is here
- `image-analysis.md`, `assessment.json` — the tool's 8-layer image analysis + pre-spec assessment.
- `build_spec.py` — authors `object-sculpt-spec.json` (46 components: deck, panels + red insets + rosettes, drapes, prow and rear scrolls, yak-tail chamara, axle, 2 wheels with tyre/inner ring/hub + 16 instanced spokes each, 4 turned baluster columns, bell dome + rim + bands + 36 rim pearls + 28 tassels, kalasha finial, flag mast + swallow-tail pennant, draught pole + yoke). Frame: metres, Y up, forward +Z, axle along X, origin = centre of the car deck.
- `createMahabharataWarChariotModel.ts` — generated factory (all 8 locked passes reviewed `continue`; strict-quality PASS; part coverage 45/45, 0 errors; ~81k triangles at the standard tier).
- `img2_chariot.js` — the factory bundled for the codevid kit (`window.IMG2_CHARIOT(opts)` → THREE.Group). Bundle with `node bundle-scene.mjs` (needs esbuild + three, see `shoot.js`).
- Test scene: `studio/scenes/stb_karnavadhaimg2_te_body.js` = Karna Vadha with the new chariot (factory geometry re-dressed in the kit's GOLD / GOLD2 / red / flag materials; dome double-sided; horses + flag flutter as before).

## Notes
- The tool's pixel gates (silhouette IoU, scale) can't pass against a full painted scene (sky, horses, riders); its own docs call them advisory for photo-vs-procedural work, so passes were judged by eye on turntable + reference-angle renders (`shoot.js`).
- Its "projection-first" materials (textures cut from the painting) look blotchy on the dome (a 80×40 px crop stretched to 1024), so reels use the kit's clean materials.
- Horse tack (gold breastplates, red bead strands) was inventoried but not built — the scenes' horses come from the kit.
- To use in another scene: prepend `img2_chariot.js` to the body and copy the `chariot()` function from the test scene.
