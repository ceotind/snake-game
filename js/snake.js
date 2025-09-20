/**
 * Snake Game - Snake Class
 * Handles snake movement, growth, and collision detection
 */

export class Snake {
    constructor(canvasSize, gridSize) {
        this.canvasSize = canvasSize;
        this.gridSize = gridSize;
        this.segments = [];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.length = 3;
        this.headColor = '#2E7D32';
        this.bodyColor = '#4CAF50';
        this.animationProgress = 0;
        this.targetSegments = [];

        this.init();
    }

    /**
     * Initialize the snake
     */
    init() {
        // Start in the middle of the canvas
        const centerX = Math.floor(this.canvasSize / 2 / this.gridSize) * this.gridSize;
        const centerY = Math.floor(this.canvasSize / 2 / this.gridSize) * this.gridSize;

        // Create initial segments
        this.segments = [];
        for (let i = 0; i < this.length; i++) {
            this.segments.push({
                x: centerX - (i * this.gridSize),
                y: centerY
            });
        }
    }

    /**
     * Set the snake's direction
     */
    setDirection(newDirection) {
        // Prevent reversing into itself
        const opposites = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };

        if (opposites[newDirection] !== this.direction) {
            this.nextDirection = newDirection;
        }
    }

    /**
     * Move the snake
     */
    move() {
        // Update direction
        this.direction = this.nextDirection;

        // Calculate new head position
        const head = { ...this.segments[0] };
        const moveDistance = this.gridSize;

        switch (this.direction) {
            case 'up':
                head.y -= moveDistance;
                break;
            case 'down':
                head.y += moveDistance;
                break;
            case 'left':
                head.x -= moveDistance;
                break;
            case 'right':
                head.x += moveDistance;
                break;
        }

        // Add new head
        this.segments.unshift(head);

        // Remove tail if not growing
        if (this.segments.length > this.length) {
            this.segments.pop();
        }

        // Update target segments for smooth animation
        this.updateTargetSegments();
    }

    /**
     * Update target segments for smooth animation
     */
    updateTargetSegments() {
        this.targetSegments = this.segments.map(segment => ({ ...segment }));
    }

    /**
     * Make the snake grow
     */
    grow() {
        this.length++;
    }

    /**
     * Check collision with food
     */
    checkCollision(foodPosition) {
        const head = this.segments[0];
        return head.x === foodPosition.x && head.y === foodPosition.y;
    }

    /**
     * Check collision with walls
     */
    checkWallCollision() {
        const head = this.segments[0];
        const margin = 0; // No margin, hit the wall exactly

        return head.x < margin ||
               head.y < margin ||
               head.x >= this.canvasSize - margin ||
               head.y >= this.canvasSize - margin;
    }

    /**
     * Check collision with itself
     */
    checkSelfCollision() {
        const head = this.segments[0];

        // Check collision with body segments (skip head)
        for (let i = 1; i < this.segments.length; i++) {
            if (head.x === this.segments[i].x && head.y === this.segments[i].y) {
                return true;
            }
        }

        return false;
    }

    /**
     * Set snake skin colors
     */
    setSkin(headColor, bodyColor) {
        this.headColor = headColor;
        this.bodyColor = bodyColor;
    }

    /**
     * Render the snake
     */
    render(ctx) {
        ctx.save();

        // Render each segment
        this.segments.forEach((segment, index) => {
            if (index === 0) {
                // Head - use custom color
                ctx.fillStyle = this.headColor;
                ctx.shadowColor = this.headColor;
                ctx.shadowBlur = 10;
            } else {
                // Body segments - use custom color
                ctx.fillStyle = this.bodyColor;
                ctx.shadowColor = this.bodyColor;
                ctx.shadowBlur = 5;
            }

            // Draw segment with rounded corners
            this.drawRoundedRect(ctx, segment.x, segment.y, this.gridSize - 2, this.gridSize - 2, 3);

            // Add eyes to head
            if (index === 0) {
                this.drawEyes(ctx, segment);
            }
        });

        ctx.restore();
    }

    /**
     * Draw a rounded rectangle
     */
    drawRoundedRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
    }

    /**
     * Draw eyes on the snake head
     */
    drawEyes(ctx, head) {
        const eyeSize = 3;
        const eyeOffset = 4;

        // Eye positions based on direction
        let leftEye, rightEye;

        switch (this.direction) {
            case 'up':
                leftEye = { x: head.x + eyeOffset, y: head.y + eyeOffset };
                rightEye = { x: head.x + this.gridSize - eyeOffset - eyeSize, y: head.y + eyeOffset };
                break;
            case 'down':
                leftEye = { x: head.x + eyeOffset, y: head.y + this.gridSize - eyeOffset - eyeSize };
                rightEye = { x: head.x + this.gridSize - eyeOffset - eyeSize, y: head.y + this.gridSize - eyeOffset - eyeSize };
                break;
            case 'left':
                leftEye = { x: head.x + eyeOffset, y: head.y + eyeOffset };
                rightEye = { x: head.x + eyeOffset, y: head.y + this.gridSize - eyeOffset - eyeSize };
                break;
            case 'right':
                leftEye = { x: head.x + this.gridSize - eyeOffset - eyeSize, y: head.y + eyeOffset };
                rightEye = { x: head.x + this.gridSize - eyeOffset - eyeSize, y: head.y + this.gridSize - eyeOffset - eyeSize };
                break;
        }

        // Draw eyes
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(leftEye.x, leftEye.y, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(rightEye.x, rightEye.y, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        // Draw pupils
        ctx.fillStyle = '#000';

        ctx.beginPath();
        ctx.arc(leftEye.x, leftEye.y, eyeSize / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(rightEye.x, rightEye.y, eyeSize / 2, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * Get snake head position
     */
    getHead() {
        return this.segments[0];
    }

    /**
     * Get snake body positions (excluding head)
     */
    getBody() {
        return this.segments.slice(1);
    }

    /**
     * Get snake length
     */
    getLength() {
        return this.length;
    }

    /**
     * Get current direction
     */
    getDirection() {
        return this.direction;
    }

    /**
     * Reset the snake
     */
    reset() {
        this.init();
    }

    /**
     * Get all segments for collision detection
     */
    getSegments() {
        return [...this.segments];
    }
}