from PIL import Image
import sys

def get_main_color(image_path):
    img = Image.open(image_path)
    img = img.convert('RGB')
    width, height = img.size
    
    # Get color of the center pixel
    r, g, b = img.getpixel((width // 2, height // 2))
    return f"rgb({r}, {g}, {b})", f"#{r:02x}{g:02x}{b:02x}"

if __name__ == "__main__":
    try:
        rgb, hex_color = get_main_color(sys.argv[1])
        print(f"RGB: {rgb}")
        print(f"HEX: {hex_color}")
    except Exception as e:
        print(f"Error: {e}")
