/**
 * Snake Game - Enhanced Error Handler
 * Advanced error handling, reporting, and recovery system
 */

class EnhancedErrorHandler {
    constructor(options = {}) {
        this.options = {
            logToConsole: true,
            showUserNotifications: true,
            enableErrorReporting: false,
            maxErrorHistory: 100,
            enableErrorBoundaries: true,
            autoRecovery: true,
            ...options
        };

        this.errorHistory = [];
        this.errorStats = {
            totalErrors: 0,
            errorsByType: {},
            errorsByModule: {},
            lastErrorTime: null,
            errorRate: 0
        };

        this.recoveryStrategies = new Map();
        this.errorPatterns = new Map();

        this.init();
    }

    /**
     * Initialize the error handler
     */
    init() {
        this.setupGlobalErrorHandlers();
        this.setupRecoveryStrategies();
        this.setupErrorPatterns();
        this.startErrorMonitoring();
    }

    /**
     * Set up global error handlers
     */
    setupGlobalErrorHandlers() {
        // JavaScript errors
        window.addEventListener('error', (event) => {
            this.handleError('JavaScriptError', event.error, {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                message: event.message
            });
        });

        // Unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError('UnhandledPromiseRejection', event.reason, {
                promise: event.promise
            });
        });

        // Resource loading errors
        window.addEventListener('error', (event) => {
            if (event.target !== window) {
                this.handleError('ResourceLoadError', event, {
                    target: event.target.tagName,
                    src: event.target.src || event.target.href
                });
            }
        }, true);
    }

    /**
     * Set up recovery strategies for different error types
     */
    setupRecoveryStrategies() {
        // Canvas context lost
        this.recoveryStrategies.set('CanvasContextLost', async (error, context) => {
            console.warn('Canvas context lost, attempting recovery...');
            const canvas = context.canvas;

            const handleContextLost = (e) => {
                e.preventDefault();
                console.log('Context lost event handled');
            };

            const handleContextRestored = (e) => {
                console.log('Context restored, reinitializing...');
                // Reinitialize canvas-dependent systems
                if (window.snakeGame) {
                    window.snakeGame.handleContextRestored();
                }
            };

            canvas.addEventListener('contextlost', handleContextLost);
            canvas.addEventListener('contextrestored', handleContextRestored);

            return true;
        });

        // LocalStorage errors
        this.recoveryStrategies.set('LocalStorageError', async (error, context) => {
            console.warn('LocalStorage error, switching to memory storage...');

            // Create in-memory fallback
            const memoryStorage = {
                data: {},
                getItem: (key) => memoryStorage.data[key] || null,
                setItem: (key, value) => { memoryStorage.data[key] = value; },
                removeItem: (key) => { delete memoryStorage.data[key]; },
                clear: () => { memoryStorage.data = {}; }
            };

            // Replace localStorage with fallback
            Object.defineProperty(window, 'localStorage', {
                value: memoryStorage,
                writable: false
            });

            return true;
        });

        // Audio context errors
        this.recoveryStrategies.set('AudioContextError', async (error, context) => {
            console.warn('Audio context error, disabling audio...');

            if (window.audioManager) {
                window.audioManager.setMasterVolume(0);
                window.audioManager.enabled = false;
            }

            return true;
        });

        // Network errors
        this.recoveryStrategies.set('NetworkError', async (error, context) => {
            console.warn('Network error detected');

            // Switch to offline mode
            if (window.uiManager) {
                window.uiManager.showNotification('Offline mode activated', 'info');
            }

            return true;
        });
    }

    /**
     * Set up error pattern recognition
     */
    setupErrorPatterns() {
        // Memory leak pattern
        this.errorPatterns.set('MemoryLeak', {
            detect: (error) => error.message.includes('out of memory') ||
                              error.message.includes('maximum call stack'),
            severity: 'critical',
            action: 'memory_cleanup'
        });

        // Performance degradation pattern
        this.errorPatterns.set('PerformanceDegradation', {
            detect: (error) => error.message.includes('fps') ||
                              error.message.includes('performance'),
            severity: 'warning',
            action: 'quality_reduction'
        });

        // Network failure pattern
        this.errorPatterns.set('NetworkFailure', {
            detect: (error) => error.message.includes('network') ||
                              error.message.includes('fetch'),
            severity: 'error',
            action: 'offline_mode'
        });
    }

    /**
     * Start error monitoring
     */
    startErrorMonitoring() {
        // Monitor performance
        if ('performance' in window) {
            this.performanceObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach((entry) => {
                    if (entry.duration > 1000) { // Long tasks
                        this.handleError('PerformanceIssue', new Error('Long task detected'), {
                            duration: entry.duration,
                            entryType: entry.entryType
                        });
                    }
                });
            });

            this.performanceObserver.observe({ entryTypes: ['longtask', 'measure'] });
        }

        // Monitor memory usage
        if ('memory' in performance) {
            this.memoryInterval = setInterval(() => {
                const memInfo = performance.memory;
                const usagePercent = (memInfo.usedJSHeapSize / memInfo.jsHeapSizeLimit) * 100;

                if (usagePercent > 90) {
                    this.handleError('HighMemoryUsage', new Error('High memory usage detected'), {
                        usagePercent,
                        used: memInfo.usedJSHeapSize,
                        limit: memInfo.jsHeapSizeLimit
                    });
                }
            }, 10000); // Check every 10 seconds
        }
    }

    /**
     * Handle errors with advanced logic
     */
    async handleError(type, error, context = {}) {
        const errorId = this.generateErrorId();
        const timestamp = new Date().toISOString();

        const errorRecord = {
            id: errorId,
            type,
            error: error.message || error,
            stack: error.stack,
            context,
            timestamp,
            userAgent: navigator.userAgent,
            url: window.location.href,
            resolved: false
        };

        // Add to history
        this.errorHistory.push(errorRecord);
        if (this.errorHistory.length > this.options.maxErrorHistory) {
            this.errorHistory.shift();
        }

        // Update statistics
        this.updateErrorStats(type);

        // Log error
        if (this.options.logToConsole) {
            this.logError(errorRecord);
        }

        // Show user notification
        if (this.options.showUserNotifications) {
            this.showUserNotification(type, error);
        }

        // Attempt recovery
        if (this.options.autoRecovery) {
            await this.attemptRecovery(type, error, context);
        }

        // Report error
        if (this.options.enableErrorReporting) {
            await this.reportError(errorRecord);
        }

        return errorId;
    }

    /**
     * Generate unique error ID
     */
    generateErrorId() {
        return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Update error statistics
     */
    updateErrorStats(type) {
        this.errorStats.totalErrors++;
        this.errorStats.errorsByType[type] = (this.errorStats.errorsByType[type] || 0) + 1;

        // Extract module from stack trace
        const stack = new Error().stack;
        const moduleMatch = stack.match(/at\s+(?:(\S+)\s+)?\(?(\S+):/);
        if (moduleMatch) {
            const module = moduleMatch[1] || moduleMatch[2];
            this.errorStats.errorsByModule[module] = (this.errorStats.errorsByModule[module] || 0) + 1;
        }

        // Calculate error rate (errors per minute)
        const now = Date.now();
        if (this.errorStats.lastErrorTime) {
            const timeDiff = now - this.errorStats.lastErrorTime;
            if (timeDiff < 60000) { // Less than 1 minute
                this.errorStats.errorRate = (this.errorStats.errorRate + 1) / 2;
            } else {
                this.errorStats.errorRate = 1;
            }
        }
        this.errorStats.lastErrorTime = now;
    }

    /**
     * Log error to console with formatting
     */
    logError(errorRecord) {
        const { type, error, context, timestamp } = errorRecord;

        console.group(`🚨 Error: ${type}`);
        console.error('Message:', error);
        console.log('Time:', timestamp);
        console.log('Context:', context);
        console.log('Error ID:', errorRecord.id);

        if (errorRecord.stack) {
            console.log('Stack Trace:', errorRecord.stack);
        }

        console.groupEnd();
    }

    /**
     * Show user-friendly notification
     */
    showUserNotification(type, error) {
        let message = 'An error occurred';
        let notificationType = 'error';

        switch (type) {
            case 'JavaScriptError':
                message = 'A script error occurred. Please refresh the page.';
                break;
            case 'CanvasContextLost':
                message = 'Graphics error detected. Attempting to recover...';
                notificationType = 'warning';
                break;
            case 'LocalStorageError':
                message = 'Storage error detected. Switching to temporary storage.';
                notificationType = 'warning';
                break;
            case 'AudioContextError':
                message = 'Audio system error. Audio features disabled.';
                notificationType = 'warning';
                break;
            case 'NetworkError':
                message = 'Network error detected. Some features may be limited.';
                notificationType = 'info';
                break;
            case 'PerformanceIssue':
                message = 'Performance issue detected. Reducing quality for better performance.';
                notificationType = 'warning';
                break;
        }

        if (window.uiManager && window.uiManager.showNotification) {
            window.uiManager.showNotification(message, notificationType);
        }
    }

    /**
     * Attempt error recovery
     */
    async attemptRecovery(type, error, context) {
        const strategy = this.recoveryStrategies.get(type);

        if (strategy) {
            try {
                const success = await strategy(error, context);
                if (success) {
                    console.log(`✅ Recovered from ${type} error`);
                    // Mark error as resolved
                    const errorRecord = this.errorHistory.find(e => e.type === type && !e.resolved);
                    if (errorRecord) {
                        errorRecord.resolved = true;
                    }
                }
            } catch (recoveryError) {
                console.error(`❌ Recovery failed for ${type}:`, recoveryError);
            }
        } else {
            // Apply pattern-based recovery
            await this.applyPatternRecovery(type, error, context);
        }
    }

    /**
     * Apply pattern-based recovery
     */
    async applyPatternRecovery(type, error, context) {
        for (const [patternName, pattern] of this.errorPatterns) {
            if (pattern.detect(error)) {
                console.log(`Pattern detected: ${patternName}`);

                switch (pattern.action) {
                    case 'memory_cleanup':
                        this.performMemoryCleanup();
                        break;
                    case 'quality_reduction':
                        this.reduceQuality();
                        break;
                    case 'offline_mode':
                        this.enableOfflineMode();
                        break;
                }
                break;
            }
        }
    }

    /**
     * Perform memory cleanup
     */
    performMemoryCleanup() {
        // Force garbage collection if available
        if (window.gc) {
            window.gc();
        }

        // Clear object pools
        if (window.particleSystem) {
            window.particleSystem.clear();
        }

        // Clear caches
        if ('caches' in window) {
            caches.keys().then(names => {
                names.forEach(name => caches.delete(name));
            });
        }

        console.log('🧹 Memory cleanup performed');
    }

    /**
     * Reduce rendering quality
     */
    reduceQuality() {
        if (window.snakeGame && window.snakeGame.performanceManager) {
            const currentQuality = window.snakeGame.performanceManager.getQualityLevel();
            const newQuality = Math.max(0.3, currentQuality - 0.2);
            window.snakeGame.performanceManager.setQualityLevel(newQuality);

            if (window.uiManager) {
                window.uiManager.showNotification(
                    `Quality reduced to ${Math.round(newQuality * 100)}% for better performance`,
                    'info'
                );
            }
        }
    }

    /**
     * Enable offline mode
     */
    enableOfflineMode() {
        // Disable network-dependent features
        if (window.audioManager) {
            // Switch to cached audio
        }

        // Update UI to show offline status
        if (window.uiManager) {
            window.uiManager.showNotification('Offline mode enabled', 'info');
        }
    }

    /**
     * Report error to external service
     */
    async reportError(errorRecord) {
        try {
            const reportData = {
                ...errorRecord,
                userAgent: navigator.userAgent,
                timestamp: new Date().toISOString(),
                sessionId: this.getSessionId()
            };

            // Send to error reporting service
            await fetch('/api/errors', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(reportData)
            });
        } catch (reportError) {
            console.error('Failed to report error:', reportError);
        }
    }

    /**
     * Get session ID
     */
    getSessionId() {
        let sessionId = sessionStorage.getItem('sessionId');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('sessionId', sessionId);
        }
        return sessionId;
    }

    /**
     * Get error statistics
     */
    getErrorStats() {
        return {
            ...this.errorStats,
            recentErrors: this.errorHistory.slice(-10),
            unresolvedErrors: this.errorHistory.filter(e => !e.resolved)
        };
    }

    /**
     * Get system health status
     */
    getSystemHealth() {
        const now = Date.now();
        const recentErrors = this.errorHistory.filter(
            e => now - new Date(e.timestamp).getTime() < 300000 // Last 5 minutes
        );

        let health = 'healthy';
        if (recentErrors.length > 5) {
            health = 'critical';
        } else if (recentErrors.length > 2) {
            health = 'warning';
        }

        return {
            status: health,
            errorRate: this.errorStats.errorRate,
            recentErrors: recentErrors.length,
            memoryUsage: performance.memory ? performance.memory.usedJSHeapSize : 0,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Clear error history
     */
    clearErrorHistory() {
        this.errorHistory = [];
        this.errorStats = {
            totalErrors: 0,
            errorsByType: {},
            errorsByModule: {},
            lastErrorTime: null,
            errorRate: 0
        };
    }

    /**
     * Destroy the error handler
     */
    destroy() {
        if (this.performanceObserver) {
            this.performanceObserver.disconnect();
        }

        if (this.memoryInterval) {
            clearInterval(this.memoryInterval);
        }

        this.clearErrorHistory();
    }
}

// Export for use in other modules
export { EnhancedErrorHandler };

// Auto-initialize if this script is loaded
if (typeof window !== 'undefined') {
    window.EnhancedErrorHandler = EnhancedErrorHandler;
}