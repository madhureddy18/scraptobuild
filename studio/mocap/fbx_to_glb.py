"""FBX animations (Mixamo downloads, any FBX mocap) -> one GLB with all the actions, for gltf_to_mocap.py (7 Dec 2026).

    python3 fbx_to_glb.py <out.glb> <a.fbx> [b.fbx ...]        (needs `pip install bpy`)

Mixamo: download each animation as FBX Binary, 30 fps, "Without Skin", "In Place" OFF when the move should travel (C.mocap travel).
Each FBX becomes one animation named after its file (e.g. "Sword And Shield Slash.fbx" -> q_sword_and_shield_slash).
"""
import sys, os, re, bpy
out, files = sys.argv[1], sys.argv[2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
arm = None
for i, f in enumerate(files):
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=os.path.abspath(f), automatic_bone_orientation=False)
    new = [o for o in bpy.data.objects if o not in before]; a = next(o for o in new if o.type == 'ARMATURE')
    act = a.animation_data.action if a.animation_data else None
    name = re.sub(r'[^A-Za-z0-9]+', '_', os.path.splitext(os.path.basename(f))[0]).strip('_')
    if act: act.name = name; act.use_fake_user = True
    if arm is None: arm = a
    else:
        for o in new: bpy.data.objects.remove(o, do_unlink=True)
    print('imported', f, '->', name, act.frame_range[:] if act else None)
# push every action into an NLA track so the glTF exporter writes them all
arm.animation_data_create(); arm.animation_data.action = None
for act in bpy.data.actions:
    tr = arm.animation_data.nla_tracks.new(); tr.name = act.name; tr.strips.new(act.name, int(act.frame_range[0]), act)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_skins=True)
print('wrote', out)
