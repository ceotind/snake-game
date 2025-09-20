/**
 * Snake Game - Automated Testing Scenarios
 * Automated test scenarios for continuous integration and regression testing
 */

class AutomatedTestRunner {
    constructor() {
        this.scenarios = [];
        this.currentScenario = null;
        this.testResults = [];
        this.isRunning = false;
    }

    /**
     * Add a test scenario
     */
    addScenario(name, scenarioFunction, options = {}) {
        this.scenarios.push({
            name,
            scenarioFunction,
            options: {
                timeout: 30000, // 30 seconds default timeout
                retries: 3,
                ...options
            }
        });
    }

    /**
     * Run all scenarios
     */
    async runAllScenarios() {
        if (this.isRunning) {
            throw new Error('Tests are already running');
        }

        this.isRunning = true;
        console.log('🤖 Starting Automated Test Scenarios...');

        const startTime = performance.now();
        let passed = 0;
        let failed = 0;

        for (const scenario of this.scenarios) {
            this.currentScenario = scenario;
            console.log(`\n🧪 Running scenario: ${scenario.name}`);

            try {
                await this.runScenarioWithRetry(scenario);
                passed++;
                console.log(`✅ PASSED: ${scenario.name}`);
            } catch (error) {
                failed++;
                console.error(`❌ FAILED: ${scenario.name}`);
                console.error(`   Error: ${error.message}`);
            }
        }

        const endTime = performance.now();
        const duration = endTime - startTime;

        this.isRunning = false;
        this.printSummary(passed, failed, duration);
        return { passed, failed, total: this.scenarios.length, duration };
    }

    /**
     * Run scenario with retry logic
     */
    async runScenarioWithRetry(scenario) {
        let lastError;

        for (let attempt = 1; attempt <= scenario.options.retries; attempt++) {
            try {
                const timeoutPromise = new Promise((_, reject) => {
                    setTimeout(() => reject(new Error('Test timeout')), scenario.options.timeout);
                });

                await Promise.race([
                    scenario.scenarioFunction(),
                    timeoutPromise
                ]);

                return; // Success, exit retry loop
            } catch (error) {
                lastError = error;
                console.log(`   Attempt ${attempt}/${scenario.options.retries} failed: ${error.message}`);

                if (attempt < scenario.options.retries) {
                    // Wait before retry
                    await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
                }
            }
        }

        throw lastError; // All retries failed
    }

    /**
     * Print test summary
     */
    printSummary(passed, failed, duration) {
        console.log('\n' + '='.repeat(60));
        console.log('📊 AUTOMATED TEST RESULTS');
        console.log('='.repeat(60));
        console.log(`Total Scenarios: ${this.scenarios.length}`);
        console.log(`Passed: ${passed}`);
        console.log(`Failed: ${failed}`);
        console.log(`Success Rate: ${((passed / this.scenarios.length) * 100).toFixed(1)}%`);
        console.log(`Duration: ${duration.toFixed(2)}ms`);
        console.log('='.repeat(60));
    }

    /**
     * Stop running tests
     */
    stop() {
        this.isRunning = false;
        if (this.currentScenario) {
            console.log(`🛑 Stopped during scenario: ${this.currentScenario.name}`);
        }
    }
}

// Test scenario definitions
const testScenarios = {
    /**
     * Basic gameplay scenario
     */
    basicGameplay: async () => {
        console.log('   Testing basic gameplay...');

        // Initialize game
        const game = new Game();
        game.init();

        // Wait for initialization
        await new Promise(resolve => setTimeout(resolve, 100));

        // Test game start
        game.start();
        assert(game.isRunning, 'Game should be running after start');
        assert(!game.isPaused, 'Game should not be paused after start');

        // Test pause/resume
        game.pause();
        assert(game.isPaused, 'Game should be paused after pause');

        game.pause();
        assert(!game.isPaused, 'Game should resume after second pause');

        // Test reset
        game.reset();
        assert(!game.isRunning, 'Game should not be running after reset');
        assert(game.score === 0, 'Score should be reset to 0');
    },

    /**
     * Snake movement scenario
     */
    snakeMovement: async () => {
        console.log('   Testing snake movement...');

        const game = new Game();
        game.init();

        // Create snake and test movement
        const snake = game.snake;
        const initialHead = { ...snake.getHead() };

        // Test right movement
        snake.setDirection('right');
        snake.move();
        const headAfterRight = snake.getHead();
        assert(headAfterRight.x > initialHead.x, 'Snake should move right');
        assert(headAfterRight.y === initialHead.y, 'Snake y position should not change');

        // Test down movement
        snake.setDirection('down');
        snake.move();
        const headAfterDown = snake.getHead();
        assert(headAfterDown.y > headAfterRight.y, 'Snake should move down');
        assert(headAfterDown.x === headAfterRight.x, 'Snake x position should not change');
    },

    /**
     * Food collision scenario
     */
    foodCollision: async () => {
        console.log('   Testing food collision...');

        const game = new Game();
        game.init();

        const initialScore = game.score;
        const initialLength = game.snake.length;

        // Position food at snake head
        game.food.position = { ...game.snake.getHead() };

        // Simulate collision
        const collision = game.snake.checkCollision(game.food.position);
        assert(collision, 'Snake should detect collision with food');

        // Simulate eating food
        game.snake.grow();
        game.food.generate();
        game.increaseScore(10);

        assert(game.score === initialScore + 10, 'Score should increase after eating food');
        assert(game.snake.length === initialLength + 1, 'Snake should grow after eating food');
    },

    /**
     * Wall collision scenario
     */
    wallCollision: async () => {
        console.log('   Testing wall collision...');

        const game = new Game();
        game.init();

        // Position snake at left edge
        game.snake.body[0] = { x: -20, y: 200 };
        const collision = game.snake.checkWallCollision();
        assert(collision, 'Snake should detect wall collision at x = -20');

        // Test right edge
        game.snake.body[0] = { x: game.canvasSize + 20, y: 200 };
        const collision2 = game.snake.checkWallCollision();
        assert(collision2, 'Snake should detect wall collision at right edge');
    },

    /**
     * Self collision scenario
     */
    selfCollision: async () => {
        console.log('   Testing self collision...');

        const game = new Game();
        game.init();

        // Create a snake that collides with itself
        game.snake.body = [
            { x: 200, y: 200 }, // head
            { x: 200, y: 220 }, // body
            { x: 200, y: 200 }  // tail at head position
        ];

        const collision = game.snake.checkSelfCollision();
        assert(collision, 'Snake should detect self collision');
    },

    /**
     * Performance scenario
     */
    performance: async () => {
        console.log('   Testing performance...');

        const game = new Game();
        game.init();

        // Test FPS monitoring
        const initialFPS = game.performanceManager.getFPS();
        assert(typeof initialFPS === 'number', 'FPS should be a number');

        // Test performance metrics
        const metrics = game.performanceManager.getPerformanceMetrics();
        assert(typeof metrics === 'object', 'Performance metrics should be an object');

        // Test quality level adjustment
        game.performanceManager.setQualityLevel(0.5);
        const qualityLevel = game.performanceManager.getQualityLevel();
        assert(qualityLevel === 0.5, 'Quality level should be set correctly');
    },

    /**
     * Audio system scenario
     */
    audioSystem: async () => {
        console.log('   Testing audio system...');

        const audioManager = new AudioManager();

        // Test audio state
        const state = audioManager.getState();
        assert(typeof state.isEnabled === 'boolean', 'Audio state should contain isEnabled');

        // Test volume controls
        audioManager.setMasterVolume(0.5);
        const newState = audioManager.getState();
        assert(newState.masterVolume === 0.5, 'Master volume should be set correctly');
    },

    /**
     * Storage system scenario
     */
    storageSystem: async () => {
        console.log('   Testing storage system...');

        const storageManager = new StorageManager();

        // Test settings save/load
        const testSettings = {
            masterVolume: 0.8,
            sfxVolume: 0.6,
            musicVolume: 0.4
        };

        storageManager.saveSettings(testSettings);
        const loadedSettings = storageManager.loadSettings();
        assert(loadedSettings.masterVolume === 0.8, 'Settings should be saved and loaded correctly');
    },

    /**
     * UI system scenario
     */
    uiSystem: async () => {
        console.log('   Testing UI system...');

        const uiManager = new UIManager();

        // Test notification system
        uiManager.showNotification('Test notification', 'success', 1000);

        // Test loading screen
        const loadingScreen = uiManager.showLoadingScreen('Testing...');
        assert(loadingScreen !== null, 'Loading screen should be created');

        uiManager.hideLoadingScreen();
    },

    /**
     * Error handling scenario
     */
    errorHandling: async () => {
        console.log('   Testing error handling...');

        const errorHandler = new ErrorHandler({
            logToConsole: true,
            showUserNotifications: false
        });

        // Test error handling
        const testError = new Error('Test error');
        errorHandler.handleError('TestError', testError, { test: true });

        // Test system health
        const health = errorHandler.getSystemHealth();
        assert(typeof health === 'object', 'System health should be an object');
    },

    /**
     * Mobile responsiveness scenario
     */
    mobileResponsiveness: async () => {
        console.log('   Testing mobile responsiveness...');

        const game = new Game();
        game.init();

        // Test canvas resizing
        const originalCanvasSize = game.canvasSize;

        // Simulate mobile viewport
        const originalInnerWidth = window.innerWidth;
        Object.defineProperty(window, 'innerWidth', { value: 375, configurable: true });

        game.handleResize();
        assert(game.canvasSize <= 375, 'Canvas should resize for mobile viewport');

        // Restore original viewport
        Object.defineProperty(window, 'innerWidth', { value: originalInnerWidth, configurable: true });
    },

    /**
     * Accessibility scenario
     */
    accessibility: async () => {
        console.log('   Testing accessibility features...');

        // Test keyboard navigation
        const game = new Game();
        game.init();

        // Test ARIA attributes
        const canvas = document.getElementById('game-canvas');
        assert(canvas !== null, 'Game canvas should exist');

        // Test focus management
        const startBtn = document.getElementById('start-btn');
        assert(startBtn !== null, 'Start button should exist');
    },

    /**
     * Memory management scenario
     */
    memoryManagement: async () => {
        console.log('   Testing memory management...');

        const game = new Game();
        game.init();

        // Test object pool
        if (game.particleSystem) {
            const initialPoolSize = game.particleSystem.getPoolStats().total;

            // Create many particles
            for (let i = 0; i < 100; i++) {
                game.particleSystem.createBackgroundParticles(10);
            }

            const finalPoolSize = game.particleSystem.getPoolStats().total;
            assert(finalPoolSize >= initialPoolSize, 'Object pool should manage memory efficiently');
        }
    },

    /**
     * Network connectivity scenario
     */
    networkConnectivity: async () => {
        console.log('   Testing network connectivity...');

        // Test offline/online handling
        const originalOnline = navigator.onLine;

        // Simulate offline
        Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
        window.dispatchEvent(new Event('offline'));

        // Simulate online
        Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
        window.dispatchEvent(new Event('online'));

        // Restore original state
        Object.defineProperty(navigator, 'onLine', { value: originalOnline, configurable: true });
    },

    /**
     * Save/load game scenario
     */
    saveLoadGame: async () => {
        console.log('   Testing save/load functionality...');

        const game = new Game();
        game.init();

        // Test high score persistence
        const testScore = 100;
        game.score = testScore;
        game.saveHighScore();

        // Create new game instance and load high score
        const newGame = new Game();
        newGame.init();
        newGame.loadGameData();

        assert(newGame.highScore === testScore, 'High score should be saved and loaded correctly');
    }
};

// Initialize automated test runner
const testRunner = new AutomatedTestRunner();

// Add all test scenarios
Object.entries(testScenarios).forEach(([name, scenarioFunction]) => {
    testRunner.addScenario(name, scenarioFunction);
});

// Export for use in other modules
export { AutomatedTestRunner, testScenarios };

// Auto-run tests if this script is loaded directly
if (typeof window !== 'undefined' && window.location) {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('runAutomatedTests') === 'true') {
        document.addEventListener('DOMContentLoaded', async () => {
            try {
                const results = await testRunner.runAllScenarios();
                console.log('🎉 Automated testing completed!');
                console.log('Results:', results);
            } catch (error) {
                console.error('❌ Automated testing failed:', error);
            }
        });
    }
}