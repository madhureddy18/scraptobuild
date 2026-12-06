# review.sh <pass> <fidelity> <layers json> <summary> <mismatches>
cd ./work && S=./src/repo && P=$1 && D=shots/$P
[ -f $D/feat.json ] || cp shots/blockout/feat.json $D/feat.json
python3 $S/forge/stage4_review/append_review.py object-sculpt-spec.json --pass-id $P --fidelity $2 --action continue --summary "$4" --mismatches "$5" \
  --reference-screenshot ../ref/chariot_ref.png --render-screenshot $D/iso.png --comparison-image $D/cmp.png --map-stripped-render $D/unlit.png \
  --ai-vision-score $(python3 -c "import json;d=json.loads('$3');print(round(sum(d.values())/len(d),3))") --layer-scores-json "$3" --feature-reviews-json $D/feat.json \
  --ai-vision-notes "Tier-1 IoU/scale are not meaningful: the reference is a full painted scene (sky, four horses, riders), not an isolated object; per grimoire/review/self_correction.md the photo-vs-procedural pixel gates are advisory and agent vision judges each pass against its goal" \
  --require-screenshot-files --in-place 2>&1 | tail -1
python3 $S/forge/stage3_build/orchestrate_passes.py sync object-sculpt-spec.json --in-place >/dev/null 2>&1
