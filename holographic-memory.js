/**
 * Holographic Memory System
 * 
 * A distributed memory architecture where each fragment contains compressed
 * information about the entire memory space, enabling partial reconstruction.
 */

class HolographicMemory {
    constructor(config = {}) {
        this.config = {
            vectorDimensions: config.vectorDimensions || 128,
            fragmentationRate: config.fragmentationRate || 0.3,
            noiseLevel: config.noiseLevel || 0.05,
            ...config
        };
        
        this.memories = [];
        this.fragments = [];
        this.index = new Map(); // For fast similarity search
    }
    
    /**
     * Store a new memory in the holographic system
     * @param {string} id - Unique identifier
     * @param {string} content - Memory content
     * @param {object} metadata - Additional metadata
     */
    store(id, content, metadata = {}) {
        // Generate vector embedding (simplified - in production, use actual embeddings)
        const vector = this.generateEmbedding(content);
        
        // Create distributed fragments
        const memoryFragments = this.fragmentMemory(id, vector, content);
        
        const memory = {
            id,
            content,
            vector,
            metadata,
            fragments: memoryFragments,
            timestamp: Date.now()
        };
        
        this.memories.push(memory);
        this.fragments.push(...memoryFragments);
        
        // Update similarity index
        this.updateIndex(memory);
        
        return memory;
    }
    
    /**
     * Generate a simple vector embedding from text
     * In production, this should use a real embedding model (OpenAI, Cohere, etc.)
     */
    generateEmbedding(text) {
        const vector = new Float32Array(this.config.vectorDimensions);
        
        // Simple hash-based embedding (for demonstration)
        // In production: Use actual NLP embeddings
        for (let i = 0; i < text.length; i++) {
            const charCode = text.charCodeAt(i);
            const idx = i % this.config.vectorDimensions;
            vector[idx] += Math.sin(charCode * (i + 1)) * 0.1;
        }
        
        // Normalize to unit vector
        const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
        if (magnitude > 0) {
            for (let i = 0; i < vector.length; i++) {
                vector[i] /= magnitude;
            }
        }
        
        return vector;
    }
    
    /**
     * Fragment memory into distributed pieces
     * Each fragment contains partial information about the whole
     */
    fragmentMemory(memoryId, vector, content) {
        const fragments = [];
        const numFragments = Math.ceil(this.config.vectorDimensions * this.config.fragmentationRate);
        
        for (let i = 0; i < numFragments; i++) {
            // Create overlapping fragments
            const startIdx = Math.floor(i * this.config.vectorDimensions / numFragments);
            const endIdx = Math.floor((i + 1) * this.config.vectorDimensions / numFragments);
            
            const fragmentVector = vector.slice(startIdx, endIdx);
            
            // Add distributed information
            const fragment = {
                id: `${memoryId}_frag_${i}`,
                memoryId,
                fragmentIndex: i,
                vector: fragmentVector,
                // Store compressed content hash (distributed across fragments)
                contentHash: this.hashContent(content, i),
                // Random projection for overlap
                projection: this.generateProjection(startIdx, endIdx),
                timestamp: Date.now()
            };
            
            fragments.push(fragment);
        }
        
        return fragments;
    }
    
    /**
     * Generate hash for content distribution
     */
    hashContent(content, seed) {
        let hash = seed;
        for (let i = 0; i < content.length; i++) {
            hash = ((hash << 5) - hash) + content.charCodeAt(i);
            hash = hash & hash; // Convert to 32-bit integer
        }
        return hash;
    }
    
    /**
     * Generate random projection for fragment overlap
     */
    generateProjection(startIdx, endIdx) {
        const projection = [];
        for (let i = startIdx; i < endIdx; i++) {
            projection.push(Math.random() * 2 - 1);
        }
        return projection;
    }
    
    /**
     * Query memory using pattern matching
     * @param {string} query - Query text
     * @param {number} topK - Number of results to return
     */
    query(query, topK = 5) {
        const queryVector = this.generateEmbedding(query);
        
        // Calculate similarity scores
        const scores = this.memories.map(memory => ({
            memory,
            score: this.cosineSimilarity(queryVector, memory.vector)
        }));
        
        // Sort by similarity
        scores.sort((a, b) => b.score - a.score);
        
        return scores.slice(0, topK);
    }
    
    /**
     * Reconstruct memory from partial fragments
     * @param {number} fragmentPercentage - Percentage of fragments to use (0-1)
     */
    reconstruct(fragmentPercentage = 0.5) {
        if (this.memories.length === 0) {
            return { success: false, error: 'No memories stored' };
        }
        
        const results = [];
        
        for (const memory of this.memories) {
            // Select partial fragments
            const numFragmentsToUse = Math.ceil(memory.fragments.length * fragmentPercentage);
            const selectedFragments = memory.fragments
                .sort(() => Math.random() - 0.5)
                .slice(0, numFragmentsToUse);
            
            // Reconstruct vector from fragments
            const reconstructedVector = this.reconstructVector(selectedFragments);
            
            // Calculate reconstruction accuracy
            const accuracy = this.cosineSimilarity(memory.vector, reconstructedVector);
            
            results.push({
                memoryId: memory.id,
                content: memory.content,
                fragmentsUsed: numFragmentsToUse,
                totalFragments: memory.fragments.length,
                reconstructionAccuracy: accuracy,
                success: accuracy > 0.7 // 70% threshold
            });
        }
        
        return {
            success: true,
            fragmentPercentage,
            results
        };
    }
    
    /**
     * Reconstruct full vector from fragments
     */
    reconstructVector(fragments) {
        const vector = new Float32Array(this.config.vectorDimensions);
        
        for (const fragment of fragments) {
            // Find where this fragment belongs in the full vector
            const startIdx = Math.floor(fragment.fragmentIndex * this.config.vectorDimensions / 
                Math.ceil(this.config.vectorDimensions * this.config.fragmentationRate));
            
            // Copy fragment data back into position
            for (let i = 0; i < fragment.vector.length; i++) {
                vector[startIdx + i] += fragment.vector[i];
            }
        }
        
        // Normalize
        const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
        if (magnitude > 0) {
            for (let i = 0; i < vector.length; i++) {
                vector[i] /= magnitude;
            }
        }
        
        return vector;
    }
    
    /**
     * Calculate cosine similarity between two vectors
     */
    cosineSimilarity(vec1, vec2) {
        if (vec1.length !== vec2.length) {
            throw new Error('Vectors must have the same length');
        }
        
        let dotProduct = 0;
        let magnitude1 = 0;
        let magnitude2 = 0;
        
        for (let i = 0; i < vec1.length; i++) {
            dotProduct += vec1[i] * vec2[i];
            magnitude1 += vec1[i] * vec1[i];
            magnitude2 += vec2[i] * vec2[i];
        }
        
        magnitude1 = Math.sqrt(magnitude1);
        magnitude2 = Math.sqrt(magnitude2);
        
        if (magnitude1 === 0 || magnitude2 === 0) {
            return 0;
        }
        
        return dotProduct / (magnitude1 * magnitude2);
    }
    
    /**
     * Update similarity index for fast searching
     */
    updateIndex(memory) {
        // Simple indexing by vector hash
        // In production, use approximate nearest neighbor (ANN) structures
        const hash = this.vectorHash(memory.vector);
        
        if (!this.index.has(hash)) {
            this.index.set(hash, []);
        }
        this.index.get(hash).push(memory.id);
    }
    
    /**
     * Generate hash for vector (for indexing)
     */
    vectorHash(vector) {
        // Simple locality-sensitive hashing
        const buckets = 10;
        const hash = [];
        
        for (let i = 0; i < buckets; i++) {
            const start = Math.floor(i * vector.length / buckets);
            const end = Math.floor((i + 1) * vector.length / buckets);
            const sum = vector.slice(start, end).reduce((s, v) => s + v, 0);
            hash.push(sum > 0 ? '1' : '0');
        }
        
        return hash.join('');
    }
    
    /**
     * Get statistics about the memory system
     */
    getStats() {
        return {
            totalMemories: this.memories.length,
            totalFragments: this.fragments.length,
            averageFragmentsPerMemory: this.memories.length > 0 
                ? this.fragments.length / this.memories.length 
                : 0,
            vectorDimensions: this.config.vectorDimensions,
            fragmentationRate: this.config.fragmentationRate,
            indexSize: this.index.size
        };
    }
    
    /**
     * Export memory system to JSON
     */
    export() {
        return {
            config: this.config,
            memories: this.memories,
            fragments: this.fragments,
            timestamp: Date.now()
        };
    }
    
    /**
     * Import memory system from JSON
     */
    import(data) {
        this.config = { ...this.config, ...data.config };
        this.memories = data.memories;
        this.fragments = data.fragments;
        
        // Rebuild index
        this.index.clear();
        for (const memory of this.memories) {
            this.updateIndex(memory);
        }
        
        return this;
    }
}

// Export for Node.js / Browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HolographicMemory;
}
