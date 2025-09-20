/**
 * Snake Game - Object Pool System
 * Provides efficient object pooling for particles and game objects
 */

export class ObjectPool {
    constructor(objectFactory, initialSize = 10, maxSize = 100) {
        this.objectFactory = objectFactory;
        this.initialSize = initialSize;
        this.maxSize = maxSize;
        this.pool = [];
        this.active = new Set();
        this.hitCount = 0;
        this.missCount = 0;

        this.initializePool();
    }

    /**
     * Initialize the object pool with initial objects
     */
    initializePool() {
        try {
            for (let i = 0; i < this.initialSize; i++) {
                const obj = this.objectFactory();
                if (obj) {
                    this.pool.push(obj);
                }
            }
        } catch (error) {
            console.error('Error initializing object pool:', error);
        }
    }

    /**
     * Get an object from the pool
     */
    get() {
        let obj = null;

        try {
            if (this.pool.length > 0) {
                obj = this.pool.pop();
                this.hitCount++;
            } else {
                // Pool is empty, create new object
                obj = this.objectFactory();
                this.missCount++;

                // Expand pool if needed
                if (this.pool.length + this.active.size < this.maxSize) {
                    this.expandPool();
                }
            }

            if (obj) {
                this.active.add(obj);
                this.resetObject(obj);
            }
        } catch (error) {
            console.error('Error getting object from pool:', error);
        }

        return obj;
    }

    /**
     * Return an object to the pool
     */
    release(obj) {
        try {
            if (obj && this.active.has(obj)) {
                this.active.delete(obj);
                this.cleanupObject(obj);

                if (this.pool.length < this.maxSize) {
                    this.pool.push(obj);
                }
            }
        } catch (error) {
            console.error('Error releasing object to pool:', error);
        }
    }

    /**
     * Reset object to initial state
     */
    resetObject(obj) {
        try {
            if (obj.reset && typeof obj.reset === 'function') {
                obj.reset();
            } else if (obj.init && typeof obj.init === 'function') {
                obj.init();
            }
        } catch (error) {
            console.error('Error resetting object:', error);
        }
    }

    /**
     * Clean up object before returning to pool
     */
    cleanupObject(obj) {
        try {
            // Reset common properties
            if (obj.x !== undefined) obj.x = 0;
            if (obj.y !== undefined) obj.y = 0;
            if (obj.vx !== undefined) obj.vx = 0;
            if (obj.vy !== undefined) obj.vy = 0;
            if (obj.life !== undefined) obj.life = 0;
            if (obj.active !== undefined) obj.active = false;
            if (obj.visible !== undefined) obj.visible = false;
        } catch (error) {
            console.error('Error cleaning up object:', error);
        }
    }

    /**
     * Expand the pool with additional objects
     */
    expandPool() {
        try {
            const expandSize = Math.min(this.initialSize, this.maxSize - this.pool.length);
            for (let i = 0; i < expandSize; i++) {
                const obj = this.objectFactory();
                if (obj) {
                    this.pool.push(obj);
                }
            }
        } catch (error) {
            console.error('Error expanding object pool:', error);
        }
    }

    /**
     * Clear all objects from the pool
     */
    clear() {
        try {
            // Release all active objects
            this.active.forEach(obj => this.release(obj));
            this.active.clear();

            // Clear pool
            this.pool = [];
        } catch (error) {
            console.error('Error clearing object pool:', error);
        }
    }

    /**
     * Get pool statistics
     */
    getStats() {
        return {
            totalObjects: this.pool.length + this.active.size,
            availableObjects: this.pool.length,
            activeObjects: this.active.size,
            hitCount: this.hitCount,
            missCount: this.missCount,
            hitRatio: this.hitCount / (this.hitCount + this.missCount) || 0
        };
    }

    /**
     * Get memory usage estimate
     */
    getMemoryUsage() {
        const stats = this.getStats();
        return {
            estimatedBytes: stats.totalObjects * 100, // Rough estimate
            objectCount: stats.totalObjects
        };
    }

    /**
     * Preload additional objects
     */
    preload(count) {
        try {
            const targetSize = Math.min(this.pool.length + count, this.maxSize);
            while (this.pool.length < targetSize) {
                const obj = this.objectFactory();
                if (obj) {
                    this.pool.push(obj);
                }
            }
        } catch (error) {
            console.error('Error preloading objects:', error);
        }
    }
}

/**
 * Particle Object Factory
 */
export function createParticleFactory(particleSystem) {
    return function() {
        try {
            return {
                x: 0,
                y: 0,
                vx: 0,
                vy: 0,
                color: '#ffffff',
                size: 2,
                life: 60,
                maxLife: 60,
                shape: 'circle',
                bounce: false,
                glow: 0,
                rotation: 0,
                rotationSpeed: 0,
                active: false,
                visible: false,

                reset() {
                    this.x = 0;
                    this.y = 0;
                    this.vx = 0;
                    this.vy = 0;
                    this.life = 60;
                    this.active = false;
                    this.visible = false;
                }
            };
        } catch (error) {
            console.error('Error creating particle:', error);
            return null;
        }
    };
}

/**
 * Game Object Factory
 */
export function createGameObjectFactory(type) {
    return function() {
        try {
            const baseObject = {
                x: 0,
                y: 0,
                width: 20,
                height: 20,
                vx: 0,
                vy: 0,
                active: false,
                visible: true,
                type: type,

                reset() {
                    this.x = 0;
                    this.y = 0;
                    this.vx = 0;
                    this.vy = 0;
                    this.active = false;
                    this.visible = true;
                },

                update() {
                    // Default update method
                    this.x += this.vx;
                    this.y += this.vy;
                },

                render(ctx) {
                    // Default render method
                    ctx.fillStyle = '#ff0000';
                    ctx.fillRect(this.x, this.y, this.width, this.height);
                }
            };

            // Add type-specific properties
            switch (type) {
                case 'food':
                    baseObject.color = '#f44336';
                    baseObject.points = 10;
                    baseObject.special = false;
                    break;
                case 'powerup':
                    baseObject.color = '#ff9800';
                    baseObject.effect = 'speed';
                    baseObject.duration = 5000;
                    break;
                case 'obstacle':
                    baseObject.color = '#666666';
                    baseObject.solid = true;
                    break;
            }

            return baseObject;
        } catch (error) {
            console.error('Error creating game object:', error);
            return null;
        }
    };
}