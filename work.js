let startBtn = document.querySelector('#start');
let resetBtn = document.querySelector('#reset');
let replayBtn = document.querySelector('#replay');
let difficultySelect = document.querySelector('#difficulty');
let scoreEl = document.querySelector('#score');
let highScoreEl = document.querySelector('#highScore');
let livesEl = document.querySelector('#lives');
let statusMsg = document.querySelector('#statusMsg');

let buttons = {
  r: document.querySelector('#r'),
  g: document.querySelector('#g'),
  b: document.querySelector('#b'),
  y: document.querySelector('#y')
};

let colors = Object.keys(buttons);
let rand = "";
let userInput = [];
let score = 0;
let highScore = localStorage.getItem("simonHighScore") || 0;
let lives = 3;

highScoreEl.textContent = highScore;

// Sounds
let sounds = {
  r: new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg"),
  g: new Audio("https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg"),
  b: new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg"),
  y: new Audio("https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg")
};

// 🔹 Disable/Enable buttons
function disableButtons() {
  Object.values(buttons).forEach(btn => btn.disabled = true);
}
function enableButtons() {
  Object.values(buttons).forEach(btn => btn.disabled = false);
}

// Generate random pattern
function generatePattern(len) {
  rand = "";
  for (let i = 0; i < len; i++) {
    rand += colors[Math.floor(Math.random() * 4)];
  }
  console.log("Pattern:", rand);
}

// Play sequence visually & with sound
function playPattern() {
  disableButtons(); // 🚫 disable before showing pattern
  rand.split("").forEach((ch, index) => {
    setTimeout(() => {
      activateButton(ch);

      // if last step, re-enable buttons after done
      if (index === rand.length - 1) {
        setTimeout(enableButtons, 800);
      }
    }, index * 1000);
  });
}

// Glow + sound
function activateButton(ch) {
  buttons[ch].classList.add("active");
  sounds[ch].currentTime = 0;
  sounds[ch].play();
  setTimeout(() => buttons[ch].classList.remove("active"), 600);
}

// Handle user click
Object.keys(buttons).forEach(key => {
  buttons[key].addEventListener("click", () => {
    if (!rand) return;

    activateButton(key);
    userInput.push(key);

    // check step
    if (userInput[userInput.length - 1] !== rand[userInput.length - 1]) {
      lives--;
      livesEl.textContent = lives;
      showStatus("❌ Wrong! Try again.", "lose");
      userInput = [];
      if (lives <= 0) {
        showStatus("💀 Game Over", "lose");
        resetGame();
      }
      return;
    }

    // correct so far
    if (userInput.length === rand.length) {
      score++;
      scoreEl.textContent = score;
      showStatus("✅ Correct! Next round...", "win");
      if (score > highScore) {
        highScore = score;
        localStorage.setItem("simonHighScore", highScore);
        highScoreEl.textContent = highScore;
      }
      nextRound();
    }
  });
});

// Next round
function nextRound() {
  userInput = [];
  let len = parseInt(difficultySelect.value) + score; // grow pattern
  generatePattern(len);
  setTimeout(playPattern, 2000);
}

// Reset
function resetGame() {
  userInput = [];
  rand = "";
  score = 0;
  lives = 3;
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  enableButtons(); // re-enable just in case
}

// Replay Pattern (doesn’t reset anything)
replayBtn.addEventListener("click", () => {
  if (rand) {
    showStatus("🔁 Replaying pattern...", "");
    playPattern();
  }
});

// Start button
startBtn.addEventListener("click", () => {
  resetGame();
  showStatus("👀 Watch carefully!", "");
  nextRound();
});

// Reset button
resetBtn.addEventListener("click", () => {
  resetGame();
  showStatus("🔄 Game Reset!", "");
});

// Status message helper
function showStatus(msg, type) {
  statusMsg.textContent = msg;
  statusMsg.className = "";
  if (type) statusMsg.classList.add(type);
}
