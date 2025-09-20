/**
 * Snake Game - Particle Effects System
 * Handles advanced particle effects for game events
 */

import { ObjectPool, createParticleFactory } from './object-pool.js';

export class ParticleSystem {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.particles = [];
        this.emitters = new Map();
        this.animationId = null;
        this.isRunning = false;

        // Initialize object pool for particles
        this.particlePool = new ObjectPool(createParticleFactory(this), 50, 500);

        // Particle system settings
        this.settings = {
            maxParticles: 1000,
            globalAlpha: 1,
            gravity: 0.5,
            friction: 0.99,
            bounce: 0.7
        };

        // Particle types
        this.particleTypes = {
            food: {
                color: ['#f44336', '#ff6659', '#ff8a80'],
                size: [2, 4],
                life: [30, 60],
                speed: [5, 12]
            },
            specialFood: {
                color: ['#FFD700', '#FFA500', '#FF8F00'],
                size: [3, 6],
                life: [40, 80],
                speed: [8, 15]
            },
            collision: {
                color: ['#ff0000', '#ff4444', '#ff6666'],
                size: [1, 3],
                life: [20, 40],
                speed: [10, 20]
            },
            levelUp: {
                color: ['#4CAF50', '#66BB6A', '#81C784'],
                size: [2, 5],
                life: [50, 100],
                speed: [3, 8]
            },
            powerUp: {
                color: ['#9C27B0', '#BA68C8', '#CE93D8'],
                size: [3, 7],
                life: [60, 120],
                speed: [6, 12]
            },
            background: {
                color: ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)'],
                size: [1, 2],
                life: [100, 200],
                speed: [0.5, 2]
            }
        };
    }

    /**
     * Start the particle system
     */
    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.animate();
    }

    /**
     * Stop the particle system
     */
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * Main animation loop
     */
    animate() {
        if (!this.isRunning) return;

        this.update();
        this.render();

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    /**
     * Update all particles
     */
    update() {
        const currentTime = Date.now();
        const deadParticles = [];

        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];

            try {
                // Update position
                particle.x += particle.vx;
                particle.y += particle.vy;

                // Apply gravity
                particle.vy += this.settings.gravity * 0.1;

                // Apply friction
                particle.vx *= this.settings.friction;
                particle.vy *= this.settings.friction;

                // Update life
                particle.life--;

                // Bounce off edges
                if (particle.bounce) {
                    if (particle.x < 0 || particle.x > this.canvas.width) {
                        particle.vx *= -this.settings.bounce;
                        particle.x = Math.max(0, Math.min(this.canvas.width, particle.x));
                    }
                    if (particle.y < 0 || particle.y > this.canvas.height) {
                        particle.vy *= -this.settings.bounce;
                        particle.y = Math.max(0, Math.min(this.canvas.height, particle.y));
                    }
                }

                // Check if particle is dead
                if (particle.life <= 0) {
                    deadParticles.push(i);
                }
            } catch (error) {
                console.error('Error updating particle:', error);
                deadParticles.push(i);
            }
        }

        // Remove dead particles and return to pool
        for (let i = deadParticles.length - 1; i >= 0; i--) {
            const index = deadParticles[i];
            const particle = this.particles[index];

            if (particle) {
                this.particles.splice(index, 1);
                this.particlePool.release(particle);
            }
        }

        // Update emitters
        for (const [id, emitter] of this.emitters.entries()) {
            emitter.update(currentTime);
            if (emitter.isDead()) {
                this.emitters.delete(id);
            }
        }

        // Limit particle count
        if (this.particles.length > this.settings.maxParticles) {
            this.particles = this.particles.slice(0, this.settings.maxParticles);
        }
    }

    /**
     * Render all particles
     */
    render() {
        this.ctx.save();
        this.ctx.globalAlpha = this.settings.globalAlpha;

        // Render particles
        this.particles.forEach(particle => {
            this.ctx.save();

            // Set particle properties
            this.ctx.globalAlpha = particle.life / particle.maxLife;
            this.ctx.fillStyle = particle.color;
            this.ctx.strokeStyle = particle.color;

            // Apply transformations
            this.ctx.translate(particle.x, particle.y);
            this.ctx.rotate(particle.rotation || 0);

            // Render based on shape
            switch (particle.shape) {
                case 'circle':
                    this.renderCircle(particle);
                    break;
                case 'square':
                    this.renderSquare(particle);
                    break;
                case 'triangle':
                    this.renderTriangle(particle);
                    break;
                case 'star':
                    this.renderStar(particle);
                    break;
                default:
                    this.renderCircle(particle);
            }

            this.ctx.restore();
        });

        // Render emitters
        for (const emitter of this.emitters.values()) {
            emitter.render(this.ctx);
        }

        this.ctx.restore();
    }

    /**
     * Render circle particle
     */
    renderCircle(particle) {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
        this.ctx.fill();

        if (particle.glow) {
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = particle.glow;
        }
    }

    /**
     * Render square particle
     */
    renderSquare(particle) {
        this.ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);

        if (particle.glow) {
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = particle.glow;
        }
    }

    /**
     * Render triangle particle
     */
    renderTriangle(particle) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, -particle.size / 2);
        this.ctx.lineTo(-particle.size / 2, particle.size / 2);
        this.ctx.lineTo(particle.size / 2, particle.size / 2);
        this.ctx.closePath();
        this.ctx.fill();

        if (particle.glow) {
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = particle.glow;
        }
    }

    /**
     * Render star particle
     */
    renderStar(particle) {
        const spikes = 5;
        const outerRadius = particle.size;
        const innerRadius = particle.size / 2;

        this.ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / spikes;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.closePath();
        this.ctx.fill();

        if (particle.glow) {
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = particle.glow;
        }
    }

    /**
     * Create food particles
     */
    createFoodParticles(position, special = false) {
        const type = special ? 'specialFood' : 'food';
        const particleType = this.particleTypes[type];

        for (let i = 0; i < (special ? 12 : 8); i++) {
            this.createParticle({
                x: position.x,
                y: position.y,
                vx: (Math.random() - 0.5) * particleType.speed[1],
                vy: (Math.random() - 0.5) * particleType.speed[1] - 2,
                color: particleType.color[Math.floor(Math.random() * particleType.color.length)],
                size: Math.random() * (particleType.size[1] - particleType.size[0]) + particleType.size[0],
                life: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                maxLife: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                shape: Math.random() > 0.7 ? 'star' : 'circle',
                bounce: true,
                glow: special ? 10 : 5
            });
        }
    }

    /**
     * Create collision particles
     */
    createCollisionParticles(position) {
        const particleType = this.particleTypes.collision;

        for (let i = 0; i < 15; i++) {
            this.createParticle({
                x: position.x,
                y: position.y,
                vx: (Math.random() - 0.5) * particleType.speed[1],
                vy: (Math.random() - 0.5) * particleType.speed[1],
                color: particleType.color[Math.floor(Math.random() * particleType.color.length)],
                size: Math.random() * (particleType.size[1] - particleType.size[0]) + particleType.size[0],
                life: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                maxLife: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                shape: 'circle',
                bounce: false,
                glow: 15
            });
        }
    }

    /**
     * Create level up particles
     */
    createLevelUpParticles(position) {
        const particleType = this.particleTypes.levelUp;

        for (let i = 0; i < 20; i++) {
            this.createParticle({
                x: position.x,
                y: position.y,
                vx: (Math.random() - 0.5) * particleType.speed[1],
                vy: (Math.random() - 0.5) * particleType.speed[1] - 3,
                color: particleType.color[Math.floor(Math.random() * particleType.color.length)],
                size: Math.random() * (particleType.size[1] - particleType.size[0]) + particleType.size[0],
                life: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                maxLife: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                shape: 'star',
                bounce: true,
                glow: 8
            });
        }
    }

    /**
     * Create power up particles
     */
    createPowerUpParticles(position) {
        const particleType = this.particleTypes.powerUp;

        for (let i = 0; i < 25; i++) {
            this.createParticle({
                x: position.x,
                y: position.y,
                vx: (Math.random() - 0.5) * particleType.speed[1],
                vy: (Math.random() - 0.5) * particleType.speed[1] - 4,
                color: particleType.color[Math.floor(Math.random() * particleType.color.length)],
                size: Math.random() * (particleType.size[1] - particleType.size[0]) + particleType.size[0],
                life: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                maxLife: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                shape: Math.random() > 0.5 ? 'star' : 'triangle',
                bounce: true,
                glow: 12
            });
        }
    }

    /**
     * Create background particles
     */
    createBackgroundParticles(count = 50) {
        const particleType = this.particleTypes.background;

        for (let i = 0; i < count; i++) {
            this.createParticle({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * particleType.speed[1],
                vy: (Math.random() - 0.5) * particleType.speed[1],
                color: particleType.color[Math.floor(Math.random() * particleType.color.length)],
                size: Math.random() * (particleType.size[1] - particleType.size[0]) + particleType.size[0],
                life: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                maxLife: Math.random() * (particleType.life[1] - particleType.life[0]) + particleType.life[0],
                shape: 'circle',
                bounce: true,
                glow: 0
            });
        }
    }

    /**
     * Create a single particle
     */
    createParticle(properties) {
        try {
            const particle = this.particlePool.get();

            if (particle) {
                // Set particle properties
                particle.x = properties.x || 0;
                particle.y = properties.y || 0;
                particle.vx = properties.vx || 0;
                particle.vy = properties.vy || 0;
                particle.color = properties.color || '#ffffff';
                particle.size = properties.size || 2;
                particle.life = properties.life || 60;
                particle.maxLife = properties.maxLife || 60;
                particle.shape = properties.shape || 'circle';
                particle.bounce = properties.bounce || false;
                particle.glow = properties.glow || 0;
                particle.rotation = properties.rotation || 0;
                particle.rotationSpeed = properties.rotationSpeed || 0;
                particle.active = true;
                particle.visible = true;

                this.particles.push(particle);
            }

            return particle;
        } catch (error) {
            console.error('Error creating particle:', error);
            return null;
        }
    }

    /**
     * Create particle emitter
     */
    createEmitter(position, type, options = {}) {
        const emitter = new ParticleEmitter(this, position, type, options);
        const id = `emitter_${Date.now()}_${Math.random()}`;
        this.emitters.set(id, emitter);
        return id;
    }

    /**
     * Remove particle emitter
     */
    removeEmitter(id) {
        this.emitters.delete(id);
    }

    /**
     * Clear all particles
     */
    clear() {
        try {
            // Release all particles back to pool
            this.particles.forEach(particle => {
                this.particlePool.release(particle);
            });
            this.particles = [];
            this.emitters.clear();
        } catch (error) {
            console.error('Error clearing particles:', error);
        }
    }

    /**
     * Set global alpha
     */
    setGlobalAlpha(alpha) {
        this.settings.globalAlpha = Math.max(0, Math.min(1, alpha));
    }

    /**
     * Set gravity
     */
    setGravity(gravity) {
        this.settings.gravity = gravity;
    }

    /**
     * Get particle count
     */
    getParticleCount() {
        return this.particles.length;
    }

    /**
     * Get emitter count
     */
    getEmitterCount() {
        return this.emitters.size;
    }

    /**
     * Get particle pool statistics
     */
    getPoolStats() {
        return this.particlePool.getStats();
    }

    /**
     * Get particle pool memory usage
     */
    getPoolMemoryUsage() {
        return this.particlePool.getMemoryUsage();
    }

    /**
     * Check if system is active
     */
    isActive() {
        return this.particles.length > 0 || this.emitters.size > 0;
    }
}

/**
 * Particle Emitter Class
 */
class ParticleEmitter {
    constructor(particleSystem, position, type, options = {}) {
        this.particleSystem = particleSystem;
        this.position = { ...position };
        this.type = type;
        this.options = options;

        this.particlesPerSecond = options.particlesPerSecond || 10;
        this.maxParticles = options.maxParticles || 100;
        this.lifetime = options.lifetime || 3000; // milliseconds
        this.startTime = Date.now();
        this.lastEmitTime = this.startTime;

        this.particlesCreated = 0;
        this.isActive = true;
    }

    /**
     * Update emitter
     */
    update(currentTime) {
        if (!this.isActive) return;

        const deltaTime = currentTime - this.lastEmitTime;

        if (deltaTime >= 1000 / this.particlesPerSecond) {
            this.emitParticles();
            this.lastEmitTime = currentTime;
        }

        // Check if emitter should die
        if (currentTime - this.startTime >= this.lifetime ||
            this.particlesCreated >= this.maxParticles) {
            this.isActive = false;
        }
    }

    /**
     * Emit particles
     */
    emitParticles() {
        const particleCount = Math.min(5, this.maxParticles - this.particlesCreated);

        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = (Math.random() * 0.5 + 0.5) * 10;

            this.particleSystem.createParticle({
                x: this.position.x,
                y: this.position.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: this.getParticleColor(),
                size: this.getParticleSize(),
                life: this.getParticleLife(),
                maxLife: this.getParticleLife(),
                shape: this.getParticleShape(),
                bounce: true,
                glow: this.getParticleGlow()
            });

            this.particlesCreated++;
        }
    }

    /**
     * Get particle color based on emitter type
     */
    getParticleColor() {
        const colors = {
            fire: ['#ff4500', '#ff6347', '#ffd700'],
            water: ['#0077be', '#00aaff', '#87ceeb'],
            magic: ['#9932cc', '#da70d6', '#ff69b4'],
            smoke: ['#696969', '#a9a9a9', '#d3d3d3']
        };

        const typeColors = colors[this.type] || ['#ffffff'];
        return typeColors[Math.floor(Math.random() * typeColors.length)];
    }

    /**
     * Get particle size
     */
    getParticleSize() {
        return Math.random() * 3 + 1;
    }

    /**
     * Get particle life
     */
    getParticleLife() {
        return Math.random() * 60 + 30;
    }

    /**
     * Get particle shape
     */
    getParticleShape() {
        const shapes = ['circle', 'square', 'triangle'];
        return shapes[Math.floor(Math.random() * shapes.length)];
    }

    /**
     * Get particle glow
     */
    getParticleGlow() {
        return Math.random() * 10;
    }

    /**
     * Render emitter
     */
    render(ctx) {
        // Optional: render emitter visual
    }

    /**
     * Check if emitter is dead
     */
    isDead() {
        return !this.isActive;
    }
}