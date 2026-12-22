# Empire mode: 3D look test

Three.js scene for the turn-based mode. `sh build.sh` writes `artifact-empire/`.

- `src/`: scene (`main.js`), shaders (`shaders.js`), models (`models.js`)
- `textures/`: baked by `tools/bake.py` in the same projection as the Rush map: colour, sunlight with mountain shadows, ambient light, coast and border distances, territory ids, relief
- `tools/make-models.mjs`: builds tank, howitzer, soldiers and buildings from code (needs three, three-mesh-bvh, meshoptimizer), writes models.bin and models.json
- `tools/`: `raster.cjs` (territory ids from a countries-50m run of `../tools/make-map.mjs`), `inv.cjs` (pixel to longitude/latitude), `bake.py`. They were run in a scratch folder, so check the paths before running them again.

Data: NASA Blue Marble and Black Marble (public domain, via the three-globe package), Terrain Tiles by Mapzen on AWS (credit required, shown on the loading screen), Natural Earth (public domain).
