
const canvas = document.getElementById("chase-canvas");
const ctx = canvas.getContext("2d");

const arinaImage = new Image();
const timurImage = new Image();

arinaImage.src = "photos/arisha.JPG";
timurImage.src = "photos/timur.JPG";

const overlay = document.getElementById("chase-overlay");
const startButton = document.getElementById("chase-start");
const modalEmoji = document.getElementById("chase-modal-emoji");
const modalTitle = document.getElementById("chase-modal-title");
const modalText = document.getElementById("chase-modal-text");
const timeDisplay = document.getElementById("chase-time");
const statusDisplay = document.getElementById("chase-status");

const GAME_DURATION = 30;
const PLAYER_RADIUS = 34;
const BOT_RADIUS = 30;
const PLAYER_SPEED = 3.4;
const BOT_SPEED = 6.05;

const arinaDialogues = [
    "Ням-ням, хочу кушать!",
    "Как же я проголодалась!",
    "Иди сюда, Тимур!!!",
    "ОМ НОМ-НОМ!",
    "Атятя! ЛЯЛЯЛЯ!"
];

const timurDialogues = [
    "Помогите!",
    "Меня хотят скушать!"
];

let currentDialogue = null;
let arinaDialogueQueue = [];
let timurDialogueQueue = [];
let nextArinaDialogue = 0;
let nextTimurDialogue = 0;
let lastDialogueSpeaker = "";
let lastArinaPhrase = "";
let lastTimurPhrase = "";
let dialogueUntil = 0;

let width = 0;
let height = 0;
let pixelRatio = 1;
let animationId = null;
let gameRunning = false;
let gameStartedAt = 0;
let remainingTime = GAME_DURATION;
let lastFrame = 0;
let player = { x: 100, y: 100, targetX: 100, targetY: 100 };
let bot = { x: 400, y: 300, vx: 1, vy: 1 };
let particles = [];
let stars = [];
let pointerActive = false;
let lastBotDirectionChange = 0;

function shuffleDialogues(phrases, previousPhrase) {
    const shuffled = [...phrases];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    if (shuffled.length > 1 && shuffled[0] === previousPhrase) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }

    return shuffled;
}

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (!gameRunning) {
        player.x = width * 0.25;
        player.y = height * 0.55;
        player.targetX = player.x;
        player.targetY = player.y;
        bot.x = width * 0.72;
        bot.y = height * 0.42;
    }

    createStars();
    draw();
}

function createStars() {
    stars = Array.from({ length: 55 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2.2 + 0.5,
        alpha: Math.random() * 0.45 + 0.15,
        phase: Math.random() * Math.PI * 2
    }));
}

function drawBackground(time = 0) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#f4edff");
    gradient.addColorStop(0.55, "#e8e4fb");
    gradient.addColorStop(1, "#fbeafa");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    for (const star of stars) {
        const pulse = 0.7 + Math.sin(time * 0.0015 + star.phase) * 0.3;
        ctx.globalAlpha = star.alpha * pulse;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    const decorations = [
        { x: width * 0.12, y: height * 0.18, size: 13 },
        { x: width * 0.88, y: height * 0.2, size: 17 },
        { x: width * 0.16, y: height * 0.82, size: 16 },
        { x: width * 0.83, y: height * 0.8, size: 12 }
    ];

    decorations.forEach(item => {
        drawHeart(item.x, item.y, item.size, "rgba(220, 166, 218, 0.25)");
    });
}

function drawHeart(x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 18, size / 18);
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-20, -7, -10, -20, 0, -9);
    ctx.bezierCurveTo(10, -20, 20, -7, 0, 7);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
}

function drawCharacter(character, image, radius, label, isPlayer) {
    ctx.save();

    ctx.shadowColor = isPlayer ? "rgba(225, 126, 190, 0.65)" : "rgba(143, 117, 203, 0.6)";
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(character.x, character.y, radius + 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(character.x, character.y, radius, 0, Math.PI * 2);
    ctx.clip();

    if (image.complete && image.naturalWidth > 0) {
        const imageRatio = image.naturalWidth / image.naturalHeight;
        let drawWidth;
        let drawHeight;

        if (imageRatio > 1) {
            drawHeight = radius * 2;
            drawWidth = drawHeight * imageRatio;
        } else {
            drawWidth = radius * 2;
            drawHeight = drawWidth / imageRatio;
        }

        ctx.drawImage(
            image,
            character.x - drawWidth / 2,
            character.y - drawHeight / 2,
            drawWidth,
            drawHeight
        );
    } else {
        ctx.fillStyle = isPlayer ? "#e9a9d4" : "#a995d4";
        ctx.fillRect(character.x - radius, character.y - radius, radius * 2, radius * 2);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 20px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isPlayer ? "А" : "Т", character.x, character.y);
    }

    ctx.restore();

    ctx.beginPath();
    ctx.arc(character.x, character.y, radius + 2, 0, Math.PI * 2);
    ctx.strokeStyle = isPlayer ? "#f3a9d5" : "#bba5e5";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.shadowColor = "rgba(94, 66, 124, 0.2)";
    ctx.shadowBlur = 8;
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 12px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    const labelWidth = ctx.measureText(label).width + 18;
    const labelY = character.y + radius + 9;

    ctx.beginPath();
    ctx.roundRect(character.x - labelWidth / 2, labelY, labelWidth, 23, 11);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#765b91";
    ctx.fillText(label, character.x, labelY + 5);

    ctx.restore();
}

function updateDialogue(time) {
    if (currentDialogue && time < dialogueUntil) {
        return;
    }

    currentDialogue = null;

    const arinaReady = time >= nextArinaDialogue;
    const timurReady = time >= nextTimurDialogue;

    if (!arinaReady && !timurReady) {
        return;
    }

    let speaker;

    if (arinaReady && timurReady) {
        speaker = lastDialogueSpeaker === "arina" ? "timur" : "arina";
    } else {
        speaker = arinaReady ? "arina" : "timur";
    }

    let phrase;

    if (speaker === "arina") {
        if (arinaDialogueQueue.length === 0) {
            arinaDialogueQueue = shuffleDialogues(
                arinaDialogues,
                lastArinaPhrase
            );
        }

        phrase = arinaDialogueQueue.shift();
        lastArinaPhrase = phrase;
        nextArinaDialogue = time + 6000;
    } else {
        if (timurDialogueQueue.length === 0) {
            timurDialogueQueue = shuffleDialogues(
                timurDialogues,
                lastTimurPhrase
            );
        }

        phrase = timurDialogueQueue.shift();
        lastTimurPhrase = phrase;
        nextTimurDialogue = time + 10000;
    }

    currentDialogue = {
        speaker,
        text: phrase
    };

    lastDialogueSpeaker = speaker;
    dialogueUntil = time + 1900;
}

function drawDialogue() {
    if (!currentDialogue) return;

    const character = currentDialogue.speaker === "arina"
        ? player
        : bot;

    const text = currentDialogue.text;

    ctx.save();

    ctx.font = "bold 15px Arial";

    const paddingX = 13;
    const paddingY = 10;
    const bubbleWidth = Math.min(
        Math.max(ctx.measureText(text).width + paddingX * 2, 100),
        230
    );

    const bubbleHeight = 40;

    const x = clamp(
        character.x - bubbleWidth / 2,
        5,
        width - bubbleWidth - 5
    );

    const y = Math.max(8, character.y - BOT_RADIUS - 57);

    ctx.shadowColor = "rgba(75, 45, 110, 0.2)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = currentDialogue.speaker === "arina"
        ? "#fff0fa"
        : "#edf4ff";

    ctx.beginPath();
    ctx.roundRect(x, y, bubbleWidth, bubbleHeight, 13);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = currentDialogue.speaker === "arina"
        ? "#e9b5d5"
        : "#b9d1f4";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = currentDialogue.speaker === "arina"
        ? "#9b477b"
        : "#426a9e";

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + bubbleWidth / 2, y + bubbleHeight / 2);

    ctx.fillStyle = currentDialogue.speaker === "arina"
        ? "#fff0fa"
        : "#edf4ff";

    ctx.beginPath();
    ctx.moveTo(character.x - 6, y + bubbleHeight - 1);
    ctx.lineTo(character.x, y + bubbleHeight + 9);
    ctx.lineTo(character.x + 6, y + bubbleHeight - 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawParticles() {
    particles.forEach(particle => {
        ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
        ctx.fillStyle = particle.color;
        ctx.font = `${particle.size}px Arial`;
        ctx.textAlign = "center";
        ctx.fillText(particle.symbol, particle.x, particle.y);
    });

    ctx.globalAlpha = 1;
}

function createParticles(x, y, amount = 12) {
    for (let i = 0; i < amount; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5 - 1,
            life: 1,
            maxLife: 1,
            size: Math.random() * 15 + 12,
            symbol: Math.random() > 0.35 ? "♥" : "✦",
            color: Math.random() > 0.5 ? "#ee9acb" : "#b69be9"
        });
    }
}

function updateParticles(delta) {
    particles = particles.filter(particle => particle.life > 0);

    particles.forEach(particle => {
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.vy += 0.035 * delta;
        particle.life -= 0.018 * delta;
    });
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function updatePlayer(delta) {
    const dx = player.targetX - player.x;
    const dy = player.targetY - player.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 1) {
        const step = Math.min(distance, PLAYER_SPEED * delta);
        player.x += (dx / distance) * step;
        player.y += (dy / distance) * step;
    }

    player.x = clamp(player.x, PLAYER_RADIUS + 5, width - PLAYER_RADIUS - 5);
    player.y = clamp(player.y, PLAYER_RADIUS + 5, height - PLAYER_RADIUS - 5);
}

function updateBot(delta, time) {
    const dx = bot.x - player.x;
    const dy = bot.y - player.y;
    const distance = Math.max(1, Math.hypot(dx, dy));

    const awayX = dx / distance;
    const awayY = dy / distance;

    const margin = 190;
    const maxAvoidance = 2.8;

    let edgeX = 0;
    let edgeY = 0;

    if (bot.x < margin) {
        edgeX = Math.pow((margin - bot.x) / margin, 1.5) * maxAvoidance;
    } else if (bot.x > width - margin) {
        edgeX = -Math.pow((bot.x - (width - margin)) / margin, 1.5) * maxAvoidance;
    }

    if (bot.y < margin) {
        edgeY = Math.pow((margin - bot.y) / margin, 1.5) * maxAvoidance;
    } else if (bot.y > height - margin) {
        edgeY = -Math.pow((bot.y - (height - margin)) / margin, 1.5) * maxAvoidance;
    }

    let directionX = awayX + edgeX;
    let directionY = awayY + edgeY;

    const length = Math.max(0.001, Math.hypot(directionX, directionY));

    directionX /= length;
    directionY /= length;

    const targetSpeed = distance < 280 ? BOT_SPEED * 1.2 : BOT_SPEED;

    const response = 1 - Math.exp(-5 * delta / 60);

    bot.vx += (directionX * targetSpeed - bot.vx) * response;
    bot.vy += (directionY * targetSpeed - bot.vy) * response;

    const speed = Math.hypot(bot.vx, bot.vy);

    if (speed > targetSpeed) {
        bot.vx = bot.vx / speed * targetSpeed;
        bot.vy = bot.vy / speed * targetSpeed;
    }

    bot.x += bot.vx * delta;
    bot.y += bot.vy * delta;

    const safeMargin = BOT_RADIUS + 12;

    if (bot.x < safeMargin) {
        bot.x = safeMargin;
        bot.vx = Math.max(Math.abs(bot.vx), BOT_SPEED * 0.75);
    } else if (bot.x > width - safeMargin) {
        bot.x = width - safeMargin;
        bot.vx = -Math.max(Math.abs(bot.vx), BOT_SPEED * 0.75);
    }

    if (bot.y < safeMargin) {
        bot.y = safeMargin;
        bot.vy = Math.max(Math.abs(bot.vy), BOT_SPEED * 0.75);
    } else if (bot.y > height - safeMargin) {
        bot.y = height - safeMargin;
        bot.vy = -Math.max(Math.abs(bot.vy), BOT_SPEED * 0.75);
    }
}

function draw(time = 0) {
    if (!width || !height) return;

    drawBackground(time);
    drawParticles();
    drawCharacter(bot, timurImage, BOT_RADIUS, "Тимур", false);
    drawCharacter(player, arinaImage, PLAYER_RADIUS, "Арина", true);
    drawDialogue();
}

function updateTimer(time) {
    const elapsed = (time - gameStartedAt) / 1000;
    remainingTime = Math.max(0, GAME_DURATION - elapsed);
    timeDisplay.textContent = Math.ceil(remainingTime);
}

function finishGame(caught) {
    gameRunning = false;
    currentDialogue = null;
    cancelAnimationFrame(animationId);
    statusDisplay.textContent = caught ? "Поймала!" : "Спасся!";
    overlay.classList.remove("is-hidden");

    if (caught) {
        createParticles(bot.x, bot.y, 35);
        draw();
        modalEmoji.textContent = "😋";
        modalTitle.textContent = "Ням-ням! Поймала любимого!";
        modalText.textContent = "Тимур, от Арины не убежишь! Она всё равно тебя найдёт и съест! Любовь победила! 💕";
        startButton.textContent = "Поймать ещё раз ❤️";
    } else {
        modalEmoji.textContent = "🏃‍♂️💨";
        modalTitle.textContent = "Тимур спасся!";
        modalText.textContent = "Неужели ему удалось убежать? Арина, кажется, пора начинать новую погоню! 😈";
        startButton.textContent = "Попробовать ещё раз";
    }
}

function gameLoop(time) {
    if (!gameRunning) return;

    const delta = Math.min((time - lastFrame) / 16.67 || 1, 2);
    lastFrame = time;

    updatePlayer(delta);
    updateBot(delta, time);
    updateDialogue(time);
    updateParticles(delta);
    updateTimer(time);
    draw(time);

    const distance = Math.hypot(player.x - bot.x, player.y - bot.y);

    if (distance < PLAYER_RADIUS + BOT_RADIUS - 7) {
        finishGame(true);
        return;
    }

    if (remainingTime <= 0) {
        finishGame(false);
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
    cancelAnimationFrame(animationId);

    gameRunning = true;
    remainingTime = GAME_DURATION;
    particles = [];
    pointerActive = false;

    player.x = width * 0.2;
    player.y = height * 0.5;
    player.targetX = player.x;
    player.targetY = player.y;

    bot.x = width * 0.76;
    bot.y = height * 0.5;
    bot.vx = -1;
    bot.vy = Math.random() > 0.5 ? 1 : -1;

    gameStartedAt = performance.now();
    lastFrame = gameStartedAt;
    lastBotDirectionChange = gameStartedAt;

    currentDialogue = null;
    arinaDialogueQueue = shuffleDialogues(arinaDialogues, "");
    timurDialogueQueue = shuffleDialogues(timurDialogues, "");
    nextArinaDialogue = gameStartedAt + 1000;
    nextTimurDialogue = gameStartedAt + 1000;
    lastDialogueSpeaker = "";
    lastArinaPhrase = "";
    lastTimurPhrase = "";
    dialogueUntil = 0;

    timeDisplay.textContent = GAME_DURATION;
    statusDisplay.textContent = "Погоня!";
    modalEmoji.textContent = "💕";
    modalTitle.textContent = "Тимур, тебе не убежать!";
    modalText.textContent = "Арина уже близко...";
    overlay.classList.add("is-hidden");

    draw();
    animationId = requestAnimationFrame(gameLoop);
}

function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();
    player.targetX = event.clientX - rect.left;
    player.targetY = event.clientY - rect.top;
    pointerActive = true;
}

canvas.addEventListener("pointermove", updatePointer);
canvas.addEventListener("pointerdown", updatePointer);
startButton.addEventListener("click", startGame);
window.addEventListener("resize", resizeCanvas);

Promise.all([
    new Promise(resolve => {
        arinaImage.onload = resolve;
        arinaImage.onerror = resolve;
    }),
    new Promise(resolve => {
        timurImage.onload = resolve;
        timurImage.onerror = resolve;
    })
]).then(() => {
    resizeCanvas();
});

resizeCanvas();
