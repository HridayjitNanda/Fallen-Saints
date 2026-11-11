import bpy
import bmesh
import math
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "source-assets" / "models"
PREVIEW = ROOT / ".analysis"
OUT.mkdir(parents=True, exist_ok=True)
PREVIEW.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)


def textile_material(name, path):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = 0.88
    shader.inputs["Metallic"].default_value = 0.0
    shader.inputs["Specular IOR Level"].default_value = 0.25
    shader.inputs["Sheen Weight"].default_value = 0.18
    texture = nodes.new("ShaderNodeTexImage")
    texture.name = "Supplied production artwork"
    texture.image = bpy.data.images.load(str(path), check_existing=True)
    texture.image.pack()
    material.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    return material, texture


front_material, front_texture = textile_material("Garment · Front production artwork", ROOT / "source-assets" / "garments" / "severed-front.png")
back_material, back_texture = textile_material("Garment · Back production artwork", ROOT / "source-assets" / "garments" / "severed-back.png")
trim_material = bpy.data.materials.new("Garment · Ribbed black cotton bindings")
trim_material.use_nodes = True
trim_shader = trim_material.node_tree.nodes.get("Principled BSDF")
trim_shader.inputs["Base Color"].default_value = (0.009, 0.009, 0.008, 1)
trim_shader.inputs["Roughness"].default_value = 0.91
trim_shader.inputs["Sheen Weight"].default_value = 0.2
materials = [front_material, back_material, trim_material]


def garment_uv(x, z, back=False):
    u = (1.16 - x) / 2.32 if back else (x + 1.16) / 2.32
    return (u, (z + 0.95) / 2.17)


def make_mesh(name, vertices, faces, uv_values, material_indices):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for material in materials:
        mesh.materials.append(material)
    uv_layer = mesh.uv_layers.new(name="Production pattern UV")
    for polygon, material_index in zip(mesh.polygons, material_indices):
        polygon.material_index = material_index
        polygon.use_smooth = True
        for loop_index in polygon.loop_indices:
            uv_layer.data[loop_index].uv = uv_values[mesh.loops[loop_index].vertex_index]
    return obj


def finish_cloth(obj, thickness=0.006, weld=False):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    if weld:
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=0.0002)
        bm.to_mesh(obj.data)
        bm.free()
    modifier = obj.modifiers.new("Real cotton thickness", "SOLIDIFY")
    modifier.thickness = thickness
    modifier.offset = 0
    modifier.use_even_offset = True
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    obj.select_set(False)


def build_body():
    vertices, faces, uv_values, indices = [], [], [], []
    nu, nv = 32, 38
    for back in (False, True):
        offset = len(vertices)
        sign = 1 if back else -1
        drop = 0.06 if back else 0.20
        for j in range(nv + 1):
            t = j / nv
            for i in range(nu + 1):
                u = i / nu
                xn = u * 2 - 1
                width = 0.635 + 0.032 * math.sin(t * math.pi) + 0.018 * t
                x = xn * width
                top = 1.12 - drop * math.exp(-((xn / 0.42) ** 2))
                z = -0.84 + t * (top + 0.84)
                depth = 0.215 * math.sqrt(max(0, 1 - xn * xn))
                edge_fade = max(0, 1 - abs(xn))
                folds = (
                    0.018 * math.sin(z * 17 + x * 5)
                    + 0.009 * math.sin(x * 31 - z * 7)
                    + 0.007 * math.sin(z * 29 + x * 13)
                ) * edge_fade * (0.45 + 0.55 * math.sin(t * math.pi))
                y = sign * (depth + folds)
                z += 0.016 * math.sin(x * 14) * ((1 - t) ** 7)
                vertices.append((x, y, z))
                uv_values.append(garment_uv(x, z, back))
        material_index = 1 if back else 0
        for j in range(nv):
            for i in range(nu):
                a = offset + j * (nu + 1) + i
                face = (a, a + 1, a + nu + 2, a + nu + 1)
                faces.append(face if not back else tuple(reversed(face)))
                indices.append(material_index)
    obj = make_mesh("T-shirt · Draped front and back", vertices, faces, uv_values, indices)
    finish_cloth(obj, weld=True)
    return obj


def sleeve_frame(side, t):
    start = Vector((side * 0.49, 0, 0.89))
    end = Vector((side * 1.10, 0, 0.48))
    axis = (end - start).normalized()
    cross = Vector((side * 0.65, 0, 0.76)).normalized()
    centre = start.lerp(end, t)
    radius = 0.305 - 0.052 * t
    depth = 0.215 - 0.026 * t
    return centre, axis, cross, radius, depth


def build_sleeve(side):
    vertices, faces, uv_values, indices = [], [], [], []
    rings, segments = 15, 28
    for j in range(rings + 1):
        t = j / rings
        centre, axis, cross, radius, depth = sleeve_frame(side, t)
        for i in range(segments + 1):
            theta = i / segments * math.tau
            ripple = 0.007 * math.sin(theta * 7 + t * 8) * math.sin(t * math.pi)
            point = centre + cross * (math.cos(theta) * (radius + ripple))
            point += Vector((0, math.sin(theta) * (depth + ripple), 0))
            point.z += 0.006 * math.sin(theta * 5 + t * 10) * math.sin(t * math.pi)
            vertices.append(tuple(point))
            back = math.sin(theta) >= 0
            uv_values.append(garment_uv(point.x, point.z, back))
    for j in range(rings):
        for i in range(segments):
            a = j * (segments + 1) + i
            face = (a, a + segments + 1, a + segments + 2, a + 1)
            faces.append(face)
            theta = (i + 0.5) / segments * math.tau
            indices.append(1 if math.sin(theta) >= 0 else 0)
    obj = make_mesh(f"T-shirt · {'Left' if side < 0 else 'Right'} sleeve", vertices, faces, uv_values, indices)
    finish_cloth(obj)
    return obj


def tube(name, points, radius, closed=True):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 2
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for point, value in zip(spline.points, points):
        point.co = (*value, 1)
    spline.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(trim_material)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    obj.select_set(False)
    return obj


body = build_body()
sleeves = [build_sleeve(-1), build_sleeve(1)]

collar = []
for i in range(72):
    theta = i / 72 * math.tau
    front = max(0, -math.sin(theta))
    back = max(0, math.sin(theta))
    collar.append((0.282 * math.cos(theta), 0.218 * math.sin(theta), 1.12 - 0.20 * front - 0.06 * back))
tube("T-shirt · Ribbed crew collar", collar, 0.018)

for side in (-1, 1):
    centre, axis, cross, radius, depth = sleeve_frame(side, 1)
    cuff = []
    for i in range(48):
        theta = i / 48 * math.tau
        point = centre + cross * (math.cos(theta) * radius) + Vector((0, math.sin(theta) * depth, 0))
        cuff.append(tuple(point))
    tube(f"T-shirt · {'Left' if side < 0 else 'Right'} open cuff", cuff, 0.010)

hem = []
for i in range(80):
    theta = i / 80 * math.tau
    x = 0.635 * math.cos(theta)
    z = -0.84 + 0.016 * math.sin(x * 14)
    hem.append((x, 0.217 * math.sin(theta), z))
tube("T-shirt · Curved stitched hem", hem, 0.009)

# Join the tailored pieces into one mesh while preserving front/back/trim materials.
bpy.ops.object.select_all(action="DESELECT")
for obj in list(bpy.context.scene.objects):
    if obj.type == "MESH" and obj.name.startswith("T-shirt"):
        obj.select_set(True)
bpy.context.view_layer.objects.active = body
bpy.ops.object.join()
garment = bpy.context.object
garment.name = "Fallen Saints · Tailored heavyweight T-shirt"
decimate = garment.modifiers.new("Mobile topology budget", "DECIMATE")
decimate.ratio = 0.68
decimate.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier=decimate.name)
garment.data.calc_loop_triangles()
print("GARMENT_TRIANGLES", len(garment.data.loop_triangles))
print("GARMENT_DIMENSIONS", tuple(round(v, 3) for v in garment.dimensions))

# Fixed studio used only for asset review; never exported into the shopping scene.
world = bpy.data.worlds.new("Garment review world")
bpy.context.scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.08, 0.08, 0.08, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.45


def area_light(name, location, energy, size):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0, 0, 0.2)) - obj.location).to_track_quat("-Z", "Y").to_euler()


area_light("Review · Front softbox", (0, -3, 3), 450, 3)
area_light("Review · Back softbox", (1, 3, 2), 400, 3)
area_light("Review · Edge", (-3, 0, 1), 350, 2)

camera_data = bpy.data.cameras.new("Review camera")
camera = bpy.data.objects.new("Review camera", camera_data)
bpy.context.collection.objects.link(camera)
camera_data.type = "ORTHO"
camera_data.ortho_scale = 2.95
bpy.context.scene.camera = camera
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 700
scene.render.resolution_y = 700
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = True

DESIGNS = ["severed", "creature", "roses", "signature"]
for design in DESIGNS:
    front_image = bpy.data.images.load(str(ROOT / "source-assets" / "garments" / f"{design}-front.png"), check_existing=True)
    back_image = bpy.data.images.load(str(ROOT / "source-assets" / "garments" / f"{design}-back.png"), check_existing=True)
    front_image.pack()
    back_image.pack()
    front_texture.image = front_image
    back_texture.image = back_image
    bpy.ops.object.select_all(action="DESELECT")
    garment.select_set(True)
    bpy.context.view_layer.objects.active = garment
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / f"garment-{design}.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_image_format="WEBP",
    )
    print("EXPORTED", design)

# Review both a detailed front and an illustrated back.
front_texture.image = bpy.data.images.load(str(ROOT / "source-assets" / "garments" / "severed-front.png"), check_existing=True)
back_texture.image = bpy.data.images.load(str(ROOT / "source-assets" / "garments" / "severed-back.png"), check_existing=True)
camera.location = (0, -4, 0.28)
camera.rotation_euler = (Vector((0, 0, 0.15)) - camera.location).to_track_quat("-Z", "Y").to_euler()
scene.render.filepath = str(PREVIEW / "garment-severed-front.png")
bpy.ops.render.render(write_still=True)

front_texture.image = bpy.data.images.load(str(ROOT / "source-assets" / "garments" / "creature-front.png"), check_existing=True)
back_texture.image = bpy.data.images.load(str(ROOT / "source-assets" / "garments" / "creature-back.png"), check_existing=True)
camera.location = (0, 4, 0.28)
camera.rotation_euler = (Vector((0, 0, 0.15)) - camera.location).to_track_quat("-Z", "Y").to_euler()
scene.render.filepath = str(PREVIEW / "garment-creature-back.png")
bpy.ops.render.render(write_still=True)

bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "blender" / "ritual-garments.blend"))
print("GARMENT_BUILD_COMPLETE")
