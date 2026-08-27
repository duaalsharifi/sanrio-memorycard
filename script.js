const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const winScreen = document.getElementById("win-screen");
const board = document.getElementById("game-board");
const levelTitle = document.getElementById("level-title");
const movesText = document.getElementById("moves");
const winMessage = document.getElementById("win-message");

const clickSound = document.getElementById("click-sound");
const matchSound = document.getElementById("match-sound");
const wrongSound = document.getElementById("wrong-sound");

const backToMenuBtn = document.getElementById("back-to-menu");
const playAgainBtn = document.getElementById("play-again");
const backMenuWinBtn = document.getElementById("back-menu-win");

const levelButtons = document.querySelectorAll(".buttons button");

const sanrioImages = [
    "hello-kitty.jpg",
    "my-melody.jpg",
    "cinnamoroll.jpg",
    "kuromi.webp",
    "pompompurin.webp",
    "keroppi.webp",
    "badtz-maru.webp",
    "little-twin-stars.webp"
];

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let totalPairs = 0;
let currentLevel = "";

levelButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        const level = btn.getAttribute("data-level");
        startGame(level);
    });
});

backToMenuBtn.addEventListener("click", () => showScreen("start"));
playAgainBtn.addEventListener("click", () => showScreen("start"));
backMenuWinBtn.addEventListener("click", () => showScreen("start"));

function showScreen(screen) {
    startScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    winScreen.classList.add("hidden");

    if (screen === "start") startScreen.classList.remove("hidden");
    if (screen === "game") gameScreen.classList.remove("hidden");
    if (screen === "win") winScreen.classList.remove("hidden");
}

function startGame(level) {
    currentLevel = level;
    resetBoardState();
    setupLevel(level);
    renderBoard();
    showScreen("game");
}

function setupLevel(level) {
    let pairs;

    if (level === "easy") {
        pairs = 3;
        levelTitle.textContent = "Lätt nivå – 3 par";
    } else if (level === "medium") {
        pairs = 6;
        levelTitle.textContent = "Medium nivå – 6 par";
    } else {
        pairs = 8;
        levelTitle.textContent = "Svår nivå – 8 par";
    }

    totalPairs = pairs;
    matchedPairs = 0;
    moves = 0;
    movesText.textContent = "Drag: 0";

    let selectedImages = sanrioImages.slice(0, pairs);
    let cards = [...selectedImages, ...selectedImages];

    cards.sort(() => Math.random() - 0.5);

    board.dataset.cards = JSON.stringify(cards);
}

function renderBoard() {
    board.innerHTML = "";

    const cards = JSON.parse(board.dataset.cards);

    let columns = totalPairs === 3 ? 3 : 4;
    board.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;

    cards.forEach(image => {
        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <div class="front">🎀</div>
            <div class="back"><img src="images/${image}" alt="Sanrio"></div>
        `;

        card.addEventListener("click", handleCardClick);
        board.appendChild(card);
    });
}

function handleCardClick(event) {
    const card = event.currentTarget;

    if (lockBoard || card === firstCard || card.classList.contains("matched")) return;

    clickSound.currentTime = 0;
    clickSound.play().catch(() => {});

    card.classList.add("flip");

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;
    moves++;
    movesText.textContent = `Drag: ${moves}`;
    checkMatch();
}

function checkMatch() {
    const firstImg = firstCard.querySelector(".back img").src;
    const secondImg = secondCard.querySelector(".back img").src;

    if (firstImg === secondImg) {
        disableCards();
    } else {
        unflipCards();
    }
}

function disableCards() {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");

    firstCard.removeEventListener("click", handleCardClick);
    secondCard.removeEventListener("click", handleCardClick);

    matchSound.currentTime = 0;
    matchSound.play().catch(() => {});

    matchedPairs++;
    resetTurn();

    if (matchedPairs === totalPairs) {
        setTimeout(showWinScreen, 600);
    }
}

function unflipCards() {
    lockBoard = true;

    wrongSound.currentTime = 0;
    wrongSound.play().catch(() => {});

    setTimeout(() => {
        firstCard.classList.remove("flip");
        secondCard.classList.remove("flip");
        resetTurn();
    }, 800);
}

function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

function resetBoardState() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    moves = 0;
    matchedPairs = 0;
    totalPairs = 0;
    board.innerHTML = "";
}

function showWinScreen() {
    let levelText =
        currentLevel === "easy" ? "Lätt nivå" :
        currentLevel === "medium" ? "Medium nivå" :
        "Svår nivå";

    winMessage.textContent = `Du klarade ${levelText} på ${moves} drag! 🎀`;
    showScreen("win");
}
