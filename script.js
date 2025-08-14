const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 100;
const BALL_SIZE = 16;
const PADDLE_SPEED = 6;
const AI_SPEED = 4;

// Initial positions
let leftPaddle = { x: 10, y: canvas.height/2 - PADDLE_HEIGHT/2 };
let rightPaddle = { x: canvas.width - PADDLE_WIDTH - 10, y: canvas.height/2 - PADDLE_HEIGHT/2 };
let ball = {
    x: canvas.width/2 - BALL_SIZE/2,
    y: canvas.height/2 - BALL_SIZE/2,
    vx: 5 * (Math.random() > 0.5 ? 1 : -1),
    vy: 3 * (Math.random() > 0.5 ? 1 : -1)
};

// Mouse control for left paddle
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    leftPaddle.y = mouseY - PADDLE_HEIGHT/2;

    // Clamp paddle to canvas
    if (leftPaddle.y < 0) leftPaddle.y = 0;
    if (leftPaddle.y > canvas.height - PADDLE_HEIGHT) leftPaddle.y = canvas.height - PADDLE_HEIGHT;
});

// Draw everything
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw paddles
    ctx.fillStyle = "#fff";
    ctx.fillRect(leftPaddle.x, leftPaddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillRect(rightPaddle.x, rightPaddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw ball
    ctx.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE);

    // Draw center line
    ctx.save();
    ctx.setLineDash([10, 15]);
    ctx.strokeStyle = "#888";
    ctx.beginPath();
    ctx.moveTo(canvas.width/2, 0);
    ctx.lineTo(canvas.width/2, canvas.height);
    ctx.stroke();
    ctx.restore();
}

// Collision detection
function collide(paddle, ball) {
    return (
        ball.x < paddle.x + PADDLE_WIDTH &&
        ball.x + BALL_SIZE > paddle.x &&
        ball.y < paddle.y + PADDLE_HEIGHT &&
        ball.y + BALL_SIZE > paddle.y
    );
}

// AI movement for right paddle
function moveAI() {
    // Move towards ball's Y position
    let target = ball.y + BALL_SIZE/2 - PADDLE_HEIGHT/2;
    if (rightPaddle.y < target) {
        rightPaddle.y += AI_SPEED;
        if (rightPaddle.y > target) rightPaddle.y = target;
    } else if (rightPaddle.y > target) {
        rightPaddle.y -= AI_SPEED;
        if (rightPaddle.y < target) rightPaddle.y = target;
    }

    // Clamp paddle
    if (rightPaddle.y < 0) rightPaddle.y = 0;
    if (rightPaddle.y > canvas.height - PADDLE_HEIGHT) rightPaddle.y = canvas.height - PADDLE_HEIGHT;
}

// Ball movement and logic
function update() {
    // Move ball
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Wall collision
    if (ball.y <= 0 || ball.y + BALL_SIZE >= canvas.height) {
        ball.vy *= -1;
        ball.y = Math.max(0, Math.min(canvas.height - BALL_SIZE, ball.y));
    }

    // Paddle collision
    if (collide(leftPaddle, ball)) {
        ball.vx = Math.abs(ball.vx);
        // Add some effect based on where it hit
        ball.vy += (ball.y + BALL_SIZE/2 - (leftPaddle.y + PADDLE_HEIGHT/2)) * 0.1;
        ball.x = leftPaddle.x + PADDLE_WIDTH;
    }
    if (collide(rightPaddle, ball)) {
        ball.vx = -Math.abs(ball.vx);
        ball.vy += (ball.y + BALL_SIZE/2 - (rightPaddle.y + PADDLE_HEIGHT/2)) * 0.1;
        ball.x = rightPaddle.x - BALL_SIZE;
    }

    // Score detection (reset ball)
    if (ball.x < 0 || ball.x + BALL_SIZE > canvas.width) {
        ball.x = canvas.width/2 - BALL_SIZE/2;
        ball.y = canvas.height/2 - BALL_SIZE/2;
        ball.vx = 5 * (Math.random() > 0.5 ? 1 : -1);
        ball.vy = 3 * (Math.random() > 0.5 ? 1 : -1);
    }
}

// Game loop
function loop() {
    moveAI();
    update();
    draw();
    requestAnimationFrame(loop);
}

// Start game loop
loop();