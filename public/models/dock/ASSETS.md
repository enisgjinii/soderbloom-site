# Dock scene assets

These assets are redistributed under CC0 1.0 from Poly Haven.

| File | Source | Creator |
|---|---|---|
| `shore-rocks/` | [Rock Moss Set 01, 1K glTF](https://polyhaven.com/a/rock_moss_set_01) | Kless Gyzen |
| `radkow-lake-1k.hdr` | [Radkow Lake, 1K HDRI](https://polyhaven.com/a/radkow_lake) | Grzegorz Wronkowski |
| `shore-ground.jpg` | [Grass Path 2, diffuse map](https://polyhaven.com/a/grass_path_2), resized to 768 px | Rob Tuytel |

The dock geometry uses [Soderbloom's product photography and tubing specification](https://www.soderbloom.com/docks.html) and [SunWalk's 2 × 4 ft Wood Series panel specification](https://www.sunwalkdocks.com/products/sunwalk-wood-series/) as references. Slot patterns follow the [45 Series flyer](https://www.soderbloom.com/images/AlumaLite45SerriesPricesheetFlyer202613.jpg) and [Snap Decking flyer](https://www.soderbloom.com/images/SnapDeckingSoderbloomFlyer20262.jpg). Wheel, mounting and accessory dimensions without published measurements are visual estimates.

## Hardware and lake meshes

| File | Source and license | Changes |
|---|---|---|
| `hardware/roll-in-wheel.glb`, `cast-cleat.glb`, `post-saddle.glb` | Original visual CAD assets based on the product references above | Solid modeling, tessellation and mesh optimization. The visual estimates are specific to the scene. |
| `panels/wood.glb`, `s45.glb`, `snap.glb` | Original full-size panel molds based on the published Wood Series footprint and the two grate flyers above | Tessellated and instanced at actual scale. Custom cut pieces follow the resolved layout. |
| `hardware/hex-bolt.glb` | [Innerscene M12 × 80 mm hex bolt](https://www.innerscene.com/tools/library/3d-parts/hex-head-bolt-iso-4014-part-threaded-m12-x-80-mm-86ccda8f), CC0 | Mesh optimization and placement in feet. A visual reference fastener. |
| `scene/red-canoe.glb` | [Red Canoe by meeww](https://sketchfab.com/3d-models/red-canoe-7a3bae8253074931a05d45788dee5852), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Downloaded through the [Objaverse dataset](https://objaverse.allenai.org/). | Textures resized and compressed to WebP, meshopt encoded, and normalized to 4.8 m for the lake scene. |
| `scene/modern-canoe.glb` (previous model) | [Dirty Modern Canoe by Wesley Wanjohi](https://sketchfab.com/3d-models/dirty-modern-canoe-1a0c1d88d5b6464a98e8b4e05233fc7e), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Downloaded via [Ai2 Objaverse](https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/000-001/1a0c1d88d5b6464a98e8b4e05233fc7e.glb). | Mesh simplified, textures resized and compressed to WebP, reoriented and scaled to 4.8 m. |
| `scene/canoe.glb` (previous model) | [Innerscene Open Canoe](https://www.innerscene.com/tools/library/3d-parts/open-canoe-b46d64a0), CC0 | Mesh simplification, WebP textures, and merged batches. Placed in feet as a scale reference. |
| `scene/norway-spruce.glb`, `common-reed.glb` | [tevy Norway Spruce v1, LOD2](https://tevy.dev/models/norway-spruce) and [Common Reed Clump v1, LOD1](https://tevy.dev/models/common-reed), CC0 | Instanced, rotated, and scaled along the shore. |
| `wood-grain-normal.jpg` | [Poly Haven Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood), CC0, Rob Tuytel | Used as restrained grain relief for the molded Wood Series. |
| `scene/basis/` | [Basis Universal](https://github.com/BinomialLLC/basis_universal), Apache 2.0, distributed with Three.js | Loads the pine GLB's compressed textures locally. See the license in that folder. |

To regenerate the original CAD meshes, use `scripts/build-dock-meshes.py`. The shipped outputs are optimized using glTF Transform 4.5.1 with meshopt. The simplification error limit is 0.002 for hardware and 0.0015 for panels.
