# Scenes

Python scripts that build and render the 3D worlds. They run with the `bpy` package (Blender as a Python module, 5.3) plus `numpy`, `pillow`, and `scipy`.

```bash
cd scenes
mkdir -p out/cr out/gp
python vista.py hero                                  # opening: sky, ridges with the bridge, train
python planets.py stills greenlit,plate,violet,bowl   # Io, Europa, the violet night, the red trees
python planets.py tall greenlit,plate,bowl            # the same, framed for phones
python planets.py cradle                              # Titan, one crop per degree of swing
python planets.py gap                                 # Mars, 64 frames
python shots.py f forest,shore,limb                   # Earth, the sunset, and orbit
python globes.py                                      # small planets for the star map
python grade.py hero stills shots cradle gap globes
```

- `kit.py` has the materials, track, gear, and lighting helpers.
- `vista.py`, `planets.py`, and `shots.py` build the worlds.
- `grade.py` does the color grade and writes the web files. Its paths at the top need to match your machine.
- The contacts in `screens/` are made up. `stix-bold.ttf` is STIX Two Text Bold (SIL Open Font License).
