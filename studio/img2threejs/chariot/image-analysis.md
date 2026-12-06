# Image analysis — Mahabharata war chariot (ratha), reference: chariot_ref.jpg (painting, 736x1104)

## L1 Identification
- Work type: two-wheeled war chariot (ratha) with domed canopy (chhatri), drawn by four horses. Broad class: vehicle / furnishing. primaryDomain: object (riders and horses are out of scope — our scenes supply MakeHuman riders and existing horses; horse TACK is in scope as a separate attachable set). Confidence 0.9.
- Medium: painted illustration, not a photo — proportions are stylized, lighting is painterly.

## L2 Form & silhouette
- Bounding volume: tall cuboid car (approx 1.0 w x 1.4 d x 1.0 h relative units) on an axle with two large spoked wheels (diameter ~0.85 x car height), four slender columns rising ~1.3 x car height to a bell-shaped dome canopy (diameter ~1.1 x car width) topped by a tiered finial and a tall flagpole carrying a swallow-tailed pennant.
- Symmetry: bilateral about the travel axis (car, canopy, wheels, pole); flag asymmetric.
- Shape language: geometric base with organic ornament (scrolls, lotus petals).

## L3 Decomposition
- Macro: car body (deck + side panels + front/back rails), wheel pair + axle, canopy (columns + dome + finial), draught pole (yoke shaft) + yoke, flag mast + pennant, horse tack (x4).
- Meso: side panel = framed rectangular panel with lower scalloped skirt and corner posts; columns = turned balusters with capitals; dome = flared rim band + bell + ribbed lotus segments; finial = stacked rings + kalasha pot + spike; wheel = hub + ~16 turned spokes + felloe with outer tyre ring; rear = curled scroll ornament (makara-like) + white yak-tail chamara plume; front = upturned prow scroll.
- Micro: rim bead row (pearl dots) around the dome rim; hanging tassel fringe under the rim; embossed rosettes on panels; red cushion/drape over the panel edge; tack = gold breastplate with red bead strands, red saddle cloth, gold bridle with plume, gold anklets.

## L4 Spatial relationships
- <deck, rests-on, axle> butt; <wheels, socket, axle ends> at the rear third of the car; <columns, embedded-in, deck corners>; <dome, rests-on, column capitals>; <finial, embedded-in, dome apex>; <flag mast, attached-to, rear-left column then rising above the dome>; <pole, attached-to, deck front underside>, extends forward to the yoke; <chamara, attached-to, rear rail>; <drape, overlaps, side panel top edge>.

## L5 Materials (PBR)
- Gold (car, columns, dome, wheel, finial, tack): metalness ~1, roughness ~0.3–0.4, albedo warm yellow-orange (~#d9a441 mid, highlights #f5d27a, shadows #7a4e14). Embossed relief (normal detail) on dome and panels.
- Red-orange cloth (drape, saddle cloth, pennant): dielectric, roughness ~0.8, albedo #c8401e → #e86a2a.
- White plume (chamara, horse plumes): dielectric, roughness 0.9, albedo #f2ede4, fibrous.
- Red beads: dielectric gloss, roughness 0.3, #9a1c1c.

## L6 Colour & finish
- Dominant: saturated gold (hue ~40°, high saturation, mid-high value), secondary vivid red-orange (hue ~15°), accents ivory white. Finish: polished metallic with soft satin falloff.

## L7 Identity-defining features
1. Bell/umbrella dome canopy with a flared embossed rim and pearl/tassel fringe.
2. Tall tiered finial + flagpole with saffron swallow-tail pennant.
3. Large ornate gold spoked wheel (many thin spokes, thick felloe).
4. Curled scroll ornament + white yak-tail plume at the rear.
5. Red drape over gold side panels.
6. Horse tack: gold breastplate with red bead strands.

## L8 Uncertainty
- Hidden: the far wheel, the car interior/floor, the rear of the canopy, the far-side panel — assumed mirrored (bilateral).
- Occluded: lower car and axle by dust and horses; number of spokes uncertain (~16 inferred).
- Uncertain: the exact pole/yoke geometry (hidden behind horses) — use a straight pole + cross yoke.
- Painting perspective exaggerates the canopy; real proportions inferred.
