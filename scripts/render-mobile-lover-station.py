"""Render two views of a paper-model branching station with moving trains."""

import argparse
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_mobile_lover_helpers import area, box, emission, material, point


def rail(name, points, width, mat):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.resolution_u = 2
    curve.bevel_depth = width
    curve.bevel_resolution = 3
    spline = curve.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for knot, (x, y, z) in zip(spline.points, points):
        knot.co = (x, y, z, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def route(u, side):
    """One common approach and two smoothly diverging tracks in model space."""
    if u <= .45:
        return Vector((0, -3.25 + 2.6 * u / .45, .345))
    t = (u - .45) / .55
    smooth = t * t * (3 - 2 * t)
    return Vector((side * 2.2 * smooth, -.65 + 3.55 * t, .345))


def tangent(u, side):
    a = route(max(0, u - .001), side)
    b = route(min(1, u + .001), side)
    d = (b - a).normalized()
    return d, Vector((-d.y, d.x, 0))


def track_segment(start, stop, side, rails, ties):
    for offset in (-.18, .18):
        points = []
        for i in range(81):
            u = start + (stop - start) * i / 80
            _, normal = tangent(u, side)
            p = route(u, side) + offset * normal
            points.append((p.x, p.y, .375))
        rail('Continuous metal rail', points, .027, rails)
    count = max(2, round((stop - start) * 74))
    for i in range(count + 1):
        u = start + (stop - start) * i / count
        p = route(u, side)
        direction, _ = tangent(u, side)
        sleeper = box('Track sleeper', (p.x, p.y, .34), (.54, .074, .065), ties, .01)
        sleeper.rotation_euler.z = math.atan2(-direction.x, direction.y)


def branch_ballast(side, mat):
    """A flat band beneath the sleepers, not a round tube over the rails."""
    vertices = []
    for i in range(81):
        u = .45 + .55 * i / 80
        p = route(u, side)
        _, normal = tangent(u, side)
        for sign in (-1, 1):
            edge = p + normal * (.31 * sign)
            vertices.append((edge.x, edge.y, .309))
    faces = [(2*i, 2*i + 1, 2*i + 3, 2*i + 2) for i in range(80)]
    mesh = bpy.data.meshes.new('Flat ballast mesh')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new('Branch ballast', mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(mat)


def window(x, y, z, warm, trim):
    box('Window trim', (x, y, z), (.44, .036, .40), trim, .008)
    box('Window pane', (x, y - .025, z), (.36, .018, .32), warm, .005)
    box('Window mullion', (x, y - .04, z), (.02, .015, .32), trim, .003)


def tree(x, y, size, trunk, foliage, detailed=False):
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.07 * size, depth=.52 * size,
                                       location=(x, y, .34 + .26 * size))
    bpy.context.object.data.materials.append(trunk)
    clusters = ((0, 0, .88, .5), (-.18, -.02, .70, .35), (.19, .03, .72, .34))
    if detailed:
        clusters = ((0, 0, .93, .35), (-.21, -.04, .76, .30), (.20, .01, .78, .29),
                    (-.03, -.18, .72, .27), (.04, .17, .75, .28), (-.14, .11, .87, .25),
                    (.15, -.11, .88, .24))
    for dx, dy, dz, scale in clusters:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=scale * size,
                                             location=(x + dx * size, y + dy * size, .34 + dz * size))
        bpy.context.object.data.materials.append(foliage)
        for polygon in bpy.context.object.data.polygons:
            polygon.use_smooth = True


def vehicle(scene, name, color, side, duration, late, detailed=False):
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    roof = material(name + ' cream roof', (.70, .61, .47), .8)
    glass = material(name + ' dark windows', (.035, .075, .095), .4)
    tyre = material(name + ' wheels', (.028, .035, .036), .85)
    lamp, _ = emission(name + ' lamp', (1.0, .67, .36), 1.6)
    for label, pos, dims, mat in (
        ('carriage', (0, 0, .18), (.46, .76, .27), color),
        ('roof', (0, 0, .33), (.48, .78, .075), roof),
        ('window left', (-.237, 0, .21), (.014, .45, .12), glass),
        ('window right', (.237, 0, .21), (.014, .45, .12), glass),
        ('door stripe left', (-.246, -.23, .17), (.012, .026, .22), roof),
        ('door stripe right', (.246, -.23, .17), (.012, .026, .22), roof),
        ('front window', (0, .389, .22), (.29, .014, .12), glass),
        ('front light', (0, .399, .10), (.095, .018, .055), lamp),
    ):
        obj = box(name + ' ' + label, pos, dims, mat, .018)
        obj.parent = root
    for x in (-.22, .22):
        for y in (-.25, .25):
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.08, depth=.06, location=(x, y, .05),
                                               rotation=(0, math.pi / 2, 0))
            wheel = bpy.context.object
            wheel.name = name + ' wheel'
            wheel.data.materials.append(tyre)
            wheel.parent = root
    if detailed:
        # Small construction details belong to the model, and move with it.
        for side_x in (-.25, .25):
            for y in (-.16, .08):
                obj = box(name + ' window mullion', (side_x, y, .21), (.012, .016, .12), roof, .004)
                obj.parent = root
            obj = box(name + ' lower sill', (side_x, 0, .095), (.014, .67, .025), roof, .004)
            obj.parent = root
    for frame in range(1, duration + 1, 4):
        p = (frame - 1) / max(1, duration - 1)
        # The first car reaches the fork before the following car; each then
        # takes a different branch. The second view opens after the split.
        if late:
            u = (.71 if side < 0 else .62) + (.20 if side < 0 else .23) * (1 - (1 - p) ** 1.5)
        elif side < 0:
            u = .34 + .56 * p
        else:
            u = .08 + .77 * p
        position = route(u, side)
        direction, _ = tangent(u, side)
        root.location = position
        root.rotation_euler.z = math.atan2(-direction.x, direction.y)
        root.keyframe_insert(data_path='location', frame=frame)
        root.keyframe_insert(data_path='rotation_euler', frame=frame)
    return root


def station_lantern(x, y, metal, lamp):
    """A miniature metal post, shaded warm lantern, and actual pool of light."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=.022, depth=.75, location=(x, y, .735))
    pole = bpy.context.object
    pole.name = 'Tapered station lamp post'
    pole.data.materials.append(metal)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.052, depth=.045, location=(x, y, .365))
    bpy.context.object.name = 'Station lamp foot'
    bpy.context.object.data.materials.append(metal)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.048, depth=.095, location=(x, y, 1.14))
    bpy.context.object.name = 'Amber lantern glass'
    bpy.context.object.data.materials.append(lamp)
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.105, radius2=.026, depth=.065,
                                   location=(x, y, 1.215))
    bpy.context.object.name = 'Downward lantern shade'
    bpy.context.object.data.materials.append(metal)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.058, depth=.018, location=(x, y, 1.083))
    bpy.context.object.name = 'Lantern lower rim'
    bpy.context.object.data.materials.append(metal)
    # Keep the emitter outside the solid post; an embedded point source would
    # be occluded by the post and make the lantern appear unlit.
    point('Warm light on the platform', (x + .07, y - .07, 1.055), (1.0, .50, .18), 44.0, .24)


def lamp_obstructions(x, y):
    """Check the base against the track bed and bench footprints in plan view."""
    hits = []
    distance = min(math.hypot(x - p.x, y - p.y)
                   for side in (-1, 1) for p in (route(i / 1000, side) for i in range(1001)))
    # Track ballast is .31 wide from its centre; the foot radius is .052.
    if distance < .37:
        hits.append('track')
    # Bench seat .36 x .68, with space for the .052-radius lamp foot.
    if any(abs(x + .88) <= .18 + .06 and abs(y - bench_y) <= .34 + .06
           for bench_y in (-2.45, -1.05)):
        hits.append('bench')
    return hits


def build(scene, variant, duration, detailed=False, clear_lamps=False):
    rng = random.Random(275110)
    card = material('Blue card tabletop', (.055, .09, .12), .88, paper=True)
    board = material('Board exposed edge', (.27, .19, .14), .9, paper=True)
    roadbed = material('Charcoal trackbed', (.075, .09, .10), .86, paper=True)
    steel = material('Muted rail metal', (.34, .36, .34), .5)
    ties = material('Wooden sleepers', (.25, .17, .12), .9, paper=True)
    walls = material('Station painted paper', (.36, .29, .21), .87, paper=True)
    teal = material('Station roof blue', (.105, .20, .23), .83, paper=True)
    trim = material('Station window frame', (.40, .30, .21), .85)
    green = material('Miniature trees', (.10, .20, .17), .95, paper=True)
    trunk = material('Miniature trunk', (.17, .12, .08), .95)
    ground = material('Model grass', (.12, .21, .19), .95, paper=True)
    amber = material('Ochre train', (.64, .32, .10), .7)
    blue = material('Blue train', (.10, .27, .34), .7)
    light, _ = emission('Warm station glass', (1.0, .56 if detailed else .67, .25 if detailed else .38),
                        1.0 if detailed else 1.6)
    box('Table', (0, 0, -.17), (200, 200, .24), card, 0)
    box('Cut paper model foundation', (0, 0, .06), (8.7, 7.6, .35), board, .10)
    box('Painted ground', (0, 0, .25), (8.52, 7.42, .07), ground, .07)
    box('Approach roadbed', (0, -2.0, .30), (.95, 2.7, .07), roadbed, .05)
    for side in (-1, 1):
        branch_ballast(side, roadbed)
    track_segment(0, .45, -1, steel, ties)
    track_segment(.45, 1, -1, steel, ties)
    track_segment(.45, 1, 1, steel, ties)

    # Station and platform sit beside the switch, so the route is legible.
    box('Station platform', (-1.55, -1.75, .36), (2.25, 2.35, .18), walls, .06)
    box('Station building', (-2.17, -1.35, 1.0), (1.26, 1.05, 1.2), walls, .04)
    box('Station roof', (-2.17, -1.35, 1.63), (1.4, 1.18, .17), teal, .04)
    for x in (-2.50, -1.89):
        window(x, -1.885, 1.15, light, trim)
    box('Station door', (-2.17, -1.89, .72), (.25, .03, .65), trim, .01)
    for y in (-2.45, -1.05):
        box('Platform bench seat', (-.88, y, .58), (.36, .68, .06), ties, .02)
        box('Platform bench back', (-1.05, y, .76), (.05, .68, .31), ties, .02)
    box('Switch lever base', (.57, -.55, .39), (.20, .25, .08), trim, .014)
    lever = box('Switch lever', (.57, -.55, .57), (.04, .04, .34), steel, .008)
    if variant == 'first':
        lever.rotation_euler.y = -.3
        lever.keyframe_insert(data_path='rotation_euler', frame=1)
        lever.keyframe_insert(data_path='rotation_euler', frame=round(duration * .29))
        lever.rotation_euler.y = .3
        lever.keyframe_insert(data_path='rotation_euler', frame=round(duration * .38))
        lever.keyframe_insert(data_path='rotation_euler', frame=duration)
    else:
        lever.rotation_euler.y = .3
    if detailed:
        lamp_metal = material('Aged bronze lantern frame', (.09, .065, .045), .56)
        lamp_glass, _ = emission('Soft amber lantern glass', (1.0, .46, .15), .85)
        # Real joinery and a low-contrast edge add scale without visual noise.
        for y in (-2.6, -2.1, -1.6, -1.1, -.6):
            box('Platform board joint', (-1.52, y, .457), (2.1, .009, .006), trim, .001)
        for x in (-2.70, -2.35, -2.0, -1.65):
            box('Roof raised seam', (x, -1.35, 1.72), (.022, 1.05, .018), teal, .003)
        for y in (-2.45, -1.05):
            for z in (.68, .79, .90):
                box('Bench back rail', (-1.078, y, z), (.03, .62, .035), teal, .008)
    for y in (-2.6, -.95, 1.0, 2.65):
        for x in (-.78, .78):
            if clear_lamps:
                obstructions = lamp_obstructions(x, y)
                if obstructions:
                    print(f'Excluded station lamp ({x}, {y}): {", ".join(obstructions)}', flush=True)
                    continue
            if detailed:
                station_lantern(x, y, lamp_metal, lamp_glass)
            else:
                box('Platform lamp post', (x, y, .72), (.035, .035, .76), trim, .006)
                box('Platform lamp', (x, y, 1.12), (.13, .13, .08), light, .01)
                point('Soft lamp pool', (x, y, 1.07), (1, .67, .37), 1.1, .3)
    # A few folded houses and trees hint at the two destinations, without
    # adding fine bright speckles or overwhelming the tracks.
    for side in (-1, 1):
        x = side * 3.67
        box('Destination house', (x, 1.45, .87), (1.15, .95, 1.08), walls, .04)
        box('Destination roof', (x, 1.45, 1.46), (1.30, 1.1, .16), teal, .04)
        window(x, .965, .96, light, trim)
        for y in (-3.0, .25, 2.7):
            tree(x + rng.uniform(-.22, .22), y, rng.uniform(.65, .9), trunk, green, detailed)
    vehicle(scene, 'Train A', amber, -1, duration, variant == 'second', detailed)
    vehicle(scene, 'Train B', blue, 1, duration, variant == 'second', detailed)
    area('Warm tabletop key', (-5.2, -6.4, 8), (0, 0, 0), (1, .79, .60), 650, 8)
    area('Cool night fill', (5, 2, 8), (0, 0, 0), (.40, .63, 1), 470, 7)
    area('Soft paper edge', (0, 5, 5), (0, 0, 0), (.78, .84, 1), 160, 6)
    bpy.ops.object.camera_add()
    cam = bpy.context.object
    scene.camera = cam
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 10.5 if variant == 'first' else 9.2
    cam.location = (0.0, -10.6, 9.5) if variant == 'first' else (7.0, -8.1, 6.7)
    cam.rotation_euler = (Vector((0, -.12, .48)) - cam.location).to_track_quat('-Z', 'Y').to_euler()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('variant', choices=('first', 'second'))
    parser.add_argument('output', type=Path)
    parser.add_argument('--frames', type=int, required=True)
    parser.add_argument('--width', type=int, default=1280)
    parser.add_argument('--stills', default='')
    parser.add_argument('--detailed', action='store_true', help='Use the v013 lantern and miniature detailing.')
    parser.add_argument('--clear-lamps', action='store_true', help='Omit posts that intersect tracks or benches.')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    if args.frames < 24 or args.width < 320:
        parser.error('Expected at least 24 frames and width 320.')
    args.output.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_end = args.frames
    scene.render.engine = 'BLENDER_EEVEE'
    scene.eevee.taa_render_samples = 24
    scene.render.resolution_x = args.width
    scene.render.resolution_y = round(args.width * 9 / 16)
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.world = bpy.data.worlds.new('Blue paper studio')
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get('Background')
    background.inputs['Color'].default_value = (.10, .14, .20, 1)
    background.inputs['Strength'].default_value = .28
    build(scene, args.variant, args.frames, args.detailed, args.clear_lamps)
    if args.stills:
        for frame in (int(v) for v in args.stills.split(',')):
            if not 1 <= frame <= args.frames:
                parser.error('Still frame out of range.')
            scene.frame_set(frame)
            scene.render.filepath = str((args.output / f'still-{frame:04d}.png').resolve())
            bpy.ops.render.render(write_still=True)
    else:
        scene.render.filepath = str((args.output / 'frame-').resolve())
        bpy.ops.render.render(animation=True)


if __name__ == '__main__':
    main()
