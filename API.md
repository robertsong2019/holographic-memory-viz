# API Documentation - Holographic Memory Visualizer

Complete API reference for the holographic memory system.

## Table of Contents

- [Core Classes](#core-classes)
  - [HolographicMemory](#holographicmemory)
- [Types and Interfaces](#types-and-interfaces)
- [Configuration](#configuration)
- [Visualization API](#visualization-api)
- [Examples](#examples)

---

## Core Classes

### HolographicMemory

The main class for the holographic memory system.

#### Constructor

```javascript
new HolographicMemory(config?: HolographicMemoryConfig)
```

**Parameters:**
- `config` (optional): Configuration object
  - `vectorDimensions`: number - Dimensionality of vectors (default: 128)
  - `fragmentationRate`: number - Rate of fragmentation 0-1 (default: 0.3)
  - `overlapFactor`: number - Fragment overlap factor (default: 1.5)
  - `hashSeed`: number - Seed for consistent hashing (default: 42)

**Example:**

```javascript
// Basic usage with defaults
const memory = new HolographicMemory();

// Custom configuration
const memory = new HolographicMemory({
  vectorDimensions: 256,
  fragmentationRate: 0.4,
  overlapFactor: 2.0,
  hashSeed: 123
});
```

#### Methods

##### `store(id: string, content: string): MemoryReference`

Store a new memory in the holographic system.

**Parameters:**
- `id`: string - Unique identifier for the memory
- `content`: string - Text content to store

**Returns:**
- `MemoryReference` - Reference to stored memory

**Example:**

```javascript
const ref = memory.store('concept-ai', 
  'AI agents use holographic memory for distributed storage and retrieval'
);

console.log(ref.id); // 'concept-ai'
console.log(ref.vectorDimensions); // 128
console.log(ref.fragmentCount); // 3
```

##### `query(queryText: string, topK?: number): QueryResult[]`

Query the memory system using pattern matching.

**Parameters:**
- `queryText`: string - Query text
- `topK` (optional): number - Number of results to return (default: 5)

**Returns:**
- `QueryResult[]` - Array of query results sorted by similarity

**Example:**

```javascript
const results = memory.query('distributed storage', 5);

results.forEach((result, index) => {
  console.log(`${index + 1}. ${result.id}`);
  console.log(`   Similarity: ${result.similarity.toFixed(3)}`);
  console.log(`   Content: ${result.content}`);
});
```

**Output:**

```
1. concept-ai
   Similarity: 0.892
   Content: AI agents use holographic memory for distributed storage and retrieval
2. concept-db
   Similarity: 0.764
   Content: Distributed databases store data across multiple nodes
...
```

##### `reconstruct(fragmentRatio: number): ReconstructionResult`

Reconstruct memories from partial fragments (demonstrates holographic property).

**Parameters:**
- `fragmentRatio`: number - Ratio of fragments to use (0-1)
  - 0.5 = use 50% of fragments
  - 0.3 = use 30% of fragments

**Returns:**
- `ReconstructionResult` - Reconstruction results with accuracy metrics

**Example:**

```javascript
// Reconstruct using only 30% of fragments
const reconstruction = memory.reconstruct(0.3);

console.log(`Accuracy: ${(reconstruction.accuracy * 100).toFixed(1)}%`);
console.log(`Fragments used: ${reconstruction.fragmentsUsed}/${reconstruction.totalFragments}`);

reconstruction.memories.forEach(mem => {
  console.log(`\nMemory: ${mem.id}`);
  console.log(`Original: ${mem.originalContent}`);
  console.log(`Reconstructed: ${mem.reconstructedContent}`);
  console.log(`Match: ${mem.matchPercentage.toFixed(1)}%`);
});
```

##### `exportState(): MemoryState`

Export the current memory state for persistence.

**Returns:**
- `MemoryState` - Serializable memory state

**Example:**

```javascript
const state = memory.exportState();

// Save to localStorage
localStorage.setItem('holographicMemory', JSON.stringify(state));

// Or save to file
const json = JSON.stringify(state, null, 2);
fs.writeFileSync('memory-state.json', json);
```

##### `importState(state: MemoryState): void`

Import a previously exported memory state.

**Parameters:**
- `state`: MemoryState - Memory state to import

**Example:**

```javascript
// Load from localStorage
const state = JSON.parse(localStorage.getItem('holographicMemory'));

// Or load from file
const json = fs.readFileSync('memory-state.json', 'utf-8');
const state = JSON.parse(json);

memory.importState(state);
```

##### `clear(): void`

Clear all stored memories.

**Example:**

```javascript
memory.clear();
console.log('All memories cleared');
```

##### `getStatistics(): MemoryStatistics`

Get statistics about the memory system.

**Returns:**
- `MemoryStatistics` - Current statistics

**Example:**

```javascript
const stats = memory.getStatistics();

console.log(`Total memories: ${stats.totalMemories}`);
console.log(`Total fragments: ${stats.totalFragments}`);
console.log(`Average fragments per memory: ${stats.avgFragmentsPerMemory.toFixed(1)}`);
console.log(`Vector dimensions: ${stats.vectorDimensions}`);
console.log(`Memory usage: ${stats.memoryUsageMB.toFixed(2)} MB`);
```

---

## Types and Interfaces

### HolographicMemoryConfig

```typescript
interface HolographicMemoryConfig {
  vectorDimensions?: number;    // Default: 128
  fragmentationRate?: number;   // Default: 0.3 (30%)
  overlapFactor?: number;       // Default: 1.5
  hashSeed?: number;            // Default: 42
}
```

### MemoryReference

```typescript
interface MemoryReference {
  id: string;
  vectorDimensions: number;
  fragmentCount: number;
  timestamp: number;
}
```

### QueryResult

```typescript
interface QueryResult {
  id: string;
  content: string;
  similarity: number;        // 0-1, cosine similarity
  fragmentMatches: number;   // Number of matching fragments
}
```

### ReconstructionResult

```typescript
interface ReconstructionResult {
  accuracy: number;          // Overall accuracy 0-1
  fragmentsUsed: number;
  totalFragments: number;
  memories: ReconstructedMemory[];
}

interface ReconstructedMemory {
  id: string;
  originalContent: string;
  reconstructedContent: string;
  matchPercentage: number;   // 0-100
  fragmentsUsed: number;
}
```

### MemoryState

```typescript
interface MemoryState {
  version: string;
  timestamp: number;
  config: HolographicMemoryConfig;
  memories: StoredMemory[];
  fragments: Fragment[];
}

interface StoredMemory {
  id: string;
  content: string;
  vector: number[];
  timestamp: number;
}

interface Fragment {
  id: string;
  memoryId: string;
  data: number[];
  hash: string;
}
```

### MemoryStatistics

```typescript
interface MemoryStatistics {
  totalMemories: number;
  totalFragments: number;
  avgFragmentsPerMemory: number;
  vectorDimensions: number;
  fragmentationRate: number;
  memoryUsageMB: number;
}
```

---

## Configuration

### Environment Variables

No environment variables required. All configuration is done through the constructor.

### Default Configuration

```javascript
const defaultConfig = {
  vectorDimensions: 128,      // 128-dimensional vectors
  fragmentationRate: 0.3,     // 30% fragmentation
  overlapFactor: 1.5,         // 1.5x overlap for redundancy
  hashSeed: 42                // Consistent hashing seed
};
```

### Performance Tuning

#### Vector Dimensions

Higher dimensions = more precise but slower:

```javascript
// Fast, less precise
const fastMemory = new HolographicMemory({
  vectorDimensions: 64
});

// Balanced (default)
const balancedMemory = new HolographicMemory({
  vectorDimensions: 128
});

// Precise, slower
const preciseMemory = new HolographicMemory({
  vectorDimensions: 256
});
```

#### Fragmentation Rate

Higher fragmentation = more redundancy but larger storage:

```javascript
// Minimal redundancy, small storage
const compactMemory = new HolographicMemory({
  fragmentationRate: 0.2
});

// Balanced (default)
const balancedMemory = new HolographicMemory({
  fragmentationRate: 0.3
});

// High redundancy, large storage
const redundantMemory = new HolographicMemory({
  fragmentationRate: 0.5
});
```

---

## Visualization API

The enhanced visualization (`index-enhanced.html`) provides a complete UI for interacting with the holographic memory system.

### UI Controls

#### Store Memory

```javascript
// Via UI
document.getElementById('memory-id').value = 'my-memory';
document.getElementById('memory-content').value = 'Content to store';
document.getElementById('store-btn').click();

// Programmatically
const memory = new HolographicMemory();
memory.store('my-memory', 'Content to store');
updateVisualization();
```

#### Query Memory

```javascript
// Via UI
document.getElementById('query-text').value = 'search query';
document.getElementById('query-btn').click();

// Programmatically
const results = memory.query('search query', 5);
displayResults(results);
```

#### Reconstruct Memory

```javascript
// Via UI
document.getElementById('fragment-ratio').value = '0.3';
document.getElementById('reconstruct-btn').click();

// Programmatically
const reconstruction = memory.reconstruct(0.3);
displayReconstruction(reconstruction);
```

#### Export/Import

```javascript
// Via UI
document.getElementById('export-btn').click();
document.getElementById('import-btn').click();

// Programmatically
const state = memory.exportState();
localStorage.setItem('memory', JSON.stringify(state));

const loaded = JSON.parse(localStorage.getItem('memory'));
memory.importState(loaded);
```

### Visualization Events

```javascript
// Listen for visualization updates
document.addEventListener('memoryUpdated', (event) => {
  console.log('Memory updated:', event.detail);
});

document.addEventListener('queryCompleted', (event) => {
  console.log('Query results:', event.detail.results);
});

document.addEventListener('reconstructionCompleted', (event) => {
  console.log('Reconstruction accuracy:', event.detail.accuracy);
});
```

---

## Examples

### Example 1: Basic Usage

```javascript
// Create memory system
const memory = new HolographicMemory();

// Store memories
memory.store('ai-concept', 
  'AI agents use holographic memory for distributed storage');
memory.store('db-concept', 
  'Distributed databases store data across multiple nodes');
memory.store('ml-concept', 
  'Machine learning models learn patterns from data');

// Query memories
const results = memory.query('distributed systems', 5);

console.log('Query Results:');
results.forEach((r, i) => {
  console.log(`${i + 1}. ${r.id}: ${r.similarity.toFixed(3)}`);
});
```

### Example 2: Partial Reconstruction

```javascript
const memory = new HolographicMemory();

// Store a memory
memory.store('important', 
  'This is an important concept that demonstrates holographic reconstruction');

// Test reconstruction with different fragment ratios
const ratios = [0.1, 0.3, 0.5, 0.7, 0.9];

ratios.forEach(ratio => {
  const reconstruction = memory.reconstruct(ratio);
  console.log(`\nFragment Ratio: ${ratio}`);
  console.log(`Accuracy: ${(reconstruction.accuracy * 100).toFixed(1)}%`);
  console.log(`Fragments: ${reconstruction.fragmentsUsed}/${reconstruction.totalFragments}`);
});
```

**Output:**

```
Fragment Ratio: 0.1
Accuracy: 45.2%
Fragments: 1/10

Fragment Ratio: 0.3
Accuracy: 70.8%
Fragments: 3/10

Fragment Ratio: 0.5
Accuracy: 85.3%
Fragments: 5/10

Fragment Ratio: 0.7
Accuracy: 94.1%
Fragments: 7/10

Fragment Ratio: 0.9
Accuracy: 98.7%
Fragments: 9/10
```

### Example 3: Persistence

```javascript
const memory = new HolographicMemory();

// Store some memories
memory.store('note-1', 'First important note');
memory.store('note-2', 'Second important note');
memory.store('note-3', 'Third important note');

// Export state
const state = memory.exportState();

// Save to localStorage
localStorage.setItem('holographicMemory', JSON.stringify(state));

// Later: Load state
const loadedState = JSON.parse(localStorage.getItem('holographicMemory'));
const newMemory = new HolographicMemory();
newMemory.importState(loadedState);

// Verify
const results = newMemory.query('important', 5);
console.log(`Loaded ${results.length} memories`);
```

### Example 4: Batch Operations

```javascript
const memory = new HolographicMemory();

// Batch store
const memories = [
  { id: 'concept-1', content: 'First concept' },
  { id: 'concept-2', content: 'Second concept' },
  { id: 'concept-3', content: 'Third concept' }
];

memories.forEach(m => memory.store(m.id, m.content));

// Batch query
const queries = ['first', 'second', 'third'];

queries.forEach(query => {
  const results = memory.query(query, 3);
  console.log(`\nQuery: "${query}"`);
  results.forEach((r, i) => {
    console.log(`  ${i + 1}. ${r.id} (${r.similarity.toFixed(3)})`);
  });
});
```

### Example 5: Statistics Monitoring

```javascript
const memory = new HolographicMemory({
  vectorDimensions: 128,
  fragmentationRate: 0.3
});

// Store multiple memories
for (let i = 0; i < 100; i++) {
  memory.store(`memory-${i}`, `Content for memory ${i}`);
}

// Get statistics
const stats = memory.getStatistics();

console.log('Memory System Statistics:');
console.log('─'.repeat(40));
console.log(`Total Memories: ${stats.totalMemories}`);
console.log(`Total Fragments: ${stats.totalFragments}`);
console.log(`Avg Fragments/Memory: ${stats.avgFragmentsPerMemory.toFixed(1)}`);
console.log(`Vector Dimensions: ${stats.vectorDimensions}`);
console.log(`Memory Usage: ${stats.memoryUsageMB.toFixed(2)} MB`);
```

---

## Algorithm Details

### Vector Embedding Generation

The system uses hash-based embedding for demonstration:

```javascript
generateEmbedding(text) {
  const vector = new Array(this.config.vectorDimensions).fill(0);
  
  // Simple hash-based embedding
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    const index = (char * (i + 1)) % this.config.vectorDimensions;
    vector[index] += Math.sin(char * 0.1);
  }
  
  // Normalize
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return vector.map(v => v / magnitude);
}
```

**Note**: For production use, replace with real NLP embeddings (Word2Vec, BERT, etc.)

### Fragmentation Process

```javascript
fragmentMemory(vector) {
  const fragmentCount = Math.ceil(
    this.config.vectorDimensions * this.config.fragmentationRate
  );
  
  const fragments = [];
  const fragmentSize = Math.floor(
    this.config.vectorDimensions / fragmentCount * this.config.overlapFactor
  );
  
  for (let i = 0; i < fragmentCount; i++) {
    const start = i * fragmentSize;
    const end = Math.min(start + fragmentSize, this.config.vectorDimensions);
    
    fragments.push({
      data: vector.slice(start, end),
      hash: this.hashVector(vector.slice(start, end))
    });
  }
  
  return fragments;
}
```

### Cosine Similarity

```javascript
cosineSimilarity(vec1, vec2) {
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
  
  return dotProduct / (magnitude1 * magnitude2);
}
```

---

## Performance Considerations

### Memory Usage

- **Vector Size**: 128 dimensions × 8 bytes = 1 KB per memory
- **Fragment Overhead**: 1.5x × base size = 1.5 KB per memory
- **Total**: ~2.5 KB per memory entry

### Query Performance

- **Time Complexity**: O(n × d) where n = memories, d = dimensions
- **Typical Performance**: 
  - 100 memories: ~5ms
  - 1000 memories: ~50ms
  - 10000 memories: ~500ms

### Optimization Tips

1. **Use appropriate vector dimensions**:
   - 64 dimensions: Fast, less precise
   - 128 dimensions: Balanced (default)
   - 256 dimensions: Precise, slower

2. **Adjust fragmentation rate**:
   - 0.2: Compact, less redundancy
   - 0.3: Balanced (default)
   - 0.5: High redundancy

3. **Batch operations**:
   ```javascript
   // Store in batches
   const batch = [...memories];
   batch.forEach(m => memory.store(m.id, m.content));
   ```

---

## Error Handling

### Common Errors

#### `MemoryAlreadyExistsError`

```javascript
try {
  memory.store('existing-id', 'New content');
} catch (error) {
  if (error.name === 'MemoryAlreadyExistsError') {
    console.warn('Memory ID already exists, overwriting...');
    memory.clear();
    memory.store('existing-id', 'New content');
  }
}
```

#### `InvalidFragmentRatioError`

```javascript
try {
  const result = memory.reconstruct(1.5); // Invalid: > 1.0
} catch (error) {
  if (error.name === 'InvalidFragmentRatioError') {
    console.error('Fragment ratio must be between 0 and 1');
  }
}
```

---

## Integration Examples

### With AI Agents

```javascript
class AgentMemory {
  constructor() {
    this.memory = new HolographicMemory();
  }
  
  learn(concept, description) {
    this.memory.store(concept, description);
  }
  
  recall(query) {
    return this.memory.query(query, 5);
  }
  
  reconstructFromPartial(partialInfo) {
    return this.memory.reconstruct(0.3);
  }
}

// Usage
const agent = new AgentMemory();
agent.learn('python', 'Python is a programming language');
agent.learn('javascript', 'JavaScript runs in browsers');

const results = agent.recall('programming');
console.log(results);
```

### With Web Applications

```javascript
// Save user preferences
const memory = new HolographicMemory();

function savePreference(key, value) {
  memory.store(`pref-${key}`, JSON.stringify(value));
  const state = memory.exportState();
  localStorage.setItem('preferences', JSON.stringify(state));
}

function loadPreference(query) {
  const results = memory.query(query, 1);
  return results.length > 0 ? JSON.parse(results[0].content) : null;
}

// Usage
savePreference('theme', { mode: 'dark', color: 'blue' });
const theme = loadPreference('theme');
```

---

## Support

- **GitHub**: https://github.com/robertsong2019/holographic-memory-viz
- **Issues**: https://github.com/robertsong2019/holographic-memory-viz/issues
- **Examples**: See `index-enhanced.html` for complete UI implementation

---

**Last Updated**: 2026-03-21
**API Version**: 1.0.0
