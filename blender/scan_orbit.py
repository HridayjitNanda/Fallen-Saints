import bpy
import math
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(ROOT / "blender" / "shirt-scan-working.blend"))
scene = bpy.context.scene
camera = scene.camera
scene.render.resolution_x = 520
scene.render.resolution_y = 520
for index in range(8):
    angle = index * math.tau / 8
    camera.location = (5 * math.sin(angle), -5 * math.cos(angle), 0.35)
    camera.rotation_euler = (Vector((0, 0, 0)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = str(ROOT / ".analysis" / f"scan-orbit-{index}.png")
    bpy.ops.render.render(write_still=True)
print("ORBIT_REVIEW_COMPLETE")
