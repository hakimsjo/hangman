// Ordlängden avgör vilka ord en nivå väljer bland
const LEVELS = {
    easy: { maxWrong: 10, minLength: 2, maxLength: 4 },
    medium: { maxWrong: 8, minLength: 5, maxLength: 5 },
    hard: { maxWrong: 6, minLength: 6, maxLength: Infinity }
};
const DRAW_STAGES = 10;
const THEMES = {
    system: { icon: '💻', label: 'System', next: 'light' },
    light: { icon: '☀️', label: 'Ljust', next: 'dark' },
    dark: { icon: '🌙', label: 'Mörkt', next: 'system' }
};
const ALPHABET = 'abcdefghijklmnopqrstuvwxyzåäö'.split('');

let level = LEVELS[load('difficulty')] ? load('difficulty') : 'medium';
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
const levelButtons = document.querySelectorAll('#levels button');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const keys = {};

// Lagring kan vara blockerad; valen gäller då bara tills sidan laddas om
function load(key) {
    try {
        return localStorage.getItem(key);
    } catch (e) {
        return null;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (e) {}
}

function maxWrong() {
    return LEVELS[level].maxWrong;
}

function pickWord() {
    const { minLength, maxLength } = LEVELS[level];
    const pool = WORDS.filter(w => w.length >= minLength && w.length <= maxLength);
    selectedWord = pool[Math.floor(Math.random() * pool.length)].toLowerCase();
}

function isWordGuessed() {
    return selectedWord.split('').every(l => guessedLetters.includes(l));
}

function drawGallows() {
    const won = !gameActive && isWordGuessed();
    const left = maxWrong() - wrongGuesses;
    // Antalet fel skalas till ritstegen så att gubben alltid blir klar vid sista felet
    const stage = Math.round(wrongGuesses * DRAW_STAGES / maxWrong());
    let mood = 'calm';
    if (left <= 0) mood = 'lost';
    else if (left <= Math.round(maxWrong() * 0.3)) mood = 'worried';

    // Vid vinst visas en glad gubbe med armarna uppåt i stället för den hängande
    hangman.classList.toggle('won', won);
    hangman.classList.toggle('swinging', stage > 0);
    hangman.querySelectorAll('[data-stage]').forEach(part => {
        part.classList.toggle('visible', stage >= Number(part.dataset.stage));
    });
    const head = document.getElementById('head');
    head.classList.toggle('visible', stage > 0);
    // Huvudet är en cirkel, så bara ansiktet och hårtofsen ser ut att luta
    if (mood === 'lost') head.setAttribute('transform', 'rotate(14 180 90)');
    else head.removeAttribute('transform');
    const man = hangman.querySelector('.man');
    if (stage > 0) man.dataset.mood = mood;
    else delete man.dataset.mood;

    const moods = { calm: 'lugn', worried: 'orolig', lost: 'yr och ledsen' };
    let title = 'Tom galge';
    if (won) title = 'Glad gubbe som hoppar';
    else if (stage > 0) title = `Galge, ${stage} av ${DRAW_STAGES} delar ritade, gubben är ${moods[mood]}`;
    document.getElementById('hangmanTitle').textContent = title;
}

function displayWord() {
    const lost = wrongGuesses >= maxWrong();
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
        `${maxWrong() - wrongGuesses} av ${maxWrong()} försök kvar`;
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
    const lost = wrongGuesses >= maxWrong();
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

// Svårighetsgrad: ett byte startar en ny runda direkt
function updateLevelButtons() {
    levelButtons.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.level === level));
        btn.title = `${LEVELS[btn.dataset.level].maxWrong} försök`;
    });
}

levelButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.dataset.level === level) return;
        level = btn.dataset.level;
        save('difficulty', level);
        updateLevelButtons();
        startGame();
    });
});

// Tema: System → Ljust → Mörkt → System
let themeMode = document.documentElement.dataset.themeMode;

function applyTheme() {
    const dark = themeMode === 'system' ? systemDark.matches : themeMode === 'dark';
    document.documentElement.dataset.themeMode = themeMode;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';

    const { icon, label, next } = THEMES[themeMode];
    themeBtn.querySelector('.theme-icon').textContent = icon;
    themeBtn.querySelector('.theme-label').textContent = label;
    themeBtn.title = `Tema: ${label}. Byt till ${THEMES[next].label}`;
    themeBtn.setAttribute('aria-label', themeBtn.title);
}

themeBtn.addEventListener('click', () => {
    themeMode = THEMES[themeMode].next;
    save('theme', themeMode);
    applyTheme();
});

systemDark.addEventListener('change', applyTheme);

applyTheme();
updateLevelButtons();
createKeyboard();
startGame();
