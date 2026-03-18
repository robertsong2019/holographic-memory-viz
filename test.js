/**
 * Tests for Holographic Memory System
 */

// Simple test framework
let testCount = 0;
let passCount = 0;

function test(name, fn) {
    testCount++;
    try {
        fn();
        passCount++;
        console.log(`✅ ${name}`);
    } catch (error) {
        console.error(`❌ ${name}: ${error.message}`);
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message || 'Assertion failed');
    }
}

// Import HolographicMemory (Node.js)
const HolographicMemory = require('./holographic-memory.js');

// Tests
console.log('🧠 Holographic Memory System Tests\n');

test('should create memory system with default config', () => {
    const mem = new HolographicMemory();
    assert(mem.config.vectorDimensions === 128, 'Vector dimensions should be 128');
    assert(mem.config.fragmentationRate === 0.3, 'Fragmentation rate should be 0.3');
});

test('should store a memory', () => {
    const mem = new HolographicMemory();
    const memory = mem.store('test-001', 'This is a test memory');
    
    assert(memory.id === 'test-001', 'Memory ID should match');
    assert(memory.content === 'This is a test memory', 'Content should match');
    assert(memory.vector.length === 128, 'Vector should have 128 dimensions');
    assert(memory.fragments.length > 0, 'Should have fragments');
});

test('should generate consistent embeddings', () => {
    const mem = new HolographicMemory();
    const vec1 = mem.generateEmbedding('hello world');
    const vec2 = mem.generateEmbedding('hello world');
    
    // Vectors should be identical for same input
    for (let i = 0; i < vec1.length; i++) {
        assert(Math.abs(vec1[i] - vec2[i]) < 0.0001, 'Embeddings should be consistent');
    }
});

test('should fragment memory correctly', () => {
    const mem = new HolographicMemory();
    const memory = mem.store('test-002', 'Fragmentation test');
    
    // Should have ~30% of dimensions as fragments
    const expectedFragments = Math.ceil(128 * 0.3);
    assert(memory.fragments.length === expectedFragments, 
        `Should have ${expectedFragments} fragments`);
    
    // Each fragment should have correct properties
    memory.fragments.forEach((frag, i) => {
        assert(frag.id === `test-002_frag_${i}`, 'Fragment ID should match');
        assert(frag.memoryId === 'test-002', 'Memory ID should match');
        assert(frag.vector.length > 0, 'Fragment should have vector');
    });
});

test('should query memories with cosine similarity', () => {
    const mem = new HolographicMemory();
    mem.store('ai-001', 'AI agents use machine learning');
    mem.store('ai-002', 'Machine learning is a subset of AI');
    mem.store('food-001', 'Pizza is a popular food');
    
    const results = mem.query('AI and machine learning', 3);
    
    assert(results.length === 3, 'Should return 3 results');
    assert(results[0].memory.id.includes('ai'), 'Top result should be AI-related');
    assert(results[0].score > results[2].score, 'Results should be sorted by score');
});

test('should reconstruct memory from partial fragments', () => {
    const mem = new HolographicMemory();
    mem.store('test-003', 'Reconstruction test memory');
    
    const result = mem.reconstruct(0.5);
    
    assert(result.success, 'Reconstruction should succeed');
    assert(result.results.length === 1, 'Should have 1 result');
    assert(result.results[0].fragmentsUsed === Math.ceil(result.results[0].totalFragments * 0.5),
        'Should use 50% of fragments');
    assert(result.results[0].reconstructionAccuracy > 0, 'Should have accuracy score');
});

test('should calculate cosine similarity correctly', () => {
    const mem = new HolographicMemory();
    
    const vec1 = new Float32Array([1, 0, 0]);
    const vec2 = new Float32Array([1, 0, 0]);
    const vec3 = new Float32Array([0, 1, 0]);
    const vec4 = new Float32Array([-1, 0, 0]);
    
    const sim1 = mem.cosineSimilarity(vec1, vec2);
    const sim2 = mem.cosineSimilarity(vec1, vec3);
    const sim3 = mem.cosineSimilarity(vec1, vec4);
    
    assert(Math.abs(sim1 - 1.0) < 0.0001, 'Identical vectors should have similarity 1');
    assert(Math.abs(sim2 - 0.0) < 0.0001, 'Orthogonal vectors should have similarity 0');
    assert(Math.abs(sim3 - (-1.0)) < 0.0001, 'Opposite vectors should have similarity -1');
});

test('should export and import memory system', () => {
    const mem1 = new HolographicMemory();
    mem1.store('export-001', 'Export test');
    mem1.store('export-002', 'Another memory');
    
    const exported = mem1.export();
    
    const mem2 = new HolographicMemory();
    mem2.import(exported);
    
    assert(mem2.memories.length === 2, 'Should have 2 memories after import');
    assert(mem2.memories[0].id === 'export-001', 'First memory ID should match');
    assert(mem2.memories[1].id === 'export-002', 'Second memory ID should match');
});

test('should provide accurate statistics', () => {
    const mem = new HolographicMemory();
    mem.store('stats-001', 'Stats test 1');
    mem.store('stats-002', 'Stats test 2');
    
    const stats = mem.getStats();
    
    assert(stats.totalMemories === 2, 'Should have 2 memories');
    assert(stats.totalFragments === Math.ceil(128 * 0.3) * 2, 'Should have correct fragment count');
    assert(stats.vectorDimensions === 128, 'Should report 128 dimensions');
    assert(stats.fragmentationRate === 0.3, 'Should report 0.3 fragmentation rate');
});

test('should handle empty query gracefully', () => {
    const mem = new HolographicMemory();
    const results = mem.query('nonexistent', 5);
    
    assert(results.length === 0, 'Should return empty array for empty memory system');
});

test('should handle reconstruction with no memories', () => {
    const mem = new HolographicMemory();
    const result = mem.reconstruct(0.5);
    
    assert(!result.success, 'Should fail with no memories');
    assert(result.error === 'No memories stored', 'Should have appropriate error message');
});

// Summary
console.log('\n' + '='.repeat(50));
console.log(`Test Results: ${passCount}/${testCount} passed`);
console.log('='.repeat(50));

if (passCount === testCount) {
    console.log('✅ All tests passed!');
    process.exit(0);
} else {
    console.log(`❌ ${testCount - passCount} tests failed`);
    process.exit(1);
}
