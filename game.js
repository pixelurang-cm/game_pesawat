// --- LOAD GAMBAR & SUARA ---
const backgroundImg = new Image();
backgroundImg.src = "background.png";

const planeImg = new Image();
planeImg.src = "plane.png";

const cloudImg = new Image();
cloudImg.src = "cloud.png";

const explosionImg = new Image();
explosionImg.src = "explosion.png";

const crashSound = new Audio("boom.wav");

// --- CANVAS ---
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// --- BUTTONS ---
const playBtn = document.getElementById("playBtn");
const restartBtn = document.getElementById("restartBtn");

// --- STATE ---
let playing = false;
let score = 0;
let spawnTimer = 0;

// --- PLAYER ---
let player = { x: 180, y: 500, width: 60, height: 60, speed: 5, hp: 3 };

// --- EXPLOSION ---
let explosion = { x: 0, y: 0, show: false, timer: 0 };

// --- CLOUDS ---
let clouds = [];
let cloudSpeed = 3;

// --- BACKGROUND SCROLL ---
let bgY = 0;
let bgSpeed = 1.5;

// --- RESET GAME ---
function resetGame() {
    player.x = 180;
    player.y = 500;
    player.hp = 3;

    clouds = [];
    score = 0;
    spawnTimer = 0;

    explosion.show = false;
    explosion.timer = 0;
    bgY = 0;
}

// --- SPAWN CLOUD ---
function spawnCloud() {
    clouds.push({
        x: Math.random() * (canvas.width - 80),
        y: -60,
        width: 80,
        height: 60
    });
}

// --- KEYBOARD ---
let leftPressed = false;
let rightPressed = false;

document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") leftPressed = true;
    if (e.key === "ArrowRight") rightPressed = true;
});

document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") leftPressed = false;
    if (e.key === "ArrowRight") rightPressed = false;
});

function updatePlayer() {
    if (leftPressed) player.x -= player.speed;
    if (rightPressed) player.x += player.speed;
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
}

// --- COLLISION DETECTION ---
function isColliding(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

// --- GAME LOOP ---
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background scrolling
    bgY += bgSpeed;
    if (bgY >= canvas.height) bgY = 0;
    ctx.drawImage(backgroundImg, 0, bgY, canvas.width, canvas.height);
    ctx.drawImage(backgroundImg, 0, bgY - canvas.height, canvas.width, canvas.height);

    // Gambar player
    ctx.drawImage(planeImg, player.x, player.y, player.width, player.height);

    // Gambar awan
    for (let c of clouds) {
        ctx.drawImage(cloudImg, c.x, c.y, c.width, c.height);
    }

    // Gambar ledakan
    if (explosion.show && explosion.timer > 0) {
        ctx.drawImage(explosionImg, explosion.x, explosion.y, 80, 80);
        explosion.timer--;
        if (explosion.timer <= 0) explosion.show = false;
    }

    if (playing) {
        updatePlayer();

        // Spawn cloud tiap 40 frame
        spawnTimer++;
        if (spawnTimer > 40) {
            spawnCloud();
            spawnTimer = 0;
        }

        // Move clouds & check collision
        for (let c of clouds) {
            c.y += cloudSpeed;

            if (isColliding(player, c) && !explosion.show) {
                crashSound.currentTime = 0;
                crashSound.play();

                explosion.x = player.x - 10;
                explosion.y = player.y - 10;
                explosion.show = true;
                explosion.timer = 35;

                // Kurangi HP
                player.hp -= 1;

                // Jika HP habis, game over
                if (player.hp <= 0) {
                    playing = false;
                    setTimeout(() => {
                        restartBtn.style.display = "block";
                    }, 900);
                }
            }

            // Reset cloud & tambah skor
            if (c.y > canvas.height) {
                c.y = -c.height;
                c.x = Math.random() * (canvas.width - c.width);
                score++;
            }
        }
    }

    // Tampilkan score & HP
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Skor: " + score, 10, 30);
    ctx.fillText("HP: " + player.hp, 10, 55);

    requestAnimationFrame(gameLoop);
}

gameLoop();

// --- BUTTON EVENTS ---
playBtn.onclick = () => {
    resetGame();
    playBtn.style.display = "none";
    playing = true;
};

restartBtn.onclick = () => {
    resetGame();
    restartBtn.style.display = "none";
    playing = true;
};
