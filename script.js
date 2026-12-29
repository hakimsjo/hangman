const MAX_WRONG = 10;
const ALPHABET = 'abcdefghijklmnopqrstuvwxyzåäö'.split('');

let selectedWord = '';
let guessedLetters = [];
let wrongGuesses = 0;
let gameActive = true;

const hangman = document.getElementById('hangman');
const wordDisplay = document.getElementById('wordDisplay');
const keyboard = document.getElementById('keyboard');
const result = document.getElementById('result');
const restartBtn = document.getElementById('restartBtn');
const themeBtn = document.getElementById('themeToggleBtn');
const keys = {};

function pickWord() {
    selectedWord = WORDS[Math.floor(Math.random() * WORDS.length)].toLowerCase();
}

function isWordGuessed() {
    return selectedWord.split('').every(l => guessedLetters.includes(l));
}

function drawGallows() {
    const won = !gameActive && isWordGuessed();
    const lost = wrongGuesses >= MAX_WRONG;

    // Vid vinst visas en glad gubbe med armarna uppåt i stället för galgen
    hangman.classList.toggle('won', won);
    hangman.querySelectorAll('[data-stage]').forEach(part => {
        part.classList.toggle('visible', wrongGuesses >= Number(part.dataset.stage));
    });
    document.getElementById('face').classList.toggle('visible', wrongGuesses > 0);
    document.getElementById('mouthNeutral').classList.toggle('hidden', lost);
    document.getElementById('mouthSad').classList.toggle('visible', lost);
    document.getElementById('hangmanTitle').textContent = won
        ? 'Glad gubbe'
        : `Galge, ${wrongGuesses} av ${MAX_WRONG} delar ritade`;
}

function displayWord() {
    const lost = wrongGuesses >= MAX_WRONG;
    wordDisplay.innerHTML = '';
    const spoken = [];
    for (const letter of selectedWord) {
        const span = document.createElement('span');
        span.setAttribute('aria-hidden', 'true');
        if (guessedLetters.includes(letter)) {
            span.textContent = letter;
            span.classList.add('correct');
        } else if (lost) {
            span.textContent = letter;
            span.classList.add('missed');
        }
        spoken.push(span.textContent || 'tom');
        wordDisplay.appendChild(span);
    }
    wordDisplay.setAttribute('aria-label', `Ordet: ${spoken.join(', ')}`);
}

function displayWrongLetters() {
    const wrong = guessedLetters.filter(l => !selectedWord.includes(l));
    const element = document.getElementById('wrongLetters');
    element.textContent = '';
    if (wrong.length > 0) {
        const letters = document.createElement('strong');
        letters.textContent = wrong.join(' ').toUpperCase();
        element.append('Fel: ', letters);
    }
    document.getElementById('attempts').textContent =
        `${MAX_WRONG - wrongGuesses} av ${MAX_WRONG} försök kvar`;
}

function createKeyboard() {
    ALPHABET.forEach(letter => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = letter;
        btn.addEventListener('click', () => guessLetter(letter));
        keys[letter] = btn;
        keyboard.appendChild(btn);
    });
}

function updateKeyboard() {
    ALPHABET.forEach(letter => {
        const btn = keys[letter];
        const guessed = guessedLetters.includes(letter);
        const correct = guessed && selectedWord.includes(letter);
        btn.className = 'key';
        if (guessed) btn.classList.add(correct ? 'correct' : 'wrong');
        btn.disabled = guessed || !gameActive;
        const state = guessed ? (correct ? ', rätt' : ', fel') : '';
        btn.setAttribute('aria-label', letter.toUpperCase() + state);
    });
}

function render() {
    drawGallows();
    displayWord();
    displayWrongLetters();
    updateKeyboard();
}

function guessLetter(letter) {
    if (!gameActive || guessedLetters.includes(letter)) return;
    guessedLetters.push(letter);
    if (!selectedWord.includes(letter)) {
        wrongGuesses++;
    }
    checkGameStatus();
}

function checkGameStatus() {
    const lost = wrongGuesses >= MAX_WRONG;
    const won = !lost && isWordGuessed();
    if (lost || won) gameActive = false;
    render();
    if (!gameActive) showResult(won);
}

function showResult(won) {
    document.getElementById('resultTitle').textContent = won ? 'Grattis! Du vann!' : 'Du förlorade!';
    document.getElementById('message').textContent = won
        ? `Du klarade ”${selectedWord}” med ${wrongGuesses} fel.`
        : `Ordet var: ${selectedWord}`;
    result.classList.toggle('won', won);
    result.classList.toggle('lost', !won);
    keyboard.style.visibility = 'hidden';
    result.hidden = false;
    restartBtn.focus({ preventScroll: true });
}

function startGame() {
    pickWord();
    guessedLetters = [];
    wrongGuesses = 0;
    gameActive = true;
    result.hidden = true;
    keyboard.style.visibility = '';
    render();
}

// Fysiskt tangentbord: bokstäver gissar, Enter startar om när rundan är slut
document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') {
        if (e.repeat) {
            e.preventDefault(); // en nedhållen Enter ska inte hoppa över resultatet
        } else if (!gameActive && !(e.target instanceof HTMLButtonElement)) {
            startGame();
        }
        return;
    }
    const letter = e.key.toLowerCase();
    if (ALPHABET.includes(letter)) {
        guessLetter(letter);
    }
});

restartBtn.addEventListener('click', startGame);

// Tema: ljust/mörkt läge
function updateThemeButton() {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeBtn.textContent = dark ? '☀️' : '🌙';
    themeBtn.title = dark ? 'Byt till ljust läge' : 'Byt till mörkt läge';
    themeBtn.setAttribute('aria-label', themeBtn.title);
}

function savedTheme() {
    try {
        return localStorage.getItem('theme');
    } catch (e) {
        return null;
    }
}

themeBtn.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try {
        localStorage.setItem('theme', theme);
    } catch (e) {
        // Lagring kan vara blockerad; temat gäller då bara tills sidan laddas om
    }
    updateThemeButton();
});

// Följ systemets tema tills användaren har valt själv
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (savedTheme()) return;
    document.documentElement.dataset.theme = e.matches ? 'dark' : 'light';
    updateThemeButton();
});

updateThemeButton();
createKeyboard();
startGame();
