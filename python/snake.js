"use strict";

const canvas = document.getElementById("board");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const statusElement = document.getElementById("status");
const startButton = document.getElementById("start");
const pauseButton = document.getElementById("pause");
const cellSize = 24;
const cells = canvas.width / cellSize;

let snake = [];
let food = { x: 0, y: 0 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let timer = null;
let running = false;
let finished = false;

function draw() {
  context.fillStyle = "#071018";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "rgba(66, 245, 255, .07)";
  context.lineWidth = 1;

  for (let position = 0; position <= canvas.width; position += cellSize) {
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.stroke();
    context.beginPath();
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }

  context.fillStyle = "#ff6b68";
  context.beginPath();
  context.arc(
    food.x * cellSize + cellSize / 2,
    food.y * cellSize + cellSize / 2,
    cellSize * .34,
    0,
    Math.PI * 2
  );
  context.fill();

  snake.forEach((segment, index) => {
    context.fillStyle = index === 0 ? "#c7ff72" : "#55d98b";
    context.fillRect(
      segment.x * cellSize + 2,
      segment.y * cellSize + 2,
      cellSize - 4,
      cellSize - 4
    );
  });
}

function spawnFood() {
  const openCells = [];
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      if (!snake.some(segment => segment.x === x && segment.y === y)) {
        openCells.push({ x, y });
      }
    }
  }

  if (!openCells.length) return false;
  food = openCells[Math.floor(Math.random() * openCells.length)];
  return true;
}

function resetGame() {
  clearInterval(timer);
  timer = null;
  running = false;
  finished = false;
  score = 0;
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
  spawnFood();
  scoreElement.textContent = String(score);
  statusElement.textContent = "READY";
  startButton.disabled = false;
  pauseButton.disabled = true;
  draw();
}

function finishGame(message) {
  clearInterval(timer);
  timer = null;
  running = false;
  finished = true;
  statusElement.textContent = message;
  startButton.disabled = false;
  pauseButton.disabled = true;
}

function move() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };
  const eating = head.x === food.x && head.y === food.y;
  const body = eating ? snake : snake.slice(0, -1);
  const hitWall = head.x < 0 || head.y < 0 || head.x >= cells || head.y >= cells;
  const hitBody = body.some(segment => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitBody) {
    finishGame("GAME OVER");
    return;
  }

  snake.unshift(head);
  if (eating) {
    score++;
    scoreElement.textContent = String(score);
    if (!spawnFood()) {
      draw();
      finishGame("BOARD CLEARED");
      return;
    }
  } else {
    snake.pop();
  }

  draw();
}

function startGame() {
  if (running) return;
  if (finished) resetGame();
  running = true;
  statusElement.textContent = "PLAYING";
  startButton.disabled = true;
  pauseButton.disabled = false;
  timer = setInterval(move, 125);
}

function pauseGame() {
  if (!running) return;
  clearInterval(timer);
  timer = null;
  running = false;
  statusElement.textContent = "PAUSED";
  startButton.disabled = false;
  pauseButton.disabled = true;
}

function changeDirection(name) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const next = directions[name];
  if (!next || (next.x === -nextDirection.x && next.y === -nextDirection.y)) return;
  nextDirection = next;
}

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", pauseGame);
document.getElementById("restart").addEventListener("click", () => {
  resetGame();
  startGame();
});
document.querySelectorAll("[data-direction]").forEach(button => {
  button.addEventListener("click", () => changeDirection(button.dataset.direction));
});
document.addEventListener("keydown", event => {
  const keyDirections = {
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right"
  };
  const next = keyDirections[event.key];
  if (next && running) {
    event.preventDefault();
    changeDirection(next);
  } else if (event.code === "Space" && running) {
    event.preventDefault();
    pauseGame();
  }
});

resetGame();
