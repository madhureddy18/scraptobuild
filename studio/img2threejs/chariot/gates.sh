# usage: gates.sh <pass> <fidelity> <summary> [action]
cd ./work && S=./src/repo && P=$1 && D=shots/$P && ACT=${4:-continue}
st(){ python3 $S/forge/state.py mark $1 --state .img2threejs/state.json --evidence $2 >/dev/null 2>&1 || echo "mark $1 failed"; }
st build-current-pass src/createObjectModel.ts; st render-capture $D/ref.png; st review-contract-read $S/grimoire/review/gates_reference.md
python3 $S/forge/stage4_review/diagnose_render.py --reference ../ref/chariot_ref.png --render $D/iso.png --map-stripped-render $D/unlit.png --spec object-sculpt-spec.json --pass-id $P --in-place > $D/diag.json 2>&1; st tier1-diagnostics $D/diag.json
python3 $S/forge/stage4_review/diagnose_render_multi_angle.py --reference $D/iso.png --orbit $D/front.png --orbit $D/right.png --orbit $D/rear.png --json > $D/multi.json 2>&1; grep -o '"verdict"[^,]*' $D/multi.json | head -2; st multi-angle-review $D/multi.json
python3 $S/forge/stage4_review/make_comparison_sheet.py --reference ../ref/chariot_ref.png --render $D/iso.png --out $D/cmp.png --json > $D/cmp.json 2>&1 || tail -3 $D/cmp.json
python3 $S/forge/stage3_build/orchestrate_passes.py check object-sculpt-spec.json --pass-id $P > $D/check.txt 2>&1; tail -3 $D/check.txt; st pass-gate-check $D/check.txt
