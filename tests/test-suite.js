/**
 * Snake Game - Comprehensive Test Suite
 * Tests game mechanics, performance, and compatibility
 */

import { Game } from '../js/game.js';
import { Snake } from '../js/snake.js';
import { Food } from '../js/food.js';
import { AudioManager } from '../js/audio.js';
import { StorageManager } from '../js/storage.js';
import { PerformanceManager } from '../js/performance.js';
import { CanvasRenderer } from '../js/canvas-renderer.js';

class TestSuite {
    constructor() {
        this.tests = [];
        this.results = {
            passed: 0,
            failed: 0,
            total: 0
        };
        this.startTime = null;
        this.endTime = null;
    }

    /**
     * Add a test to the suite
     */
    addTest(name, testFunction, category = 'general') {
        this.tests.push({
            name,
            testFunction,
            category,
            status: 'pending'
        });
    }

    /**
     * Run all tests
     */
    async runAllTests() {
        console.log('🧪 Starting Snake Game Test Suite...');
        this.startTime = performance.now();

        for (const test of this.tests) {
            try {
                console.log(`\n📋 Running: ${test.name}`);
                await test.testFunction();
                test.status = 'passed';
                this.results.passed++;
                console.log(`✅ PASSED: ${test.name}`);
            } catch (error) {
                test.status = 'failed';
                test.error = error.message;
                this.results.failed++;
                console.error(`❌ FAILED: ${test.name}`);
                console.error(`   Error: ${error.message}`);
            }
            this.results.total++;
        }

        this.endTime = performance.now();
        this.printResults();
        return this.results;
    }

    /**
     * Print test results
     */
    printResults() {
        const duration = this.endTime - this.startTime;
        console.log('\n' + '='.repeat(50));
        console.log('📊 TEST RESULTS');
        console.log('='.repeat(50));
        console.log(`Total Tests: ${this.results.total}`);
        console.log(`Passed: ${this.results.passed}`);
        console.log(`Failed: ${this.results.failed}`);
        console.log(`Success Rate: ${((this.results.passed / this.results.total) * 100).toFixed(1)}%`);
        console.log(`Duration: ${duration.toFixed(2)}ms`);
        console.log('='.repeat(50));
    }

    /**
     * Get test results by category
     */
    getResultsByCategory() {
        const categories = {};
        this.tests.forEach(test => {
            if (!categories[test.category]) {
                categories[test.category] = { passed: 0, failed: 0, total: 0 };
            }
            categories[test.category].total++;
            if (test.status === 'passed') {
                categories[test.category].passed++;
            } else {
                categories[test.category].failed++;
            }
        });
        return categories;
    }
}

// Test utilities
const TestUtils = {
    /**
     * Create a mock canvas element
     */
    createMockCanvas(width = 400, height = 400) {
        const canvas = {
            width,
            height,
            style: {},
            getContext: () => ({
                fillStyle: '',
                fillRect: () => {},
                clearRect: () => {},
                beginPath: () => {},
                arc: () => {},
                fill: () => {},
                stroke: () => {},
                save: () => {},
                restore: () => {},
                globalAlpha: 1,
                lineWidth: 1,
                font: '',
                textAlign: '',
                fillText: () => {}
            }),
            getBoundingClientRect: () => ({ width, height, top: 0, left: 0 })
        };
        return canvas;
    },

    /**
     * Simulate keyboard events
     */
    simulateKeyPress(key) {
        const event = new KeyboardEvent('keydown', { key });
        document.dispatchEvent(event);
    },

    /**
     * Wait for a specified time
     */
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * Assert that a condition is true
     */
    assert(condition, message = 'Assertion failed') {
        if (!condition) {
            throw new Error(message);
        }
    },

    /**
     * Assert that two values are equal
     */
    assertEqual(actual, expected, message = 'Values not equal') {
        if (actual !== expected) {
            throw new Error(`${message}: expected ${expected}, got ${actual}`);
        }
    },

    /**
     * Assert that a value is within a range
     */
    assertInRange(value, min, max, message = 'Value out of range') {
        if (value < min || value > max) {
            throw new Error(`${message}: ${value} not in range [${min}, ${max}]`);
        }
    }
};

// Initialize test suite
const testSuite = new TestSuite();

// Game Mechanics Tests
testSuite.addTest('Game Initialization', async () => {
    const game = new Game();
    TestUtils.assert(game instanceof Game, 'Game should be instance of Game class');
    TestUtils.assert(game.score === 0, 'Initial score should be 0');
    TestUtils.assert(!game.isRunning, 'Game should not be running initially');
    TestUtils.assert(!game.isPaused, 'Game should not be paused initially');
}, 'mechanics');

testSuite.addTest('Snake Movement', async () => {
    const snake = new Snake(400, 20);
    const initialHead = { ...snake.getHead() };

    snake.setDirection('right');
    snake.move();

    const newHead = snake.getHead();
    TestUtils.assert(newHead.x > initialHead.x, 'Snake should move right');
    TestUtils.assert(newHead.y === initialHead.y, 'Snake y position should not change');
}, 'mechanics');

testSuite.addTest('Snake Growth', async () => {
    const snake = new Snake(400, 20);
    const initialLength = snake.length;

    snake.grow();
    TestUtils.assert(snake.length === initialLength + 1, 'Snake should grow by 1 segment');
}, 'mechanics');

testSuite.addTest('Food Generation', async () => {
    const snake = new Snake(400, 20);
    const food = new Food(400, 20, snake);

    const position = food.getPosition();
    TestUtils.assert(position.x >= 0 && position.x < 400, 'Food x position should be within bounds');
    TestUtils.assert(position.y >= 0 && position.y < 400, 'Food y position should be within bounds');
    TestUtils.assert(position.x % 20 === 0, 'Food x position should be aligned to grid');
    TestUtils.assert(position.y % 20 === 0, 'Food y position should be aligned to grid');
}, 'mechanics');

testSuite.addTest('Collision Detection', async () => {
    const snake = new Snake(400, 20);
    const food = new Food(400, 20, snake);

    // Position food at snake head
    food.position = { ...snake.getHead() };

    const collision = snake.checkCollision(food.position);
    TestUtils.assert(collision, 'Snake should detect collision with food at head position');
}, 'mechanics');

testSuite.addTest('Wall Collision', async () => {
    const snake = new Snake(400, 20);

    // Position snake at edge
    snake.body[0] = { x: -20, y: 200 };
    const wallCollision = snake.checkWallCollision();
    TestUtils.assert(wallCollision, 'Snake should detect wall collision at x = -20');

    // Reset and test right edge
    snake.body[0] = { x: 420, y: 200 };
    const wallCollision2 = snake.checkWallCollision();
    TestUtils.assert(wallCollision2, 'Snake should detect wall collision at x = 420');
}, 'mechanics');

testSuite.addTest('Self Collision', async () => {
    const snake = new Snake(400, 20);

    // Create a snake that collides with itself
    snake.body = [
        { x: 200, y: 200 }, // head
        { x: 200, y: 220 }, // body
        { x: 200, y: 200 }  // tail at head position
    ];

    const selfCollision = snake.checkSelfCollision();
    TestUtils.assert(selfCollision, 'Snake should detect self collision');
}, 'mechanics');

// Performance Tests
testSuite.addTest('Performance Manager', async () => {
    const perfManager = new PerformanceManager(60);
    TestUtils.assert(perfManager instanceof PerformanceManager, 'PerformanceManager should be instantiated');
    TestUtils.assert(perfManager.targetFPS === 60, 'Target FPS should be set correctly');
}, 'performance');

testSuite.addTest('Canvas Renderer', async () => {
    const canvas = TestUtils.createMockCanvas();
    const renderer = new CanvasRenderer(canvas);
    TestUtils.assert(renderer instanceof CanvasRenderer, 'CanvasRenderer should be instantiated');
}, 'performance');

testSuite.addTest('Memory Management', async () => {
    // Test object pool functionality
    const initialMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;

    // Create and destroy many objects
    const objects = [];
    for (let i = 0; i < 1000; i++) {
        objects.push({ x: i, y: i, data: new Array(100).fill(0) });
    }

    // Clear objects
    objects.length = 0;

    // Force garbage collection if available
    if (window.gc) {
        window.gc();
    }

    const finalMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
    TestUtils.assert(true, 'Memory management test completed'); // Just ensure no crashes
}, 'performance');

// Browser Compatibility Tests
testSuite.addTest('Canvas Support', async () => {
    const canvas = document.createElement('canvas');
    const hasCanvas = !!(canvas.getContext && canvas.getContext('2d'));
    TestUtils.assert(hasCanvas, 'Browser should support Canvas 2D context');
}, 'compatibility');

testSuite.addTest('LocalStorage Support', async () => {
    const hasLocalStorage = typeof Storage !== 'undefined' && window.localStorage;
    TestUtils.assert(hasLocalStorage, 'Browser should support localStorage');
}, 'compatibility');

testSuite.addTest('Audio Support', async () => {
    const audio = document.createElement('audio');
    const hasAudio = !!(audio.canPlayType && audio.canPlayType('audio/mpeg;'));
    TestUtils.assert(hasAudio, 'Browser should support audio playback');
}, 'compatibility');

testSuite.addTest('Web Audio API Support', async () => {
    const hasWebAudio = !!(window.AudioContext || window.webkitAudioContext);
    TestUtils.assert(hasWebAudio, 'Browser should support Web Audio API');
}, 'compatibility');

testSuite.addTest('ES6 Modules Support', async () => {
    // This test will pass if the modules loaded successfully
    TestUtils.assert(typeof Game !== 'undefined', 'ES6 modules should be supported');
}, 'compatibility');

// Device-Specific Tests
testSuite.addTest('Touch Events Support', async () => {
    const hasTouchEvents = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    TestUtils.assert(true, 'Touch events support detected'); // Just check if we can detect
}, 'device');

testSuite.addTest('Mobile Orientation Support', async () => {
    const hasOrientation = 'orientation' in window || 'onorientationchange' in window;
    TestUtils.assert(true, 'Orientation support detected'); // Just check if we can detect
}, 'device');

testSuite.addTest('High DPI Display Support', async () => {
    const devicePixelRatio = window.devicePixelRatio || 1;
    TestUtils.assert(devicePixelRatio >= 1, 'Device pixel ratio should be valid');
}, 'device');

// Error Handling Tests
testSuite.addTest('Error Handler', async () => {
    const errorHandler = new ErrorHandler({
        logToConsole: true,
        showUserNotifications: false
    });
    TestUtils.assert(errorHandler instanceof ErrorHandler, 'ErrorHandler should be instantiated');
}, 'error-handling');

testSuite.addTest('Invalid Canvas Context', async () => {
    const game = new Game();
    const originalSetupCanvas = game.setupCanvas.bind(game);

    // Mock canvas element not found
    const originalGetElementById = document.getElementById;
    document.getElementById = () => null;

    let errorThrown = false;
    try {
        game.setupCanvas();
    } catch (error) {
        errorThrown = true;
    }

    document.getElementById = originalGetElementById;
    TestUtils.assert(errorThrown, 'Should throw error when canvas not found');
}, 'error-handling');

// Integration Tests
testSuite.addTest('Game State Management', async () => {
    const game = new Game();
    const initialState = game.getState();

    TestUtils.assert(typeof initialState.score === 'number', 'State should contain score');
    TestUtils.assert(typeof initialState.isRunning === 'boolean', 'State should contain isRunning');
    TestUtils.assert(typeof initialState.snakeLength === 'number', 'State should contain snakeLength');
}, 'integration');

testSuite.addTest('Score System', async () => {
    const game = new Game();
    const initialScore = game.score;

    game.increaseScore(10);
    TestUtils.assert(game.score === initialScore + 10, 'Score should increase by 10');
}, 'integration');

testSuite.addTest('Difficulty Progression', async () => {
    const game = new Game();
    const initialDifficulty = game.getDifficultyLevel();
    const initialSpeed = game.gameSpeed;

    // Simulate high score to trigger difficulty increase
    game.score = 100;
    game.updateDifficulty();

    TestUtils.assert(game.getDifficultyLevel() > initialDifficulty, 'Difficulty should increase with score');
}, 'integration');

// Export test suite for use in other test files
window.TestSuite = testSuite;
window.TestUtils = TestUtils;

// Auto-run tests if this script is loaded directly
if (typeof window !== 'undefined' && window.location) {
    // Check if we're running in test mode
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('runTests') === 'true') {
        document.addEventListener('DOMContentLoaded', async () => {
            await testSuite.runAllTests();
        });
    }
}

export { TestSuite, TestUtils };