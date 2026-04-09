import json
import os

crops_file = '/Users/kairusnoahtecson/Documents/Github/hydroponic-playbook/data/crops.json'
root_dir = '/Users/kairusnoahtecson/Documents/Github/hydroponic-playbook'

with open(crops_file, 'r') as f:
    data = json.load(f)

missing_images = []
for category, crops in data.items():
    for crop in crops:
        img_path = crop.get('image')
        if not img_path:
            missing_images.append({
                'category': category,
                'id': crop.get('id'),
                'name': crop.get('name'),
                'reason': 'Empty image field'
            })
            continue
        
        # Check if file exists. img_path is like "/assets/crops/kangkong_crop.png"
        # The actual path on disk is root_dir + img_path (if it's absolute from root)
        # or root_dir + public + img_path
        # We found kangkong_crop.png at ./assets/crops/kangkong_crop.png
        # So it seems the JSON paths are relative to the root or something.
        
        # Let's try to find where it is
        full_path = os.path.join(root_dir, img_path.lstrip('/'))
        if not os.path.exists(full_path):
            missing_images.append({
                'category': category,
                'id': crop.get('id'),
                'name': crop.get('name'),
                'image_path': img_path,
                'reason': 'File does not exist'
            })

print(json.dumps(missing_images, indent=2))
