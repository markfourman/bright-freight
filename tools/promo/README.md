# The 3D promo picture

Makes `store/reddit-3d.jpg` (2160 x 2700): a driver's gloved hand holding a phone with the game on it, a train on a ring of track, and light that leaves the screen. Everything is modelled in code, with Blender as a Python package. Nothing here is part of the game.

```bash
tools/promo/make.sh /tmp/promo store/reddit-3d.jpg 2160 72
```

- Try changes at `864 20` first. It takes about 20 seconds.
- `screen.jpg` is a real screenshot of version 1.2 (1236 x 2640) in the middle of a shot. To show another moment, replace it. The three beams leave the screen where its rows are, so move them too (`for f, col, kind` in `scene.py`; `f` is how far down the screen a row is).
- The first run downloads Blender (about 430 MB) into the work folder. It needs `uv`, Python 3.13 and the Playwright the tests use.
- Words and the button are in `cards.mjs`. The hand's pose is in `hand.py`.
