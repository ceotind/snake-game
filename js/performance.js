/**
 * Snake Game - Performance Management System
 * Handles frame rate limiting, delta time calculations, and performance monitoring
 */

export class PerformanceManager {
    constructor(targetFPS = 60) {
        this.targetFPS = targetFPS;
        this.frameInterval = 1000 / targetFPS; // milliseconds between frames
        this.lastTime = 0;
        this.deltaTime = 0;
        this.frameCount = 0;
        this.lastFPSUpdate = 0;
        this.currentFPS = 0;
        this.isRunning = false;
        this.animationId = null;

        // Performance monitoring
        this.frameTimeHistory = [];
        this.maxFrameTimeHistory = 100;
        this.performanceMetrics = {
            averageFrameTime: 0,
            minFrameTime: Infinity,
            maxFrameTime: 0,
            droppedFrames: 0
        };

        // Adaptive quality settings
        this.adaptiveQuality = {
            enabled: true,
            minFPS: 30,
            maxFPS: 120,
            qualityLevel: 1.0, // 1.0 = full quality, 0.5 = half quality
            lastQualityAdjustment: 0
        };

        // Bind methods
        this.update = this.update.bind(this);
        this.animate = this.animate.bind(this);
    }

    /**
     * Start the performance manager
     */
    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.lastTime = performance.now();
        this.lastFPSUpdate = this.lastTime;
        this.animate();
    }

    /**
     * Stop the performance manager
     */
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * Main animation loop with frame rate limiting
     */
    animate(currentTime = performance.now()) {
        if (!this.isRunning) return;

        // Calculate delta time
        this.deltaTime = currentTime - this.lastTime;

        // Check if enough time has passed for next frame
        if (this.deltaTime >= this.frameInterval) {
            // Update frame time history
            this.updateFrameTimeHistory(this.deltaTime);

            // Update FPS counter
            this.updateFPS(currentTime);

            // Call the update function
            this.update(this.deltaTime);

            // Reset frame timer
            this.lastTime = currentTime - (this.deltaTime % this.frameInterval);

            // Check for dropped frames
            if (this.deltaTime > this.frameInterval * 1.5) {
                this.performanceMetrics.droppedFrames++;
            }

            // Adaptive quality adjustment
            if (this.adaptiveQuality.enabled) {
                this.adjustQuality(currentTime);
            }
        }

        this.animationId = requestAnimationFrame(this.animate);
    }

    /**
     * Update function to be overridden
     */
    update(deltaTime) {
        // Override this method with your game update logic
        console.log('Performance update:', deltaTime);
    }

    /**
     * Update frame time history for performance monitoring
     */
    updateFrameTimeHistory(frameTime) {
        this.frameTimeHistory.push(frameTime);

        if (this.frameTimeHistory.length > this.maxFrameTimeHistory) {
            this.frameTimeHistory.shift();
        }

        // Update performance metrics
        this.updatePerformanceMetrics();
    }

    /**
     * Update performance metrics
     */
    updatePerformanceMetrics() {
        if (this.frameTimeHistory.length === 0) return;

        const sum = this.frameTimeHistory.reduce((a, b) => a + b, 0);
        this.performanceMetrics.averageFrameTime = sum / this.frameTimeHistory.length;
        this.performanceMetrics.minFrameTime = Math.min(...this.frameTimeHistory);
        this.performanceMetrics.maxFrameTime = Math.max(...this.frameTimeHistory);
    }

    /**
     * Update FPS counter
     */
    updateFPS(currentTime) {
        this.frameCount++;

        if (currentTime - this.lastFPSUpdate >= 1000) {
            this.currentFPS = Math.round((this.frameCount * 1000) / (currentTime - this.lastFPSUpdate));
            this.frameCount = 0;
            this.lastFPSUpdate = currentTime;
        }
    }

    /**
     * Adjust quality based on performance
     */
    adjustQuality(currentTime) {
        const timeSinceAdjustment = currentTime - this.adaptiveQuality.lastQualityAdjustment;

        // Only adjust quality every 5 seconds
        if (timeSinceAdjustment < 5000) return;

        const targetFrameTime = 1000 / this.adaptiveQuality.maxFPS;
        const currentFrameTime = this.performanceMetrics.averageFrameTime;

        if (this.currentFPS < this.adaptiveQuality.minFPS && this.adaptiveQuality.qualityLevel > 0.3) {
            // Performance is poor, reduce quality
            this.adaptiveQuality.qualityLevel = Math.max(0.3, this.adaptiveQuality.qualityLevel - 0.1);
            this.adaptiveQuality.lastQualityAdjustment = currentTime;
            console.log(`Reducing quality to ${this.adaptiveQuality.qualityLevel} (FPS: ${this.currentFPS})`);
        } else if (this.currentFPS > this.adaptiveQuality.maxFPS * 0.8 && this.adaptiveQuality.qualityLevel < 1.0) {
            // Performance is good, increase quality
            this.adaptiveQuality.qualityLevel = Math.min(1.0, this.adaptiveQuality.qualityLevel + 0.1);
            this.adaptiveQuality.lastQualityAdjustment = currentTime;
            console.log(`Increasing quality to ${this.adaptiveQuality.qualityLevel} (FPS: ${this.currentFPS})`);
        }
    }

    /**
     * Get current FPS
     */
    getFPS() {
        return this.currentFPS;
    }

    /**
     * Get current delta time
     */
    getDeltaTime() {
        return this.deltaTime;
    }

    /**
     * Get performance metrics
     */
    getPerformanceMetrics() {
        return {
            ...this.performanceMetrics,
            currentFPS: this.currentFPS,
            targetFPS: this.targetFPS,
            frameInterval: this.frameInterval,
            qualityLevel: this.adaptiveQuality.qualityLevel
        };
    }

    /**
     * Get memory usage information
     */
    getMemoryUsage() {
        if (performance.memory) {
            return {
                used: Math.round(performance.memory.usedJSHeapSize / 1048576), // MB
                total: Math.round(performance.memory.totalJSHeapSize / 1048576), // MB
                limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576), // MB
                usagePercent: Math.round((performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit) * 100)
            };
        }
        return null;
    }

    /**
     * Set target FPS
     */
    setTargetFPS(fps) {
        this.targetFPS = Math.max(1, Math.min(120, fps));
        this.frameInterval = 1000 / this.targetFPS;
    }

    /**
     * Enable or disable adaptive quality
     */
    setAdaptiveQuality(enabled) {
        this.adaptiveQuality.enabled = enabled;
    }

    /**
     * Set quality level manually
     */
    setQualityLevel(level) {
        this.adaptiveQuality.qualityLevel = Math.max(0.1, Math.min(1.0, level));
    }

    /**
     * Get quality level
     */
    getQualityLevel() {
        return this.adaptiveQuality.qualityLevel;
    }

    /**
     * Check if system is running smoothly
     */
    isRunningSmoothly() {
        return this.currentFPS >= this.targetFPS * 0.9;
    }

    /**
     * Get performance report
     */
    getPerformanceReport() {
        const metrics = this.getPerformanceMetrics();
        const memory = this.getMemoryUsage();

        return {
            timestamp: new Date().toISOString(),
            fps: metrics.currentFPS,
            targetFPS: metrics.targetFPS,
            frameTime: {
                average: metrics.averageFrameTime,
                min: metrics.minFrameTime,
                max: metrics.maxFrameTime
            },
            quality: {
                level: metrics.qualityLevel,
                adaptive: this.adaptiveQuality.enabled
            },
            memory: memory,
            droppedFrames: metrics.droppedFrames,
            isSmooth: this.isRunningSmoothly()
        };
    }

    /**
     * Reset performance metrics
     */
    resetMetrics() {
        this.frameTimeHistory = [];
        this.performanceMetrics = {
            averageFrameTime: 0,
            minFrameTime: Infinity,
            maxFrameTime: 0,
            droppedFrames: 0
        };
        this.frameCount = 0;
        this.currentFPS = 0;
    }
}

/**
 * Frame Rate Monitor for debugging
 */
export class FPSMonitor {
    constructor(elementId = null) {
        this.elementId = elementId;
        this.element = null;
        this.metrics = {
            fps: 0,
            frameTime: 0,
            memory: null
        };
        this.updateInterval = 500; // Update display every 500ms
        this.lastUpdate = 0;

        if (elementId) {
            this.element = document.getElementById(elementId);
        }
    }

    /**
     * Update FPS display
     */
    update(performanceManager) {
        const now = performance.now();
        if (now - this.lastUpdate < this.updateInterval) return;

        const metrics = performanceManager.getPerformanceMetrics();
        const memory = performanceManager.getMemoryUsage();

        this.metrics.fps = metrics.currentFPS;
        this.metrics.frameTime = metrics.averageFrameTime;
        this.metrics.memory = memory;

        this.displayMetrics();
        this.lastUpdate = now;
    }

    /**
     * Display metrics on screen
     */
    displayMetrics() {
        if (!this.element) return;

        const memoryInfo = this.metrics.memory ?
            `<br>Memory: ${this.metrics.memory.used}/${this.metrics.memory.total}MB` : '';

        this.element.innerHTML = `
            FPS: ${this.metrics.fps}<br>
            Frame Time: ${this.metrics.frameTime.toFixed(1)}ms${memoryInfo}
        `;
    }

    /**
     * Set update interval
     */
    setUpdateInterval(interval) {
        this.updateInterval = Math.max(100, interval);
    }
}