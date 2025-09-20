/**
 * Snake Game - UI Management System
 * Handles UI animations, transitions, and interactive elements
 */

export class UIManager {
    constructor() {
        this.elements = {};
        this.animations = new Map();
        this.notifications = [];
        this.isAnimating = false;

        // UI Animation settings
        this.animationSettings = {
            duration: {
                fast: 200,
                normal: 400,
                slow: 800
            },
            easing: {
                easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
                easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
                easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
                bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
            }
        };

        // Cache DOM elements
        this.cacheElements();
    }

    /**
     * Cache frequently used DOM elements
     */
    cacheElements() {
        this.elements = {
            gameContainer: document.getElementById('game-container'),
            scoreContainer: document.getElementById('score-container'),
            score: document.getElementById('score'),
            highScore: document.getElementById('high-score'),
            difficulty: document.getElementById('difficulty'),
            speed: document.getElementById('speed'),
            gameArea: document.getElementById('game-area'),
            gameCanvas: document.getElementById('game-canvas'),
            gameControls: document.getElementById('game-controls'),
            startBtn: document.getElementById('start-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            resetBtn: document.getElementById('reset-btn'),
            skinBtn: document.getElementById('skin-btn'),
            gameInstructions: document.getElementById('game-instructions'),
            gameOverOverlay: document.getElementById('game-over-overlay'),
            pauseOverlay: document.getElementById('pause-overlay')
        };
    }

    /**
     * Animate an element
     */
    animate(element, properties, options = {}) {
        return new Promise((resolve) => {
            if (!element) {
                resolve();
                return;
            }

            const {
                duration = this.animationSettings.duration.normal,
                easing = this.animationSettings.easing.easeOut,
                delay = 0
            } = options;

            // Clear any existing animation on this element
            this.clearAnimation(element);

            const animationId = `anim_${Date.now()}_${Math.random()}`;
            this.animations.set(animationId, { element, properties, duration, easing, delay });

            // Set initial styles
            Object.entries(properties).forEach(([property, value]) => {
                if (property === 'transform') {
                    element.style.transform = value;
                } else if (property.startsWith('scale') || property.startsWith('rotate') || property.startsWith('translate')) {
                    const currentTransform = element.style.transform || '';
                    element.style.transform = `${currentTransform} ${value}`.trim();
                } else {
                    element.style[property] = value;
                }
            });

            // Use CSS transitions
            element.style.transition = `all ${duration}ms ${easing}`;
            if (delay > 0) {
                element.style.transitionDelay = `${delay}ms`;
            }

            const cleanup = () => {
                element.style.transition = '';
                element.style.transitionDelay = '';
                this.animations.delete(animationId);
                resolve();
            };

            // Set up transition end listener
            const handleTransitionEnd = (e) => {
                if (e.target === element) {
                    element.removeEventListener('transitionend', handleTransitionEnd);
                    element.removeEventListener('transitioncancel', handleTransitionEnd);
                    cleanup();
                }
            };

            element.addEventListener('transitionend', handleTransitionEnd);
            element.addEventListener('transitioncancel', handleTransitionEnd);

            // Fallback timeout
            setTimeout(cleanup, duration + delay + 50);
        });
    }

    /**
     * Clear animation on an element
     */
    clearAnimation(element) {
        // Remove any existing animations for this element
        for (const [id, animation] of this.animations.entries()) {
            if (animation.element === element) {
                this.animations.delete(id);
            }
        }

        if (element) {
            element.style.transition = '';
            element.style.transitionDelay = '';
        }
    }

    /**
     * Animate score counter
     */
    async animateScore(newScore, oldScore) {
        if (!this.elements.score) return;

        const difference = newScore - oldScore;
        if (difference <= 0) return;

        // Create floating score popup
        this.createScorePopup(difference);

        // Animate score element
        await this.animate(this.elements.score, {
            transform: 'scale(1.2)',
            color: '#4CAF50'
        }, { duration: 200, easing: this.animationSettings.easing.bounce });

        await this.animate(this.elements.score, {
            transform: 'scale(1)',
            color: '#333'
        }, { duration: 200 });
    }

    /**
     * Create floating score popup
     */
    createScorePopup(points) {
        if (!this.elements.gameCanvas) return;

        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.textContent = `+${points}`;
        popup.style.position = 'absolute';
        popup.style.left = '50%';
        popup.style.top = '30%';
        popup.style.transform = 'translateX(-50%)';
        popup.style.zIndex = '1000';

        this.elements.gameArea.appendChild(popup);

        // Animate popup
        setTimeout(() => {
            if (popup.parentNode) {
                popup.parentNode.removeChild(popup);
            }
        }, 1500);
    }

    /**
     * Animate button press
     */
    async animateButtonPress(button) {
        if (!button) return;

        await this.animate(button, {
            transform: 'scale(0.95)'
        }, { duration: 100 });

        await this.animate(button, {
            transform: 'scale(1)'
        }, { duration: 100 });
    }

    /**
     * Show loading screen
     */
    showLoadingScreen(message = 'Loading...') {
        let loadingOverlay = document.getElementById('loading-overlay');

        if (!loadingOverlay) {
            loadingOverlay = document.createElement('div');
            loadingOverlay.id = 'loading-overlay';
            loadingOverlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                z-index: 10000;
                backdrop-filter: blur(5px);
            `;

            const loadingContent = document.createElement('div');
            loadingContent.style.cssText = `
                background: rgba(255, 255, 255, 0.95);
                padding: 30px;
                border-radius: 20px;
                text-align: center;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            `;

            const spinner = document.createElement('div');
            spinner.className = 'loading-spinner';
            spinner.style.cssText = `
                width: 50px;
                height: 50px;
                margin: 0 auto 20px;
                border: 4px solid rgba(102, 126, 234, 0.3);
                border-top: 4px solid #667eea;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            `;

            const messageElement = document.createElement('div');
            messageElement.textContent = message;
            messageElement.style.cssText = `
                color: #333;
                font-size: 1.2rem;
                font-weight: bold;
            `;

            const progressBar = document.createElement('div');
            progressBar.style.cssText = `
                width: 200px;
                height: 4px;
                background: rgba(102, 126, 234, 0.2);
                border-radius: 2px;
                margin-top: 20px;
                overflow: hidden;
            `;

            const progressFill = document.createElement('div');
            progressFill.style.cssText = `
                height: 100%;
                background: linear-gradient(90deg, #667eea, #764ba2);
                border-radius: 2px;
                width: 0%;
                transition: width 0.3s ease;
            `;

            progressBar.appendChild(progressFill);
            loadingContent.appendChild(spinner);
            loadingContent.appendChild(messageElement);
            loadingContent.appendChild(progressBar);
            loadingOverlay.appendChild(loadingContent);

            document.body.appendChild(loadingOverlay);

            // Store references for progress updates
            loadingOverlay._progressFill = progressFill;
            loadingOverlay._messageElement = messageElement;
        }

        loadingOverlay.style.display = 'flex';
        return loadingOverlay;
    }

    /**
     * Hide loading screen
     */
    hideLoadingScreen() {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            this.animate(loadingOverlay, { opacity: 0 }, { duration: 300 })
                .then(() => {
                    if (loadingOverlay.parentNode) {
                        loadingOverlay.parentNode.removeChild(loadingOverlay);
                    }
                });
        }
    }

    /**
     * Update loading progress
     */
    updateLoadingProgress(progress, message) {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            if (loadingOverlay._progressFill) {
                loadingOverlay._progressFill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
            }
            if (message && loadingOverlay._messageElement) {
                loadingOverlay._messageElement.textContent = message;
            }
        }
    }

    /**
     * Show notification
     */
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
            font-weight: bold;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Auto remove
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);

        this.notifications.push(notification);
        return notification;
    }

    /**
     * Show achievement notification
     */
    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 15px;">
                <span style="font-size: 2rem;">${achievement.icon}</span>
                <div>
                    <div style="font-weight: bold; font-size: 1.1rem;">${achievement.name}</div>
                    <div style="opacity: 0.9; font-size: 0.9rem;">${achievement.description}</div>
                </div>
            </div>
        `;

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%) translateY(-100%);
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: #333;
            padding: 20px 25px;
            border-radius: 15px;
            box-shadow: 0 8px 25px rgba(255, 215, 0, 0.4);
            z-index: 1000;
            transition: transform 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            min-width: 300px;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(0)';
        }, 10);

        // Animate out
        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(-100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }, 4000);

        return notification;
    }

    /**
     * Create settings menu
     */
    createSettingsMenu() {
        const settingsMenu = document.createElement('div');
        settingsMenu.id = 'settings-menu';
        settingsMenu.className = 'settings-menu hidden';
        settingsMenu.innerHTML = `
            <div class="settings-content">
                <div class="settings-header">
                    <h3>Game Settings</h3>
                    <button class="close-settings" aria-label="Close settings">&times;</button>
                </div>
                <div class="settings-body">
                    <div class="setting-group">
                        <label>Sound Effects</label>
                        <input type="range" id="sfx-volume" min="0" max="100" value="80">
                        <span id="sfx-volume-value">80%</span>
                    </div>
                    <div class="setting-group">
                        <label>Background Music</label>
                        <input type="range" id="music-volume" min="0" max="100" value="50">
                        <span id="music-volume-value">50%</span>
                    </div>
                    <div class="setting-group">
                        <label>Difficulty</label>
                        <select id="difficulty-select">
                            <option value="easy">Easy</option>
                            <option value="normal" selected>Normal</option>
                            <option value="hard">Hard</option>
                            <option value="expert">Expert</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label>Theme</label>
                        <select id="theme-select">
                            <option value="default" selected>Default</option>
                            <option value="dark">Dark</option>
                            <option value="neon">Neon</option>
                            <option value="retro">Retro</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label>
                            <input type="checkbox" id="particle-effects" checked>
                            Particle Effects
                        </label>
                    </div>
                    <div class="setting-group">
                        <label>
                            <input type="checkbox" id="screen-shake" checked>
                            Screen Shake
                        </label>
                    </div>
                </div>
                <div class="settings-footer">
                    <button id="reset-settings">Reset to Defaults</button>
                    <button id="save-settings">Save Settings</button>
                </div>
            </div>
        `;

        settingsMenu.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            backdrop-filter: blur(5px);
        `;

        const settingsContent = settingsMenu.querySelector('.settings-content');
        settingsContent.style.cssText = `
            background: rgba(255, 255, 255, 0.95);
            border-radius: 20px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            transform: scale(0.9);
            transition: transform 0.3s ease;
        `;

        document.body.appendChild(settingsMenu);
        return settingsMenu;
    }

    /**
     * Show settings menu
     */
    showSettingsMenu() {
        let settingsMenu = document.getElementById('settings-menu');
        if (!settingsMenu) {
            settingsMenu = this.createSettingsMenu();
        }

        settingsMenu.classList.remove('hidden');
        const content = settingsMenu.querySelector('.settings-content');
        if (content) {
            setTimeout(() => {
                content.style.transform = 'scale(1)';
            }, 10);
        }
    }

    /**
     * Hide settings menu
     */
    hideSettingsMenu() {
        const settingsMenu = document.getElementById('settings-menu');
        if (settingsMenu) {
            const content = settingsMenu.querySelector('.settings-content');
            if (content) {
                content.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    settingsMenu.classList.add('hidden');
                }, 300);
            }
        }
    }

    /**
     * Create game mode selector
     */
    createGameModeSelector() {
        const modeSelector = document.createElement('div');
        modeSelector.id = 'game-mode-selector';
        modeSelector.className = 'game-mode-selector hidden';
        modeSelector.innerHTML = `
            <div class="mode-selector-content">
                <h3>Choose Game Mode</h3>
                <div class="mode-options">
                    <button class="mode-option" data-mode="classic">
                        <div class="mode-icon">🐍</div>
                        <div class="mode-info">
                            <h4>Classic</h4>
                            <p>Traditional snake game</p>
                        </div>
                    </button>
                    <button class="mode-option" data-mode="endless">
                        <div class="mode-icon">♾️</div>
                        <div class="mode-info">
                            <h4>Endless</h4>
                            <p>No walls, wrap around screen</p>
                        </div>
                    </button>
                    <button class="mode-option" data-mode="time-attack">
                        <div class="mode-icon">⏱️</div>
                        <div class="mode-info">
                            <h4>Time Attack</h4>
                            <p>Score as much as possible in 2 minutes</p>
                        </div>
                    </button>
                    <button class="mode-option" data-mode="obstacles">
                        <div class="mode-icon">🧱</div>
                        <div class="mode-info">
                            <h4>Obstacles</h4>
                            <p>Avoid moving obstacles</p>
                        </div>
                    </button>
                </div>
            </div>
        `;

        modeSelector.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            backdrop-filter: blur(5px);
        `;

        const content = modeSelector.querySelector('.mode-selector-content');
        content.style.cssText = `
            background: rgba(255, 255, 255, 0.95);
            border-radius: 20px;
            padding: 30px;
            max-width: 600px;
            width: 90%;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            transform: scale(0.9);
            transition: transform 0.3s ease;
        `;

        const modeOptions = modeSelector.querySelectorAll('.mode-option');
        modeOptions.forEach(option => {
            option.style.cssText = `
                display: flex;
                align-items: center;
                gap: 20px;
                padding: 20px;
                border: 2px solid transparent;
                border-radius: 15px;
                background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
                cursor: pointer;
                transition: all 0.3s ease;
                margin: 10px 0;
            `;

            option.addEventListener('mouseenter', () => {
                option.style.borderColor = '#667eea';
                option.style.transform = 'translateY(-2px)';
                option.style.boxShadow = '0 5px 15px rgba(102, 126, 234, 0.3)';
            });

            option.addEventListener('mouseleave', () => {
                option.style.borderColor = 'transparent';
                option.style.transform = 'translateY(0)';
                option.style.boxShadow = 'none';
            });
        });

        document.body.appendChild(modeSelector);
        return modeSelector;
    }

    /**
     * Show game mode selector
     */
    showGameModeSelector() {
        let modeSelector = document.getElementById('game-mode-selector');
        if (!modeSelector) {
            modeSelector = this.createGameModeSelector();
        }

        modeSelector.classList.remove('hidden');
        const content = modeSelector.querySelector('.mode-selector-content');
        if (content) {
            setTimeout(() => {
                content.style.transform = 'scale(1)';
            }, 10);
        }
    }

    /**
     * Hide game mode selector
     */
    hideGameModeSelector() {
        const modeSelector = document.getElementById('game-mode-selector');
        if (modeSelector) {
            const content = modeSelector.querySelector('.mode-selector-content');
            if (content) {
                content.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    modeSelector.classList.add('hidden');
                }, 300);
            }
        }
    }

    /**
     * Update UI elements
     */
    updateUI(gameState) {
        if (this.elements.score) {
            this.elements.score.textContent = `Score: ${gameState.score}`;
        }
        if (this.elements.highScore) {
            this.elements.highScore.textContent = `High Score: ${gameState.highScore}`;
        }
        if (this.elements.difficulty) {
            this.elements.difficulty.textContent = `Level: ${gameState.difficultyLevel}`;
        }
        if (this.elements.speed) {
            const speedText = gameState.gameSpeed < 80 ? 'Fast' :
                            gameState.gameSpeed < 120 ? 'Normal' : 'Slow';
            this.elements.speed.textContent = `Speed: ${speedText}`;
        }
    }

    /**
     * Get all UI elements
     */
    getElements() {
        return { ...this.elements };
    }

    /**
     * Clean up animations and notifications
     */
    cleanup() {
        // Clear all animations
        this.animations.clear();

        // Remove all notifications
        this.notifications.forEach(notification => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });
        this.notifications = [];
    }
}