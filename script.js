const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const message = document.getElementById("message");
const difficultySelect = document.getElementById("difficulty");
const modeSelect = document.getElementById("mode");
const hitSound = new Audio("https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg");
const scoreSound = new Audio("https://actions.google.com/sounds/v1/cartoon/pop.ogg");

const paddleWidth = 10;
const paddleHeight = 80;
const winScore = 5;

let running = false;

let leftPaddle = { x: 10, y: 160 };
let rightPaddle = { x: 780, y: 160 };

let ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  r: 7,
  dx: 4,
  dy: 4
};

let leftScore = 0;
let rightScore = 0;

canvas.addEventListener("mousemove", e => {
  const rect = canvas.getBoundingClientRect();
  leftPaddle.y = e.clientY - rect.top - paddleHeight / 2;
});

document.addEventListener("keydown", e => {
  if (e.key === "ArrowUp") rightPaddle.y -= 20;
  if (e.key === "ArrowDown") rightPaddle.y += 20;
  if (e.key === "w") leftPaddle.y -= 20;
  if (e.key === "s") leftPaddle.y += 20;
});

function drawRect(x, y, w, h) {
  ctx.fillStyle = "white";
  ctx.fillRect(x, y, w, h);
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill();
}

function drawScore() {
  ctx.font = "20px Arial";
  ctx.fillText(leftScore, 350, 30);
  ctx.fillText(rightScore, 440, 30);
}

function computerMove() {
  let difficulty = difficultySelect.value;
  let speed = difficulty === "easy" ? 0.04 : difficulty === "hard" ? 0.12 : 0.08;
  rightPaddle.y += (ball.y - (rightPaddle.y + paddleHeight / 2)) * speed;
}

function paddleCollision(p) {
  return (
    ball.x - ball.r < p.x + paddleWidth &&
    ball.x + ball.r > p.x &&
    ball.y > p.y &&
    ball.y < p.y + paddleHeight
  );
}

function update() {
  if (!running) return;

  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.y < 0 || ball.y > canvas.height) ball.dy *= -1;

  if (paddleCollision(leftPaddle) || paddleCollision(rightPaddle)) {
    ball.dx *= -1;
    hitSound.play();
  }

  if (ball.x < 0) {
    rightScore++;
    scoreSound.play();
    resetBall();
  }

  if (ball.x > canvas.width) {
    leftScore++;
    scoreSound.play();
    resetBall();
  }

  if (leftScore === winScore || rightScore === winScore) {
    running = false;
    message.textContent =
      leftScore === winScore ? "🎉 LEFT PLAYER WINS!" : "🎉 RIGHT PLAYER WINS!";
  }

  if (modeSelect.value === "ai") computerMove();
}

function resetBall() {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.dx *= -1;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRect(leftPaddle.x, leftPaddle.y, paddleWidth, paddleHeight);
  drawRect(rightPaddle.x, rightPaddle.y, paddleWidth, paddleHeight);
  drawBall();
  drawScore();
}

function startGame() {
  running = true;
  message.textContent = "";
}

function pauseGame() {
  running = false;
}

function resetGame() {
  leftScore = rightScore = 0;
  leftPaddle.y = rightPaddle.y = 160;
  resetBall();
  message.textContent = "";
  running = false;
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();