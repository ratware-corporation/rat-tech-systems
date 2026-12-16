"""Build the reusable proof-of-concept tee with Python's standard library."""
import json
import math
import struct
from pathlib import Path

root = Path(__file__).resolve().parents[1]
output = root / "public/models/standard-tee.glb"
buffer = bytearray()
views, accessors, primitives, materials = [], [], [], []


def accessor(values, item_type, pack_type, component, target, bounds=False):
    offset = len(buffer)
    for value in values:
        buffer.extend(struct.pack("<" + pack_type * len(value), *value))
    length = len(buffer) - offset
    buffer.extend(bytes(-len(buffer) % 4))
    views.append(dict(buffer=0, byteOffset=offset, byteLength=length, target=target))
    data = dict(bufferView=len(views)-1, componentType=component, count=len(values), type=item_type)
    if bounds:
        data.update(min=list(map(min, zip(*values))), max=list(map(max, zip(*values))))
    accessors.append(data)
    return len(accessors) - 1


def grid(name, position, columns, rows, reverse=False):
    points, uv, indices = [], [], []
    for row in range(rows + 1):
        for column in range(columns + 1):
            u, v = column / columns, row / rows
            points.append(position(u, v))
            uv.append((u, v))
    for row in range(rows):
        for column in range(columns):
            a = row * (columns + 1) + column
            b = a + columns + 1
            for triangle in ((a, a + 1, b), (a + 1, b + 1, b)):
                indices.extend((index,) for index in (triangle[::-1] if reverse else triangle))
    materials.append(dict(name=name, doubleSided=True))
    primitives.append(dict(attributes={
        "POSITION": accessor(points, "VEC3", "f", 5126, 34962, bounds=True),
        "TEXCOORD_0": accessor(uv, "VEC2", "f", 5126, 34962),
    }, indices=accessor(indices, "SCALAR", "H", 5123, 34963), material=len(materials)-1))


def body(u, v, front):
    horizontal = (2 * u - 1) * (1 if front else -1)
    # The chest fills out the shirt, then the fabric hangs in toward the waist.
    chest = math.exp(-((v - .28) / .22) ** 2)
    waist = math.exp(-((v - .65) / .22) ** 2)
    width = .54 + .06 * chest - .029 * waist + .061 * v ** 5
    x = horizontal * width + .037 * v ** 2
    neck = max(0, 1 - (horizontal / .43) ** 2) ** .65
    shoulder = .96 - .128 * abs(horizontal) ** 1.7 - neck * (.20 if front else .09)
    hem = -.91 + .021 * math.sin(8 * x + .8) + .018 * horizontal
    y = shoulder + (hem - shoulder) * v - .022 * horizontal * (1 - v)

    section = math.sqrt(max(0, 1 - horizontal ** 2))
    shoulder_depth = .18 + .82 * math.exp(-5 * abs(horizontal))
    taper = min(1, v * 7)
    rounding = shoulder_depth + (1 - shoulder_depth) * taper
    depth = (.195 + .086 * chest - .018 * waist) * section * rounding
    # Broad folds stay shallow across the print and become deeper near the hem.
    folds = (
        .021 * math.sin(19 * x - 2.3 * v) * v
        + .014 * math.sin(11 * x + 7 * v) * (1 - abs(horizontal))
    ) * section * taper
    posture = .028 * math.sin(math.pi * v) - .032 * v + .035 * x * v
    return x, y, posture + (depth + folds) * (1 if front else -1)


def sleeve(u, v, side):
    angle = u * math.tau
    # Shoulder rounds over, then the cuff falls diagonally and slightly forward.
    across = .362 + .387 * v + .062 * math.sin(math.pi * v)
    height = .66 - (.377 + side * .026) * v - .014 * side
    radius_y = .21 - .048 * v + .012 * v ** 12
    radius_z = .187 - .055 * v + .01 * v ** 12
    fold = .011 * math.sin(4 * angle + 3 * v) * v
    lift = math.cos(angle) * (radius_y + fold)
    return (
        side * (across + lift * (.52 + .21 * v)),
        height + lift * (.86 - .17 * v),
        .083 * v + math.sin(angle) * (radius_z + fold),
    )


grid("front", lambda u, v: body(u, v, True), 34, 26, reverse=True)
grid("back", lambda u, v: body(u, v, False), 34, 26, reverse=True)
grid("leftSleeve", lambda u, v: sleeve(u, v, 1), 24, 12)
grid("rightSleeve", lambda u, v: sleeve(u, v, -1), 24, 12, reverse=True)
# Split the collar at the shoulders so each half follows its own neckline.
for front in (True, False):
    def rib(u, v):
        x, y, z = body(.29 + u * .42, 0, front)
        return x * (1 + .08 * v), y - .037 * v, z * (1 + .08 * v) + (.005 if front else -.005)
    grid("trim", rib, 24, 2, reverse=True)

model = dict(
    asset=dict(version="2.0", generator="Rat Tech Systems tee prototype"),
    scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0)],
    meshes=[dict(name="Standard tee", primitives=primitives)], materials=materials,
    buffers=[dict(byteLength=len(buffer))], bufferViews=views, accessors=accessors,
)
header = json.dumps(model, separators=(",", ":")).encode()
header += b" " * (-len(header) % 4)
output.parent.mkdir(parents=True, exist_ok=True)
output.write_bytes(
    struct.pack("<4sII", b"glTF", 2, 28 + len(header) + len(buffer))
    + struct.pack("<I4s", len(header), b"JSON") + header
    + struct.pack("<I4s", len(buffer), b"BIN\0") + buffer
)
