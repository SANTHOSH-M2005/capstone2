"""
Bulk Import Script for Jewelry Images
Reads Excel file and imports all 490 jewelry images into ChromaDB with CLIP embeddings
"""

import pandas as pd
import os
import shutil
import uuid
import random
from tqdm import tqdm
from search_engine import SearchEngine

# === Configuration ===
EXCEL_PATH = r"E:\file\vs code\jewellery\frontend\src\image\jewelry_descriptions.xlsx"
NECKLACE_DIR = r"E:\file\vs code\jewellery\frontend\src\image\necklace"
RING_DIR = r"E:\file\vs code\jewellery\frontend\src\image\ring"
UPLOADS_DIR = r"static\uploads"

# Create uploads directory if it doesn't exist
os.makedirs(UPLOADS_DIR, exist_ok=True)

# Initialize search engine
print("Initializing SearchEngine...")
engine = SearchEngine()

# Read Excel
print(f"Reading Excel file: {EXCEL_PATH}")
df = pd.read_excel(EXCEL_PATH)
print(f"Found {len(df)} rows in Excel")

def extract_material(description):
    """Extract material from description text"""
    desc_lower = description.lower() if isinstance(description, str) else ""
    
    if 'diamond' in desc_lower or 'diamonds' in desc_lower:
        return 'Diamond'
    elif 'gold' in desc_lower or 'golden' in desc_lower:
        return 'Gold'
    elif 'silver' in desc_lower:
        return 'Silver'
    elif 'pearl' in desc_lower or 'pearls' in desc_lower: 
        return 'Pearl'
    elif 'platinum' in desc_lower:
        return 'Platinum'
    else:
        return 'Mixed Metal'

def generate_price(category, material):
    """Generate realistic price based on category and material"""
    base_prices = {
        'necklace': (2000, 12000),
        'ring': (1500, 8000)
    }
    
    # Material multipliers
    multipliers = {
        'Diamond': 2.0,
        'Platinum': 1.8,
        'Gold': 1.5,
        'Pearl': 1.3,
        'Silver': 1.0,
        'Mixed Metal': 0.8
    }
    
    min_p, max_p = base_prices.get(category.lower(), (1000, 5000))
    multiplier = multipliers.get(material, 1.0)
    
    price = int(random.uniform(min_p, max_p) * multiplier)
    # Round to nearest 100
    return (price // 100) * 100

def format_name(filename, description):
    """Create human-readable name from filename and description"""
    # Remove extension and category prefix
    name = filename.replace('.jpg', '').replace('.png', '')
    name = name.replace('necklace_', 'Necklace ').replace('ring_', 'Ring ')
    return name.title()

# Process all rows from Excel
success_count = 0
error_count = 0

print("\n🚀 Starting bulk import...\n")

for index, row in tqdm(df.iterrows(), total=len(df), desc="Processing jewelry"):
    try:
        filename = row['Image']
        category = row['Category']
        description = row['Description']
        
        # Determine source folder
        if category.lower() == 'necklace':
            source_path = os.path.join(NECKLACE_DIR, filename)
            category_display = 'Necklace'
        else:
            source_path = os.path.join(RING_DIR, filename)
            category_display = 'Ring'
        
        # Check if source file exists
        if not os.path.exists(source_path):
            print(f"\n⚠️  Skipping {filename}: File not found")
            error_count += 1
            continue
        
        # Copy image to uploads folder
        dest_path = os.path.join(UPLOADS_DIR, filename)
        shutil.copy2(source_path, dest_path)
        
        # Extract material and generate price
        material = extract_material(description)
        price = generate_price(category, material)
        
        # Create item metadata
        item_data = {
            'id': str(uuid.uuid4()),
            'name': format_name(filename, description),
            'category': category_display,
            'material': material,
            'price': price,
            'image': f'/static/uploads/{filename}',
            'filepath': dest_path
        }
        
        # Add to ChromaDB with CLIP embedding
        engine.add_item(dest_path, item_data)
        success_count += 1
        
    except Exception as e:
        print(f"\n❌ Error processing {row.get('Image', 'unknown')}: {e}")
        error_count += 1
        continue

# Summary
print(f"\n{'='*60}")
print(f"✅ Import Complete!")
print(f"{'='*60}")
print(f"✅ Successfully imported: {success_count} items")
print(f"❌ Errors: {error_count} items")
print(f"📦 Total items in ChromaDB: {len(engine.metadata)}")
print(f"\nYou can now search for jewelry using:")
print(f"  - Text: 'gold necklace', 'diamond ring', etc.")
print(f"  - Image upload")
print(f"  - Sketch")
print(f"  - Handwriting")
print(f"{'='*60}\n")
