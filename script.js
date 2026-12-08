
const starsContainer = document.getElementById("stars");
const photoStage = document.getElementById("photo-stage");
const loadingCard = document.querySelector(".loading-card");

const celebrationGif = new Image();
celebrationGif.src = "photos/bubu.gif";

const starSymbols = ["✦", "✧", "⋆", "✴", "✳"];

const starColors = [
    "#fff0bd",
    "#ffe1ed",
    "#ffffff",
    "#f7d5ff",
    "#ffd6b8"
];

for (let i = 0; i < 55; i++) {
    const star = document.createElement("span");

    star.className = "star";
    star.textContent = starSymbols[Math.floor(Math.random() * starSymbols.length)];

    const size = 10 + Math.random() * 19;
    const duration = 2 + Math.random() * 4;
    const delay = Math.random() * 5;
    const color = starColors[Math.floor(Math.random() * starColors.length)];

    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.fontSize = size + "px";
    star.style.color = color;
    star.style.animationDuration = duration + "s";
    star.style.animationDelay = delay + "s";

    star.style.textShadow = `
        0 0 5px ${color},
        0 0 12px ${color},
        0 0 22px rgba(255, 210, 235, 0.7)
    `;

    starsContainer.appendChild(star);
}

const photos = [
    "photos/arina1.PNG",
    "photos/arina2.PNG",
    "photos/arina3.PNG",
    "photos/arina4.PNG",
    "photos/arina5.PNG",
    "photos/arina6.PNG",
    "photos/arina7.JPG",
    "photos/arina8.JPG",
    "photos/arina9.JPG",
    "photos/arina10.JPG",
    "photos/arina11.PNG",
    "photos/arina12.JPG",
    "photos/arina13.JPG",
    "photos/arina14.JPG",
    "photos/arina15.JPG",
    "photos/arina16.JPG"
];

function shuffleArray(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function preloadPhotos() {
    const results = await Promise.all(
        photos.map(src => new Promise(resolve => {
            const image = new Image();

            image.onload = () => resolve({
                src,
                width: image.naturalWidth,
                height: image.naturalHeight
            });

            image.onerror = () => {
                console.error("Ошибка загрузки:", src);
                resolve(null);
            };

            image.src = src;
        }))
    );

    return results.filter(Boolean);
}

const photoSlots = [];

for (let i = 0; i < 3; i++) {
    const slot = document.createElement("div");
    const image = document.createElement("img");

    slot.className = "photo-slot";
    image.alt = "";
    image.draggable = false;

    slot.appendChild(image);
    photoStage.appendChild(slot);

    photoSlots.push({ slot, image });
}

let availablePhotos = [];
let photoDeck = [];

const activePhotos = new Set();
const occupiedPositions = new Map();

let visiblePhotoCount = 0;

function getRandomPhotoSize(photo) {
    const stageRect = photoStage.getBoundingClientRect();

    const maxWidth = Math.min(260, stageRect.width * 0.32);
    const maxHeight = Math.min(300, stageRect.height * 0.42);

    const fitScale = Math.min(
        maxWidth / photo.width,
        maxHeight / photo.height
    );

    const sizeLevels = [0.58, 0.78, 1];
    const randomScale = sizeLevels[
        Math.floor(Math.random() * sizeLevels.length)
    ];

    const scale = fitScale * randomScale;

    return {
        width: Math.round(photo.width * scale),
        height: Math.round(photo.height * scale)
    };
}

function getNextPhoto() {
    if (photoDeck.length === 0) {
        photoDeck = shuffleArray(availablePhotos);
    }

    const index = photoDeck.findIndex(photo => !activePhotos.has(photo.src));

    if (index === -1) {
        return null;
    }

    return photoDeck.splice(index, 1)[0];
}

function rectanglesOverlap(a, b, gap = 0) {
    return !(
        a.x + a.width + gap <= b.x ||
        b.x + b.width + gap <= a.x ||
        a.y + a.height + gap <= b.y ||
        b.y + b.height + gap <= a.y
    );
}

function getRandomPosition(slot) {
    const stageRect = photoStage.getBoundingClientRect();

    const viewportWidth = stageRect.width;
    const viewportHeight = stageRect.height;

    const width = slot.offsetWidth;
    const height = slot.offsetHeight;

    const edge = 24;
    const animationSpace = 24;
    const cardGap = 28;
    const photoGap = 24;

    const safeWidth = width + animationSpace * 2;
    const safeHeight = height + animationSpace * 2;

    const card = loadingCard.getBoundingClientRect();

    const protectedCard = {
        x: card.left - stageRect.left - cardGap,
        y: card.top - stageRect.top - cardGap,
        width: card.width + cardGap * 2,
        height: card.height + cardGap * 2
    };

    const minX = edge;
    const minY = edge;
    const maxX = viewportWidth - edge - safeWidth;
    const maxY = viewportHeight - edge - safeHeight;

    if (maxX < minX || maxY < minY) {
        return null;
    }

    const counts = {
        left: 0,
        right: 0,
        top: 0,
        bottom: 0
    };

    for (const position of occupiedPositions.values()) {
        counts[position.side]++;
        counts[position.vertical]++;
    }

    const candidates = [];

    for (let i = 0; i < 800; i++) {
        const x = minX + Math.random() * (maxX - minX);
        const y = minY + Math.random() * (maxY - minY);

        const rect = {
            x,
            y,
            width: safeWidth,
            height: safeHeight
        };

        if (rectanglesOverlap(rect, protectedCard)) {
            continue;
        }

        let overlapsPhoto = false;

        for (const occupied of occupiedPositions.values()) {
            if (rectanglesOverlap(rect, occupied, photoGap)) {
                overlapsPhoto = true;
                break;
            }
        }

        if (overlapsPhoto) {
            continue;
        }

        const centerX = x + safeWidth / 2;
        const centerY = y + safeHeight / 2;

        const side = centerX < viewportWidth / 2 ? "left" : "right";
        const vertical = centerY < viewportHeight / 2 ? "top" : "bottom";

        candidates.push({
            x,
            y,
            width: safeWidth,
            height: safeHeight,
            side,
            vertical,
            score: counts[side] + counts[vertical]
        });
    }

    if (candidates.length === 0) {
        return null;
    }

    candidates.sort((a, b) => a.score - b.score);

    const bestScore = candidates[0].score;
    const bestCandidates = candidates.filter(item => item.score === bestScore);

    const selected = bestCandidates[
        Math.floor(Math.random() * bestCandidates.length)
    ];

    return {
        x: selected.x + animationSpace,
        y: selected.y + animationSpace,
        side: selected.side,
        vertical: selected.vertical,
        occupied: {
            x: selected.x,
            y: selected.y,
            width: selected.width,
            height: selected.height,
            side: selected.side,
            vertical: selected.vertical
        }
    };
}

function enforceViewportBounds(slot) {
    const stageRect = photoStage.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();

    const edge = 24;

    let correctionX = 0;
    let correctionY = 0;

    if (slotRect.left < stageRect.left + edge) {
        correctionX = stageRect.left + edge - slotRect.left;
    }

    if (slotRect.right > stageRect.right - edge) {
        correctionX = stageRect.right - edge - slotRect.right;
    }

    if (slotRect.top < stageRect.top + edge) {
        correctionY = stageRect.top + edge - slotRect.top;
    }

    if (slotRect.bottom > stageRect.bottom - edge) {
        correctionY = stageRect.bottom - edge - slotRect.bottom;
    }

    const currentLeft = parseFloat(slot.style.left) || 0;
    const currentTop = parseFloat(slot.style.top) || 0;

    slot.style.left = currentLeft + correctionX + "px";
    slot.style.top = currentTop + correctionY + "px";
}

function loadImage(image, src) {
    return new Promise(resolve => {
        let completed = false;

        function finish(success) {
            if (completed) return;

            completed = true;
            image.onload = null;
            image.onerror = null;
            resolve(success);
        }

        image.onload = () => finish(true);
        image.onerror = () => finish(false);

        image.src = src;

        if (image.complete) {
            finish(image.naturalWidth > 0);
        }
    });
}

async function showPhoto(photoData) {
    const currentPhoto = getNextPhoto();

    if (!currentPhoto) {
        return false;
    }

    const size = getRandomPhotoSize(currentPhoto);

    photoData.slot.style.width = size.width + "px";
    photoData.slot.style.height = size.height + "px";

    const position = getRandomPosition(photoData.slot);

    if (!position) {
        photoDeck.push(currentPhoto);
        return false;
    }

    activePhotos.add(currentPhoto.src);
    occupiedPositions.set(photoData.slot, position.occupied);
    visiblePhotoCount++;

    try {
        photoData.slot.style.left = position.x + "px";
        photoData.slot.style.top = position.y + "px";

        const loaded = await loadImage(photoData.image, currentPhoto.src);

        if (!loaded) {
            return false;
        }

        photoData.slot.classList.remove("visible");

        await new Promise(resolve => {
            requestAnimationFrame(() => {
                requestAnimationFrame(resolve);
            });
        });

        enforceViewportBounds(photoData.slot);

        photoData.slot.classList.add("visible");
        photoData.image.classList.add("breathing");

        await wait(3000);

        photoData.slot.classList.remove("visible");

        await wait(2000);

        return true;
    } finally {
        photoData.slot.classList.remove("visible");
        photoData.image.classList.remove("breathing");
        photoData.image.removeAttribute("src");

        activePhotos.delete(currentPhoto.src);
        occupiedPositions.delete(photoData.slot);
        visiblePhotoCount--;
    }
}

async function startPhotoAnimations() {
    const results = await preloadPhotos();

    if (results.length === 0) {
        console.error("Не удалось загрузить ни одной фотографии.");
        return;
    }

    availablePhotos = results;
    photoDeck = shuffleArray(results);

    while (true) {
        if (visiblePhotoCount >= 3) {
            await wait(250);
            continue;
        }

        const freeSlot = photoSlots.find(
            photoData => !occupiedPositions.has(photoData.slot)
        );

        if (!freeSlot) {
            await wait(250);
            continue;
        }

        showPhoto(freeSlot);

        await wait(1000);
    }
}

const loveMessage = document.getElementById("love-message");
const loadingSuccessMessage = document.getElementById("loading-success-message");

const messages = [
    "АТЯТЯЯЯ ЛЯЛЯЛЯЯЯ! ♡",
    "Мяяяу!",
    "Mukbang!",
    "Бубу + Дуду = Будушечка",
    "Хочу скушать Аришу!",
    "Кись кись кись!"
];

let previousMessageIndex = -1;
let messageTimeout;

function showRandomMessage() {
    let randomIndex;

    do {
        randomIndex = Math.floor(Math.random() * messages.length);
    } while (randomIndex === previousMessageIndex);

    previousMessageIndex = randomIndex;

    loveMessage.classList.add("changing");

    messageTimeout = setTimeout(() => {
        loveMessage.textContent = messages[randomIndex];
        loveMessage.classList.remove("changing");
    }, 400);
}

showRandomMessage();

const messageTimer = setInterval(showRandomMessage, 1800);

const progressFill = document.getElementById("progress-fill");
const progressPercent = document.getElementById("progress-percent");

const successButton = document.getElementById("success-button");
const dialogOverlay = document.getElementById("dialog-overlay");
const answerForm = document.getElementById("answer-form");
const answerInput = document.getElementById("answer-input");
const errorMessage = document.getElementById("error-message");
const submitButton = answerForm.querySelector('button[type="submit"]');

function updateSubmitButton() {
    submitButton.disabled = answerInput.value.trim().length === 0;
}

answerInput.addEventListener("input", updateSubmitButton);

updateSubmitButton();

const questionPanel = document.getElementById("question-panel");
const celebrationPanel = document.getElementById("celebration-panel");
const photoPanel = document.getElementById("photo-panel");

const showPhotoButton = document.getElementById("show-photo-button");
const backButton = document.getElementById("back-button");
const continueButton = document.getElementById("continue-button");

let wrongAttempts = 0;

const errorMessages = [
    "Подумай ещё раз ❤️",
    "Как можно не знать самую красивую девушку на всём белом свете? 😠",
    "Ну как так? Ты что, серьёзно? 😭"
];

function openSecretDialog() {
    dialogOverlay.classList.add("active");

    setTimeout(() => {
        answerInput.focus();
    }, 400);
}

successButton.addEventListener("click", openSecretDialog);

answerForm.addEventListener("submit", event => {
    event.preventDefault();

    const answer = answerInput.value.trim().toLowerCase();
    if (!answer) {
    updateSubmitButton();
    return;
}

    if (answer === "я") {
        questionPanel.hidden = true;
        celebrationPanel.hidden = false;
        return;
    }

    wrongAttempts++;

    const errorIndex = Math.min(wrongAttempts - 1, errorMessages.length - 1);

    errorMessage.textContent = errorMessages[errorIndex];

    errorMessage.classList.remove("shake");

    requestAnimationFrame(() => {
        errorMessage.classList.add("shake");
    });

    answerInput.value = "";
    updateSubmitButton();
    answerInput.focus();
});

showPhotoButton.addEventListener("click", () => {
    celebrationPanel.hidden = true;
    photoPanel.hidden = false;
});

backButton.addEventListener("click", () => {
    photoPanel.hidden = true;
    celebrationPanel.hidden = false;
});

continueButton.addEventListener("click", () => {
    window.location.href = "main.html";
});

let progress = 0;

const loadingDuration = 6000;
const loadingStart = Date.now();

const loadingTimer = setInterval(() => {
    const elapsed = Date.now() - loadingStart;
    progress = Math.min((elapsed / loadingDuration) * 100, 100);

    progressFill.style.width = progress + "%";
    progressPercent.textContent = Math.floor(progress) + "%";

    if (progress >= 100) {
    clearInterval(loadingTimer);

    loveMessage.classList.remove("changing");
    loadingSuccessMessage.textContent = "Юхуууу! Загрузилось!";

    loadingCard.classList.add("completed");
}
}, 50);

document.fonts.ready.then(() => {
    document.body.classList.add("fonts-loaded");
});

startPhotoAnimations();
