/**
 * Snake Game - Error Handling System
 * Provides comprehensive error handling and graceful degradation
 */

export class ErrorHandler {
    constructor(options = {}) {
        this.options = {
            logToConsole: true,
            showUserNotifications: true,
            enableErrorReporting: false,
            maxErrorHistory: 100,
            ...options
        };

        this.errorHistory = [];
        this.errorCounts = new Map();
        this.criticalErrors = new Set();
        this.errorBoundaryCallbacks = new Map();
        this.recoveryStrategies = new Map();

        this.initializeErrorHandling();
        this.setupRecoveryStrategies();
    }

    /**
     * Initialize global error handling
     */
    initializeErrorHandling() {
        // Global error handler
        window.addEventListener('error', (event) => {
            this.handleError('GlobalError', event.error, {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                message: event.message
            });
        });

        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError('UnhandledPromiseRejection', event.reason, {
                promise: event.promise
            });
        });

        // Resource loading errors
        window.addEventListener('error', (event) => {
            if (event.target !== window) {
                this.handleError('ResourceLoadError', new Error(`Failed to load resource: ${event.target.src || event.target.href}`), {
                    resourceType: event.target.tagName,
                    resourceUrl: event.target.src || event.target.href
                });
            }
        }, true);
    }

    /**
     * Setup recovery strategies for different error types
     */
    setupRecoveryStrategies() {
        // Canvas context lost
        this.recoveryStrategies.set('CanvasContextLost', async (error, context) => {
            console.warn('Canvas context lost, attempting recovery...');
            try {
                // Wait for context restoration
                await new Promise(resolve => {
                    const restoreHandler = () => {
                        context.canvas.removeEventListener('webglcontextrestored', restoreHandler);
                        resolve();
                    };
                    context.canvas.addEventListener('webglcontextrestored', restoreHandler);
                });

                // Reinitialize canvas
                if (context.game && context.game.setupCanvas) {
                    context.game.setupCanvas();
                }

                return true;
            } catch (recoveryError) {
                console.error('Failed to recover from canvas context loss:', recoveryError);
                return false;
            }
        });

        // Audio context errors
        this.recoveryStrategies.set('AudioContextError', async (error, context) => {
            console.warn('Audio context error, disabling audio...');
            try {
                if (context.audioManager) {
                    context.audioManager.isEnabled = false;
                    context.audioManager.audioContext = null;
                }
                return true;
            } catch (recoveryError) {
                console.error('Failed to recover from audio context error:', recoveryError);
                return false;
            }
        });

        // Storage quota exceeded
        this.recoveryStrategies.set('StorageQuotaExceeded', async (error, context) => {
            console.warn('Storage quota exceeded, clearing old data...');
            try {
                if (context.storageManager) {
                    context.storageManager.clearOldData();
                }
                return true;
            } catch (recoveryError) {
                console.error('Failed to recover from storage quota error:', recoveryError);
                return false;
            }
        });

        // Network errors
        this.recoveryStrategies.set('NetworkError', async (error, context) => {
            console.warn('Network error detected, switching to offline mode...');
            try {
                // Disable network-dependent features
                if (context.uiManager) {
                    context.uiManager.showNotification('Offline mode activated', 'info');
                }
                return true;
            } catch (recoveryError) {
                console.error('Failed to recover from network error:', recoveryError);
                return false;
            }
        });
    }

    /**
     * Handle error with context and recovery
     */
    async handleError(type, error, context = {}) {
        const errorId = this.generateErrorId(type, error);
        const errorInfo = {
            id: errorId,
            type,
            error: error,
            context,
            timestamp: new Date().toISOString(),
            stack: error.stack,
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        // Add to error history
        this.errorHistory.push(errorInfo);
        if (this.errorHistory.length > this.options.maxErrorHistory) {
            this.errorHistory.shift();
        }

        // Update error counts
        const currentCount = this.errorCounts.get(type) || 0;
        this.errorCounts.set(type, currentCount + 1);

        // Log error
        if (this.options.logToConsole) {
            this.logError(errorInfo);
        }

        // Check if this is a critical error
        if (this.isCriticalError(type, error)) {
            this.criticalErrors.add(errorId);
            await this.handleCriticalError(errorInfo);
        }

        // Attempt recovery
        const recoveryResult = await this.attemptRecovery(type, error, context);

        // Notify user if configured
        if (this.options.showUserNotifications && !recoveryResult.success) {
            this.notifyUser(errorInfo);
        }

        // Report error if enabled
        if (this.options.enableErrorReporting) {
            this.reportError(errorInfo);
        }

        return recoveryResult;
    }

    /**
     * Generate unique error ID
     */
    generateErrorId(type, error) {
        const timestamp = Date.now();
        const errorHash = error.toString().substring(0, 50).replace(/\s/g, '');
        return `${type}_${timestamp}_${btoa(errorHash).substring(0, 10)}`;
    }

    /**
     * Check if error is critical
     */
    isCriticalError(type, error) {
        const criticalTypes = [
            'TypeError',
            'ReferenceError',
            'SyntaxError',
            'CanvasContextLost',
            'WebGLContextLost',
            'AudioContextError'
        ];

        return criticalTypes.includes(type) ||
               error instanceof TypeError ||
               error instanceof ReferenceError ||
               error.message.includes('context lost');
    }

    /**
     * Log error to console
     */
    logError(errorInfo) {
        const { type, error, context, timestamp } = errorInfo;

        console.group(`🚨 Error: ${type} - ${timestamp}`);
        console.error('Error:', error);
        console.log('Context:', context);
        console.log('Stack:', error.stack);
        console.groupEnd();
    }

    /**
     * Handle critical errors
     */
    async handleCriticalError(errorInfo) {
        console.error('🚨 Critical error detected:', errorInfo);

        // Attempt emergency recovery
        try {
            if (window.snakeGame) {
                window.snakeGame.pause();
                console.log('Game paused due to critical error');
            }
        } catch (emergencyError) {
            console.error('Emergency recovery failed:', emergencyError);
        }
    }

    /**
     * Attempt error recovery
     */
    async attemptRecovery(type, error, context) {
        const strategy = this.recoveryStrategies.get(type);

        if (!strategy) {
            return { success: false, message: 'No recovery strategy available' };
        }

        try {
            const result = await strategy(error, context);
            return {
                success: result,
                message: result ? 'Recovery successful' : 'Recovery failed'
            };
        } catch (recoveryError) {
            console.error('Recovery strategy failed:', recoveryError);
            return {
                success: false,
                message: 'Recovery strategy error',
                error: recoveryError
            };
        }
    }

    /**
     * Notify user about error
     */
    notifyUser(errorInfo) {
        const { type, error } = errorInfo;

        let message = 'An error occurred';
        let severity = 'error';

        switch (type) {
            case 'NetworkError':
                message = 'Connection lost. Some features may be limited.';
                severity = 'warning';
                break;
            case 'StorageQuotaExceeded':
                message = 'Storage full. Old data has been cleared.';
                severity = 'info';
                break;
            case 'AudioContextError':
                message = 'Audio system unavailable. Playing without sound.';
                severity = 'info';
                break;
            default:
                if (this.criticalErrors.has(errorInfo.id)) {
                    message = 'A critical error occurred. Please refresh the page.';
                    severity = 'error';
                } else {
                    return; // Don't show non-critical errors to user
                }
        }

        // Show notification if UI manager is available
        if (window.uiManager && window.uiManager.showNotification) {
            window.uiManager.showNotification(message, severity);
        } else {
            // Fallback to alert for critical errors
            if (severity === 'error') {
                alert(message);
            }
        }
    }

    /**
     * Report error to external service
     */
    reportError(errorInfo) {
        // This would typically send to an error reporting service
        console.log('Error report:', errorInfo);
    }

    /**
     * Create error boundary for specific component
     */
    createErrorBoundary(componentName, errorCallback) {
        this.errorBoundaryCallbacks.set(componentName, errorCallback);
    }

    /**
     * Wrap function with error handling
     */
    wrapFunction(fn, context = {}) {
        return async (...args) => {
            try {
                return await fn(...args);
            } catch (error) {
                await this.handleError('WrappedFunctionError', error, {
                    ...context,
                    wrappedFunction: fn.name || 'anonymous'
                });
                throw error;
            }
        };
    }

    /**
     * Wrap async function with error handling
     */
    wrapAsyncFunction(fn, context = {}) {
        return async (...args) => {
            try {
                const result = await fn(...args);
                return result;
            } catch (error) {
                await this.handleError('WrappedAsyncFunctionError', error, {
                    ...context,
                    wrappedFunction: fn.name || 'anonymous'
                });
                throw error;
            }
        };
    }

    /**
     * Get error statistics
     */
    getErrorStats() {
        const stats = {
            totalErrors: this.errorHistory.length,
            errorCounts: Object.fromEntries(this.errorCounts),
            criticalErrors: this.criticalErrors.size,
            recentErrors: this.errorHistory.slice(-10),
            errorsByType: this.getErrorsByType()
        };

        return stats;
    }

    /**
     * Get errors grouped by type
     */
    getErrorsByType() {
        const errorsByType = new Map();

        this.errorHistory.forEach(error => {
            const type = error.type;
            if (!errorsByType.has(type)) {
                errorsByType.set(type, []);
            }
            errorsByType.get(type).push(error);
        });

        return Object.fromEntries(errorsByType);
    }

    /**
     * Clear error history
     */
    clearErrorHistory() {
        this.errorHistory = [];
        this.errorCounts.clear();
        this.criticalErrors.clear();
    }

    /**
     * Set error handling options
     */
    setOptions(options) {
        this.options = { ...this.options, ...options };
    }

    /**
     * Check system health
     */
    getSystemHealth() {
        const stats = this.getErrorStats();
        const recentErrors = this.errorHistory.slice(-5);

        let health = 'good';

        if (stats.criticalErrors > 0) {
            health = 'critical';
        } else if (recentErrors.length > 3) {
            health = 'warning';
        } else if (recentErrors.length > 0) {
            health = 'minor';
        }

        return {
            status: health,
            stats,
            recommendations: this.getHealthRecommendations(health)
        };
    }

    /**
     * Get health recommendations
     */
    getHealthRecommendations(health) {
        const recommendations = [];

        switch (health) {
            case 'critical':
                recommendations.push('Critical errors detected. Consider refreshing the page.');
                recommendations.push('Check browser console for detailed error information.');
                break;
            case 'warning':
                recommendations.push('Multiple errors detected. Monitor system performance.');
                break;
            case 'minor':
                recommendations.push('Minor errors detected. System is functioning normally.');
                break;
            default:
                recommendations.push('System is healthy.');
        }

        return recommendations;
    }
}

/**
 * Error boundary wrapper for React-like components
 */
export class ErrorBoundary {
    constructor(componentName, fallbackComponent) {
        this.componentName = componentName;
        this.fallbackComponent = fallbackComponent;
        this.errorState = null;
    }

    /**
     * Wrap component render with error boundary
     */
    wrapRender(renderFunction) {
        return (...args) => {
            try {
                this.errorState = null;
                return renderFunction(...args);
            } catch (error) {
                this.errorState = {
                    error,
                    timestamp: new Date().toISOString()
                };

                // Call error boundary callback if available
                if (window.errorHandler && window.errorHandler.errorBoundaryCallbacks.has(this.componentName)) {
                    const callback = window.errorHandler.errorBoundaryCallbacks.get(this.componentName);
                    callback(error, this.componentName);
                }

                // Return fallback component
                if (this.fallbackComponent) {
                    return this.fallbackComponent(this.errorState);
                }

                return null;
            }
        };
    }

    /**
     * Check if component is in error state
     */
    hasError() {
        return this.errorState !== null;
    }

    /**
     * Get error state
     */
    getError() {
        return this.errorState;
    }

    /**
     * Reset error state
     */
    reset() {
        this.errorState = null;
    }
}