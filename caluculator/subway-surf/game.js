const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const overlay = document.querySelector("#overlay");
const startButton = document.querySelector("#start-button");
const scoreLabel = document.querySelector("#score");
const coinLabel = document.querySelector("#coin-count");
const overlayEyebrow = document.querySelector("#overlay-eyebrow");
const overlayTitle = document.querySelector("#overlay-title");
const overlayCopy = document.querySelector("#overlay-copy");

const game = {
  active: false,
  lane: 0,
  distance: 0,
  coins: 0,
  speed: 0.38,
  spawnTimer: 0,
  entities: [],
  lastTime: 0,
  roadOffset: 0,
};

const lanePositions = [-1, 0, 1];
const obstacleColors = ["#ed765e", "#d9a64e", "#796dd1"];
let width = 0;
let height = 0;
let pixelRatio = 1;

function resize() {
  const bounds = canvas.getBoundingClientRect();
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = bounds.width;
  height = bounds.height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  draw();
}

function drawBackground() {
  const sky = context.createLinearGradient(0, 0, 0, height * 0.58);
  sky.addColorStop(0, "#83c7c1");
  sky.addColorStop(1, "#e7d6a5");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#f4d184";
  context.beginPath();
  context.arc(width * 0.78, height * 0.17, width * 0.075, 0, Math.PI * 2);
  context.fill();

  const horizon = height * 0.37;
  context.fillStyle = "#5b9e91";
  context.beginPath();
  context.moveTo(0, horizon + height * 0.08);
  context.lineTo(width * 0.12, horizon - height * 0.03);
  context.lineTo(width * 0.23, horizon + height * 0.04);
  context.lineTo(width * 0.4, horizon - height * 0.08);
  context.lineTo(width * 0.56, horizon + height * 0.03);
  context.lineTo(width * 0.76, horizon - height * 0.05);
  context.lineTo(width, horizon + height * 0.06);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  drawTrees(horizon);
}

function drawTrees(horizon) {
  const spacing = width * 0.17;
  const offset = (game.roadOffset * height * 0.12) % spacing;
  for (let side = 0; side < 2; side += 1) {
    for (let i = -1; i < 7; i += 1) {
      const y = horizon + ((i * spacing + offset) % (height * 0.67));
      const depth = Math.max(0, Math.min(1, (y - horizon) / (height - horizon)));
      const x = side === 0 ? width * 0.07 : width * 0.93;
      const size = width * (0.025 + depth * 0.07);
      context.fillStyle = i % 2 ? "#38776c" : "#438476";
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
    }
  }
}

function roadPoint(lane, progress) {
  const perspective = Math.max(0, Math.min(1, progress));
  const roadWidth = width * (0.12 + perspective * 0.8);
  return {
    x: width / 2 + lane * roadWidth * 0.29,
    y: height * 0.39 + perspective * height * 0.66,
    scale: 0.22 + perspective * 0.9,
    roadWidth,
  };
}

function drawTrack() {
  const horizon = height * 0.38;
  context.fillStyle = "#5f6267";
  context.beginPath();
  context.moveTo(width / 2 - width * 0.055, horizon);
  context.lineTo(width / 2 + width * 0.055, horizon);
  context.lineTo(width * 0.96, height);
  context.lineTo(width * 0.04, height);
  context.closePath();
  context.fill();

  context.fillStyle = "#777b7e";
  context.beginPath();
  context.moveTo(width / 2 - width * 0.036, horizon);
  context.lineTo(width / 2 + width * 0.036, horizon);
  context.lineTo(width * 0.91, height);
  context.lineTo(width * 0.09, height);
  context.closePath();
  context.fill();

  for (let laneLine = -0.5; laneLine <= 0.5; laneLine += 1) {
    const topX = width / 2 + laneLine * width * 0.056;
    const bottomX = width / 2 + laneLine * width * 0.405;
    context.strokeStyle = "rgb(240 226 185 / 50%)";
    context.lineWidth = Math.max(1, width * 0.003);
    context.setLineDash([width * 0.018, width * 0.027]);
    context.lineDashOffset = -game.roadOffset * height * 0.35;
    context.beginPath();
    context.moveTo(topX, horizon);
    context.lineTo(bottomX, height);
    context.stroke();
  }
  context.setLineDash([]);

  const tieGap = height * 0.07;
  const tieOffset = (game.roadOffset * height * 0.35) % tieGap;
  for (let y = horizon + tieOffset; y < height; y += tieGap) {
    const p = (y - horizon) / (height - horizon);
    const half = width * (0.055 + p * 0.405);
    context.strokeStyle = "rgb(52 47 45 / 38%)";
    context.lineWidth = Math.max(1, width * (0.002 + p * 0.006));
    context.beginPath();
    context.moveTo(width / 2 - half, y);
    context.lineTo(width / 2 + half, y);
    context.stroke();
  }
}

function drawCoin(entity) {
  const point = roadPoint(entity.lane, entity.progress);
  const radius = width * 0.022 * point.scale;
  const bob = Math.sin(entity.phase) * radius * 0.25;
  context.fillStyle = "rgb(255 221 116 / 30%)";
  context.beginPath();
  context.arc(point.x, point.y - radius * 1.4 + bob, radius * 1.6, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#ffd166";
  context.beginPath();
  context.ellipse(point.x, point.y - radius * 1.4 + bob, radius * 0.78, radius, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#fff0b5";
  context.lineWidth = Math.max(1, radius * 0.16);
  context.stroke();
}

function drawObstacle(entity) {
  const point = roadPoint(entity.lane, entity.progress);
  const obstacleWidth = width * 0.13 * point.scale;
  const obstacleHeight = height * (entity.type === "barrier" ? 0.075 : 0.13) * point.scale;
  const x = point.x - obstacleWidth / 2;
  const y = point.y - obstacleHeight;
  const radius = Math.max(3, obstacleWidth * 0.1);

  context.fillStyle = "rgb(24 30 39 / 25%)";
  context.beginPath();
  context.ellipse(point.x, point.y, obstacleWidth * 0.67, obstacleHeight * 0.18, 0, 0, Math.PI * 2);
  context.fill();

  if (entity.type === "car") {
    const carHeight = obstacleHeight * 1.48;
    const carY = point.y - carHeight;
    const wheelWidth = obstacleWidth * 0.12;
    context.fillStyle = "#263748";
    context.fillRect(x - wheelWidth * 0.35, carY + carHeight * 0.25, wheelWidth, carHeight * 0.22);
    context.fillRect(x + obstacleWidth - wheelWidth * 0.65, carY + carHeight * 0.25, wheelWidth, carHeight * 0.22);
    context.fillRect(x - wheelWidth * 0.35, carY + carHeight * 0.68, wheelWidth, carHeight * 0.2);
    context.fillRect(x + obstacleWidth - wheelWidth * 0.65, carY + carHeight * 0.68, wheelWidth, carHeight * 0.2);
    context.fillStyle = obstacleColors[entity.color];
    context.beginPath();
    context.roundRect(x, carY, obstacleWidth, carHeight, radius);
    context.fill();
    context.fillStyle = "#b9d8d8";
    context.beginPath();
    context.roundRect(x + obstacleWidth * 0.2, carY + carHeight * 0.2, obstacleWidth * 0.6, carHeight * 0.24, radius * 0.55);
    context.fill();
    context.fillStyle = "#fff0b5";
    context.fillRect(x + obstacleWidth * 0.12, carY + carHeight * 0.84, obstacleWidth * 0.2, carHeight * 0.07);
    context.fillRect(x + obstacleWidth * 0.68, carY + carHeight * 0.84, obstacleWidth * 0.2, carHeight * 0.07);
    return;
  }

  context.fillStyle = obstacleColors[entity.color];
  context.beginPath();
  context.roundRect(x, y, obstacleWidth, obstacleHeight, radius);
  context.fill();
  context.fillStyle = "rgb(255 255 255 / 30%)";
  context.fillRect(x + obstacleWidth * 0.14, y + obstacleHeight * 0.12, obstacleWidth * 0.15, obstacleHeight * 0.7);

  if (entity.type === "barrier") {
    context.fillStyle = "#f7e6bd";
    context.fillRect(x - obstacleWidth * 0.08, y + obstacleHeight * 0.2, obstacleWidth * 1.16, obstacleHeight * 0.18);
  } else {
    context.fillStyle = "#303d4a";
    context.fillRect(x + obstacleWidth * 0.23, y + obstacleHeight * 0.25, obstacleWidth * 0.54, obstacleHeight * 0.38);
  }
}

function drawPlayer() {
  const point = roadPoint(game.lane, 0.82);
  const carWidth = width * 0.19;
  const carHeight = height * 0.12;
  const x = point.x;
  const y = point.y;

  context.fillStyle = "rgb(19 24 31 / 28%)";
  context.beginPath();
  context.ellipse(x, y, carWidth * 0.58, carHeight * 0.15, 0, 0, Math.PI * 2);
  context.fill();

  const top = y - carHeight * 0.9;
  const wheelWidth = carWidth * 0.14;
  const wheelHeight = carHeight * 0.3;
  context.fillStyle = "#202a36";
  context.beginPath();
  context.roundRect(x - carWidth * 0.51, y - carHeight * 0.7, wheelWidth, wheelHeight, wheelWidth * 0.35);
  context.roundRect(x + carWidth * 0.37, y - carHeight * 0.7, wheelWidth, wheelHeight, wheelWidth * 0.35);
  context.fill();

  context.fillStyle = "#d94e43";
  context.beginPath();
  context.moveTo(x - carWidth * 0.34, y - carHeight * 0.12);
  context.lineTo(x - carWidth * 0.43, y - carHeight * 0.53);
  context.quadraticCurveTo(x - carWidth * 0.42, top, x - carWidth * 0.24, top);
  context.lineTo(x + carWidth * 0.24, top);
  context.quadraticCurveTo(x + carWidth * 0.42, top, x + carWidth * 0.43, y - carHeight * 0.53);
  context.lineTo(x + carWidth * 0.34, y - carHeight * 0.12);
  context.quadraticCurveTo(x, y + carHeight * 0.04, x - carWidth * 0.34, y - carHeight * 0.12);
  context.closePath();
  context.fill();

  context.fillStyle = "#a9d8d8";
  context.beginPath();
  context.moveTo(x - carWidth * 0.23, y - carHeight * 0.59);
  context.quadraticCurveTo(x - carWidth * 0.2, y - carHeight * 0.72, x - carWidth * 0.1, y - carHeight * 0.74);
  context.lineTo(x + carWidth * 0.1, y - carHeight * 0.74);
  context.quadraticCurveTo(x + carWidth * 0.2, y - carHeight * 0.72, x + carWidth * 0.23, y - carHeight * 0.59);
  context.lineTo(x + carWidth * 0.28, y - carHeight * 0.34);
  context.lineTo(x - carWidth * 0.28, y - carHeight * 0.34);
  context.closePath();
  context.fill();

  context.fillStyle = "#ffb15e";
  context.beginPath();
  context.roundRect(x - carWidth * 0.34, y - carHeight * 0.28, carWidth * 0.17, carHeight * 0.12, 3);
  context.roundRect(x + carWidth * 0.17, y - carHeight * 0.28, carWidth * 0.17, carHeight * 0.12, 3);
  context.fill();

  context.fillStyle = "#f6e5d0";
  context.beginPath();
  context.roundRect(x - carWidth * 0.29, y - carHeight * 0.14, carWidth * 0.58, carHeight * 0.08, 3);
  context.fill();
}

function draw() {
  if (!width || !height) return;
  context.clearRect(0, 0, width, height);
  drawBackground();
  drawTrack();
  for (const entity of [...game.entities].sort((a, b) => a.progress - b.progress)) {
    if (entity.progress > 0 && entity.progress < 1.08) {
      if (entity.type === "coin") drawCoin(entity);
      else drawObstacle(entity);
    }
  }
  drawPlayer();
}

function spawnWave() {
  const lane = lanePositions[Math.floor(Math.random() * lanePositions.length)];
  const obstacleRoll = Math.random();
  const obstacleType = obstacleRoll < 0.34 ? "car" : obstacleRoll < 0.67 ? "barrier" : "block";
  game.entities.push({
    type: obstacleType,
    lane,
    progress: 0,
    color: Math.floor(Math.random() * obstacleColors.length),
  });

  const coinLane = lanePositions.filter((value) => value !== lane)[Math.floor(Math.random() * 2)];
  for (let i = 0; i < 4; i += 1) {
    game.entities.push({
      type: "coin",
      lane: coinLane,
      progress: -0.35 - i * 0.12,
      phase: Math.random() * Math.PI * 2,
    });
  }
}

function update(delta) {
  if (!game.active) return;
  const step = Math.min(delta, 0.04);
  game.distance += step * (22 + game.speed * 18);
  game.speed = Math.min(0.78, 0.38 + game.distance / 14000);
  game.roadOffset += step * game.speed;
  game.spawnTimer -= step;
  if (game.spawnTimer <= 0) {
    spawnWave();
    game.spawnTimer = Math.max(0.72, 1.35 - game.speed * 0.7) + Math.random() * 0.42;
  }
  for (const entity of game.entities) {
    entity.progress += step * game.speed;
    if (entity.type === "coin") entity.phase += step * 5;

    if (entity.lane === game.lane && entity.progress > 0.84 && entity.progress < 0.97) {
      if (entity.type === "coin" && !entity.collected) {
        entity.collected = true;
        game.coins += 1;
        coinLabel.textContent = game.coins;
      } else if (entity.type !== "coin" && !entity.passed) {
        endGame();
        return;
      }
    }
  }
  game.entities = game.entities.filter((entity) => entity.progress < 1.1 && !entity.collected);
  scoreLabel.textContent = Math.floor(game.distance).toLocaleString();
}

function frame(timestamp) {
  const delta = game.lastTime ? (timestamp - game.lastTime) / 1000 : 0;
  game.lastTime = timestamp;
  update(delta);
  draw();
  requestAnimationFrame(frame);
}

function startGame() {
  game.active = true;
  game.lane = 0;
  game.distance = 0;
  game.coins = 0;
  game.speed = 0.38;
  game.spawnTimer = 0.5;
  game.entities = [];
  game.lastTime = 0;
  scoreLabel.textContent = "0";
  coinLabel.textContent = "0";
  overlay.classList.add("is-hidden");
}

function endGame() {
  game.active = false;
  overlayEyebrow.textContent = "RUN COMPLETE";
  overlayTitle.textContent = `${Math.floor(game.distance).toLocaleString()} m`;
  overlayCopy.textContent = `You picked up ${game.coins} ${game.coins === 1 ? "coin" : "coins"}. Ready for another run?`;
  startButton.innerHTML = 'Run again <span aria-hidden="true">→</span>';
  overlay.classList.remove("is-hidden");
}

function move(action) {
  if (!game.active) return;
  if (action === "left") game.lane = Math.max(-1, game.lane - 1);
  if (action === "right") game.lane = Math.min(1, game.lane + 1);
}

startButton.addEventListener("click", startGame);
window.addEventListener("resize", resize);
document.addEventListener("keydown", (event) => {
  const keyActions = {
    ArrowLeft: "left",
    a: "left",
    ArrowRight: "right",
    d: "right",
  };
  const action = keyActions[event.key];
  if (action) {
    event.preventDefault();
    move(action);
  }
  if (!game.active && (event.key === "Enter" || event.key === " ")) startGame();
});

document.querySelectorAll("[data-move]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    move(button.dataset.move);
  });
});

let touchStart = null;
canvas.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

canvas.addEventListener("touchend", (event) => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.x;
  const dy = touch.clientY - touchStart.y;
  if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? "right" : "left");
  }
  touchStart = null;
}, { passive: true });

resize();
requestAnimationFrame(frame);
