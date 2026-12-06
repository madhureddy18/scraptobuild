cd ./work && S=./src/repo
[ -f object-sculpt-spec.json ] && cp object-sculpt-spec.json prev-spec.json
python3 $S/forge/stage2_spec/new_sculpt_spec.py "Mahabharata War Chariot" --image ../ref/chariot_ref.png --assessment assessment.json --domain generic --out object-sculpt-spec.json --force >/dev/null 2>&1
python3 ../build_spec.py && python3 -c "
import json,os
if os.path.exists('prev-spec.json'):
  o=json.load(open('prev-spec.json'));s=json.load(open('object-sculpt-spec.json'))
  for k in ('reviewHistory','visualEvidence','sculptPipeline','scores'): s[k]=o.get(k,s.get(k))
  json.dump(s,open('object-sculpt-spec.json','w'),indent=1)
" && python3 $S/forge/stage2_spec/validate_sculpt_spec.py object-sculpt-spec.json --strict-quality 2>&1 | grep -v "^warning" | sed 's/component .[a-z0-9-]*. //' | sort | uniq -c | sort -rn | head -25
PASS=${PASS:-blockout}
python3 $S/forge/stage3_build/generate_threejs_factory.py object-sculpt-spec.json --out src/createObjectModel.ts --pass-id $PASS --force 2>&1 | tail -1
cd ../harness && NODE_PATH=$(npm root -g) timeout 300 node shoot.js ../work/src/createObjectModel.ts ../work/shots/$PASS 2>&1 | tail -2
cd ../work/shots/$PASS && ffmpeg -loglevel error -y -i ../../../ref/chariot_ref.png -i ref.png -i front.png -i right.png -i rear.png -filter_complex "[0]scale=-1:440[a];[1]scale=-1:440[b];[2]scale=-1:440[c];[3]scale=-1:440[d];[4]scale=-1:440[e];[a][b][c][d][e]hstack=5" sheet.png
