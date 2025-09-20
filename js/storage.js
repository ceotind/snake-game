/**
 * Snake Game - Storage Management System
 * Handles saving and loading game data, settings, and statistics
 */

export class StorageManager {
    constructor() {
        this.storageKey = 'snake-game-data';
        this.settingsKey = 'snake-game-settings';
        this.statisticsKey = 'snake-game-statistics';
        this.achievementsKey = 'snake-game-achievements';

        // Default game data structure
        this.defaultGameData = {
            highScore: 0,
            totalGamesPlayed: 0,
            totalScore: 0,
            bestStreak: 0,
            currentStreak: 0,
            longestSnake: 0,
            totalPlayTime: 0,
            lastPlayed: null
        };

        // Default settings
        this.defaultSettings = {
            soundEnabled: true,
            musicEnabled: true,
            difficulty: 'normal',
            theme: 'default',
            controls: 'keyboard',
            showGrid: false,
            particleEffects: true,
            screenShake: true,
            autoSave: true
        };

        // Default statistics
        this.defaultStatistics = {
            gamesPlayed: 0,
            gamesWon: 0,
            gamesLost: 0,
            averageScore: 0,
            highestScore: 0,
            totalPlayTime: 0,
            favoriteFood: 'normal',
            longestGame: 0,
            shortestGame: Infinity,
            perfectGames: 0 // Games with no deaths
        };

        // Achievement definitions
        this.achievements = {
            first_bite: {
                id: 'first_bite',
                name: 'First Bite',
                description: 'Eat your first piece of food',
                icon: '🍎',
                condition: (stats) => stats.totalScore > 0,
                unlocked: false
            },
            score_100: {
                id: 'score_100',
                name: 'Century Club',
                description: 'Score 100 points in a single game',
                icon: '💯',
                condition: (stats) => stats.highestScore >= 100,
                unlocked: false
            },
            score_500: {
                id: 'score_500',
                name: 'High Scorer',
                description: 'Score 500 points in a single game',
                icon: '🏆',
                condition: (stats) => stats.highestScore >= 500,
                unlocked: false
            },
            score_1000: {
                id: 'score_1000',
                name: 'Master Player',
                description: 'Score 1000 points in a single game',
                icon: '👑',
                condition: (stats) => stats.highestScore >= 1000,
                unlocked: false
            },
            long_snake: {
                id: 'long_snake',
                name: 'Growing Strong',
                description: 'Reach a snake length of 20',
                icon: '🐍',
                condition: (stats) => stats.longestSnake >= 20,
                unlocked: false
            },
            marathon: {
                id: 'marathon',
                name: 'Marathon Runner',
                description: 'Play for 10 minutes straight',
                icon: '⏰',
                condition: (stats) => stats.longestGame >= 600,
                unlocked: false
            },
            dedicated: {
                id: 'dedicated',
                name: 'Dedicated Player',
                description: 'Play 50 games',
                icon: '🎮',
                condition: (stats) => stats.gamesPlayed >= 50,
                unlocked: false
            },
            perfectionist: {
                id: 'perfectionist',
                name: 'Perfectionist',
                description: 'Win 10 games without dying',
                icon: '✨',
                condition: (stats) => stats.perfectGames >= 10,
                unlocked: false
            }
        };
    }

    /**
     * Save game data
     */
    saveGameData(data) {
        try {
            const gameData = { ...this.defaultGameData, ...data };
            localStorage.setItem(this.storageKey, JSON.stringify(gameData));
            return true;
        } catch (error) {
            console.warn('Could not save game data:', error);
            return false;
        }
    }

    /**
     * Load game data
     */
    loadGameData() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                return { ...this.defaultGameData, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.warn('Could not load game data:', error);
        }
        return { ...this.defaultGameData };
    }

    /**
     * Save settings
     */
    saveSettings(settings) {
        try {
            const allSettings = { ...this.defaultSettings, ...settings };
            localStorage.setItem(this.settingsKey, JSON.stringify(allSettings));
            return true;
        } catch (error) {
            console.warn('Could not save settings:', error);
            return false;
        }
    }

    /**
     * Load settings
     */
    loadSettings() {
        try {
            const saved = localStorage.getItem(this.settingsKey);
            if (saved) {
                return { ...this.defaultSettings, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.warn('Could not load settings:', error);
        }
        return { ...this.defaultSettings };
    }

    /**
     * Save statistics
     */
    saveStatistics(statistics) {
        try {
            const allStats = { ...this.defaultStatistics, ...statistics };
            localStorage.setItem(this.statisticsKey, JSON.stringify(allStats));
            return true;
        } catch (error) {
            console.warn('Could not save statistics:', error);
            return false;
        }
    }

    /**
     * Load statistics
     */
    loadStatistics() {
        try {
            const saved = localStorage.getItem(this.statisticsKey);
            if (saved) {
                return { ...this.defaultStatistics, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.warn('Could not load statistics:', error);
        }
        return { ...this.defaultStatistics };
    }

    /**
     * Update game statistics after a game ends
     */
    updateGameStatistics(gameResult) {
        const stats = this.loadStatistics();
        const gameData = this.loadGameData();

        // Update basic statistics
        stats.gamesPlayed++;
        stats.totalPlayTime += gameResult.duration || 0;

        if (gameResult.score > 0) {
            stats.totalScore += gameResult.score;
            stats.averageScore = Math.round(stats.totalScore / stats.gamesPlayed);
        }

        if (gameResult.won) {
            stats.gamesWon++;
            stats.perfectGames++;
        } else {
            stats.gamesLost++;
            stats.perfectGames = 0; // Reset perfect game streak
        }

        // Track highest score
        if (gameResult.score > stats.highestScore) {
            stats.highestScore = gameResult.score;
        }

        // Track longest game
        if (gameResult.duration > stats.longestGame) {
            stats.longestGame = gameResult.duration;
        }

        // Track shortest game (only for completed games)
        if (gameResult.duration < stats.shortestGame && gameResult.duration > 0) {
            stats.shortestGame = gameResult.duration;
        }

        // Update game data
        gameData.totalGamesPlayed = stats.gamesPlayed;
        gameData.totalScore = stats.totalScore;
        gameData.totalPlayTime = stats.totalPlayTime;
        gameData.lastPlayed = new Date().toISOString();

        if (gameResult.score > gameData.highScore) {
            gameData.highScore = gameResult.score;
        }

        if (gameResult.snakeLength > gameData.longestSnake) {
            gameData.longestSnake = gameResult.snakeLength;
        }

        // Save updated data
        this.saveStatistics(stats);
        this.saveGameData(gameData);

        // Check for new achievements
        this.checkAchievements(stats);

        return { stats, gameData };
    }

    /**
     * Check for newly unlocked achievements
     */
    checkAchievements(stats) {
        let achievements = this.loadAchievements();
        let newAchievements = [];

        Object.values(this.achievements).forEach(achievement => {
            if (!achievements[achievement.id] && achievement.condition(stats)) {
                achievements[achievement.id] = {
                    ...achievement,
                    unlocked: true,
                    unlockedAt: new Date().toISOString()
                };
                newAchievements.push(achievement);
            }
        });

        if (newAchievements.length > 0) {
            this.saveAchievements(achievements);
            console.log('New achievements unlocked:', newAchievements);
        }

        return newAchievements;
    }

    /**
     * Save achievements
     */
    saveAchievements(achievements) {
        try {
            localStorage.setItem(this.achievementsKey, JSON.stringify(achievements));
            return true;
        } catch (error) {
            console.warn('Could not save achievements:', error);
            return false;
        }
    }

    /**
     * Load achievements
     */
    loadAchievements() {
        try {
            const saved = localStorage.getItem(this.achievementsKey);
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (error) {
            console.warn('Could not load achievements:', error);
        }
        return { ...this.achievements };
    }

    /**
     * Get all unlocked achievements
     */
    getUnlockedAchievements() {
        const achievements = this.loadAchievements();
        return Object.values(achievements).filter(achievement => achievement.unlocked);
    }

    /**
     * Get achievement progress
     */
    getAchievementProgress() {
        const achievements = this.loadAchievements();
        const stats = this.loadStatistics();

        return Object.values(this.achievements).map(achievement => ({
            ...achievement,
            unlocked: achievements[achievement.id]?.unlocked || false,
            progress: this.getAchievementProgressValue(achievement, stats)
        }));
    }

    /**
     * Get progress value for an achievement
     */
    getAchievementProgressValue(achievement, stats) {
        // This would calculate progress for achievements that have partial progress
        // For now, achievements are binary (locked/unlocked)
        return achievement.condition(stats) ? 100 : 0;
    }

    /**
     * Export game data
     */
    exportGameData() {
        const data = {
            gameData: this.loadGameData(),
            settings: this.loadSettings(),
            statistics: this.loadStatistics(),
            achievements: this.loadAchievements(),
            exportDate: new Date().toISOString()
        };

        return JSON.stringify(data, null, 2);
    }

    /**
     * Import game data
     */
    importGameData(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            if (data.gameData) this.saveGameData(data.gameData);
            if (data.settings) this.saveSettings(data.settings);
            if (data.statistics) this.saveStatistics(data.statistics);
            if (data.achievements) this.saveAchievements(data.achievements);

            return true;
        } catch (error) {
            console.warn('Could not import game data:', error);
            return false;
        }
    }

    /**
     * Clear all game data
     */
    clearAllData() {
        try {
            localStorage.removeItem(this.storageKey);
            localStorage.removeItem(this.settingsKey);
            localStorage.removeItem(this.statisticsKey);
            localStorage.removeItem(this.achievementsKey);
            return true;
        } catch (error) {
            console.warn('Could not clear game data:', error);
            return false;
        }
    }

    /**
     * Get storage usage information
     */
    getStorageInfo() {
        const gameData = this.loadGameData();
        const settings = this.loadSettings();
        const statistics = this.loadStatistics();
        const achievements = this.loadAchievements();

        return {
            gameDataSize: JSON.stringify(gameData).length,
            settingsSize: JSON.stringify(settings).length,
            statisticsSize: JSON.stringify(statistics).length,
            achievementsSize: JSON.stringify(achievements).length,
            totalSize: JSON.stringify({ gameData, settings, statistics, achievements }).length
        };
    }

    /**
     * Check if localStorage is available
     */
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Get comprehensive game state
     */
    getGameState() {
        return {
            gameData: this.loadGameData(),
            settings: this.loadSettings(),
            statistics: this.loadStatistics(),
            achievements: this.getAchievementProgress(),
            storageAvailable: this.isStorageAvailable()
        };
    }

    /**
     * Reset statistics
     */
    resetStatistics() {
        this.saveStatistics({ ...this.defaultStatistics });
        console.log('Statistics reset');
    }

    /**
     * Reset achievements
     */
    resetAchievements() {
        this.saveAchievements({ ...this.achievements });
        console.log('Achievements reset');
    }

    /**
     * Reset all data
     */
    resetAll() {
        this.clearAllData();
        console.log('All game data reset');
    }
}