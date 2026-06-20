import sys
from PIL import Image
import colorsys
import os

images = [
    "/Users/gauravgoyal/.gemini/antigravity/brain/a27ba670-ec34-42ef-9bc6-8e189c863c7e/media__1781507528371.png",
    "/Users/gauravgoyal/.gemini/antigravity/brain/a27ba670-ec34-42ef-9bc6-8e189c863c7e/media__1781507532690.png",
    "/Users/gauravgoyal/.gemini/antigravity/brain/a27ba670-ec34-42ef-9bc6-8e189c863c7e/media__1781507536848.png",
    "/Users/gauravgoyal/.gemini/antigravity/brain/a27ba670-ec34-42ef-9bc6-8e189c863c7e/media__1781507544921.png"
]

for img_path in images:
    if os.path.exists(img_path):
        img = Image.open(img_path).convert('RGB')
        # Shrink to 200x200 for speed
        img.thumbnail((200, 200))
        colors = img.getcolors(100000)
        
        max_sat_val = -1
        best_color = None
        if colors:
            for count, color in colors:
                r, g, b = color
                h, s, v = colorsys.rgb_to_hsv(r/255.0, g/255.0, b/255.0)
                # We want something saturated and bright, but also a significant count
                # Score = saturation * value
                score = s * v
                if score > max_sat_val and count > 20:
                    max_sat_val = score
                    best_color = color
            
        print(f"{os.path.basename(img_path)}: rgb{best_color} sat: {max_sat_val}")
