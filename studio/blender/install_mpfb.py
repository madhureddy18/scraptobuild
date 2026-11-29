# Install the MPFB (MakeHuman for Blender, CC0 assets) extension into the bpy module's user extension folder.
import bpy, os, shutil, sys
src = sys.argv[1]; ext = os.path.join(bpy.utils.user_resource('EXTENSIONS'), 'user_default'); os.makedirs(ext, exist_ok=True)
dst = os.path.join(ext, 'mpfb')
if not os.path.exists(dst): shutil.copytree(os.path.join(src, 'src', 'mpfb'), dst)
print('mpfb ->', dst)
