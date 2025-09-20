/**
 * Snake Game - Food Class
 * Handles food generation, positioning, and rendering
 */

export class Food {
    constructor(canvasSize, gridSize, snake) {
        this.canvasSize = canvasSize;
        this.gridSize = gridSize;
        this.snake = snake;
        this.position = { x: 0, y: 0 };
        this.type = 'normal'; // 'normal' or 'special'
        this.specialFoodTimer = null;
        this.pulseAnimation = 0;

        this.generate();
    }

    /**
     * Generate new food position
     */
    generate() {
        const gridWidth = this.canvasSize / this.gridSize;
        const gridHeight = this.canvasSize / this.gridSize;

        let newPosition;
        let attempts = 0;
        const maxAttempts = gridWidth * gridHeight;

        // Try to find a position that's not occupied by the snake
        do {
            newPosition = {
                x: Math.floor(Math.random() * gridWidth) * this.gridSize,
                y: Math.floor(Math.random() * gridHeight) * this.gridSize
            };
            attempts++;
        } while (this.isPositionOccupied(newPosition) && attempts < maxAttempts);

        if (attempts >= maxAttempts) {
            console.warn('Could not find empty position for food');
        }

        this.position = newPosition;

        // Randomly decide food type based on weighted chances
        const rand = Math.random();
        if (rand < 0.05) {
            this.type = 'speed_boost';
        } else if (rand < 0.15) {
            this.type = 'bonus_points';
        } else if (rand < 0.25) {
            this.type = 'slow_motion';
        } else {
            this.type = 'normal';
        }

        // Set timer for special food to disappear
        if (this.type === 'special') {
            this.startSpecialFoodTimer();
        }

        // Reset pulse animation
        this.pulseAnimation = 0;
    }

    /**
     * Check if position is occupied by snake
     */
    isPositionOccupied(position) {
        return this.snake.getSegments().some(segment =>
            segment.x === position.x && segment.y === position.y
        );
    }

    /**
     * Start timer for special food
     */
    startSpecialFoodTimer() {
        if (this.specialFoodTimer) {
            clearTimeout(this.specialFoodTimer);
        }

        this.specialFoodTimer = setTimeout(() => {
            if (this.type === 'special') {
                this.type = 'normal';
                this.generate(); // Generate new food
            }
        }, 8000); // 8 seconds
    }

    /**
     * Render the food
     */
    render(ctx) {
        ctx.save();

        const centerX = this.position.x + this.gridSize / 2;
        const centerY = this.position.y + this.gridSize / 2;

        switch (this.type) {
            case 'bonus_points':
                this.renderBonusPointsFood(ctx, centerX, centerY);
                break;
            case 'speed_boost':
                this.renderSpeedBoostFood(ctx, centerX, centerY);
                break;
            case 'slow_motion':
                this.renderSlowMotionFood(ctx, centerX, centerY);
                break;
            default:
                this.renderNormalFood(ctx, centerX, centerY);
        }

        ctx.restore();
    }

    /**
     * Render normal food
     */
    renderNormalFood(ctx, centerX, centerY) {
        ctx.shadowColor = '#f44336';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#f44336';

        // Main food circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.gridSize / 2 - 2, 0, Math.PI * 2);
        ctx.fill();

        // Highlight
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ff6659';
        ctx.beginPath();
        ctx.arc(centerX - 2, centerY - 2, this.gridSize / 6, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * Render bonus points food
     */
    renderBonusPointsFood(ctx, centerX, centerY) {
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#FFD700';

        // Outer glow
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.gridSize / 2 + 5, 0, Math.PI * 2);
        ctx.fill();

        // Inner food
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.gridSize / 2 - 2, 0, Math.PI * 2);
        ctx.fill();

        // Special symbol
        ctx.fillStyle = '#FFD700';
        ctx.font = `${this.gridSize / 2}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', centerX, centerY);

        // Pulsing effect
        this.pulseAnimation += 0.1;
        const pulse = Math.sin(this.pulseAnimation) * 0.2 + 1;
        ctx.scale(pulse, pulse);
    }

    /**
     * Render speed boost food
     */
    renderSpeedBoostFood(ctx, centerX, centerY) {
        ctx.shadowColor = '#4CAF50';
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#4CAF50';

        // Outer glow
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.gridSize / 2 + 5, 0, Math.PI * 2);
        ctx.fill();

        // Inner food
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#66BB6A';
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.gridSize / 2 - 2, 0, Math.PI * 2);
        ctx.fill();

        // Lightning symbol
        ctx.fillStyle = '#4CAF50';
        ctx.font = `${this.gridSize / 2}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', centerX, centerY);

        // Pulsing effect
        this.pulseAnimation += 0.15;
        const pulse = Math.sin(this.pulseAnimation) * 0.3 + 1;
        ctx.scale(pulse, pulse);
    }

    /**
     * Render slow motion food
     */
    renderSlowMotionFood(ctx, centerX, centerY) {
        ctx.shadowColor = '#9C27B0';
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#9C27B0';

        // Outer glow
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.gridSize / 2 + 5, 0, Math.PI * 2);
        ctx.fill();

        // Inner food
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#BA68C8';
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.gridSize / 2 - 2, 0, Math.PI * 2);
        ctx.fill();

        // Clock symbol
        ctx.fillStyle = '#9C27B0';
        ctx.font = `${this.gridSize / 2}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⏰', centerX, centerY);

        // Slow pulsing effect
        this.pulseAnimation += 0.05;
        const pulse = Math.sin(this.pulseAnimation) * 0.1 + 1;
        ctx.scale(pulse, pulse);
    }

    /**
     * Get food position
     */
    getPosition() {
        return { ...this.position };
    }

    /**
     * Get food type
     */
    getType() {
        return this.type;
    }

    /**
     * Check if food is special
     */
    isSpecial() {
        return this.type !== 'normal';
    }

    /**
     * Get food effect type
     */
    getEffect() {
        switch (this.type) {
            case 'speed_boost':
                return 'speed';
            case 'slow_motion':
                return 'slow';
            case 'bonus_points':
                return 'points';
            default:
                return null;
        }
    }

    /**
     * Get points for eating this food
     */
    getPoints() {
        switch (this.type) {
            case 'bonus_points':
                return 50;
            case 'speed_boost':
                return 25;
            case 'slow_motion':
                return 15;
            default:
                return 10;
        }
    }

    /**
     * Reset the food
     */
    reset() {
        if (this.specialFoodTimer) {
            clearTimeout(this.specialFoodTimer);
            this.specialFoodTimer = null;
        }
        this.type = 'normal';
        this.generate();
    }

    /**
     * Update food animation
     */
    update() {
        if (this.type === 'special') {
            this.pulseAnimation += 0.1;
        }
    }

    /**
     * Create particle effect when food is eaten
     */
    createEatEffect(ctx) {
        const particleCount = 8;
        const particles = [];

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: this.position.x + this.gridSize / 2,
                y: this.position.y + this.gridSize / 2,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 30,
                maxLife: 30,
                color: this.type === 'special' ? '#FFD700' : '#f44336'
            });
        }

        // Animate particles
        const animate = () => {
            ctx.save();
            particles.forEach((particle, index) => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vy += 0.5; // gravity
                particle.life--;

                if (particle.life > 0) {
                    ctx.globalAlpha = particle.life / particle.maxLife;
                    ctx.fillStyle = particle.color;
                    ctx.beginPath();
                    ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
            ctx.restore();

            if (particles.some(p => p.life > 0)) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }
}