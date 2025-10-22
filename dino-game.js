// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas dimensions
canvas.width = 800;
canvas.height = 200;

// Game variables
let gameSpeed = 6;
let gravity = 0.6;
let isGameOver = false;
let score = 0;
let highScore = localStorage.getItem('dinoHighScore') || 0;
let frameCount = 0;

// Update high score display
document.getElementById('highScore').textContent = highScore;

// Dino object
const dino = {
    x: 50,
    y: 150,
    width: 40,
    height: 50,
    dy: 0,
    jumpPower: -12,
    isJumping: false,
    color: '#535353',

    draw() {
        // Draw dino body
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Draw dino eye
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x + 25, this.y + 10, 8, 8);
        ctx.fillStyle = '#000000';
        ctx.fillRect(this.x + 28, this.y + 13, 3, 3);

        // Draw dino legs (animated)
        ctx.fillStyle = this.color;
        const legOffset = Math.floor(frameCount / 5) % 2 === 0 ? 0 : 5;
        ctx.fillRect(this.x + 10, this.y + this.height, 8, 10);
        ctx.fillRect(this.x + 25 + legOffset, this.y + this.height, 8, 10);

        // Draw dino tail
        ctx.fillRect(this.x - 10, this.y + 15, 15, 8);

        // Draw dino arm
        ctx.fillRect(this.x + 15, this.y + 25, 8, 15);
    },

    update() {
        // Apply gravity
        this.dy += gravity;
        this.y += this.dy;

        // Ground collision
        if (this.y >= 150) {
            this.y = 150;
            this.dy = 0;
            this.isJumping = false;
        }

        this.draw();
    },

    jump() {
        if (!this.isJumping && !isGameOver) {
            this.dy = this.jumpPower;
            this.isJumping = true;
        }
    }
};

// Obstacle class
class Obstacle {
    constructor() {
        this.width = 20 + Math.random() * 30;
        this.height = 40 + Math.random() * 30;
        this.x = canvas.width;
        this.y = canvas.height - this.height - 50;
        this.color = '#e74c3c';
        this.passed = false;
    }

    draw() {
        // Draw cactus
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Add cactus details
        if (this.width > 25) {
            ctx.fillRect(this.x + this.width/2 - 5, this.y + 10, 10, this.height/3);
        }
    }

    update() {
        this.x -= gameSpeed;
        this.draw();

        // Increment score when obstacle is passed
        if (!this.passed && this.x + this.width < dino.x) {
            score++;
            this.passed = true;
            document.getElementById('score').textContent = score;

            // Increase game speed gradually
            if (score % 10 === 0) {
                gameSpeed += 0.5;
            }
        }
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }

    collidesWith(dino) {
        return (
            dino.x < this.x + this.width &&
            dino.x + dino.width > this.x &&
            dino.y < this.y + this.height &&
            dino.y + dino.height > this.y
        );
    }
}

// Cloud class for background decoration
class Cloud {
    constructor() {
        this.x = canvas.width + Math.random() * 200;
        this.y = Math.random() * 100;
        this.width = 50 + Math.random() * 30;
        this.height = 20;
        this.speed = 1 + Math.random();
    }

    draw() {
        ctx.fillStyle = '#e0e0e0';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.height/2, 0, Math.PI * 2);
        ctx.arc(this.x + this.width/3, this.y - 5, this.height/2 + 3, 0, Math.PI * 2);
        ctx.arc(this.x + this.width/2, this.y, this.height/2 + 5, 0, Math.PI * 2);
        ctx.arc(this.x + this.width, this.y, this.height/2, 0, Math.PI * 2);
        ctx.fill();
    }

    update() {
        this.x -= this.speed;
        if (this.x + this.width < 0) {
            this.x = canvas.width + Math.random() * 200;
            this.y = Math.random() * 100;
        }
        this.draw();
    }
}

// Game arrays
let obstacles = [];
let clouds = [new Cloud(), new Cloud(), new Cloud()];
let obstacleTimer = 0;

// Draw ground
function drawGround() {
    ctx.strokeStyle = '#535353';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 50);
    ctx.lineTo(canvas.width, canvas.height - 50);
    ctx.stroke();

    // Draw ground pattern
    const groundPatternSpacing = 20;
    for (let i = 0; i < canvas.width; i += groundPatternSpacing) {
        const offset = (frameCount * gameSpeed) % groundPatternSpacing;
        ctx.fillStyle = '#535353';
        ctx.fillRect(i - offset, canvas.height - 48, 2, 2);
    }
}

// Game loop
function gameLoop() {
    if (isGameOver) return;

    frameCount++;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw clouds
    clouds.forEach(cloud => cloud.update());

    // Draw ground
    drawGround();

    // Update and draw dino
    dino.update();

    // Spawn obstacles
    obstacleTimer++;
    if (obstacleTimer > 100 - Math.min(score * 2, 50)) {
        obstacles.push(new Obstacle());
        obstacleTimer = 0;
    }

    // Update obstacles
    obstacles = obstacles.filter(obstacle => {
        obstacle.update();

        // Check collision
        if (obstacle.collidesWith(dino)) {
            endGame();
            return true;
        }

        return !obstacle.isOffScreen();
    });

    requestAnimationFrame(gameLoop);
}

// End game
function endGame() {
    isGameOver = true;

    // Update high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('dinoHighScore', highScore);
        document.getElementById('highScore').textContent = highScore;
    }

    // Show game over screen
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Restart game
function restartGame() {
    isGameOver = false;
    score = 0;
    gameSpeed = 6;
    frameCount = 0;
    obstacles = [];
    obstacleTimer = 0;

    // Reset dino
    dino.y = 150;
    dino.dy = 0;
    dino.isJumping = false;

    // Update score display
    document.getElementById('score').textContent = score;
    document.getElementById('gameOver').classList.add('hidden');

    // Start game loop
    gameLoop();
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (isGameOver) {
            restartGame();
        } else {
            dino.jump();
        }
    }
});

// Click/touch events
canvas.addEventListener('click', () => {
    if (!isGameOver) {
        dino.jump();
    }
});

document.getElementById('gameOver').addEventListener('click', () => {
    if (isGameOver) {
        restartGame();
    }
});

// Start the game
gameLoop();
