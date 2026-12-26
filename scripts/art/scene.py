"""Renders the landing artwork: a wizard hat, a glass orb, a tower and a wand on folds of silk.

blender -b --python-exit-code 1 -P scripts/art/scene.py -- <wide|tall|ward|tower|tower-tall|wand|wand-tall> <out.png> [samples] [scale%]
"""
import math
import sys

import bpy
import numpy as np
from mathutils import Vector, noise

args = sys.argv[sys.argv.index("--") + 1:]
shot, out = args[0], args[1]
samples = int(args[2]) if len(args) > 2 else 64
percent = int(args[3]) if len(args) > 3 else 100

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
HAT_SCALE = 0.82


def material(name, color, rough, metallic=0.0, sheen=0.0, coat=0.0, transmission=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Sheen Weight"].default_value = sheen
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Transmission Weight"].default_value = transmission
    return mat


def grid_mesh(name, rows, mat, close=True, subdiv=0):
    """Skins a list of vertex rows of equal length."""
    n = len(rows[0])
    verts = [v for row in rows for v in row]
    faces = []
    for i in range(len(rows) - 1):
        for j in range(n if close else n - 1):
            k = (j + 1) % n
            faces.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    if subdiv:
        mod = obj.modifiers.new("subdiv", "SUBSURF")
        mod.levels = mod.render_levels = subdiv
    return obj


def smooth(t):
    return t * t * (3 - 2 * t)


def catmull(points, t):
    points = np.array(points, float)
    n = len(points) - 1
    f = min(max(t, 0), 1) * n
    i = min(int(f), n - 1)
    u = f - i
    p = [points[max(0, min(n, i + k))] for k in (-1, 0, 1, 2)]
    return 0.5 * (2 * p[1] + (p[2] - p[0]) * u + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * u * u
                  + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * u ** 3)


SPINE = [(0, 0), (-0.06, 0.62), (-0.1, 1.25), (0.02, 1.9), (0.42, 2.45), (1.0, 2.5), (1.5, 2.16)]
RADII = [1.12, 0.94, 0.76, 0.6, 0.42, 0.22, 0.03]
SEG = 128


def crown_ring(t, grow=0.0):
    x, z = catmull(SPINE, t)
    d = np.array(catmull(SPINE, t + 0.01)) - np.array(catmull(SPINE, t - 0.01))
    d /= np.linalg.norm(d)
    side = np.array([d[1], -d[0]])
    r = float(catmull([[v] for v in RADII], t)[0]) + grow
    ring = []
    for j in range(SEG):
        a = j / SEG * math.tau
        # Slouch creases gather where the crown bends
        gather = math.exp(-((t - 0.6) / 0.16) ** 2)
        crease = 0.075 * gather * math.sin(t * 58 + 1.5 * math.cos(a) + 0.8 * math.sin(2 * a))
        soft = 0.05 * noise.noise(Vector((math.cos(a) * 1.1, math.sin(a) * 1.1, t * 3.5)))
        rr = r * (1 + crease) + soft * min(1, r * 2) * (1 if t > 0.12 else t / 0.12)
        u, v = math.cos(a) * rr, math.sin(a) * rr
        ring.append((x + side[0] * u, v, z + side[1] * u))
    return ring


def build_hat(felt, band):
    rows = []
    for i in range(26):
        s = i / 25
        r = 2.35 + (1.12 - 2.35) * s
        lift = (1 - s) ** 1.6
        rows.append([
            (math.cos(a) * r * 1.04, math.sin(a) * r,
             lift * (0.13 * math.sin(2 * a + 0.6) + 0.07 * math.sin(3 * a + 2)) - 0.05 * math.sin(math.pi * s))
            for a in (j / SEG * math.tau for j in range(SEG))])
    rows += [crown_ring(t) for t in np.linspace(0.004, 1, 110)]
    hat = grid_mesh("hat", rows, felt)
    solid = hat.modifiers.new("felt", "SOLIDIFY")
    solid.thickness = 0.05
    bevel = hat.modifiers.new("subdiv", "SUBSURF")
    bevel.levels = bevel.render_levels = 1

    ts = np.linspace(0.02, 0.115, 12)
    strip = [crown_ring(t, 0.02 + 0.035 * math.sin(math.pi * i / 11)) for i, t in enumerate(ts)]
    grid_mesh("band", strip, band, subdiv=1)
    parts = [bpy.data.objects["hat"], bpy.data.objects["band"]]
    root = bpy.data.objects.new("hat-root", None)
    scene.collection.objects.link(root)
    for p in parts:
        p.parent = root
    return root


def build_star(loc, size, mat, tilt):
    rows = []
    n = 160
    for side in (1, -1):
        for i in range(25):
            q = i / 24 if side == 1 else 1 - i / 24
            if side == -1 and i == 0:
                continue
            row = []
            for j in range(n):
                a = j / n * math.tau
                c, s = abs(math.cos(a)), abs(math.sin(a))
                r = (c ** 0.62 + s ** 0.62) ** (-1 / 0.62)
                rim = max(q, 0.001)
                z = side * 0.2 * (1 - rim ** 2) ** 0.62
                row.append((math.cos(a) * r * rim, z, math.sin(a) * r * rim * 1.12))
            rows.append(row)
    star = grid_mesh("star", rows, mat)
    star.scale = (size,) * 3
    star.location = loc
    star.rotation_euler = tilt
    return star


def build_silk(mat):
    n = 420
    rows = []
    for i in range(n):
        y = -9 + 26 * i / (n - 1)
        row = []
        for j in range(n):
            x = -15 + 30 * j / (n - 1)
            warp = noise.noise(Vector((x * 0.13, y * 0.13, 3.1))) * 3.2
            phase = x * 0.42 + y * 0.95 + warp
            ridge = 1 - abs(math.sin(phase * 0.62)) ** 0.8
            z = 0.62 * smooth(ridge) + 0.5 * noise.noise(Vector((x * 0.2, y * 0.2, 8)))
            # Calm under the hat, rising into a backdrop far away
            near = math.exp(-((x - HAT.x) ** 2 + (y - HAT.y) ** 2) / 7.5)
            z = z * (1 - near) + 0.02 * near
            z += 0.052 * max(0, y - 2) ** 2
            row.append((x, y, z - 0.1))
        rows.append(row)
    return grid_mesh("silk", rows, mat, close=False)


def revolve(name, profile, loc, mat, bend=0.0):
    """Turns (radius, height) pairs around the vertical axis."""
    rows = []
    for r, z in profile:
        rows.append([(math.cos(j / 96 * math.tau) * r + bend * max(0, z) ** 2, math.sin(j / 96 * math.tau) * r, z)
                     for j in range(96)])
    obj = grid_mesh(name, rows, mat)
    obj.location = loc
    return obj


def build_tower(base, stone, roof, trim, lit):
    revolve("body", [(0.98, -0.6), (0.86, 0), (0.7, 0.5), (0.62, 1.1), (0.58, 1.8), (0.58, 2.35), (0.62, 2.5),
                     (0.8, 2.66), (0.82, 2.7), (0.82, 3.12), (0.8, 3.16), (0, 3.16)], base, stone)
    for z, r in ((0.52, 0.71), (2.7, 0.84)):
        revolve("ring", [(r - 0.04, z - 0.05), (r + 0.03, z - 0.04), (r + 0.045, z), (r + 0.03, z + 0.04), (r - 0.04, z + 0.05)],
                base, trim)
    cone = [(0, -0.02), (1.02, -0.02), (1.06, 0.0), (1.02, 0.05)]
    cone += [(0.98 * (1 - t) ** 1.25 + 0.012, 0.06 + 1.95 * t) for t in np.linspace(0.02, 1, 40)]
    revolve("roof", cone, base + Vector((0, 0, 3.14)), roof, bend=0.07)

    # Arched windows, facing the camera
    for angle, z, r, size in ((-100, 2.92, 0.83, 0.13), (-62, 2.92, 0.83, 0.13), (-138, 2.92, 0.83, 0.13),
                              (-80, 1.62, 0.59, 0.13), (-112, 0.98, 0.64, 0.11)):
        a = math.radians(angle)
        outline = [(-size, -size * 1.25), (size, -size * 1.25)]
        outline += [(math.cos(t) * size, math.sin(t) * size) for t in np.linspace(0, math.pi, 24)]
        verts = []
        for depth in (-0.06, 0.02):
            for u, v in outline:
                rr = r + depth
                verts.append((base.x + math.cos(a) * rr - math.sin(a) * u, base.y + math.sin(a) * rr + math.cos(a) * u, base.z + z + v))
        n = len(outline)
        faces = [tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        mesh = bpy.data.meshes.new("window")
        mesh.from_pydata(verts, [], faces)
        mesh.materials.append(lit)
        scene.collection.objects.link(bpy.data.objects.new("window", mesh))


def build_wand(tip, tilt, wood, trim):
    """A wand whose tip sits at `tip`, with the handle hanging below it."""
    root = bpy.data.objects.new("wand", None)
    scene.collection.objects.link(root)
    parts = [
        revolve("shaft", [(0.0, 0.0), (0.05, 0.0), (0.065, -0.3), (0.11, -2.75), (0.11, -2.8)], (0, 0, 0), wood),
        revolve("handle", [(0.11, -2.75), (0.15, -2.85), (0.135, -3.15), (0.165, -3.6), (0.15, -3.95), (0.17, -4.05), (0, -4.05)],
                (0, 0, 0), wood),
        revolve("cap", [(0, 0.07), (0.045, 0.055), (0.075, 0), (0.08, -0.06), (0.08, -0.26), (0.06, -0.28)], (0, 0, 0), trim),
        revolve("pommel", [(0.1, -4.0)] + [(math.sin(t) * 0.2, -4.17 + math.cos(t) * 0.2) for t in np.linspace(0.5, math.pi, 24)],
                (0, 0, 0), trim),
    ]
    for z, radius in ((-2.78, 0.15), (-2.92, 0.165)):
        parts.append(revolve("collar", [(radius - 0.06, z - 0.05), (radius, z - 0.045), (radius + 0.025, z), (radius, z + 0.045),
                                        (radius - 0.06, z + 0.05)], (0, 0, 0), trim))
    for part in parts:
        part.parent = root
    root.location, root.rotation_euler = tip, tilt


def build_moon(loc, size, mat):
    outer = [(math.cos(t), math.sin(t)) for t in np.linspace(math.radians(50), math.radians(310), 90)]
    tip = outer[-1]
    center, radius = 0.52, math.hypot(outer[0][0] - 0.52, outer[0][1])
    start = math.atan2(tip[1], tip[0] - center) % math.tau
    end = math.atan2(outer[0][1], outer[0][0] - center)
    inner = [(center + math.cos(t) * radius, math.sin(t) * radius) for t in np.linspace(start, end, 70)[1:-1]]
    curve = bpy.data.curves.new("moon", "CURVE")
    curve.dimensions, curve.fill_mode = "2D", "BOTH"
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = 0.05, 0.07, 6
    spline = curve.splines.new("POLY")
    points = outer + inner
    spline.points.add(len(points) - 1)
    for point, (x, y) in zip(spline.points, points):
        point.co = (x, y, 0, 1)
    spline.use_cyclic_u = True
    curve.materials.append(mat)
    obj = bpy.data.objects.new("moon", curve)
    obj.location, obj.scale = loc, (size,) * 3
    obj.rotation_euler = (math.radians(84), math.radians(-18), math.radians(8))
    scene.collection.objects.link(obj)


def area(loc, target, color, energy, size):
    light = bpy.data.lights.new("area", "AREA")
    light.color, light.energy, light.size = color, energy, size
    obj = bpy.data.objects.new("area", light)
    obj.location = loc
    obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(obj)


def camera(loc, target, lens):
    cam = bpy.data.cameras.new("cam")
    cam.lens = lens
    cam.sensor_fit = "HORIZONTAL"
    obj = bpy.data.objects.new("cam", cam)
    obj.location = loc
    obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(obj)
    scene.camera = obj


silk = material("silk", (0.36, 0.29, 0.80), 0.4, sheen=0.25)
felt = material("felt", (0.022, 0.012, 0.085), 0.5, sheen=0.06)
gold = material("gold", (1.0, 0.66, 0.0), 0.28, metallic=0.2, coat=0.5)

world = bpy.data.worlds.new("world")
scene.world = world
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.80, 0.78, 1.0, 1)
bg.inputs[1].default_value = 0.55

if shot == "wide":
    HAT = Vector((2.85, 0.6, 0))
    camera((0, -13.5, 4.3), (0, 0.6, 1.55), 50)
    size = (2400, 1260)
elif shot == "tall":
    HAT = Vector((0, 0.6, 0))
    camera((0, -13.5, 4.3), (0.1, 0.6, -1.15), 92)
    size = (1200, 2080)
elif shot == "tower":
    HAT = Vector((2.9, 0.6, 0))
    camera((0, -14.5, 3.4), (0, 0.6, 2.5), 46)
    size = (2400, 1240)
elif shot == "tower-tall":
    HAT = Vector((0, 0.6, 0))
    camera((0, -14.5, 3.4), (0, 0.6, 0.9), 88)
    size = (1200, 1900)
elif shot == "wand":
    HAT = Vector((2.6, 0.6, 0))
    camera((0, -13.5, 4.3), (0, 0.6, 1.7), 50)
    size = (2400, 1000)
elif shot == "wand-tall":
    HAT = Vector((0, 0.6, 0))
    camera((0, -13.5, 4.3), (0.12, 0.6, 1.75), 88)
    size = (1200, 1200)
else:
    HAT = Vector((0, 0.6, 0))
    camera((0, -11, 3.4), (0, 0.6, 1.5), 50)
    size = (1400, 1400)

night = shot.startswith("tower")
if night:
    silk = material("night-silk", (0.085, 0.042, 0.17), 0.45, sheen=0.12)
    bg.inputs[0].default_value = (0.26, 0.19, 0.46, 1)
    bg.inputs[1].default_value = 0.35

build_silk(silk)
if night:
    stone = material("stone", (0.50, 0.42, 0.70), 0.5)
    lit = material("lit", (1.0, 0.7, 0.1), 0.5)
    lamp = next(n for n in lit.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    lamp.inputs["Emission Color"].default_value = (1.0, 0.55, 0.06, 1)
    lamp.inputs["Emission Strength"].default_value = 2.6
    build_tower(HAT, stone, felt, gold, lit)
    build_moon(HAT + Vector((-1.75, 1.2, 4.0)), 0.52, gold)
    build_star(HAT + Vector((1.6, 0.4, 3.75)), 0.2, gold, (0.1, 0.15, -0.3))
    build_star(HAT + Vector((-1.5, 0, 2.3)), 0.14, gold, (0.1, -0.2, 0.3))
elif shot.startswith("wand"):
    wood = material("wood", (0.040, 0.018, 0.095), 0.45)
    build_wand(HAT + Vector((-0.75, 0, 2.55)), (math.radians(10), math.radians(-52), 0), wood, gold)
    for x, z, scale, turn in ((-1.2, 2.95, 0.4, 0.3), (-0.45, 3.2, 0.2, -0.3), (-1.75, 2.3, 0.18, -0.2), (-1.95, 3.3, 0.13, 0.4),
                              (0.3, 2.85, 0.11, 0.2)):
        build_star(HAT + Vector((x, -0.2, z)), scale, gold, (0.1, turn / 2, turn))
elif shot != "ward":
    hat = build_hat(felt, gold)
    hat.location = HAT + Vector((0, 0, 0.16))
    hat.scale = (HAT_SCALE,) * 3
    hat.rotation_euler = (math.radians(-4), math.radians(-5), math.radians(-14))
    build_star(HAT + Vector((-0.95, -0.4, 3.0)), 0.42, gold, (0.1, 0.2, 0.35))
    build_star(HAT + Vector((-0.2, 0.2, 3.6)), 0.2, gold, (0, -0.2, -0.4))
    build_star(HAT + Vector((1.6, -0.6, 1.25)), 0.26, gold, (0.1, 0.15, -0.3))
else:
    glass = material("glass", (0.93, 0.92, 1.0), 0.02, transmission=1.0)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=1.6, location=HAT + Vector((0, 0, 1.62)))
    orb = bpy.context.object
    bpy.ops.object.shade_smooth()
    shell = orb.modifiers.new("shell", "SOLIDIFY")
    shell.thickness = 0.05
    orb.data.materials.append(glass)
    build_star(HAT + Vector((0, 0, 1.62)), 0.85, gold, (0.05, 0.1, 0.3))

if night:
    area((-8, -4, 8), HAT + Vector((0, 0, 2)), (0.86, 0.78, 1.0), 800, 3)
    area((8, 3, 6), HAT + Vector((0, 0, 2)), (0.66, 0.46, 1.0), 900, 3)
else:
    area((-7, -5, 8), HAT + Vector((0, 0, 1)), (1.0, 0.86, 0.62), 1100, 4)
    area((8, 3, 6), HAT + Vector((0, 0, 1.6)), (0.62, 0.55, 1.0), 900, 4)
    area((0, 9, 9), (0, 9, 1), (1.0, 0.8, 0.7), 700, 8)

scene.render.engine = "CYCLES"
scene.cycles.samples = samples
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0.3
scene.render.resolution_x, scene.render.resolution_y = size
scene.render.resolution_percentage = percent
scene.render.filepath = out
bpy.ops.render.render(write_still=True)
