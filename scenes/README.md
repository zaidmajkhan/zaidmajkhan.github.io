# Scenes

Python scripts that build and render the 3D scenes on the site. They run with the `bpy` package (Blender as a Python module, 5.3) plus `numpy`, `pillow`, and `scipy`.

```bash
cd scenes
mkdir -p out/hd out/hm out/lad out/gap
python render.py hd    # opening, wide (hm = tall)
python render.py lad   # rocket and ladder
python render.py gap   # the broken track
python work.py f greenlit,plate,rack,bowl,ph0,ph1,ph2,cogA,cogB,cogC
python maps.py         # collision maps for the marbles
python balls.py        # marble sprites
```

`kit.py` holds the materials, track, gear, and lighting helpers. The wall and enamel colors are set there.
The contacts in `screens/greenlit2x.png` are made up. `arch66.ttf` is Archivo Black at 66% width (SIL Open Font License).
