# Scenes

Python scripts that build and render the 3D scenes on the site. They run with the `bpy` package (Blender as a Python module, 5.3) plus `numpy`, `pillow`, and `scipy`.

```bash
cd scenes
mkdir -p out/hd out/hm out/cr out/gap
python render.py hd    # opening, wide (hm = tall)
python cradle.py f     # the cradle, one crop per degree of swing
python render.py gap   # the broken track
python work.py f greenlit,plate,rack,bowl,pulse,ph0,ph1,ph2,cogA,cogB,cogC
python shelf.py f      # the interests shelf
python maps.py         # collision maps for the loose marbles
python balls.py        # marble sprites
```

`kit.py` holds the materials, track, gear, and lighting helpers. The wall and enamel colors are set there.
The contacts in `screens/greenlit2x.png` are made up. `stix-bold.ttf` is STIX Two Text Bold (SIL Open Font License).
