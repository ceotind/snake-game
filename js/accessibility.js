/**
 * Snake Game - Accessibility Module
 * Provides accessibility features for players with disabilities
 */

class AccessibilityManager {
    constructor(game) {
        this.game = game;
        this.enabled = true;
        this.screenReaderEnabled = false;
        this.highContrastMode = false;
        this.reducedMotion = false;
        this.largeText = false;
        this.focusManagement = true;

        this.announcements = [];
        this.focusableElements = [];
        this.keyboardShortcuts = new Map();

        this.init();
    }

    /**
     * Initialize accessibility features
     */
    init() {
        this.detectAccessibilityPreferences();
        this.setupKeyboardNavigation();
        this.setupScreenReaderSupport();
        this.setupFocusManagement();
        this.setupKeyboardShortcuts();
        this.setupARIALabels();
        this.setupHighContrastMode();
        this.setupReducedMotion();
        this.setupLargeText();
        this.startAnnouncementQueue();
    }

    /**
     * Detect user accessibility preferences
     */
    detectAccessibilityPreferences() {
        // Check for prefers-reduced-motion
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.reducedMotion = true;
        }

        // Check for prefers-contrast
        if (window.matchMedia('(prefers-contrast: high)').matches) {
            this.highContrastMode = true;
        }

        // Check for prefers-color-scheme
        const colorScheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        this.applyColorScheme(colorScheme);

        // Listen for preference changes
        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            this.reducedMotion = e.matches;
            this.applyReducedMotion();
        });

        window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
            this.highContrastMode = e.matches;
            this.applyHighContrast();
        });

        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            this.applyColorScheme(e.matches ? 'dark' : 'light');
        });
    }

    /**
     * Setup keyboard navigation
     */
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardNavigation(e);
        });

        // Trap focus within game container when playing
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' && this.game.isRunning) {
                this.trapFocus(e);
            }
        });
    }

    /**
     * Handle keyboard navigation
     */
    handleKeyboardNavigation(e) {
        const shortcuts = this.keyboardShortcuts;

        // Skip if typing in input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }

        // Handle shortcuts
        for (const [keys, action] of shortcuts) {
            if (this.matchKeys(e, keys)) {
                e.preventDefault();
                action();
                return;
            }
        }

        // Handle game controls
        if (this.game.isRunning) {
            this.handleGameControls(e);
        }
    }

    /**
     * Match keyboard shortcut
     */
    matchKeys(e, keys) {
        const pressed = [];
        if (e.ctrlKey || e.metaKey) pressed.push('ctrl');
        if (e.shiftKey) pressed.push('shift');
        if (e.altKey) pressed.push('alt');
        pressed.push(e.key.toLowerCase());

        const shortcut = keys.toLowerCase().split('+');
        return shortcut.every(key => pressed.includes(key)) &&
               pressed.every(key => shortcut.includes(key) || ['ctrl', 'shift', 'alt'].includes(key));
    }

    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        this.keyboardShortcuts.set('Space', () => {
            if (this.game.isRunning) {
                this.game.pause();
                this.announce('Game paused');
            } else if (this.game.isPaused) {
                this.game.pause();
                this.announce('Game resumed');
            }
        });

        this.keyboardShortcuts.set('Escape', () => {
            if (this.game.isRunning || this.game.isPaused) {
                this.game.pause();
                this.announce('Game paused');
            }
        });

        this.keyboardShortcuts.set('R', () => {
            if (!this.game.isRunning) {
                this.game.reset();
                this.announce('Game reset');
            }
        });

        this.keyboardShortcuts.set('H', () => {
            this.toggleHelp();
        });

        this.keyboardShortcuts.set('A', () => {
            this.toggleAccessibilityMenu();
        });

        this.keyboardShortcuts.set('M', () => {
            if (window.audioManager) {
                window.audioManager.toggleMute();
                this.announce(window.audioManager.getState().isEnabled ? 'Audio enabled' : 'Audio disabled');
            }
        });
    }

    /**
     * Setup screen reader support
     */
    setupScreenReaderSupport() {
        // Create live region for announcements
        this.liveRegion = document.createElement('div');
        this.liveRegion.setAttribute('aria-live', 'polite');
        this.liveRegion.setAttribute('aria-atomic', 'true');
        this.liveRegion.className = 'sr-only';
        this.liveRegion.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        `;
        document.body.appendChild(this.liveRegion);

        // Add screen reader only styles
        const style = document.createElement('style');
        style.textContent = `
            .sr-only {
                position: absolute !important;
                width: 1px !important;
                height: 1px !important;
                padding: 0 !important;
                margin: -1px !important;
                overflow: hidden !important;
                clip: rect(0, 0, 0, 0) !important;
                white-space: nowrap !important;
                border: 0 !important;
            }
            .sr-only-focusable:focus {
                position: static !important;
                width: auto !important;
                height: auto !important;
                padding: inherit !important;
                margin: inherit !important;
                overflow: visible !important;
                clip: auto !important;
                white-space: inherit !important;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Setup focus management
     */
    setupFocusManagement() {
        // Track focusable elements
        this.updateFocusableElements();

        // Manage focus during game state changes
        const originalStart = this.game.start.bind(this.game);
        const originalPause = this.game.pause.bind(this.game);
        const originalReset = this.game.reset.bind(this.game);

        this.game.start = () => {
            originalStart();
            this.onGameStart();
        };

        this.game.pause = () => {
            originalPause();
            this.onGamePause();
        };

        this.game.reset = () => {
            originalReset();
            this.onGameReset();
        };
    }

    /**
     * Setup ARIA labels and roles
     */
    setupARIALabels() {
        // Game canvas
        const canvas = document.getElementById('game-canvas');
        if (canvas) {
            canvas.setAttribute('role', 'img');
            canvas.setAttribute('aria-label', 'Snake game playing field');
            canvas.setAttribute('tabindex', '0');
        }

        // Game controls
        const controls = ['start-btn', 'pause-btn', 'reset-btn', 'skin-btn', 'settings-btn'];
        controls.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.setAttribute('aria-describedby', `${id}-description`);
                this.createDescriptionElement(id);
            }
        });

        // Score elements
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
            scoreElement.setAttribute('aria-live', 'polite');
            scoreElement.setAttribute('aria-atomic', 'true');
        }

        // Game status
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            gameContainer.setAttribute('aria-label', 'Snake Game Application');
        }
    }

    /**
     * Setup high contrast mode
     */
    setupHighContrastMode() {
        if (this.highContrastMode) {
            this.applyHighContrast();
        }
    }

    /**
     * Setup reduced motion
     */
    setupReducedMotion() {
        if (this.reducedMotion) {
            this.applyReducedMotion();
        }
    }

    /**
     * Setup large text
     */
    setupLargeText() {
        if (this.largeText) {
            this.applyLargeText();
        }
    }

    /**
     * Apply color scheme
     */
    applyColorScheme(scheme) {
        document.documentElement.setAttribute('data-color-scheme', scheme);

        if (scheme === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }

        this.announce(`Color scheme changed to ${scheme}`);
    }

    /**
     * Apply high contrast mode
     */
    applyHighContrast() {
        document.body.classList.add('high-contrast');

        // Update CSS custom properties for high contrast
        const root = document.documentElement;
        root.style.setProperty('--bg-color', '#000000');
        root.style.setProperty('--text-color', '#ffffff');
        root.style.setProperty('--snake-color', '#00ff00');
        root.style.setProperty('--food-color', '#ff0000');
        root.style.setProperty('--border-color', '#ffffff');

        this.announce('High contrast mode enabled');
    }

    /**
     * Apply reduced motion
     */
    applyReducedMotion() {
        document.body.classList.add('reduced-motion');

        // Disable animations
        const style = document.createElement('style');
        style.textContent = `
            .reduced-motion *,
            .reduced-motion *::before,
            .reduced-motion *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        `;
        document.head.appendChild(style);

        this.announce('Reduced motion enabled');
    }

    /**
     * Apply large text
     */
    applyLargeText() {
        document.body.classList.add('large-text');

        // Increase font sizes
        const root = document.documentElement;
        const currentSize = parseFloat(getComputedStyle(root).fontSize);
        root.style.setProperty('font-size', `${currentSize * 1.2}px`);

        this.announce('Large text enabled');
    }

    /**
     * Handle game start
     */
    onGameStart() {
        this.announce('Game started. Use arrow keys or WASD to control the snake.');
        this.focusGameCanvas();
    }

    /**
     * Handle game pause
     */
    onGamePause() {
        const state = this.game.isPaused ? 'paused' : 'resumed';
        this.announce(`Game ${state}`);
        this.focusPauseButton();
    }

    /**
     * Handle game reset
     */
    onGameReset() {
        this.announce('Game reset. Press Space or click Start to begin.');
        this.focusStartButton();
    }

    /**
     * Handle game controls
     */
    handleGameControls(e) {
        const key = e.key.toLowerCase();
        let direction = '';

        switch (key) {
            case 'arrowup':
            case 'w':
                direction = 'up';
                break;
            case 'arrowdown':
            case 's':
                direction = 'down';
                break;
            case 'arrowleft':
            case 'a':
                direction = 'left';
                break;
            case 'arrowright':
            case 'd':
                direction = 'right';
                break;
        }

        if (direction) {
            this.announce(`Snake moving ${direction}`);
        }
    }

    /**
     * Trap focus within game container
     */
    trapFocus(e) {
        const focusableElements = this.getFocusableElements();
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    /**
     * Update focusable elements
     */
    updateFocusableElements() {
        this.focusableElements = Array.from(document.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )).filter(el => !el.hasAttribute('disabled'));
    }

    /**
     * Get focusable elements
     */
    getFocusableElements() {
        return this.focusableElements.filter(el => {
            return el.offsetParent !== null && !el.hasAttribute('disabled');
        });
    }

    /**
     * Focus game canvas
     */
    focusGameCanvas() {
        const canvas = document.getElementById('game-canvas');
        if (canvas && this.focusManagement) {
            canvas.focus();
        }
    }

    /**
     * Focus start button
     */
    focusStartButton() {
        const startBtn = document.getElementById('start-btn');
        if (startBtn && this.focusManagement) {
            startBtn.focus();
        }
    }

    /**
     * Focus pause button
     */
    focusPauseButton() {
        const pauseBtn = document.getElementById('pause-btn');
        if (pauseBtn && this.focusManagement) {
            pauseBtn.focus();
        }
    }

    /**
     * Create description element
     */
    createDescriptionElement(id) {
        const element = document.getElementById(id);
        if (!element) return;

        const description = document.createElement('div');
        description.id = `${id}-description`;
        description.className = 'sr-only';
        description.textContent = this.getElementDescription(id);

        element.parentNode.insertBefore(description, element.nextSibling);
    }

    /**
     * Get element description
     */
    getElementDescription(id) {
        const descriptions = {
            'start-btn': 'Start a new game',
            'pause-btn': 'Pause or resume the current game',
            'reset-btn': 'Reset the game to initial state',
            'skin-btn': 'Change the snake appearance',
            'settings-btn': 'Open game settings menu'
        };

        return descriptions[id] || '';
    }

    /**
     * Announce message to screen readers
     */
    announce(message, priority = 'polite') {
        if (!this.enabled || !this.screenReaderEnabled) return;

        const announcement = {
            message,
            priority,
            timestamp: Date.now()
        };

        this.announcements.push(announcement);

        // Also update live region
        if (this.liveRegion) {
            this.liveRegion.textContent = message;
        }
    }

    /**
     * Start announcement queue
     */
    startAnnouncementQueue() {
        setInterval(() => {
            if (this.announcements.length > 0) {
                const announcement = this.announcements.shift();
                if (this.liveRegion) {
                    this.liveRegion.textContent = announcement.message;
                }
            }
        }, 1000);
    }

    /**
     * Toggle help
     */
    toggleHelp() {
        const help = document.getElementById('game-instructions');
        if (help) {
            const isVisible = !help.classList.contains('hidden');
            help.classList.toggle('hidden');

            this.announce(isVisible ? 'Help hidden' : 'Help shown');
        }
    }

    /**
     * Toggle accessibility menu
     */
    toggleAccessibilityMenu() {
        // This would open an accessibility settings menu
        this.announce('Accessibility menu toggled');
    }

    /**
     * Enable accessibility features
     */
    enable() {
        this.enabled = true;
        this.screenReaderEnabled = true;
        document.body.classList.add('accessibility-enabled');
        this.announce('Accessibility features enabled');
    }

    /**
     * Disable accessibility features
     */
    disable() {
        this.enabled = false;
        this.screenReaderEnabled = false;
        document.body.classList.remove('accessibility-enabled');
        this.announce('Accessibility features disabled');
    }

    /**
     * Get accessibility status
     */
    getStatus() {
        return {
            enabled: this.enabled,
            screenReaderEnabled: this.screenReaderEnabled,
            highContrastMode: this.highContrastMode,
            reducedMotion: this.reducedMotion,
            largeText: this.largeText,
            focusManagement: this.focusManagement
        };
    }
}

// Export for use in other modules
export { AccessibilityManager };

// Auto-initialize if this script is loaded
if (typeof window !== 'undefined') {
    window.AccessibilityManager = AccessibilityManager;
}