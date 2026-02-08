from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import uuid
from werkzeug.utils import secure_filename
from search_engine import SearchEngine
from ocr import OCRProcessor

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'static/uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Initialize AI Engines (Lazy loading recommended in production, but here we load on start)
try:
    search_engine = SearchEngine()
    ocr_engine = OCRProcessor()
except Exception as e:
    print(f"Warning: AI models failed to load. Ensure pytorch/transformers are installed. {e}")
    search_engine = None
    ocr_engine = None

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "jewelry-search-backend"})

@app.route('/api/search', methods=['POST'])
def search():
    if not search_engine:
        return jsonify({"error": "Search engine not initialized"}), 500

    query_text = request.form.get('query')
    mode = request.form.get('mode', 'text')
    
    results = []

    if mode == 'text':
        results = search_engine.search(query_text=query_text)
    
    elif mode == 'image' or mode == 'sketch':
        if 'file' not in request.files:
            return jsonify({"error": "No file uploaded"}), 400
        
        file = request.files['file']
        filename = secure_filename(f"{uuid.uuid4()}_{file.filename}")
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        results = search_engine.search(query_image_path=filepath)
        
    elif mode == 'handwriting':
        if 'file' not in request.files:
             return jsonify({"error": "No file uploaded"}), 400
        
        file = request.files['file']
        filename = secure_filename(f"{uuid.uuid4()}_{file.filename}")
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        if ocr_engine:
            extracted_text = ocr_engine.extract_text(filepath)
            print(f"Extracted Text: {extracted_text}")
            results = search_engine.search(query_text=extracted_text)
            # Attach extracted text to results for frontend feedback
            for res in results:
                res['_debug_ocr'] = extracted_text
        else:
             return jsonify({"error": "OCR engine not initialized"}), 500

    return jsonify({"results": results})

@app.route('/api/inventory', methods=['POST'])
def add_item():
    if not search_engine:
         return jsonify({"error": "Search engine not initialized"}), 500

    if 'image' not in request.files:
         return jsonify({"error": "Image is required"}), 400

    image = request.files['image']
    filename = secure_filename(f"{uuid.uuid4()}_{image.filename}")
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    image.save(filepath)

    item_data = {
        "id": str(uuid.uuid4()),
        "name": request.form.get('name'),
        "price": float(request.form.get('price', 0)),
        "category": request.form.get('category'),
        "material": request.form.get('material'),
        "image": f"/static/uploads/{filename}",  # Use relative path for Next.js proxy
        "filepath": filepath 
    }

    search_engine.add_item(filepath, item_data)
    
    return jsonify({"message": "Item added successfully", "item": item_data})

@app.route('/api/inventory', methods=['GET'])
def get_inventory():
    if not search_engine:
        return jsonify([])
    # In a real app, query SQL DB. Here return items from metadata
    return jsonify(search_engine.metadata)

@app.route('/api/inventory/<item_id>', methods=['DELETE'])
def delete_item(item_id):
    if not search_engine:
        return jsonify({"error": "Search engine not initialized"}), 500
    
    success = search_engine.delete_item(item_id)
    if success:
        return jsonify({"message": "Item deleted successfully"})
    else:
        return jsonify({"error": "Item not found or delete failed"}), 404

@app.route('/api/inventory/<item_id>', methods=['PUT'])
def update_item(item_id):
    if not search_engine:
        return jsonify({"error": "Search engine not initialized"}), 500
    
    # Not fully implemented in SearchEngine yet, but placeholder:
    # item_data = request.json or request.form
    # search_engine.update_item(item_id, item_data)
    return jsonify({"message": "Update not fully implemented yet"}), 501

if __name__ == '__main__':
    app.run(debug=True, port=5000)
