import { TETROMINOS, SRS_KICKS, PLAYFIELD_COLUMNS, PLAYFIELD_ROWS } from './constants.js';
import { draw, updateScoreLevel, drawCountDown } from './renderer.js';

// GLOBAL VARIABLES
export let gameMode = 'Marathon';
export let playfield = Array(PLAYFIELD_ROWS).fill(0).map(() => Array(PLAYFIELD_COLUMNS).fill(0));
export let currentPiece = null;
export let holdPiece = null;
export let gameInterval = null;
const moveAudio = new Audio('../audios/move.mp3');
const rotateAudio = new Audio('../audios/rotate.wav');
const dropAudio = new Audio('../audios/drop.wav');
const winAudio = new Audio('../audios/win.wav');
const gameOverAudio = new Audio('../audios/GameOver.wav');
const levelUpAudio = new Audio('../audios/levelUp.wav');
const scoreAudio = new Audio('../audios/scoreUp.wav');
let gameTime = 0;
let backToBackActive = false;
let speed = 1000;
let score = 0;
let lines = 0;
let level = 1;
let aim = level * 5;
let bag = [];
let canHold = true;

// GAME MODE
export function setGameMode(mode, time) {
    gameMode = mode;
    if (time) {
        gameTime = parseInt(time);
    }
}

// GAME START
export function startGame() {
    initialize();

    drawCountDown(3);
    setTimeout(() => drawCountDown(2), 1000);
    setTimeout(() => {
        drawCountDown(1);
        setTimeout(() => {
            spawnNewPiece();
            resetInterval();
            if (gameMode === 'Ultra') {
                setTimeout(gameOver, gameTime * 1000);
            }
        }, 1000);
    }, 2000);
}

// MAIN GAME LOOP

function gameLoop() {
    if (!currentPiece) return;

    if (isValidMove(currentPiece.shape, currentPiece.x, currentPiece.y + 1)) {
        currentPiece.move(0, 1);
    } else {
        setTimeout(lockPiece, 500);
    }

    draw();
}

// LOCK PIECE

function lockPiece() {
    for (let i = 0; i < currentPiece.shape.length; i++) {
        for (let j = 0; j < currentPiece.shape[i].length; j++) {
            if (currentPiece.shape[i][j] !== 0) {
                if (currentPiece.y + i >= 0) {
                    playfield[currentPiece.y + i][currentPiece.x + j] = currentPiece.shape[i][j];
                }
            }
        }
    }

    for (let i = 0; i < currentPiece.shape.length; i++) {
        if (currentPiece.shape[i].some(val => val !== 0) && currentPiece.y + i < 20) {
            gameOver();
            draw();
            return;
        }
    }

    let isTSpin = false;
    if (currentPiece.name === 'T' && currentPiece.lastMoveWasRotation) {
        if (checkThreeCornerRule(currentPiece)) {
            isTSpin = true;
        }
    }

    canHold = true;
    const lines = clearLines(isTSpin);

    if (gameMode === 'Sprint' && lines >= 40) {
        gameOver("You win! Sprint completed!");
        return;
    }
    if (gameMode === 'Marathon' && level >= 15) {
        gameOver("You win! Marathon completed!");
        return;
    }

    dropAudio.play();
    
    spawnNewPiece();
}

function clearLines(isTSpin) {
    let linesCleared = 0;
    for (let y = playfield.length - 1; y >= 0; y--) {
        if (playfield[y].every(value => value !== 0)) {
            linesCleared++;
            playfield.splice(y, 1);
            playfield.unshift(Array(PLAYFIELD_COLUMNS).fill(0));
            y++;
        }
    }

    const isDifficultMove = (linesCleared === 4) || isTSpin;
    
    if (isDifficultMove) {
        if (backToBackActive) {
            score += getScore(linesCleared, isTSpin) * 1.5;
        } else {
            score += getScore(linesCleared, isTSpin);
        }
        backToBackActive = true;
    } else if (linesCleared > 0) {
        score += getScore(linesCleared, false);
        backToBackActive = false;
    }

    if (linesCleared > 0) {
        lines += linesCleared;

        if (lines >= aim) {
            levelUp();
        }
        updateScoreLevel(score, level);
    }
    return lines;
}

function levelUp(){
    level += 1;
    speed = Math.max(100, speed - 50);
    aim += 5;
    resetInterval();
    updateScoreLevel(score, level);
    levelUpAudio.play();
}

function getScore(count, isTSpin){
    switch(count){
        case 1: return 100 + isTSpin ? 800 : 0;
        case 2: return 300 + isTSpin ? 1200 : 0;
        case 3: return 500 + isTSpin ? 1600 : 0;
        case 4: return 800;
        default: return 0;
    }
    scoreAudio.play();
}

// PIECE CONTROL

class Piece {
    constructor(name, shape) {
        this.name = name;
        this.shape = shape;
        this.x = 0;
        this.y = 0;
        this.rotationState = 0;
        this.nextShape = TETROMINOS[bag[bag.length - 1]];
        this.lastMoveWasRotation = false;
    }

    updateGhost() {
        this.gx = this.x;
        this.gy = this.y;
        while (isValidMove(this.shape, this.gx, this.gy + 1)) {
            this.gy += 1;
        }
    }

    rotate(direction) {
        if (this.name === 'O') return;

        const newShape = (direction === 1) ? rotateClockwise(this.shape) : rotateCounterClockwise(this.shape);
        
        const oldRotationState = this.rotationState;
        let newRotationState = (oldRotationState + direction + 4) % 4;

        const kickTable = (this.name === 'I') ? SRS_KICKS.I : SRS_KICKS.JLSTZ;
        const kickKey = `${oldRotationState}->${newRotationState}`;
        const kicks = kickTable[kickKey];

        for (const kick of kicks) {
            const [dx, dy] = kick;
            const finalDY = this.name === 'I' ? -dy : dy;

            if (isValidMove(newShape, this.x + dx, this.y + finalDY)) {
                rotateAudio.play();
                this.x += dx;
                this.y += finalDY;
                this.shape = newShape;
                this.rotationState = newRotationState;
                this.lastMoveWasRotation = true;
                
                this.updateGhost();
                return;
            }
        }
    }

    move(dx, dy) {
        if (isValidMove(this.shape, this.x + dx, this.y + dy)) {
            this.x += dx;
            this.y += dy;
            this.updateGhost();
            this.lastMoveWasRotation = false;
            moveAudio.play();
        }
    }

    hardDrop() {
        this.y = this.gy;
        lockPiece();
    }

    hold() {
        if (!canHold) return;

        canHold = false;
        if (!holdPiece) {
            holdPiece = this;
            spawnNewPiece();
        } else {
            [currentPiece, holdPiece] = [holdPiece, currentPiece];
            currentPiece.x = getX(currentPiece.name, currentPiece.shape);
            currentPiece.y = getY(currentPiece.name);
            currentPiece.updateGhost();
        }
    }
}

// OTHER FS

function initialize(){
    playfield = Array(PLAYFIELD_ROWS).fill(0).map(() => Array(PLAYFIELD_COLUMNS).fill(0));
    currentPiece = null;
    holdPiece = null;
    speed = 1000;
    level = 1;
    score = 0;
    lines = 0;
    aim = level * 5;
    updateScoreLevel(score, level);
    canHold = true;
}

function spawnNewPiece() {
    if (bag.length === 0) {
        bag = shuffle(['I', 'O', 'T', 'S', 'Z', 'J', 'L']);
    }
    const pieceName = bag.pop();
    const shape = TETROMINOS[pieceName];
    
    currentPiece = new Piece(pieceName, shape);
    currentPiece.x = getX(pieceName, shape);
    currentPiece.y = getY(pieceName, shape, currentPiece.x);
    currentPiece.updateGhost();

    if (!isValidMove(currentPiece.shape, currentPiece.x, currentPiece.y)) {
        gameOver();
    }
}

function getX(pieceName, shape){
    switch (pieceName){
        case 'I':
        case 'O': return getRandomInt(Math.floor(PLAYFIELD_COLUMNS / 3), 2 * Math.floor(PLAYFIELD_COLUMNS / 3) - Math.floor(shape[0].length / 2));
        default: return getRandomInt(0, Math.floor(PLAYFIELD_COLUMNS / 2) - Math.floor(shape[0].length / 2));
    }    
}

function getY(pieceName, shape, x) {
    let i = pieceName === 'I' ? 19 : 20;
    if(isValidMove(shape, x, i + 1)){
        return i + 1;
    }
    return i;
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function isValidMove(shape, gridX, gridY) {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if     (shape[y][x] !== 0) {
        let     realX = gridX + x;
        let     realY = gridY + y;

        if (    realX < 0 || realX >= PLAYFIELD_COLUMNS || realY >= PLAYFIELD_ROWS){
          return     false;
        }
            
        if (    realY >= 0 && playfield[realY][realX] !== 0) {
          return     false;
        }
          }
            }
      }

  return true;
}

function checkThreeCornerRule(piece) {
    const x = piece.x + 1;
    const y = piece.y + 1;
    let corners = 0;

    const isOccupied = (py, px) => {
        return !playfield[py] || playfield[py][px] === undefined || playfield[py][px] !== 0;
    };

    if (isOccupied(y - 1, x - 1)) corners++;
    if (isOccupied(y - 1, x + 1)) corners++;
    if (isOccupied(y + 1, x - 1)) corners++;
    if (isOccupied(y + 1, x + 1)) corners++;

    return corners >= 3;
}

function rotateClockwise(matrix) {
    const transposed = matrix[0].map((_, colIndex) => matrix.map(row => row[colIndex]));
    return transposed.map(row => row.reverse());
}

function rotateCounterClockwise(matrix) {
    const transposed = matrix[0].map((_, colIndex) => matrix.map(row => row[colIndex]));
    return transposed.reverse();
}

function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex != 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

export function resetInterval(){
    clearInterval(gameInterval);
    gameInterval = setInterval(() => gameLoop(), speed);
}

export function gameOver(message = `Game Over! Your score: ${score}`) {
    message.includes('win') ? winAudio.play() : gameOverAudio.play();
    clearInterval(gameInterval);
    alert(message);
    window.location.href = 'index.html';
}