"""Build the visual dock GLBs from editable millimeter CAD profiles.

uv run --python 3.12 --with cadquery --with trimesh scripts/build-dock-meshes.py
"""

import argparse

from math import cos, radians, sin
from pathlib import Path

import cadquery as cq
import numpy as np
import trimesh

OUT = Path(__file__).resolve().parents[1] / "public/models/dock"
Z = cq.Vector(0, 0, 1)
ORIGIN = cq.Vector(0, 0, 0)


def wheel():
    """Molded polyethylene shell with two dished faces and a through-bore."""
    outline = (
        cq.Workplane("XZ")
        .moveTo(35, -86).lineTo(60, -86)
        .threePointArc((72, -78), (83, -48)).lineTo(188, -48)
        .threePointArc((211, -58), (235, -82)).lineTo(265, -82)
        .threePointArc((282, -76), (290, -47))
        .threePointArc((292.5, 0), (290, 47))
        .threePointArc((282, 76), (265, 82)).lineTo(235, 82)
        .threePointArc((211, 58), (188, 48)).lineTo(83, 48)
        .threePointArc((72, 78), (60, 86)).lineTo(35, 86).close()
    )
    shell = outline.revolve(360, (0, 0), (0, 1)).val()

    recesses = []
    for i in range(6):
        angle = radians(60 * i)
        for side in (-1, 1):
            pocket = (
                cq.Workplane("XY", origin=(134 * cos(angle), 134 * sin(angle), side * 24))
                .slot2D(101, 65, angle=60 * i).extrude(side * 72).val()
            )
            recesses.append(pocket)

    tread = []
    for i in range(26):
        angle = i * 360 / 26
        for side in (-1, 1):
            groove = (
                cq.Workplane("XY").box(24, 19, 73).edges("|Z").fillet(5).val()
                .rotate(ORIGIN, cq.Vector(1, 0, 0), side * 16)
                .translate(cq.Vector(294, 0, side * 53))
                .rotate(ORIGIN, Z, angle)
            )
            tread.append(groove)
    return shell.cut(*recesses, *tread)


def cleat():
    """Rounded cast cleat with bored base and lofted horns."""
    base = cq.Workplane("XY").box(141, 52, 11, centered=(True, True, False)).edges("|Z").fillet(9)
    base = base.faces(">Z").workplane().pushPoints([(-51, 0), (51, 0)]).hole(8.5)
    risers = [
        cq.Workplane("XY").workplane(offset=8).center(x, 0).ellipse(20, 16)
        .workplane(offset=44).ellipse(15, 11).loft().val()
        for x in (-31, 31)
    ]
    stations = [(-112, 60, 4.5, 6), (-90, 53, 10, 10), (-44, 48, 15, 12), (0, 47, 15, 12),
                (44, 48, 15, 12), (90, 53, 10, 10), (112, 60, 4.5, 6)]
    beam = cq.Workplane("YZ")
    prev = 0
    z_prev = 0
    for x, z, depth, height in stations:
        beam = beam.workplane(offset=x - prev).center(0, z - z_prev).ellipse(depth, height)
        prev, z_prev = x, z
    return base.val().fuse(*risers, beam.loft().val())


def bracket():
    """Post sleeve welded to a slide-on rail saddle, with the set screw bore."""
    sleeve = cq.Workplane("XY").circle(35).circle(25.7).extrude(87).translate((0, 0, -43.5))
    plate = cq.Workplane("XY").box(92, 16, 77).edges("|Y").fillet(7).translate((0, 37, 0))
    lips = [
        cq.Workplane("XY").box(92, 24, 11).edges("|Y").fillet(2).translate((0, 47, z)).val()
        for z in (-33, 33)
    ]
    screw = cq.Solid.makeCylinder(5.2, 20, cq.Vector(0, -39, 0), cq.Vector(0, 1, 0))
    return sleeve.val().fuse(plate.val(), *lips).cut(screw)


LENGTH = 609.6
WIDTH = 1219.2
SEAM = 3.35


def slab(length, width, thickness, x, z, radius):
    return (
        cq.Workplane("XY").box(length, width, thickness)
        .edges("|Z").fillet(radius).val()
        .translate(cq.Vector(x, -WIDTH / 2, z))
    )


def wood_panel():
    base = slab(LENGTH - 2 * SEAM, WIDTH - 2 * SEAM, 14, LENGTH / 2, -10.5, 5)
    planks = [
        slab(146.7 if i in (0, 3) else 148.7, WIDTH - 2 * SEAM, 6.4,
             (i + 0.5) * LENGTH / 4, -3.2, 2.9)
        for i in range(4)
    ]
    ribs = [
        slab(8.5, WIDTH - 2 * SEAM - 8, 25.0, x, -25.6, 1.9)
        for x in (8.4, 152.4, 304.8, 457.2, 601.2)
    ]
    return base.fuse(*planks, *ribs)


def grid_panel(series):
    # Open web with a full-depth perimeter lip. A solid 1.5-inch slab
    # would obscure the narrow slots from a normal viewing angle.
    body = slab(LENGTH - 2 * SEAM, WIDTH - 2 * SEAM, 10, LENGTH / 2, -5, 5)
    outer = slab(LENGTH - 2 * SEAM, WIDTH - 2 * SEAM, 26, LENGTH / 2, -17, 5)
    clear = slab(LENGTH - 2 * SEAM - 15, WIDTH - 2 * SEAM - 15, 34, LENGTH / 2, -20, 3)
    rim = outer.cut(clear)
    cutouts = []

    def opening(x, y, long, short, rotation):
        profile = cq.Workplane("XY", origin=(x, -y, -33))
        cutter = profile.slot2D(long, short, angle=rotation).extrude(39)
        cutouts.append(cutter.val())

    if series == "s45":
        for row in range(4):
            for col in range(8):
                x, y = (row + 0.5) * 152.4, (col + 0.5) * 152.4
                for offset in (-32, 0, 32):
                    if (row + col) % 2:
                        opening(x + offset, y, 108, 21, 90)
                    else:
                        opening(x, y + offset, 108, 21, 0)
    else:
        for row in range(11):
            for col in range(6):
                opening(44 + row * 52, 121 + col * 194 - (row % 2) * 27, 150, 28, 90)

    return body.cut(*cutouts).fuse(rim)


def write_glb(folder, name, make, rgb):
    solid = make()
    if not solid.isValid():
        raise ValueError(f"Invalid CAD solid for {name}")
    vertices, faces = solid.tessellate(0.38, 0.14)
    coords = np.array([(v.x, v.z, -v.y) for v in vertices]) / 304.8
    mesh = trimesh.Trimesh(vertices=coords, faces=faces, process=True)
    if folder == "panels":
        mesh = trimesh.graph.smooth_shade(mesh, angle=radians(42))
    metallic = 0.78 if folder == "hardware" and name != "roll-in-wheel" else 0.0
    mesh.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(
        name=name, baseColorFactor=rgb, metallicFactor=metallic,
        roughnessFactor=0.36 if metallic else 0.63,
    ))
    path = OUT / folder / f"{name}.glb"
    path.parent.mkdir(parents=True, exist_ok=True)
    mesh.export(path, include_normals=True)
    print(f"{name}: {len(mesh.faces):,} triangles", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("parts", choices=("hardware", "panels", "all"), nargs="?", default="all")
    parts = parser.parse_args().parts
    if parts in ("hardware", "all"):
        write_glb("hardware", "roll-in-wheel", wheel, [46, 48, 47, 255])
        write_glb("hardware", "cast-cleat", cleat, [177, 183, 183, 255])
        write_glb("hardware", "post-saddle", bracket, [172, 177, 179, 255])
    if parts in ("panels", "all"):
        write_glb("panels", "wood", wood_panel, [178, 146, 106, 255])
        write_glb("panels", "s45", lambda: grid_panel("s45"), [166, 168, 170, 255])
        write_glb("panels", "snap", lambda: grid_panel("snap"), [124, 130, 133, 255])
