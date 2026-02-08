import torch
from PIL import Image
from transformers import CLIPProcessor, CLIPModel
import chromadb
import numpy as np
import os

class SearchEngine:
    def __init__(self, db_path="./chroma_db"):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading CLIP model on {self.device}...")
        self.model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32").to(self.device)
        self.processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
        
        print(f"Initializing ChromaDB at {db_path}...")
        self.client = chromadb.PersistentClient(path=db_path)
        self.collection = self.client.get_or_create_collection(name="jewelry_collection")

    def normalize_features(self, features):
        return features / np.linalg.norm(features, axis=1, keepdims=True)

    def encode_text(self, text):
        inputs = self.processor(text=[text], return_tensors="pt", padding=True).to(self.device)
        with torch.no_grad():
            text_features = self.model.get_text_features(**inputs)
        
        features = None
        if hasattr(text_features, 'cpu'):
            features = text_features.cpu().numpy()
        elif hasattr(text_features, 'pooler_output'):
            features = text_features.pooler_output.cpu().numpy()
        else:
             features = text_features
             
        return self.normalize_features(features)

    def encode_image(self, image_path):
        image = Image.open(image_path).convert("RGB")
        inputs = self.processor(images=image, return_tensors="pt").to(self.device)
        with torch.no_grad():
            image_features = self.model.get_image_features(**inputs)
            
        features = None
        # Fix for potential non-tensor output
        if hasattr(image_features, 'cpu'):
            features = image_features.cpu().numpy()
        elif hasattr(image_features, 'pooler_output'):
            features = image_features.pooler_output.cpu().numpy()
        else:
             features = image_features
             
        return self.normalize_features(features)

    # ... add_item remains same ...
    def add_item(self, image_path, item_data):
        # item_data = {id, name, price, category, ...}
        # Ensure ID exists
        item_id = item_data.get('id')
        if not item_id:
            raise ValueError("Item data must contain an 'id' field.")

        embedding = self.encode_image(image_path)
        embedding_list = embedding.flatten().tolist()
        
        clean_metadata = {k: v for k, v in item_data.items() if isinstance(v, (str, int, float, bool))}
        
        self.collection.add(
            documents=[item_data.get('name', 'Jewelry Item')], # Optional: store name as document text
            embeddings=[embedding_list],
            metadatas=[clean_metadata],
            ids=[item_id]
        )
        return True

    def search(self, query_text=None, query_image_path=None, k=5, threshold=1.5):
        # NOTE: Threshold is L2 distance for normalized vectors. 
        # Lower is better. 0 is identical, 2 is opposite.
        # Set to 0.7 for EXTREMELY strict matching - only very similar items
        
        if query_text:
            query_emb = self.encode_text(query_text)
            print(f"Query text: '{query_text}'")
        elif query_image_path:
            query_emb = self.encode_image(query_image_path)
            print(f"Query image: {query_image_path}")
        else:
            return []

        query_emb_list = query_emb.flatten().tolist()
        
        results = self.collection.query(
            query_embeddings=[query_emb_list],
            n_results=k
        )
        
        # Format results to match previous output structure
        formatted_results = []
        
        if results and results['ids']:
            ids = results['ids'][0]
            metadatas = results['metadatas'][0]
            distances = results['distances'][0]
            
            print(f"Raw results from ChromaDB: {len(ids)} items")
            for i in range(len(ids)):
                print(f"  - {metadatas[i].get('name', 'Unknown')}: distance={distances[i]:.4f}")
                
                # Filter by threshold
                if distances[i] > threshold:
                    print(f"    ❌ Filtered out (distance {distances[i]:.4f} > {threshold})")
                    continue
                
                print(f"    ✅ Included")
                item = metadatas[i].copy()
                item['id'] = ids[i]
                item['score'] = distances[i] 
                formatted_results.append(item)
        
        print(f"Final results: {len(formatted_results)} items")
        return formatted_results

    @property
    def metadata(self):
        # Helper to mimic previous behavior for get_inventory
        # Retrieve all items (limit to a reasonable number, e.g., 100)
        all_data = self.collection.get(limit=100)
        items = []
        if all_data and all_data['ids']:
             for i, item_id in enumerate(all_data['ids']):
                 meta = all_data['metadatas'][i]
                 meta['id'] = item_id
                 items.append(meta)
        return items

    def delete_item(self, item_id):
        try:
            # Check if item exists first
            results = self.collection.get(ids=[item_id])
            if results and results['ids']:
                # Try to delete the file from disk if path exists in metadata
                metadatas = results['metadatas'][0]
                if metadatas and 'filepath' in metadatas:
                    filepath = metadatas['filepath']
                    if os.path.exists(filepath):
                        try:
                            os.remove(filepath)
                            print(f"Deleted file: {filepath}")
                        except Exception as file_error:
                             print(f"Error deleting file {filepath}: {file_error}")
                
                # Delete from ChromaDB
                self.collection.delete(ids=[item_id])
                return True
            return False
        except Exception as e:
            print(f"Error deleting item: {e}")
            return False
