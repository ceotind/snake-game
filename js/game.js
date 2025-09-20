/**
 * Snake Game - Main Game Class
 * Handles game state, rendering, and user interactions
 */

import { Snake } from './snake.js';
import { Food } from './food.js';
import { AudioManager } from './audio.js';
import { StorageManager } from './storage.js';
import { UIManager } from './ui.js';
import { ParticleSystem } from './particles.js';
import { PerformanceManager, FPSMonitor } from './performance.js';
import { CanvasRenderer } from './canvas-renderer.js';
import { ErrorHandler } from './error-handler.js';

export class Game {
    constructor(audioManager = null, storageManager = null, uiManager = null, particleSystem = null) {
        this.canvas = null;
        this.ctx = null;
        this.snake = null;
        this.food = null;
        this.score = 0;
        this.highScore = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.gameLoop = null;
        this.lastTime = 0;
        this.gameSpeed = 150; // milliseconds between moves
        this.baseGameSpeed = 150; // base speed for difficulty calculation
        this.minGameSpeed = 50; // minimum speed (fastest)

        // Performance management
        this.performanceManager = new PerformanceManager(60);
        this.fpsMonitor = new FPSMonitor('fps-counter');
        this.lastFrameTime = 0;
        this.frameAccumulator = 0;

        // Canvas rendering optimization
        this.canvasRenderer = null;

        // Error handling
        this.errorHandler = new ErrorHandler({
            logToConsole: true,
            showUserNotifications: true
        });

        // Enhanced game systems
        this.audioManager = audioManager;
        this.storageManager = storageManager;
        this.uiManager = uiManager;
        this.particleSystem = particleSystem;

        // Game mode and timing
        this.gameMode = 'classic';
        this.gameStartTime = null;
        this.gameDuration = 0;

        // Game settings
        this.gridSize = 20;
        this.canvasSize = 400;

        // Difficulty progression
        this.difficultyLevel = 1;
        this.scoreThresholds = [0, 50, 150, 300, 500, 800, 1200]; // score thresholds for difficulty increase

        // Visual effects
        this.particles = [];
        this.collisionEffect = null;
        this.snakeSkins = [
            { name: 'classic', headColor: '#2E7D32', bodyColor: '#4CAF50' },
            { name: 'blue', headColor: '#1976D2', bodyColor: '#2196F3' },
            { name: 'purple', headColor: '#7B1FA2', bodyColor: '#9C27B0' },
            { name: 'orange', headColor: '#F57C00', bodyColor: '#FF9800' },
            { name: 'red', headColor: '#D32F2F', bodyColor: '#F44336' }
        ];
        this.currentSkinIndex = 0;

        // Bind methods
        this.handleKeyPress = this.handleKeyPress.bind(this);
        this.gameStep = this.gameStep.bind(this);
        this.handleResize = this.handleResize.bind(this);
    }

    /**
     * Initialize the game
     */
    init() {
        try {
            this.setupCanvas();
            this.setupEventListeners();
            this.createGameObjects();
            this.loadGameData();
            this.updateUI();
            this.showInstructions();

            // Initialize particle system
            if (this.particleSystem) {
                this.particleSystem.start();
            }
        } catch (error) {
            this.errorHandler.handleError('GameInitializationError', error, {
                game: this,
                method: 'init'
            });
        }
    }

    /**
     * Load game data from storage
     */
    loadGameData() {
        if (this.storageManager) {
            const gameData = this.storageManager.loadGameData();
            this.highScore = gameData.highScore || 0;
        } else {
            this.highScore = this.loadHighScore();
        }
    }

    /**
      * Set up the canvas element
      */
    setupCanvas() {
        this.canvas = document.getElementById('game-canvas');

        if (!this.canvas) {
            throw new Error('Canvas element not found');
        }

        // Initialize optimized canvas renderer
        this.canvasRenderer = new CanvasRenderer(this.canvas, {
            useOffscreenBuffer: true,
            pixelRatio: window.devicePixelRatio || 1,
            clearColor: '#000000',
            enableDirtyRectangles: true
        });

        this.ctx = this.canvasRenderer.getContext();
        this.handleResize();
    }

    /**
      * Handle window resize
      */
    handleResize() {
        try {
            const container = this.canvas.parentElement;
            const containerWidth = container.clientWidth - 40; // Account for padding
            const maxSize = Math.min(containerWidth, 600);

            this.canvasSize = Math.max(300, maxSize);

            // Resize canvas renderer
            if (this.canvasRenderer) {
                this.canvasRenderer.resize();
            } else {
                // Fallback to direct canvas manipulation
                this.canvas.width = this.canvasSize;
                this.canvas.height = this.canvasSize;
            }

            // Adjust grid size based on canvas size
            this.gridSize = this.canvasSize / 20;
        } catch (error) {
            console.error('Error handling resize:', error);
        }
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Game control buttons
        document.getElementById('start-btn').addEventListener('click', () => this.start());
        document.getElementById('pause-btn').addEventListener('click', () => this.pause());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
        document.getElementById('skin-btn').addEventListener('click', () => this.changeSnakeSkin());

        // Keyboard controls
        document.addEventListener('keydown', this.handleKeyPress);

        // Touch controls for mobile
        this.setupTouchControls();
    }

    /**
     * Set up touch controls for mobile devices
     */
    setupTouchControls() {
        const touchControls = document.querySelector('.touch-controls');
        if (touchControls) {
            const upBtn = touchControls.querySelector('.up');
            const downBtn = touchControls.querySelector('.down');
            const leftBtn = touchControls.querySelector('.left');
            const rightBtn = touchControls.querySelector('.right');

            if (upBtn) upBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.snake.setDirection('up');
            });

            if (downBtn) downBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.snake.setDirection('down');
            });

            if (leftBtn) leftBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.snake.setDirection('left');
            });

            if (rightBtn) rightBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.snake.setDirection('right');
            });
        }
    }

    /**
     * Create game objects (snake and food)
     */
    createGameObjects() {
        this.snake = new Snake(this.canvasSize, this.gridSize);
        this.food = new Food(this.canvasSize, this.gridSize, this.snake);
    }

    /**
     * Handle keyboard input
     */
    handleKeyPress(event) {
        if (!this.isRunning) return;

        switch (event.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                event.preventDefault();
                this.snake.setDirection('up');
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                event.preventDefault();
                this.snake.setDirection('down');
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                event.preventDefault();
                this.snake.setDirection('left');
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                event.preventDefault();
                this.snake.setDirection('right');
                break;
            case ' ':
                event.preventDefault();
                this.pause();
                break;
            case 'Escape':
                event.preventDefault();
                this.pause();
                break;
        }
    }

    /**
      * Start the game
      */
    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.isPaused = false;
        this.gameStartTime = performance.now();
        this.lastTime = performance.now();
        this.frameAccumulator = 0;

        // Start performance manager
        this.performanceManager.update = this.performanceUpdate.bind(this);
        this.performanceManager.start();

        this.updateButtons();
        this.hideOverlays();

        // Play start sound
        if (this.audioManager) {
            this.audioManager.playButtonClickSound();
        }

        // Create background particles
        if (this.particleSystem) {
            this.particleSystem.createBackgroundParticles(30);
        }
    }

    /**
      * Pause the game
      */
    pause() {
        if (!this.isRunning) return;

        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this.performanceManager.stop();
            this.showPauseOverlay();
        } else {
            this.hideOverlays();
            this.performanceManager.start();
        }

        this.updateButtons();
    }

    /**
      * Reset the game
      */
    reset() {
        this.isRunning = false;
        this.isPaused = false;
        this.score = 0;
        this.performanceManager.stop();
        this.createGameObjects();
        this.updateUI();
        this.updateButtons();
        this.hideOverlays();
        this.clearCanvas();
    }

    /**
     * Main game loop with performance management
     */
    gameStep(deltaTime) {
        if (!this.isRunning || this.isPaused) {
            return;
        }

        // Update FPS monitor
        if (this.fpsMonitor) {
            this.fpsMonitor.update(this.performanceManager);
        }

        // Accumulate time for fixed timestep updates
        this.frameAccumulator += deltaTime;

        // Update game logic at fixed intervals
        if (this.frameAccumulator >= this.gameSpeed) {
            this.update();
            this.frameAccumulator -= this.gameSpeed;
        }

        // Render every frame
        this.render();
    }

    /**
     * Performance manager update callback
     */
    performanceUpdate(deltaTime) {
        this.gameStep(deltaTime);
    }

    /**
     * Update game state
     */
    update() {
        try {
            this.snake.move();

            // Check collision with food
            if (this.snake.checkCollision(this.food.position)) {
                const points = this.food.getPoints();
                const effect = this.food.getEffect();

                this.snake.grow();
                this.food.generate();
                this.increaseScore(points);
                this.createFoodParticles();

                // Apply food effects
                if (effect === 'speed') {
                    this.applySpeedBoost();
                } else if (effect === 'slow') {
                    this.applySlowMotion();
                }
            }

            // Check collision with walls or self
            if (this.snake.checkWallCollision() || this.snake.checkSelfCollision()) {
                this.createCollisionEffect();
                this.gameOver();
            }

            // Update difficulty based on score
            this.updateDifficulty();
        } catch (error) {
            this.errorHandler.handleError('GameUpdateError', error, {
                game: this,
                method: 'update',
                score: this.score,
                snakeLength: this.snake ? this.snake.length : 0
            });
        }
    }

    /**
      * Render the game
      */
    render() {
        try {
            // Use optimized canvas renderer
            if (this.canvasRenderer) {
                this.canvasRenderer.render((ctx) => {
                    this.food.render(ctx);
                    this.snake.render(ctx);

                    // Use particle system if available
                    if (this.particleSystem) {
                        this.particleSystem.render();
                    } else {
                        this.renderParticles();
                    }

                    this.renderUI();
                });
            } else {
                // Fallback to direct rendering
                this.clearCanvas();
                this.food.render(this.ctx);
                this.snake.render(this.ctx);

                // Use particle system if available
                if (this.particleSystem) {
                    this.particleSystem.render();
                } else {
                    this.renderParticles();
                }

                this.renderUI();
            }
        } catch (error) {
            this.errorHandler.handleError('GameRenderError', error, {
                game: this,
                method: 'render',
                score: this.score,
                snakeLength: this.snake ? this.snake.length : 0
            });
        }
    }

    /**
      * Clear the canvas
      */
    clearCanvas() {
        try {
            if (this.canvasRenderer) {
                this.canvasRenderer.clear('#000');
            } else {
                this.ctx.fillStyle = '#000';
                this.ctx.fillRect(0, 0, this.canvasSize, this.canvasSize);
            }
        } catch (error) {
            console.error('Error clearing canvas:', error);
        }
    }

    /**
     * Increase score
     */
    increaseScore(points) {
        const oldScore = this.score;
        this.score += points;

        // Animate score change
        if (this.uiManager) {
            this.uiManager.animateScore(this.score, oldScore);
        }

        // Play eat sound
        if (this.audioManager) {
            const special = this.food && this.food.isSpecial();
            this.audioManager.playEatSound(special);
        }

        // Create food particles
        if (this.particleSystem && this.food) {
            const special = this.food.isSpecial();
            this.particleSystem.createFoodParticles(this.food.getPosition(), special);
        }

        this.updateUI();

        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
            this.showHighScoreCelebration();

            // Play level up sound for high score
            if (this.audioManager) {
                this.audioManager.playLevelUpSound();
            }
        }
    }

    /**
     * Update UI elements
     */
    updateUI() {
        const gameState = {
            score: this.score,
            highScore: this.highScore,
            difficultyLevel: this.difficultyLevel,
            gameSpeed: this.gameSpeed
        };

        // Use UI manager if available
        if (this.uiManager) {
            this.uiManager.updateUI(gameState);
        } else {
            // Fallback to direct DOM manipulation
            const scoreElement = document.getElementById('score');
            const highScoreElement = document.getElementById('high-score');
            const difficultyElement = document.getElementById('difficulty');
            const speedElement = document.getElementById('speed');

            if (scoreElement) scoreElement.textContent = `Score: ${this.score}`;
            if (highScoreElement) highScoreElement.textContent = `High Score: ${this.highScore}`;
            if (difficultyElement) difficultyElement.textContent = `Level: ${this.difficultyLevel}`;

            // Update speed display
            if (speedElement) {
                if (this.gameSpeed < 80) {
                    speedElement.textContent = 'Speed: Fast';
                    speedElement.style.color = '#4CAF50';
                } else if (this.gameSpeed < 120) {
                    speedElement.textContent = 'Speed: Normal';
                    speedElement.style.color = '#2196F3';
                } else {
                    speedElement.textContent = 'Speed: Slow';
                    speedElement.style.color = '#FF9800';
                }
            }
        }
    }

    /**
     * Update button states
     */
    updateButtons() {
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');

        startBtn.disabled = this.isRunning && !this.isPaused;
        pauseBtn.disabled = !this.isRunning;
        pauseBtn.textContent = this.isPaused ? 'Resume' : 'Pause';
    }

    /**
      * Game over
      */
    gameOver() {
        this.isRunning = false;
        this.performanceManager.stop();
        this.gameDuration = performance.now() - this.gameStartTime;

        // Update statistics
        if (this.storageManager) {
            const gameResult = {
                score: this.score,
                snakeLength: this.snake ? this.snake.length : 0,
                duration: Math.floor(this.gameDuration / 1000),
                won: false,
                mode: this.gameMode
            };

            this.storageManager.updateGameStatistics(gameResult);

            // Check for achievements
            const newAchievements = this.storageManager.checkAchievements(
                this.storageManager.loadStatistics()
            );

            // Show achievement notifications
            if (this.uiManager && newAchievements.length > 0) {
                newAchievements.forEach(achievement => {
                    setTimeout(() => {
                        this.uiManager.showAchievementNotification(achievement);
                    }, 500);
                });
            }
        }

        // Play game over sound
        if (this.audioManager) {
            this.audioManager.playGameOverSound();
        }

        // Create collision particles
        if (this.particleSystem && this.snake) {
            const head = this.snake.getHead();
            this.particleSystem.createCollisionParticles(head);
        }

        this.showGameOverOverlay();
        this.updateButtons();
    }

    /**
     * Show game over overlay
     */
    showGameOverOverlay() {
        const overlay = document.getElementById('game-over-overlay');
        const finalScore = document.getElementById('final-score');

        if (overlay && finalScore) {
            finalScore.textContent = this.score;
            overlay.classList.remove('hidden');
        }
    }

    /**
     * Show pause overlay
     */
    showPauseOverlay() {
        const overlay = document.getElementById('pause-overlay');
        if (overlay) {
            overlay.classList.remove('hidden');
        }
    }

    /**
     * Hide all overlays
     */
    hideOverlays() {
        const overlays = ['game-over-overlay', 'pause-overlay'];
        overlays.forEach(id => {
            const overlay = document.getElementById(id);
            if (overlay) {
                overlay.classList.add('hidden');
            }
        });
    }

    /**
     * Show high score celebration
     */
    showHighScoreCelebration() {
        // This would be implemented with a visual effect
        console.log('New high score!');
    }

    /**
     * Show game instructions
     */
    showInstructions() {
        // Instructions are already visible in HTML
        // This could be enhanced with a tutorial mode
    }

    /**
     * Load high score from localStorage
     */
    loadHighScore() {
        if (this.storageManager) {
            const gameData = this.storageManager.loadGameData();
            return gameData.highScore || 0;
        } else {
            // Fallback to direct localStorage
            try {
                const saved = localStorage.getItem('snake-high-score');
                return saved ? parseInt(saved, 10) : 0;
            } catch (error) {
                console.warn('Could not load high score:', error);
                return 0;
            }
        }
    }

    /**
     * Save high score to localStorage
     */
    saveHighScore() {
        if (this.storageManager) {
            const gameData = this.storageManager.loadGameData();
            gameData.highScore = this.highScore;
            this.storageManager.saveGameData(gameData);
        } else {
            // Fallback to direct localStorage
            try {
                localStorage.setItem('snake-high-score', this.highScore.toString());
            } catch (error) {
                console.warn('Could not save high score:', error);
            }
        }
    }

    /**
     * Update difficulty based on score
     */
    updateDifficulty() {
        const newDifficulty = this.scoreThresholds.findIndex(threshold => this.score < threshold) + 1;
        if (newDifficulty !== this.difficultyLevel && newDifficulty <= this.scoreThresholds.length) {
            this.difficultyLevel = newDifficulty;
            this.updateGameSpeed();
        }
    }

    /**
     * Update game speed based on difficulty
     */
    updateGameSpeed() {
        const speedReduction = (this.difficultyLevel - 1) * 15;
        this.gameSpeed = Math.max(this.minGameSpeed, this.baseGameSpeed - speedReduction);
    }

    /**
     * Create particle effect when food is eaten
     */
    createFoodParticles() {
        const particleCount = this.food.isSpecial() ? 12 : 8;
        const colors = this.food.isSpecial() ? ['#FFD700', '#FFA500', '#FF8F00'] : ['#f44336', '#ff6659', '#ff8a80'];

        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: this.food.position.x + this.gridSize / 2,
                y: this.food.position.y + this.gridSize / 2,
                vx: (Math.random() - 0.5) * 12,
                vy: (Math.random() - 0.5) * 12,
                life: 40,
                maxLife: 40,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 4 + 2
            });
        }
    }

    /**
     * Create collision effect
     */
    createCollisionEffect() {
        this.collisionEffect = {
            x: this.snake.getHead().x + this.gridSize / 2,
            y: this.snake.getHead().y + this.gridSize / 2,
            life: 30,
            maxLife: 30
        };
    }

    /**
     * Render particles
     */
    renderParticles() {
        this.ctx.save();

        // Update and render particles
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.3; // gravity
            particle.life--;

            if (particle.life > 0) {
                this.ctx.globalAlpha = particle.life / particle.maxLife;
                this.ctx.fillStyle = particle.color;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                this.ctx.fill();
                return true;
            }
            return false;
        });

        // Render collision effect
        if (this.collisionEffect && this.collisionEffect.life > 0) {
            this.ctx.globalAlpha = this.collisionEffect.life / this.collisionEffect.maxLife;
            this.ctx.strokeStyle = '#ff0000';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.arc(this.collisionEffect.x, this.collisionEffect.y, 20, 0, Math.PI * 2);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.arc(this.collisionEffect.x, this.collisionEffect.y, 15, 0, Math.PI * 2);
            this.ctx.stroke();

            this.collisionEffect.life--;
        }

        this.ctx.restore();
    }

    /**
     * Render additional UI elements
     */
    renderUI() {
        // Render difficulty indicator
        if (this.difficultyLevel > 1) {
            this.ctx.save();
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'left';
            this.ctx.fillText(`Level ${this.difficultyLevel}`, 10, 20);
            this.ctx.restore();
        }
    }

    /**
     * Change snake skin
     */
    changeSnakeSkin() {
        this.currentSkinIndex = (this.currentSkinIndex + 1) % this.snakeSkins.length;
        const skin = this.snakeSkins[this.currentSkinIndex];
        this.snake.setSkin(skin.headColor, skin.bodyColor);
    }

    /**
     * Apply speed boost effect
     */
    applySpeedBoost() {
        const originalSpeed = this.gameSpeed;
        this.gameSpeed = Math.max(this.minGameSpeed * 0.7, this.gameSpeed - 30);

        // Reset speed after 5 seconds
        setTimeout(() => {
            this.gameSpeed = originalSpeed;
        }, 5000);
    }

    /**
     * Apply slow motion effect
     */
    applySlowMotion() {
        const originalSpeed = this.gameSpeed;
        this.gameSpeed = Math.min(this.baseGameSpeed * 1.5, this.gameSpeed + 50);

        // Reset speed after 8 seconds
        setTimeout(() => {
            this.gameSpeed = originalSpeed;
        }, 8000);
    }

    /**
     * Get current difficulty level
     */
    getDifficultyLevel() {
        return this.difficultyLevel;
    }

    /**
     * Get game state
     */
    getState() {
        return {
            score: this.score,
            highScore: this.highScore,
            isRunning: this.isRunning,
            isPaused: this.isPaused,
            snakeLength: this.snake ? this.snake.length : 0,
            difficultyLevel: this.difficultyLevel,
            gameSpeed: this.gameSpeed,
            gameMode: this.gameMode,
            gameDuration: this.gameDuration,
            audioEnabled: this.audioManager ? this.audioManager.getState().isEnabled : false,
            particleCount: this.particleSystem ? this.particleSystem.getParticleCount() : 0,
            poolStats: this.particleSystem ? this.particleSystem.getPoolStats() : null,
            poolMemoryUsage: this.particleSystem ? this.particleSystem.getPoolMemoryUsage() : null,
            performance: this.performanceManager ? this.performanceManager.getPerformanceMetrics() : null,
            fps: this.performanceManager ? this.performanceManager.getFPS() : 0,
            qualityLevel: this.performanceManager ? this.performanceManager.getQualityLevel() : 1.0,
            canvasRenderer: this.canvasRenderer ? this.canvasRenderer.getRenderStats() : null,
            errorStats: this.errorHandler ? this.errorHandler.getErrorStats() : null,
            systemHealth: this.errorHandler ? this.errorHandler.getSystemHealth() : null
        };
    }
}