/**
 * Snake Game - Optimized Canvas Renderer
 * Provides efficient canvas rendering with offscreen buffers and performance optimizations
 */

export class CanvasRenderer {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.options = {
            useOffscreenBuffer: true,
            pixelRatio: window.devicePixelRatio || 1,
            clearColor: '#000000',
            enableDirtyRectangles: true,
            maxDirtyRectangles: 10,
            ...options
        };

        this.bufferCanvas = null;
        this.bufferCtx = null;
        this.dirtyRectangles = [];
        this.renderStats = {
            framesRendered: 0,
            totalRenderTime: 0,
            averageRenderTime: 0
        };

        this.initializeBuffers();
        this.setupCanvas();
    }

    /**
     * Initialize offscreen buffers
     */
    initializeBuffers() {
        if (!this.options.useOffscreenBuffer) return;

        try {
            this.bufferCanvas = document.createElement('canvas');
            this.bufferCtx = this.bufferCanvas.getContext('2d');

            if (this.bufferCanvas && this.bufferCtx) {
                this.resizeBuffer();
            }
        } catch (error) {
            console.warn('Offscreen buffer not supported:', error);
            this.options.useOffscreenBuffer = false;
        }
    }

    /**
     * Setup canvas properties
     */
    setupCanvas() {
        try {
            // Set canvas size accounting for pixel ratio
            const rect = this.canvas.getBoundingClientRect();
            this.canvas.width = rect.width * this.options.pixelRatio;
            this.canvas.height = rect.height * this.options.pixelRatio;

            // Scale the canvas back down using CSS
            this.canvas.style.width = rect.width + 'px';
            this.canvas.style.height = rect.height + 'px';

            // Scale the drawing context so everything draws at the correct size
            this.ctx.scale(this.options.pixelRatio, this.options.pixelRatio);

            // Enable image smoothing for better quality
            this.ctx.imageSmoothingEnabled = true;
            this.ctx.imageSmoothingQuality = 'high';

            if (this.bufferCtx) {
                this.bufferCtx.imageSmoothingEnabled = true;
                this.bufferCtx.imageSmoothingQuality = 'high';
            }
        } catch (error) {
            console.error('Error setting up canvas:', error);
        }
    }

    /**
     * Resize buffer canvas
     */
    resizeBuffer() {
        if (!this.bufferCanvas || !this.bufferCtx) return;

        try {
            const rect = this.canvas.getBoundingClientRect();
            this.bufferCanvas.width = rect.width * this.options.pixelRatio;
            this.bufferCanvas.height = rect.height * this.options.pixelRatio;

            this.bufferCtx.scale(this.options.pixelRatio, this.options.pixelRatio);
        } catch (error) {
            console.error('Error resizing buffer:', error);
        }
    }

    /**
     * Clear canvas with specified color
     */
    clear(color = null) {
        const clearColor = color || this.options.clearColor;
        const ctx = this.getContext();

        try {
            ctx.fillStyle = clearColor;
            ctx.fillRect(0, 0, this.canvas.width / this.options.pixelRatio, this.canvas.height / this.options.pixelRatio);
        } catch (error) {
            console.error('Error clearing canvas:', error);
        }
    }

    /**
     * Get the appropriate rendering context
     */
    getContext() {
        return this.options.useOffscreenBuffer && this.bufferCtx ? this.bufferCtx : this.ctx;
    }

    /**
     * Mark a rectangle as dirty for optimized rendering
     */
    markDirty(x, y, width, height) {
        if (!this.options.enableDirtyRectangles) return;

        try {
            // Merge overlapping rectangles
            const newRect = { x, y, width, height };

            for (let i = this.dirtyRectangles.length - 1; i >= 0; i--) {
                const rect = this.dirtyRectangles[i];
                if (this.rectanglesOverlap(newRect, rect)) {
                    // Merge rectangles
                    const merged = this.mergeRectangles(newRect, rect);
                    this.dirtyRectangles[i] = merged;
                    return;
                }
            }

            // Add new rectangle if under limit
            if (this.dirtyRectangles.length < this.options.maxDirtyRectangles) {
                this.dirtyRectangles.push(newRect);
            }
        } catch (error) {
            console.error('Error marking dirty rectangle:', error);
        }
    }

    /**
     * Check if two rectangles overlap
     */
    rectanglesOverlap(rect1, rect2) {
        return !(rect1.x + rect1.width <= rect2.x ||
                 rect2.x + rect2.width <= rect1.x ||
                 rect1.y + rect1.height <= rect2.y ||
                 rect2.y + rect2.height <= rect1.y);
    }

    /**
     * Merge two rectangles
     */
    mergeRectangles(rect1, rect2) {
        const x = Math.min(rect1.x, rect2.x);
        const y = Math.min(rect1.y, rect2.y);
        const width = Math.max(rect1.x + rect1.width, rect2.x + rect2.width) - x;
        const height = Math.max(rect1.y + rect1.height, rect2.y + rect2.height) - y;

        return { x, y, width, height };
    }

    /**
     * Render with performance monitoring
     */
    render(renderFunction) {
        const startTime = performance.now();

        try {
            const ctx = this.getContext();

            // Clear dirty rectangles or entire canvas
            if (this.options.enableDirtyRectangles && this.dirtyRectangles.length > 0) {
                this.clearDirtyRectangles(ctx);
            } else {
                this.clear();
            }

            // Execute render function
            renderFunction(ctx);

            // Copy buffer to main canvas if using offscreen rendering
            if (this.options.useOffscreenBuffer && this.bufferCtx) {
                this.copyBufferToCanvas();
            }

            // Update render statistics
            this.updateRenderStats(performance.now() - startTime);

        } catch (error) {
            console.error('Error during rendering:', error);
        }
    }

    /**
     * Clear dirty rectangles
     */
    clearDirtyRectangles(ctx) {
        try {
            ctx.fillStyle = this.options.clearColor;

            this.dirtyRectangles.forEach(rect => {
                ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
            });

            this.dirtyRectangles = [];
        } catch (error) {
            console.error('Error clearing dirty rectangles:', error);
        }
    }

    /**
     * Copy buffer canvas to main canvas
     */
    copyBufferToCanvas() {
        if (!this.bufferCanvas || !this.bufferCtx) return;

        try {
            // Copy the entire buffer to the main canvas
            this.ctx.drawImage(this.bufferCanvas, 0, 0);
        } catch (error) {
            console.error('Error copying buffer to canvas:', error);
        }
    }

    /**
     * Update render statistics
     */
    updateRenderStats(renderTime) {
        this.renderStats.framesRendered++;
        this.renderStats.totalRenderTime += renderTime;
        this.renderStats.averageRenderTime = this.renderStats.totalRenderTime / this.renderStats.framesRendered;
    }

    /**
     * Get render statistics
     */
    getRenderStats() {
        return {
            ...this.renderStats,
            renderTime: this.renderStats.averageRenderTime,
            isUsingOffscreenBuffer: this.options.useOffscreenBuffer,
            dirtyRectanglesCount: this.dirtyRectangles.length,
            pixelRatio: this.options.pixelRatio
        };
    }

    /**
     * Reset render statistics
     */
    resetRenderStats() {
        this.renderStats = {
            framesRendered: 0,
            totalRenderTime: 0,
            averageRenderTime: 0
        };
    }

    /**
     * Set clear color
     */
    setClearColor(color) {
        this.options.clearColor = color;
    }

    /**
     * Enable or disable offscreen buffering
     */
    setOffscreenBuffering(enabled) {
        this.options.useOffscreenBuffer = enabled;

        if (enabled && !this.bufferCanvas) {
            this.initializeBuffers();
        }
    }

    /**
     * Enable or disable dirty rectangle optimization
     */
    setDirtyRectangleOptimization(enabled) {
        this.options.enableDirtyRectangles = enabled;
        if (!enabled) {
            this.dirtyRectangles = [];
        }
    }

    /**
     * Set pixel ratio
     */
    setPixelRatio(ratio) {
        this.options.pixelRatio = Math.max(1, ratio);
        this.setupCanvas();
        this.resizeBuffer();
    }

    /**
     * Resize canvas
     */
    resize() {
        this.setupCanvas();
        this.resizeBuffer();
    }

    /**
     * Get canvas dimensions
     */
    getDimensions() {
        const rect = this.canvas.getBoundingClientRect();
        return {
            width: rect.width,
            height: rect.height,
            pixelWidth: this.canvas.width,
            pixelHeight: this.canvas.height,
            pixelRatio: this.options.pixelRatio
        };
    }

    /**
     * Take screenshot
     */
    takeScreenshot(filename = 'canvas-screenshot.png') {
        try {
            if (this.options.useOffscreenBuffer && this.bufferCanvas) {
                // Download buffer canvas
                this.downloadCanvas(this.bufferCanvas, filename);
            } else {
                // Download main canvas
                this.downloadCanvas(this.canvas, filename);
            }
        } catch (error) {
            console.error('Error taking screenshot:', error);
        }
    }

    /**
     * Download canvas as image
     */
    downloadCanvas(canvas, filename) {
        try {
            const link = document.createElement('a');
            link.download = filename;
            link.href = canvas.toDataURL();
            link.click();
        } catch (error) {
            console.error('Error downloading canvas:', error);
        }
    }

    /**
     * Cleanup resources
     */
    destroy() {
        try {
            if (this.bufferCanvas) {
                this.bufferCanvas.remove();
                this.bufferCanvas = null;
                this.bufferCtx = null;
            }
            this.dirtyRectangles = [];
        } catch (error) {
            console.error('Error destroying canvas renderer:', error);
        }
    }
}

/**
 * Layered Canvas Renderer for complex scenes
 */
export class LayeredCanvasRenderer extends CanvasRenderer {
    constructor(canvas, layerCount = 3) {
        super(canvas);
        this.layers = [];
        this.layerCount = layerCount;

        this.initializeLayers();
    }

    /**
     * Initialize rendering layers
     */
    initializeLayers() {
        try {
            for (let i = 0; i < this.layerCount; i++) {
                const layerCanvas = document.createElement('canvas');
                const layerCtx = layerCanvas.getContext('2d');

                if (layerCanvas && layerCtx) {
                    const rect = this.canvas.getBoundingClientRect();
                    layerCanvas.width = rect.width * this.options.pixelRatio;
                    layerCanvas.height = rect.height * this.options.pixelRatio;

                    layerCtx.scale(this.options.pixelRatio, this.options.pixelRatio);
                    layerCtx.imageSmoothingEnabled = true;
                    layerCtx.imageSmoothingQuality = 'high';

                    this.layers.push({
                        canvas: layerCanvas,
                        ctx: layerCtx,
                        visible: true,
                        alpha: 1.0,
                        dirty: true
                    });
                }
            }
        } catch (error) {
            console.error('Error initializing layers:', error);
        }
    }

    /**
     * Render specific layer
     */
    renderLayer(layerIndex, renderFunction) {
        if (layerIndex < 0 || layerIndex >= this.layers.length) return;

        const layer = this.layers[layerIndex];
        if (!layer.visible) return;

        try {
            const ctx = layer.ctx;
            ctx.globalAlpha = layer.alpha;

            if (layer.dirty) {
                ctx.fillStyle = this.options.clearColor;
                ctx.fillRect(0, 0, this.canvas.width / this.options.pixelRatio, this.canvas.height / this.options.pixelRatio);
                layer.dirty = false;
            }

            renderFunction(ctx);
        } catch (error) {
            console.error('Error rendering layer:', error);
        }
    }

    /**
     * Composite all layers to main canvas
     */
    compositeLayers() {
        try {
            this.clear();

            this.layers.forEach(layer => {
                if (layer.visible) {
                    this.ctx.globalAlpha = layer.alpha;
                    this.ctx.drawImage(layer.canvas, 0, 0);
                }
            });

            this.ctx.globalAlpha = 1.0;
        } catch (error) {
            console.error('Error compositing layers:', error);
        }
    }

    /**
     * Set layer visibility
     */
    setLayerVisibility(layerIndex, visible) {
        if (layerIndex >= 0 && layerIndex < this.layers.length) {
            this.layers[layerIndex].visible = visible;
        }
    }

    /**
     * Set layer alpha
     */
    setLayerAlpha(layerIndex, alpha) {
        if (layerIndex >= 0 && layerIndex < this.layers.length) {
            this.layers[layerIndex].alpha = Math.max(0, Math.min(1, alpha));
        }
    }

    /**
     * Mark layer as dirty
     */
    markLayerDirty(layerIndex) {
        if (layerIndex >= 0 && layerIndex < this.layers.length) {
            this.layers[layerIndex].dirty = true;
        }
    }

    /**
     * Get layer count
     */
    getLayerCount() {
        return this.layers.length;
    }
}