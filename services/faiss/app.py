"""
FAISS Vector Search Service
Provides endpoints for adding vectors and performing similarity search
"""

import os
import json
import numpy as np
import faiss
from flask import Flask, request, jsonify
from typing import Dict, List, Tuple
import threading
import time
import pickle

app = Flask(__name__)

class FAISSService:
    def __init__(self, dimension: int = 384, data_dir: str = "/app/data"):
        self.dimension = dimension
        self.data_dir = data_dir
        self.index_path = os.path.join(data_dir, "faiss.index")
        self.mapping_path = os.path.join(data_dir, "id_mapping.pkl")
        
        # Ensure data directory exists
        os.makedirs(data_dir, exist_ok=True)
        
        # Initialize FAISS index
        self.index = faiss.IndexFlatIP(dimension)  # Inner Product for cosine similarity
        self.id_to_idx = {}  # Maps external IDs to FAISS indices
        self.idx_to_id = {}  # Maps FAISS indices to external IDs
        self.next_idx = 0
        
        # Load existing index if available
        self._load_index()
        
        # Start background save thread
        self._start_save_thread()
        
    def _load_index(self):
        """Load index and mappings from disk"""
        try:
            if os.path.exists(self.index_path):
                self.index = faiss.read_index(self.index_path)
                app.logger.info(f"Loaded FAISS index with {self.index.ntotal} vectors")
                
            if os.path.exists(self.mapping_path):
                with open(self.mapping_path, 'rb') as f:
                    data = pickle.load(f)
                    self.id_to_idx = data.get('id_to_idx', {})
                    self.idx_to_id = data.get('idx_to_id', {})
                    self.next_idx = data.get('next_idx', 0)
                app.logger.info(f"Loaded mappings for {len(self.id_to_idx)} vectors")
                
        except Exception as e:
            app.logger.error(f"Error loading index: {e}")
            # Reset to empty state
            self.index = faiss.IndexFlatIP(self.dimension)
            self.id_to_idx = {}
            self.idx_to_id = {}
            self.next_idx = 0
    
    def _save_index(self):
        """Save index and mappings to disk"""
        try:
            faiss.write_index(self.index, self.index_path)
            
            mapping_data = {
                'id_to_idx': self.id_to_idx,
                'idx_to_id': self.idx_to_id,
                'next_idx': self.next_idx
            }
            with open(self.mapping_path, 'wb') as f:
                pickle.dump(mapping_data, f)
                
            app.logger.info(f"Saved index with {self.index.ntotal} vectors")
        except Exception as e:
            app.logger.error(f"Error saving index: {e}")
    
    def _start_save_thread(self):
        """Start background thread to periodically save index"""
        def save_periodically():
            while True:
                time.sleep(300)  # Save every 5 minutes
                self._save_index()
        
        save_thread = threading.Thread(target=save_periodically, daemon=True)
        save_thread.start()
    
    def add_vector(self, vector_id: str, vector: List[float]) -> bool:
        """Add a vector to the index"""
        try:
            vector_np = np.array(vector, dtype=np.float32).reshape(1, -1)
            
            # Normalize vector for cosine similarity
            faiss.normalize_L2(vector_np)
            
            if vector_id in self.id_to_idx:
                # Update existing vector
                idx = self.id_to_idx[vector_id]
                # FAISS doesn't support direct updates, so we'll need to rebuild
                # For now, just add as new vector (TODO: implement proper update)
                app.logger.warning(f"Vector {vector_id} already exists, adding duplicate")
            
            # Add to FAISS index
            self.index.add(vector_np)
            
            # Update mappings
            self.id_to_idx[vector_id] = self.next_idx
            self.idx_to_id[self.next_idx] = vector_id
            self.next_idx += 1
            
            return True
            
        except Exception as e:
            app.logger.error(f"Error adding vector {vector_id}: {e}")
            return False
    
    def search_vectors(self, vector: List[float], k: int = 10) -> List[Tuple[str, float]]:
        """Search for similar vectors"""
        try:
            if self.index.ntotal == 0:
                return []
            
            query_np = np.array(vector, dtype=np.float32).reshape(1, -1)
            
            # Normalize query vector
            faiss.normalize_L2(query_np)
            
            # Search
            scores, indices = self.index.search(query_np, min(k, self.index.ntotal))
            
            # Convert results
            results = []
            for score, idx in zip(scores[0], indices[0]):
                if idx != -1 and idx in self.idx_to_id:
                    vector_id = self.idx_to_id[idx]
                    results.append((vector_id, float(score)))
            
            return results
            
        except Exception as e:
            app.logger.error(f"Error searching vectors: {e}")
            return []
    
    def get_stats(self) -> Dict:
        """Get index statistics"""
        return {
            'total_vectors': self.index.ntotal,
            'dimension': self.dimension,
            'index_type': 'IndexFlatIP'
        }

# Global service instance
faiss_service = FAISSService()

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'faiss-vector-search',
        'stats': faiss_service.get_stats()
    })

@app.route('/ann/add', methods=['POST'])
def add_vector():
    """Add a vector to the index"""
    try:
        data = request.get_json()
        
        if not data or 'id' not in data or 'vector' not in data:
            return jsonify({'error': 'Missing id or vector in request'}), 400
        
        vector_id = data['id']
        vector = data['vector']
        
        if not isinstance(vector, list) or len(vector) != faiss_service.dimension:
            return jsonify({'error': f'Vector must be a list of {faiss_service.dimension} floats'}), 400
        
        success = faiss_service.add_vector(vector_id, vector)
        
        if success:
            return jsonify({
                'status': 'success',
                'message': f'Vector {vector_id} added successfully',
                'total_vectors': faiss_service.index.ntotal
            })
        else:
            return jsonify({'error': 'Failed to add vector'}), 500
            
    except Exception as e:
        app.logger.error(f"Error in add_vector endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/ann/query', methods=['POST'])
def query_vectors():
    """Query similar vectors"""
    try:
        data = request.get_json()
        
        if not data or 'vector' not in data:
            return jsonify({'error': 'Missing vector in request'}), 400
        
        vector = data['vector']
        k = data.get('k', 10)
        
        if not isinstance(vector, list) or len(vector) != faiss_service.dimension:
            return jsonify({'error': f'Vector must be a list of {faiss_service.dimension} floats'}), 400
        
        if k <= 0 or k > 100:
            return jsonify({'error': 'k must be between 1 and 100'}), 400
        
        results = faiss_service.search_vectors(vector, k)
        
        return jsonify({
            'status': 'success',
            'results': [
                {'id': vector_id, 'score': score}
                for vector_id, score in results
            ],
            'total_results': len(results)
        })
        
    except Exception as e:
        app.logger.error(f"Error in query_vectors endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/ann/stats', methods=['GET'])
def get_stats():
    """Get index statistics"""
    return jsonify(faiss_service.get_stats())

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=os.getenv('NODE_ENV') == 'development')