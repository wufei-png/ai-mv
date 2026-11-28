"""Render paper-model city inserts for Mobile Lover with Blender in background mode."""

import argparse
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def lit_material(name, color, roughness=0.84, paper=False):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = roughness
    if paper:
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 116
        noise.inputs['Detail'].default_value = 2
        bump = nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.25
        bump.inputs['Distance'].default_value = 0.052
        material.node_tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
        material.node_tree.links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    return material


def emission(name, color, power):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    light = nodes.new('ShaderNodeEmission')
    light.inputs['Color'].default_value = (*color, 1)
    light.inputs['Strength'].default_value = power
    output = nodes.new('ShaderNodeOutputMaterial')
    material.node_tree.links.new(light.outputs[0], output.inputs['Surface'])
    return material, light.inputs['Strength']


def box(name, position, size, material, bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    if bevel:
        edge = obj.modifiers.new('Cut card edges', 'BEVEL')
        edge.width = bevel
        edge.segments = 2
        obj.modifiers.new('Face normals', 'WEIGHTED_NORMAL')
    return obj


def point(name, origin, color, power, radius):
    bpy.ops.object.light_add(type='POINT', location=origin)
    obj = bpy.context.object
    obj.name = name
    obj.data.color = color
    obj.data.energy = power
    obj.data.shadow_soft_size = radius
    return obj.data


def area(name, origin, aim, color, power, size):
    bpy.ops.object.light_add(type='AREA', location=origin)
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = (Vector(aim) - obj.location).to_track_quat('-Z', 'Y').to_euler()
    obj.data.color, obj.data.energy, obj.data.size = color, power, size


def key(value, path, samples):
    for frame, number in samples:
        setattr(value, path, number)
        value.keyframe_insert(data_path=path, frame=frame)


def add_traffic(scene, roadside_lamps=False):
    """Animate independent model cars on a lit road separating the two towns."""
    asphalt = lit_material('Road charcoal card', (0.052, 0.069, 0.076), 0.8)
    marking = lit_material('Road markings', (0.72, 0.61, 0.46), 0.85)
    metal = lit_material('Streetlamp dark metal', (0.075, 0.10, 0.105), 0.62)
    cars = [lit_material('Car terracotta', (0.42, 0.17, 0.11), 0.58),
            lit_material('Car blue', (0.12, 0.28, 0.34), 0.58)]
    glass = lit_material('Car glass', (0.052, 0.10, 0.125), 0.35)
    rubber = lit_material('Car wheels', (0.018, 0.022, 0.025), 0.8)
    headlight, _ = emission('Warm vehicle lamps', (1.0, 0.72, 0.40), 2.3)
    streetlight, street_power = emission('Street lights', (1.0, 0.65, 0.34), 1.7)
    box('Road between the two cities', (0, 0, 0.305), (1.38, 7.3, 0.035), asphalt, 0.015)
    for y in (-3, -2.25, -1.5, -.75, 0, .75, 1.5, 2.25, 3):
        box('Road center dash', (0, y, 0.327), (.022, .28, .006), marking, 0)
    for x in (-.59, .59):
        box('Road edge marking', (x, 0, .327), (.018, 7.1, .006), marking, 0)
        # The road reaches x=+/-.69 and the two city tiles begin at +/-.805.
        # Fit the curb between them, leaving the traffic lanes unobstructed.
        lamp_x = math.copysign(.7475, x) if roadside_lamps else x
        if roadside_lamps:
            box('Roadside curb supporting lamps', (lamp_x, 0, .325), (.115, 7.3, .045), asphalt, .008)
        for y in (-1.8, 0, 1.8):
            box('Streetlamp pole', (lamp_x, y, .75), (.045, .045, .85), metal, .008)
            box('Streetlamp arm', (lamp_x - math.copysign(.09, lamp_x), y, 1.18), (.20, .05, .05), metal, .008)
            box('Streetlamp glowing head', (lamp_x - math.copysign(.18, lamp_x), y, 1.145), (.09, .12, .05), streetlight, .012)
            light = point('Street light pool', (lamp_x - math.copysign(.18, lamp_x), y, 1.12), (1, .65, .36), 1.0, .35)
            key(light, 'energy', [(1, .55), (int(scene.frame_end * .55), 1.3), (scene.frame_end, 1.05)])
    key(street_power, 'default_value', [(1, 1.1), (int(scene.frame_end * .55), 2.0), (scene.frame_end, 1.65)])
    for idx, (x, start, finish) in enumerate(((-.27, -3.2, 3.2), (.27, 3.2, -3.2))):
        root = bpy.data.objects.new(f'Car {idx + 1} animated chassis', None)
        scene.collection.objects.link(root)
        if idx:
            root.rotation_euler.z = math.pi
        for name, loc, size, material in [
            ('Body', (0, 0, .105), (.30, .57, .13), cars[idx]),
            ('Cabin', (0, -.035, .20), (.245, .29, .12), glass),
            ('Roof', (0, -.04, .267), (.23, .25, .035), cars[idx]),
            ('Front lamp L', (-.105, .288, .115), (.055, .014, .04), headlight),
            ('Front lamp R', (.105, .288, .115), (.055, .014, .04), headlight),
        ]:
            obj = box(f'Car {idx + 1} {name}', loc, size, material, .012)
            obj.parent = root
        for wx in (-.155, .155):
            for wy in (-.18, .18):
                obj = box(f'Car {idx + 1} wheel', (wx, wy, .075), (.035, .105, .10), rubber, .015)
                obj.parent = root
        root.location = (x, start, .33)
        root.keyframe_insert(data_path='location', frame=1)
        root.location = (x, finish, .33)
        root.keyframe_insert(data_path='location', frame=scene.frame_end)
        action = root.animation_data.action
        curves = (action.fcurves if hasattr(action, 'fcurves') else
                  action.layers[0].strips[0].channelbag(root.animation_data.action_slot).fcurves)
        for curve in curves:
            for keyframe in curve.keyframe_points:
                keyframe.interpolation = 'LINEAR'


def make_city(scene, variant, roadside_lamps=False):
    rng = random.Random(275101)
    table = lit_material('Slate drawing paper', (0.044, 0.067, 0.087), paper=True)
    water = lit_material('Inked blue card', (0.062, 0.122, 0.145), 0.49, paper=True)
    edge = lit_material('Kraft board edges', (0.24, 0.148, 0.092), paper=True)
    paper = [
        lit_material('Blue-grey board', (0.108, 0.173, 0.222), paper=True),
        lit_material('Warm unbleached card', (0.40, 0.31, 0.22), paper=True),
        lit_material('Terracotta board', (0.245, 0.114, 0.087), paper=True),
        lit_material('Weathered teal board', (0.108, 0.234, 0.218), paper=True),
    ]
    stripe = lit_material('Window and roof trim', (0.52, 0.395, 0.266), paper=True)
    dark_glass = lit_material('Unlit windows', (0.019, 0.044, 0.063), 0.37)
    warm, office_power = emission('Office window', (1.0, 0.59, 0.28), 2.5)
    peach, home_power = emission('Apartment window', (1.0, 0.46, 0.20), 2.1)
    distant, _ = emission('Distant rooms', (0.89, 0.68, 0.44), 0.72)
    copper, _ = emission('Copper aperture', (1.0, 0.36, 0.14), 0.48)

    box('Paper tabletop', (0, 0, -0.22), (200, 200, 0.3), table, 0)
    box('Paper channel', (0, 0.4, -0.041), (1.32, 8.2, 0.068), water, 0.05)
    for side in (-1, 1):
        x = side * 2.97
        box('Layered city tile', (x, 0, 0.09), (4.33, 5.05, 0.28), edge, 0.08)
        box('Paper streets', (x, 0, 0.244), (4.25, 4.98, 0.07), paper[0 if side == -1 else 3], 0.05)
        for j in range(5):
            box('Scored street seam', (x + (j - 2) * 0.63, -1.72, 0.286), (0.028, 1.33, 0.01), edge, 0)
        for i, (offset, y) in enumerate([(-1.32, 1.31), (-0.35, 1.68), (0.92, 1.54), (1.48, 0.43), (-1.53, -0.35)]):
            xpos, h = x + offset, rng.uniform(0.53, 1.52)
            w, d = rng.uniform(0.62, 0.91), rng.uniform(0.65, 0.96)
            box('Folded card building', (xpos, y, 0.28 + h / 2), (w, d, h), paper[(i + (side == 1)) % len(paper)])
            box('Rooftop lip', (xpos, y, 0.285 + h), (w + 0.05, d + 0.04, 0.08), edge)
            for row in range(max(1, int(h / 0.22))):
                for col in (-1, 1):
                    if rng.random() > 0.2:
                        box('Card window', (xpos + col * w / 4, y - d / 2 - 0.018, 0.42 + 0.20 * row),
                            (0.16, 0.036, 0.084), distant if rng.random() > 0.69 else dark_glass, 0.006)

    for x, w, d, h, body, panes in [
        (-2.68, 1.63, 1.24, 2.17, paper[0], warm),
        (2.68, 1.57, 1.35, 1.63, paper[1], peach),
    ]:
        y = -0.74
        box('Story building', (x, y, 0.28 + h / 2), (w, d, h), body, 0.05)
        box('Folded roof', (x, y, h + 0.32), (w + 0.14, d + 0.14, 0.15), edge, 0.028)
        yf = y - d / 2 - 0.018
        for i in range(3):
            z = h + 0.067 - i * 0.38
            for j in (-1, 1):
                xf = x + j * 0.38
                box('Window frame', (xf, yf, z), (0.62, 0.083, 0.30), stripe, 0.010)
                pane = panes if i == 0 and j * x > 0 else dark_glass
                box('Recessed colored paper window', (xf, yf - 0.019, z), (0.56, 0.068, 0.242), pane, 0.006)
                box('Window mullion', (xf, yf - 0.065, z), (0.022, 0.031, 0.245), stripe, 0)
                box('Crossbar', (xf, yf - 0.065, z), (0.56, 0.029, 0.020), stripe, 0)
            box('Folded horizontal sill', (x, yf, z - 0.178), (w + 0.07, 0.14, 0.035), edge, 0.006)
        for i in range(4):
            box('Entrance board step', (x, yf - 0.16 - 0.09 * i, 0.32 - i * 0.015),
                (0.52 + i * 0.11, 0.12, 0.11), edge, 0.01)
    office_spill = point('Office spill', (-3.06, -1.53, 2.16), (1.0, 0.59, 0.33), 5, 0.34)
    home_spill = point('Home spill', (3.06, -1.57, 1.62), (1.0, 0.44, 0.23), 4.2, 0.31)

    # A low thread lies over the board like a route drawn between two addresses.
    curve = bpy.data.curves.new('Copper thread over the map', 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = 0.012
    curve.resolution_u = 24
    spline = curve.splines.new('BEZIER')
    spline.bezier_points.add(2)
    for knot, place in zip(spline.bezier_points,
                           [(-2.58, -2.17, 0.306), (0.0, -2.47, 0.34), (2.59, -2.16, 0.306)]):
        knot.co = place
        knot.handle_left_type = knot.handle_right_type = 'AUTO'
    route = bpy.data.objects.new('Thread between places', curve)
    scene.collection.objects.link(route)
    curve.materials.append(copper)
    route.hide_render = variant == 'distance'

    # The exterior lighting stays constant while the windows tell the story.
    end = scene.frame_end
    if variant == 'distance':
        key(home_power, 'default_value', [(1, 2.2), (int(end * 0.54), 2.2), (int(end * 0.75), 0.045), (end, 0.045)])
        key(home_spill, 'energy', [(1, 5.2), (int(end * 0.54), 5.2), (int(end * 0.75), 0.15), (end, 0.15)])
    elif variant in ('interlude', 'traffic'):
        key(office_power, 'default_value', [(1, 2.5), (end, 1.1)])
        key(home_power, 'default_value', [(1, 0.7), (end, 2.9)])
    else:
        key(office_power, 'default_value', [(1, 2.2), (end, 0.4)])
        key(home_power, 'default_value', [(1, 1.9), (end, 1.1)])
        key(office_spill, 'energy', [(1, 4.7), (end, 0.45)])

    area('Warm table key', (-5.5, -4.6, 7.2), (0, 0, 0), (1.0, 0.79, 0.59), 760, 8)
    area('Blue night wash', (4.5, 1.0, 7.0), (0, 0, 0), (0.34, 0.60, 1.0), 570, 7)
    area('Paper edge', (0, 4.5, 4.0), (0, 0, 0), (0.77, 0.83, 1.0), 240, 6)

    if variant == 'traffic':
        add_traffic(scene, roadside_lamps)

    bpy.ops.object.camera_add()
    cam = bpy.context.object
    scene.camera = cam
    cam.data.type = 'ORTHO'
    views = {
        'distance': [((0.34, -9.9, 7.4), (0, -0.02, 0.73), 11.46),
                     ((0.95, -10.7, 7.7), (0, -0.08, 0.64), 12.65)],
        'interlude': [((-1.55, -9.3, 7.0), (-0.7, -0.04, 0.75), 10.8),
                      ((1.55, -9.9, 7.3), (0.85, -0.08, 0.69), 11.5)],
        'traffic': [((-0.9, -9.9, 8.0), (-0.15, 0, 0.55), 10.3),
                    ((0.9, -10.2, 8.3), (0.15, 0, 0.55), 10.8)],
        'farewell': [((1.1, -9.0, 8.4), (0.1, -0.15, 0.65), 11.27),
                     ((0.45, -10.15, 9.2), (0.08, -0.16, 0.62), 13.8)],
    }
    for frame, (position, target, scale) in zip((1, end), views[variant]):
        cam.location = position
        cam.rotation_euler = (Vector(target) - cam.location).to_track_quat('-Z', 'Y').to_euler()
        cam.data.ortho_scale = scale
        cam.keyframe_insert(data_path='location', frame=frame)
        cam.keyframe_insert(data_path='rotation_euler', frame=frame)
        cam.data.keyframe_insert(data_path='ortho_scale', frame=frame)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('variant', choices=('distance', 'interlude', 'traffic', 'farewell'))
    parser.add_argument('output', type=Path)
    parser.add_argument('--frames', type=int, default=96)
    parser.add_argument('--still', action='store_true')
    parser.add_argument('--still-frame', type=int, default=14)
    parser.add_argument('--roadside-lamps', action='store_true', help='Place traffic lamps on a supported curb outside the road.')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    if args.frames < 24 or not 1 <= args.still_frame <= args.frames:
        parser.error('Use at least 24 frames.')
    if args.roadside_lamps and args.variant != 'traffic':
        parser.error('Roadside lamps apply only to the traffic variant.')
    args.output.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_end = args.frames
    scene.render.engine = 'BLENDER_EEVEE'
    scene.eevee.taa_render_samples = 8
    scene.render.resolution_x = 960
    scene.render.resolution_y = 540
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.world = bpy.data.worlds.new('Blue paper studio')
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get('Background')
    background.inputs['Color'].default_value = (0.105, 0.145, 0.207, 1.0)
    background.inputs['Strength'].default_value = 0.30
    make_city(scene, args.variant, args.roadside_lamps)
    if args.still:
        scene.frame_set(args.still_frame)
        scene.render.filepath = str((args.output / 'preview.png').resolve())
        bpy.ops.render.render(write_still=True)
    else:
        scene.render.filepath = str((args.output / 'frame-').resolve())
        bpy.ops.render.render(animation=True)


if __name__ == '__main__':
    main()
