# The start picture of 3.5 for upright screens, from Mark's clean painting: python3 tools/art35.py
from PIL import Image
im = Image.open('art/v3.5/start-clean.png').convert('RGB')
im.resize((1080, 2428), Image.LANCZOS).save('src/art/start.webp', quality=82, method=6)
