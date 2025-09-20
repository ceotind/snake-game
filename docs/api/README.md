# 🐍 Snake Game API Documentation

Comprehensive API documentation for the Snake Game project, including all modules, classes, methods, and configuration options.

## 📋 Table of Contents

- [Core Modules](#core-modules)
  - [Game](#game)
  - [Snake](#snake)
  - [Food](#food)
- [System Modules](#system-modules)
  - [AudioManager](#audiomanager)
  - [StorageManager](#storagemanager)
  - [UIManager](#uimanager)
  - [ParticleSystem](#particlesystem)
- [Utility Modules](#utility-modules)
  - [PerformanceManager](#performancemanager)
  - [CanvasRenderer](#canvasrenderer)
  - [AssetLoader](#assetloader)
  - [ErrorHandler](#errorhandler)
  - [ObjectPool](#objectpool)
- [Configuration](#configuration)
- [Testing](#testing)
- [Build System](#build-system)

## 🎮 Core Modules

### Game

The main game controller that orchestrates all game systems.

```javascript
import { Game } from '../js/game.js';

// Create new game instance
const game = new Game(audioManager, storageManager, uiManager, particleSystem);

// Initialize the game
game.init();

// Start the game
game.start();

// Pause/Resume the game
game.pause();

// Reset the game
game.reset();
```

#### Properties

| Property | Type | Description |
|----------|------|-------------|
| `score` | `number` | Current game score |
| `highScore` | `number` | All-time high score |
| `isRunning` | `boolean` | Whether the game is currently running |
| `isPaused` | `boolean` | Whether the game is paused |
| `gameSpeed` | `number` | Current game speed (milliseconds between moves) |
| `difficultyLevel` | `number` | Current difficulty level (1-7) |
| `gameMode` | `string` | Current game mode ('classic', 'speed', 'survival') |

#### Methods

##### `init()`
Initializes the game by setting up canvas, event listeners, and game objects.

```javascript
game.init();
```

##### `start()`
Starts the game loop and begins gameplay.

```javascript
game.start();
```

##### `pause()`
Toggles pause state of the game.

```javascript
game.pause();
```

##### `reset()`
Resets the game to initial state.

```javascript
game.reset();
```

##### `handleKeyPress(event)`
Handles keyboard input for game controls.

```javascript
game.handleKeyPress(event);
```

##### `handleResize()`
Handles window resize events for responsive design.

```javascript
game.handleResize();
```

##### `increaseScore(points)`
Increases the score and triggers visual/audio effects.

```javascript
game.increaseScore(10);
```

##### `updateDifficulty()`
Updates game difficulty based on current score.

```javascript
game.updateDifficulty();
```

##### `getState()`
Returns the current game state object.

```javascript
const state = game.getState();
console.log(state.score, state.isRunning, state.snakeLength);
```

### Snake

Handles snake movement, growth, and collision detection.

```javascript
import { Snake } from '../js/snake.js';

// Create snake instance
const snake = new Snake(canvasSize, gridSize);

// Move the snake
snake.move();

// Change direction
snake.setDirection('right');

// Grow the snake
snake.grow();
```

#### Properties

| Property | Type | Description |
|----------|------|-------------|
| `length` | `number` | Current length of the snake |
| `body` | `Array` | Array of snake segment positions |
| `direction` | `string` | Current movement direction |
| `speed` | `number` | Movement speed multiplier |

#### Methods

##### `move()`
Moves the snake one step in the current direction.

```javascript
snake.move();
```

##### `setDirection(direction)`
Sets the snake's movement direction.

```javascript
snake.setDirection('up'); // 'up', 'down', 'left', 'right'
```

##### `grow()`
Increases the snake's length by one segment.

```javascript
snake.grow();
```

##### `getHead()`
Returns the position of the snake's head.

```javascript
const head = snake.getHead();
console.log(head.x, head.y);
```

##### `checkCollision(position)`
Checks if the snake's head collides with a given position.

```javascript
const collision = snake.checkCollision(foodPosition);
```

##### `checkWallCollision()`
Checks if the snake collides with the game boundaries.

```javascript
const wallHit = snake.checkWallCollision();
```

##### `checkSelfCollision()`
Checks if the snake collides with itself.

```javascript
const selfHit = snake.checkSelfCollision();
```

##### `setSkin(headColor, bodyColor)`
Changes the snake's visual appearance.

```javascript
snake.setSkin('#FF0000', '#CC0000');
```

### Food

Manages food generation, special effects, and scoring.

```javascript
import { Food } from '../js/food.js';

// Create food instance
const food = new Food(canvasSize, gridSize, snake);

// Generate new food
food.generate();

// Get food position
const position = food.getPosition();
```

#### Properties

| Property | Type | Description |
|----------|------|-------------|
| `position` | `Object` | Current food position {x, y} |
| `type` | `string` | Food type ('normal', 'special', 'bonus') |
| `points` | `number` | Points awarded for eating this food |
| `effect` | `string` | Special effect ('speed', 'slow', 'grow', etc.) |

#### Methods

##### `generate()`
Generates new food at a random position not occupied by the snake.

```javascript
food.generate();
```

##### `getPosition()`
Returns the current food position.

```javascript
const pos = food.getPosition();
```

##### `getPoints()`
Returns the points value of the current food.

```javascript
const points = food.getPoints();
```

##### `getEffect()`
Returns the special effect of the current food.

```javascript
const effect = food.getEffect();
```

##### `isSpecial()`
Returns true if the food has special effects.

```javascript
if (food.isSpecial()) {
    // Handle special food
}
```

## 🔊 System Modules

### AudioManager

Manages all audio functionality including sound effects and background music.

```javascript
import { AudioManager } from '../js/audio.js';

// Create audio manager
const audioManager = new AudioManager();

// Play sound effect
audioManager.playEatSound();

// Play background music
audioManager.playBackgroundMusic('ambient');

// Control volume
audioManager.setMasterVolume(0.7);
```

#### Properties

| Property | Type | Description |
|----------|------|-------------|
| `isEnabled` | `boolean` | Whether audio is enabled |
| `masterVolume` | `number` | Master volume level (0.0 to 1.0) |
| `sfxVolume` | `number` | Sound effects volume |
| `musicVolume` | `number` | Background music volume |

#### Methods

##### `playEatSound(special = false)`
Plays the food eating sound effect.

```javascript
audioManager.playEatSound(); // Normal food
audioManager.playEatSound(true); // Special food
```

##### `playGameOverSound()`
Plays the game over sound effect.

```javascript
audioManager.playGameOverSound();
```

##### `playLevelUpSound()`
Plays the level up sound effect.

```javascript
audioManager.playLevelUpSound();
```

##### `playBackgroundMusic(type)`
Plays background music.

```javascript
audioManager.playBackgroundMusic('ambient');
audioManager.playBackgroundMusic('intense');
```

##### `setMasterVolume(volume)`
Sets the master volume level.

```javascript
audioManager.setMasterVolume(0.8);
```

##### `setSFXVolume(volume)`
Sets the sound effects volume.

```javascript
audioManager.setSFXVolume(0.6);
```

##### `setMusicVolume(volume)`
Sets the background music volume.

```javascript
audioManager.setMusicVolume(0.4);
```

##### `toggleMute()`
Toggles audio mute state.

```javascript
audioManager.toggleMute();
```

##### `getState()`
Returns the current audio state.

```javascript
const state = audioManager.getState();
console.log(state.isEnabled, state.masterVolume);
```

### StorageManager

Handles data persistence using localStorage and IndexedDB.

```javascript
import { StorageManager } from '../js/storage.js';

// Create storage manager
const storageManager = new StorageManager();

// Save game data
storageManager.saveGameData({ highScore: 1000, gamesPlayed: 50 });

// Load game data
const data = storageManager.loadGameData();
```

#### Methods

##### `saveGameData(data)`
Saves game data to persistent storage.

```javascript
storageManager.saveGameData({
    highScore: 1500,
    longestSnake: 25,
    totalScore: 10000
});
```

##### `loadGameData()`
Loads game data from persistent storage.

```javascript
const data = storageManager.loadGameData();
console.log(data.highScore);
```

##### `saveSettings(settings)`
Saves user settings.

```javascript
storageManager.saveSettings({
    soundEnabled: true,
    musicEnabled: true,
    difficulty: 'normal'
});
```

##### `loadSettings()`
Loads user settings.

```javascript
const settings = storageManager.loadSettings();
```

##### `updateGameStatistics(result)`
Updates game statistics with new game result.

```javascript
storageManager.updateGameStatistics({
    score: 500,
    snakeLength: 15,
    duration: 120,
    won: false
});
```

##### `loadStatistics()`
Loads game statistics.

```javascript
const stats = storageManager.loadStatistics();
console.log(stats.gamesPlayed, stats.averageScore);
```

##### `checkAchievements(currentStats)`
Checks for newly unlocked achievements.

```javascript
const newAchievements = storageManager.checkAchievements(stats);
```

##### `clearAllData()`
Clears all stored game data.

```javascript
storageManager.clearAllData();
```

### UIManager

Manages user interface elements and interactions.

```javascript
import { UIManager } from '../js/ui.js';

// Create UI manager
const uiManager = new UIManager();

// Show notification
uiManager.showNotification('Game Over!', 'error');

// Update score display
uiManager.updateUI({ score: 100, highScore: 500 });
```

#### Methods

##### `showNotification(message, type, duration)`
Shows a user notification.

```javascript
uiManager.showNotification('Welcome!', 'success', 3000);
uiManager.showNotification('Game Over', 'error', 5000);
```

##### `updateUI(gameState)`
Updates the game UI with current state.

```javascript
uiManager.updateUI({
    score: 250,
    highScore: 1000,
    difficultyLevel: 3,
    gameSpeed: 120
});
```

##### `showLoadingScreen(message)`
Shows the loading screen.

```javascript
const loadingScreen = uiManager.showLoadingScreen('Loading game...');
```

##### `hideLoadingScreen()`
Hides the loading screen.

```javascript
uiManager.hideLoadingScreen();
```

##### `updateLoadingProgress(progress, message)`
Updates loading progress.

```javascript
uiManager.updateLoadingProgress(50, 'Loading assets...');
```

##### `showSettingsMenu()`
Shows the settings menu.

```javascript
uiManager.showSettingsMenu();
```

##### `hideSettingsMenu()`
Hides the settings menu.

```javascript
uiManager.hideSettingsMenu();
```

##### `animateButtonPress(button)`
Animates a button press effect.

```javascript
uiManager.animateButtonPress(document.getElementById('start-btn'));
```

##### `showAchievementNotification(achievement)`
Shows achievement notification.

```javascript
uiManager.showAchievementNotification({
    name: 'First Victory',
    description: 'Win your first game'
});
```

### ParticleSystem

Manages particle effects for visual enhancements.

```javascript
import { ParticleSystem } from '../js/particles.js';

// Create particle system
const particleSystem = new ParticleSystem();

// Create explosion effect
particleSystem.createExplosion(position, 20);

// Create food particles
particleSystem.createFoodParticles(position, isSpecial);
```

#### Methods

##### `createBackgroundParticles(count)`
Creates background particle effects.

```javascript
particleSystem.createBackgroundParticles(30);
```

##### `createFoodParticles(position, isSpecial)`
Creates particle effect when food is eaten.

```javascript
particleSystem.createFoodParticles(foodPosition, false);
```

##### `createCollisionParticles(position)`
Creates particle effect on collision.

```javascript
particleSystem.createCollisionParticles(snakeHead);
```

##### `createExplosion(position, particleCount)`
Creates explosion particle effect.

```javascript
particleSystem.createExplosion(position, 25);
```

##### `update()`
Updates all active particles.

```javascript
particleSystem.update();
```

##### `render()`
Renders all particles to canvas.

```javascript
particleSystem.render();
```

##### `getParticleCount()`
Returns the number of active particles.

```javascript
const count = particleSystem.getParticleCount();
```

##### `getPoolStats()`
Returns object pool statistics.

```javascript
const stats = particleSystem.getPoolStats();
```

## 🛠️ Utility Modules

### PerformanceManager

Monitors and optimizes game performance.

```javascript
import { PerformanceManager, FPSMonitor } from '../js/performance.js';

// Create performance manager
const perfManager = new PerformanceManager(60);

// Monitor FPS
const fpsMonitor = new FPSMonitor('fps-counter');
```

#### Methods

##### `setTargetFPS(fps)`
Sets the target frames per second.

```javascript
perfManager.setTargetFPS(60);
```

##### `getFPS()`
Returns current FPS.

```javascript
const fps = perfManager.getFPS();
```

##### `getPerformanceMetrics()`
Returns detailed performance metrics.

```javascript
const metrics = perfManager.getPerformanceMetrics();
```

##### `setQualityLevel(level)`
Sets rendering quality level (0.0 to 1.0).

```javascript
perfManager.setQualityLevel(0.8);
```

##### `getQualityLevel()`
Returns current quality level.

```javascript
const quality = perfManager.getQualityLevel();
```

### CanvasRenderer

Optimized canvas rendering with multiple layers.

```javascript
import { CanvasRenderer, LayeredCanvasRenderer } from '../js/canvas-renderer.js';

// Create canvas renderer
const renderer = new CanvasRenderer(canvas, {
    useOffscreenBuffer: true,
    pixelRatio: window.devicePixelRatio
});
```

#### Methods

##### `render(callback)`
Renders using optimized canvas operations.

```javascript
renderer.render((ctx) => {
    // Your rendering code here
    ctx.fillRect(0, 0, 100, 100);
});
```

##### `clear(color)`
Clears the canvas with specified color.

```javascript
renderer.clear('#000000');
```

##### `resize()`
Resizes the canvas renderer.

```javascript
renderer.resize();
```

##### `setPixelRatio(ratio)`
Sets device pixel ratio for high-DPI displays.

```javascript
renderer.setPixelRatio(2);
```

##### `getRenderStats()`
Returns rendering statistics.

```javascript
const stats = renderer.getRenderStats();
```

### AssetLoader

Manages loading and caching of game assets.

```javascript
import { AssetLoader, AssetManager } from '../js/asset-loader.js';

// Create asset loader
const assetLoader = new AssetLoader();

// Load image
const image = await assetLoader.loadImage('snake.png');

// Load audio
const audio = await assetLoader.loadAudio('eat.mp3');
```

#### Methods

##### `loadImage(src)`
Loads an image asset.

```javascript
const image = await assetLoader.loadImage('assets/snake-head.png');
```

##### `loadAudio(src)`
Loads an audio asset.

```javascript
const sound = await assetLoader.loadAudio('assets/eat-sound.mp3');
```

##### `loadJSON(src)`
Loads a JSON configuration file.

```javascript
const config = await assetLoader.loadJSON('config/game-settings.json');
```

##### `getAsset(url)`
Retrieves a cached asset.

```javascript
const asset = assetLoader.getAsset('snake.png');
```

### ErrorHandler

Centralized error handling and reporting.

```javascript
import { ErrorHandler, ErrorBoundary } from '../js/error-handler.js';

// Create error handler
const errorHandler = new ErrorHandler({
    logToConsole: true,
    showUserNotifications: true,
    enableErrorReporting: false
});
```

#### Methods

##### `handleError(type, error, context)`
Handles and logs an error.

```javascript
errorHandler.handleError('GameInitializationError', error, {
    game: this,
    method: 'init'
});
```

##### `getErrorStats()`
Returns error statistics.

```javascript
const stats = errorHandler.getErrorStats();
```

##### `getSystemHealth()`
Returns system health status.

```javascript
const health = errorHandler.getSystemHealth();
```

##### `clearErrorLog()`
Clears the error log.

```javascript
errorHandler.clearErrorLog();
```

### ObjectPool

Memory-efficient object pooling system.

```javascript
import { ObjectPool } from '../js/object-pool.js';

// Create object pool
const pool = new ObjectPool(() => {
    return { x: 0, y: 0, active: false };
}, 100);
```

#### Methods

##### `acquire()`
Acquires an object from the pool.

```javascript
const obj = pool.acquire();
```

##### `release(obj)`
Returns an object to the pool.

```javascript
pool.release(obj);
```

##### `getStats()`
Returns pool statistics.

```javascript
const stats = pool.getStats();
```

##### `resize(size)`
Resizes the pool capacity.

```javascript
pool.resize(200);
```

## ⚙️ Configuration

### Build Configuration

The build system uses a comprehensive configuration object:

```javascript
import { buildConfig, BuildUtils } from '../build/build-config.js';

// Get current build mode
const mode = BuildUtils.getBuildMode();

// Get build configuration
const config = BuildUtils.getCurrentConfig();

// Generate version string
const version = BuildUtils.generateVersion();
```

### Game Configuration

Game settings can be customized through the Game class:

```javascript
const game = new Game();

// Configure game settings
game.gridSize = 25;
game.canvasSize = 500;
game.baseGameSpeed = 200;
game.minGameSpeed = 80;
```

## 🧪 Testing

### Test Suite

The project includes comprehensive testing:

```javascript
import { TestSuite, TestUtils } from '../tests/test-suite.js';

// Create test suite
const testSuite = new TestSuite();

// Add test
testSuite.addTest('Snake Movement', async () => {
    const snake = new Snake(400, 20);
    const initialHead = { ...snake.getHead() };

    snake.setDirection('right');
    snake.move();

    const newHead = snake.getHead();
    TestUtils.assert(newHead.x > initialHead.x, 'Snake should move right');
});

// Run tests
const results = await testSuite.runAllTests();
```

### Browser Compatibility Testing

```javascript
import { BrowserCompatibilityTester } from '../tests/browser-compatibility.js';

// Test browser compatibility
const tester = new BrowserCompatibilityTester();
const results = await tester.testAllFeatures();
console.log('Compatibility Score:', results.score);
```

### Automated Testing

```javascript
import { AutomatedTestRunner } from '../tests/automated-tests.js';

// Run automated tests
const testRunner = new AutomatedTestRunner();
const results = await testRunner.runAllScenarios();
```

## 🏗️ Build System

### Build Script

```bash
# Build for development
node build/build.js

# Build for production
node build/build.js --production

# Build for staging
node build/build.js --staging
```

### Build Configuration

```javascript
// build-config.js
const buildConfig = {
    name: 'Snake Game',
    version: '1.0.0',
    modes: {
        development: { minify: false, sourceMaps: true },
        production: { minify: true, sourceMaps: false },
        staging: { minify: true, sourceMaps: true }
    },
    output: {
        dir: 'dist',
        filename: 'snake-game-[version].js'
    }
};
```

---

For more detailed information about specific implementations, see the source code comments and inline documentation in each module file.