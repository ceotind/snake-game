/**
 * Snake Game - Main Entry Point
 * Initializes the game and coordinates all modules
 */

import { Game } from './game.js';
import { AudioManager } from './audio.js';
import { StorageManager } from './storage.js';
import { UIManager } from './ui.js';
import { ParticleSystem } from './particles.js';
import { ObjectPool } from './object-pool.js';
import { PerformanceManager, FPSMonitor } from './performance.js';
import { CanvasRenderer, LayeredCanvasRenderer } from './canvas-renderer.js';
import { AssetLoader, AssetManager } from './asset-loader.js';
import { ErrorHandler, ErrorBoundary } from './error-handler.js';

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', async () => {
    // Show loading screen
    const uiManager = new UIManager();
    const loadingScreen = uiManager.showLoadingScreen('Initializing Snake Game...');

    // Initialize error handling system
    uiManager.updateLoadingProgress(10, 'Initializing error handling...');
    const errorHandler = new ErrorHandler({
        logToConsole: true,
        showUserNotifications: true,
        enableErrorReporting: false
    });

    // Initialize core systems
    uiManager.updateLoadingProgress(20, 'Loading audio system...');
    const audioManager = new AudioManager();

    uiManager.updateLoadingProgress(40, 'Loading storage system...');
    const storageManager = new StorageManager();

    uiManager.updateLoadingProgress(60, 'Loading particle system...');
    const particleSystem = new ParticleSystem();

    uiManager.updateLoadingProgress(80, 'Loading game engine...');
    const game = new Game();

    // Initialize all systems
    uiManager.updateLoadingProgress(90, 'Initializing systems...');

    // Load saved settings
    const settings = storageManager.loadSettings();
    audioManager.loadSettings();

    // Apply settings
    if (settings.soundEnabled) {
        audioManager.setMasterVolume(settings.masterVolume || 0.7);
    } else {
        audioManager.setMasterVolume(0);
    }

    if (settings.musicEnabled) {
        audioManager.setMusicVolume(settings.musicVolume || 0.5);
    } else {
        audioManager.setMusicVolume(0);
    }

    // Set up event listeners for new UI elements
    setupEnhancedEventListeners(game, audioManager, storageManager, uiManager, particleSystem);

    // Make systems globally accessible for debugging
    window.snakeGame = game;
    window.audioManager = audioManager;
    window.storageManager = storageManager;
    window.uiManager = uiManager;
    window.particleSystem = particleSystem;
    window.errorHandler = errorHandler;
    window.ObjectPool = ObjectPool;
    window.PerformanceManager = PerformanceManager;
    window.FPSMonitor = FPSMonitor;
    window.CanvasRenderer = CanvasRenderer;
    window.LayeredCanvasRenderer = LayeredCanvasRenderer;
    window.AssetLoader = AssetLoader;
    window.AssetManager = AssetManager;
    window.ErrorHandler = ErrorHandler;
    window.ErrorBoundary = ErrorBoundary;

    // Handle page visibility changes (pause when tab is not active)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && game.isRunning) {
            game.pause();
        }
    });

    // Handle window resize for responsive design
    window.addEventListener('resize', () => {
        game.handleResize();
    });

    // Handle online/offline status
    window.addEventListener('online', () => {
        uiManager.showNotification('Connection restored', 'success');
    });

    window.addEventListener('offline', () => {
        uiManager.showNotification('Connection lost', 'error');
    });

    uiManager.updateLoadingProgress(100, 'Ready to play!');
    await new Promise(resolve => setTimeout(resolve, 500));

    uiManager.hideLoadingScreen();

    // Initialize the game
    game.init();

    // Start background music
    if (settings.musicEnabled) {
        audioManager.playBackgroundMusic('ambient');
    }

    // Show welcome message
    setTimeout(() => {
        uiManager.showNotification('Welcome to Enhanced Snake Game!', 'success', 3000);
    }, 1000);
});

/**
 * Set up enhanced event listeners
 */
function setupEnhancedEventListeners(game, audioManager, storageManager, uiManager, particleSystem) {
    // Settings button
    const settingsBtn = document.getElementById('settings-btn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            audioManager.playButtonClickSound();
            uiManager.showSettingsMenu();
        });
    }

    // Statistics button
    const statsBtn = document.getElementById('stats-btn');
    if (statsBtn) {
        statsBtn.addEventListener('click', () => {
            audioManager.playButtonClickSound();
            showStatistics(storageManager, uiManager);
        });
    }

    // Enhanced button interactions
    const buttons = ['start-btn', 'pause-btn', 'reset-btn', 'skin-btn', 'settings-btn', 'stats-btn'];
    buttons.forEach(buttonId => {
        const button = document.getElementById(buttonId);
        if (button) {
            button.addEventListener('click', () => {
                audioManager.playButtonClickSound();
                uiManager.animateButtonPress(button);
            });
        }
    });

    // Settings menu close button
    document.addEventListener('click', (e) => {
        if (e.target.matches('.close-settings')) {
            audioManager.playButtonClickSound();
            uiManager.hideSettingsMenu();
        }

        if (e.target.matches('#close-stats')) {
            audioManager.playButtonClickSound();
            hideStatistics(uiManager);
        }

        if (e.target.matches('#save-settings')) {
            audioManager.playButtonClickSound();
            saveSettings(audioManager, storageManager, uiManager);
        }

        if (e.target.matches('#reset-settings')) {
            audioManager.playButtonClickSound();
            resetSettings(audioManager, storageManager, uiManager);
        }
    });

    // Settings menu input changes
    document.addEventListener('input', (e) => {
        if (e.target.matches('#sfx-volume')) {
            const volume = e.target.value / 100;
            audioManager.setSFXVolume(volume);
            document.getElementById('sfx-volume-value').textContent = `${e.target.value}%`;
        }

        if (e.target.matches('#music-volume')) {
            const volume = e.target.value / 100;
            audioManager.setMusicVolume(volume);
            document.getElementById('music-volume-value').textContent = `${e.target.value}%`;
        }
    });

    // Game mode selector
    document.addEventListener('click', (e) => {
        if (e.target.matches('.mode-option')) {
            const mode = e.target.dataset.mode;
            audioManager.playButtonClickSound();
            uiManager.hideGameModeSelector();
            startGameWithMode(game, mode, audioManager, storageManager, uiManager);
        }
    });
}

/**
 * Show statistics screen
 */
function showStatistics(storageManager, uiManager) {
    const stats = storageManager.loadStatistics();
    const gameData = storageManager.loadGameData();

    // Update statistics display
    document.getElementById('games-played').textContent = stats.gamesPlayed;
    document.getElementById('stats-high-score').textContent = gameData.highScore;
    document.getElementById('average-score').textContent = Math.round(stats.averageScore);
    document.getElementById('total-score').textContent = stats.totalScore;
    document.getElementById('total-playtime').textContent = `${Math.round(stats.totalPlayTime / 60)}m`;
    document.getElementById('longest-snake').textContent = gameData.longestSnake;

    const statsElement = document.getElementById('game-stats');
    if (statsElement) {
        statsElement.classList.remove('hidden');
    }
}

/**
 * Hide statistics screen
 */
function hideStatistics(uiManager) {
    const statsElement = document.getElementById('game-stats');
    if (statsElement) {
        statsElement.classList.add('hidden');
    }
}

/**
 * Save settings
 */
function saveSettings(audioManager, storageManager, uiManager) {
    const settings = {
        soundEnabled: audioManager.getState().isEnabled,
        musicEnabled: audioManager.getState().musicEnabled,
        masterVolume: audioManager.getState().masterVolume,
        sfxVolume: audioManager.getState().sfxVolume,
        musicVolume: audioManager.getState().musicVolume
    };

    storageManager.saveSettings(settings);
    audioManager.saveSettings();
    uiManager.hideSettingsMenu();
    uiManager.showNotification('Settings saved!', 'success');
}

/**
 * Reset settings to defaults
 */
function resetSettings(audioManager, storageManager, uiManager) {
    const defaultSettings = {
        masterVolume: 0.7,
        sfxVolume: 0.8,
        musicVolume: 0.5,
        isMuted: false,
        musicEnabled: true
    };

    audioManager.setMasterVolume(defaultSettings.masterVolume);
    audioManager.setSFXVolume(defaultSettings.sfxVolume);
    audioManager.setMusicVolume(defaultSettings.musicVolume);
    audioManager.toggleMute(false);
    audioManager.toggleBackgroundMusic(true);

    // Update UI
    document.getElementById('sfx-volume').value = defaultSettings.sfxVolume * 100;
    document.getElementById('music-volume').value = defaultSettings.musicVolume * 100;
    document.getElementById('sfx-volume-value').textContent = `${defaultSettings.sfxVolume * 100}%`;
    document.getElementById('music-volume-value').textContent = `${defaultSettings.musicVolume * 100}%`;

    uiManager.showNotification('Settings reset to defaults', 'info');
}

/**
 * Start game with specific mode
 */
function startGameWithMode(game, mode, audioManager, storageManager, uiManager) {
    // Set game mode (this would be implemented in the Game class)
    game.gameMode = mode;

    // Start the game
    game.start();

    uiManager.showNotification(`Started ${mode} mode!`, 'success');
}

// Export for potential use in other modules
export { Game, AudioManager, StorageManager, UIManager, ParticleSystem, ObjectPool, PerformanceManager, FPSMonitor, CanvasRenderer, LayeredCanvasRenderer, AssetLoader, AssetManager, ErrorHandler, ErrorBoundary };