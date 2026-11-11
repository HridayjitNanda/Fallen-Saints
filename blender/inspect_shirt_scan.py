import bpy
import bmesh
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source-assets" / "tshirt-scan" / "shirt-scan-reduced.obj"
OUT = ROOT / ".analysis"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=str(SOURCE), forward_axis="NEGATIVE_Z", up_axis="Y")
objects = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
print("IMPORTED", [(obj.name, len(obj.data.vertices), len(obj.data.polygons)) for obj in objects])
for obj in objects:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(obj.data)
    bm.free()
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    obj.select_set(False)

# Join scan islands into one review object without changing their geometry.
bpy.ops.object.select_all(action="DESELECT")
for obj in objects:
    obj.select_set(True)
bpy.context.view_layer.objects.active = objects[0]
if len(objects) > 1:
    bpy.ops.object.join()
shirt = bpy.context.object
shirt.name = "Fallen Saints · Supplied shirt scan"
bpy.context.view_layer.objects.active = shirt
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
bpy.context.view_layer.update()

bounds = [Vector(corner) for corner in shirt.bound_box]
minimum = Vector((min(v.x for v in bounds), min(v.y for v in bounds), min(v.z for v in bounds)))
maximum = Vector((max(v.x for v in bounds), max(v.y for v in bounds), max(v.z for v in bounds)))
centre = (minimum + maximum) * 0.5
scale = 3.0 / max(maximum - minimum)
shirt.scale = (scale,) * 3
shirt.location = -centre * scale
bpy.context.view_layer.objects.active = shirt
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
print("REVIEW_DIMENSIONS", tuple(round(v, 4) for v in shirt.dimensions))

material = bpy.data.materials.new("Scan review · Neutral cotton")
material.use_nodes = True
shader = material.node_tree.nodes.get("Principled BSDF")
shader.inputs["Base Color"].default_value = (0.24, 0.25, 0.26, 1)
shader.inputs["Roughness"].default_value = 0.88
shirt.data.materials.clear()
shirt.data.materials.append(material)

world = bpy.data.worlds.new("Scan review world")
bpy.context.scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.07, 0.07, 0.07, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.55

def area(name, location, energy, size):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0, 0, 0)) - obj.location).to_track_quat("-Z", "Y").to_euler()

area("Key", (3, -4, 5), 600, 4)
area("Fill", (-3, -2, 2), 400, 3)
area("Rim", (1, 3, 4), 700, 3)

camera_data = bpy.data.cameras.new("Scan review camera")
camera = bpy.data.objects.new("Scan review camera", camera_data)
bpy.context.collection.objects.link(camera)
camera_data.type = "ORTHO"
camera_data.ortho_scale = 3.65
scene = bpy.context.scene
scene.camera = camera
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 650
scene.render.resolution_y = 650
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False

views = {
    "front": (0, -5, 0.4),
    "back": (0, 5, 0.4),
    "side": (5, 0, 0.4),
    "top": (0, -0.01, 5),
}
for name, location in views.items():
    camera.location = location
    camera.rotation_euler = (Vector((0, 0, 0)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = str(OUT / f"scan-{name}.png")
    bpy.ops.render.render(write_still=True)

bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "blender" / "shirt-scan-working.blend"))
print("SCAN_REVIEW_COMPLETE")
