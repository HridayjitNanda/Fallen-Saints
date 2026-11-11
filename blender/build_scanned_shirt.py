import bpy
import bmesh
import math
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "source-assets" / "models"
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT / "blender" / "shirt-scan-working.blend"))
shirt = bpy.data.objects.get("Fallen Saints · Supplied shirt scan")
if shirt is None:
    raise RuntimeError("The supplied scan object was not found")

# Orient the broad chest toward -Y. The source scan is deliberately asymmetric.
bpy.ops.object.select_all(action="DESELECT")
shirt.select_set(True)
bpy.context.view_layer.objects.active = shirt
shirt.rotation_euler.z = math.radians(-45)
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

# Remove the scanned support/base below the sewn hem, retaining the cloth itself.
bm = bmesh.new()
bm.from_mesh(shirt.data)
bmesh.ops.bisect_plane(
    bm,
    geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
    dist=0.00001,
    plane_co=(0, 0, -1.27),
    plane_no=(0, 0, 1),
    clear_inner=True,
    clear_outer=False,
)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=0.0003)
bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
bm.to_mesh(shirt.data)
bm.free()

smooth = shirt.modifiers.new("Relax clustering without erasing cloth folds", "SMOOTH")
smooth.factor = 0.62
smooth.iterations = 4
bpy.ops.object.modifier_apply(modifier=smooth.name)
decimate = shirt.modifiers.new("Mobile production topology", "DECIMATE")
decimate.ratio = 0.24
decimate.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier=decimate.name)
shirt.data.validate(verbose=True)
shirt.data.update()
for polygon in shirt.data.polygons:
    polygon.use_smooth = True
shirt.data.calc_loop_triangles()
print("PRODUCTION_TRIANGLES", len(shirt.data.loop_triangles))
print("PRODUCTION_DIMENSIONS", tuple(round(v, 4) for v in shirt.dimensions))

# Front and back are separate print surfaces sharing a tailored planar UV layout.
uv = shirt.data.uv_layers.new(name="Fallen Saints production print UV")
front_material = bpy.data.materials.new("Scanned shirt · Front print")
back_material = bpy.data.materials.new("Scanned shirt · Back print")
for material, image_name in ((front_material, "severed-front.webp"), (back_material, "severed-back.webp")):
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.91
    shader.inputs["Metallic"].default_value = 0
    shader.inputs["Specular IOR Level"].default_value = 0.2
    shader.inputs["Sheen Weight"].default_value = 0.04
    texture = material.node_tree.nodes.new("ShaderNodeTexImage")
    texture.name = "Fallen Saints production artwork"
    texture.extension = "CLIP"
    texture.image = bpy.data.images.load(str(ROOT / "source-assets" / "garments" / "prints" / image_name), check_existing=True)
    texture.image.pack()
    material.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
black_material = bpy.data.materials.new("Scanned shirt · Unprinted black cotton")
black_material.use_nodes = True
black_shader = black_material.node_tree.nodes.get("Principled BSDF")
black_shader.inputs["Base Color"].default_value = (0.006, 0.006, 0.006, 1)
black_shader.inputs["Roughness"].default_value = 0.93
black_shader.inputs["Specular IOR Level"].default_value = 0.18
shirt.data.materials.clear()
shirt.data.materials.append(front_material)
shirt.data.materials.append(back_material)
shirt.data.materials.append(black_material)

# The print field excludes the extended sleeves and follows the torso's real bounds.
x_min, x_max = -0.82, 0.82
z_min, z_max = -1.22, 1.23
for polygon in shirt.data.polygons:
    is_front = polygon.normal.y < 0
    is_sleeve = abs(polygon.center.x) > 0.86
    polygon.material_index = 2 if is_sleeve else (0 if is_front else 1)
    for loop_index in polygon.loop_indices:
        vertex = shirt.data.vertices[shirt.data.loops[loop_index].vertex_index].co
        u = (vertex.x - x_min) / (x_max - x_min)
        if not is_front:
            u = 1 - u
        v = (vertex.z - z_min) / (z_max - z_min)
        uv.data[loop_index].uv = (u, v)

shirt.name = "Fallen Saints · Scanned heavyweight T-shirt"
bpy.ops.object.select_all(action="DESELECT")
shirt.select_set(True)
bpy.context.view_layer.objects.active = shirt
bpy.ops.export_scene.gltf(
    filepath=str(OUT / "scanned-shirt.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_cameras=False,
    export_lights=False,
    export_animations=False,
    export_image_format="WEBP",
)

# Asset review views use the same geometry and artwork that were exported.
camera = bpy.data.objects.get("Scan review camera")
scene = bpy.context.scene
scene.camera = camera
camera.data.ortho_scale = 3.55
scene.render.resolution_x = 760
scene.render.resolution_y = 760
scene.render.resolution_percentage = 100
views = {
    "scanned-shirt-front": (0, -5, 0.25),
    "scanned-shirt-three-quarter": (3.2, -4.2, 0.35),
    "scanned-shirt-back": (0, 5, 0.25),
}
for name, location in views.items():
    camera.location = location
    camera.rotation_euler = (Vector((0, 0, 0)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = str(ROOT / ".analysis" / f"{name}.png")
    bpy.ops.render.render(write_still=True)

bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "blender" / "scanned-shirt-production.blend"))
print("SCANNED_SHIRT_BUILD_COMPLETE")
