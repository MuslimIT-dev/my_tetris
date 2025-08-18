import { BLOCK_SIZE, NUMBERS } from './constants.js';
import { playfield, currentPiece, holdPiece } from './logic.js';

const scoreElement = document.getElementById('scoreT');
const levelElement = document.getElementById('levelT');
const canvas = document.getElementById('canvas');
const holdCanvas = document.getElementById('holdPiece');
const nextCanvas = document.getElementById('nextPiece');

let ctx = canvas.getContext('2d');
let holdctx = holdCanvas.getContext('2d');
let nextctx = nextCanvas.getContext('2d');

export function draw(){
    nextctx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    holdctx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPlayfield();
    if(currentPiece) {
        drawGhostPiece(currentPiece);
        drawPiece(currentPiece);
        drawNextPiece(currentPiece);
    }
    if(holdPiece){
        drawHoldPiece();
    }
}

export function drawCountDown(i){
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (NUMBERS[i] && NUMBERS[i].length > 0) {
        for(let k = 0; k < NUMBERS[i].length; k++){
            for(let j = 0; j < NUMBERS[i][k].length; j++){
                if(NUMBERS[i][k][j] !== '0'){
                    ctx.fillStyle = getColor(i);
                    ctx.fillRect((3 + j) * BLOCK_SIZE, (k + 7) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                }
            }
        }
    }
}

function getColor(num){
    switch (num){
        case 1: return 'cyan';
        case 2: return 'yellow';
        case 3: return 'purple';
        case 4: return 'green';
        case 5: return 'red';
        case 6: return 'blue';
        case 7: return 'orange';
        default: return 'black';
    }
}

function drawPlayfield(){
    for(let i = 20; i < playfield.length; i++){
        for(let j = 0; j < playfield[i].length; j++){
            if(playfield[i][j] !== 0){
                ctx.fillStyle = getColor(playfield[i][j]);
                ctx.fillRect(j * BLOCK_SIZE, (i - 20) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        }
    }
}

function drawPiece(piece){
    for(let i = 0; i < piece.shape.length; i++){
        for(let j = 0; j < piece.shape[i].length; j++){
            if(piece.shape[i][j] !== 0){
                if (piece.y + i >= 20) {
                    ctx.fillStyle = getColor(piece.shape[i][j]);
                    ctx.fillRect((piece.x + j) * BLOCK_SIZE, (piece.y + i - 20) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                }
            }
        }
    }
}

function drawGhostPiece(piece){
    if (!piece) {
        return;
    }
    ctx.fillStyle = 'rgba(128, 128, 128, 0.5)';
    for(let i = 0; i < piece.shape.length; i++){
        for(let j = 0; j < piece.shape[i].length; j++){
            if(piece.shape[i][j] !== 0){
                if (piece.gy + i >= 20) {
                     ctx.fillRect((piece.gx + j) * BLOCK_SIZE, (piece.gy + i - 20) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                }
            }
        }
    }
}

function drawHoldPiece() {
    const shape = holdPiece.shape;
    const color = getColor(shape[1][1] || shape[0][1]);
    const xOffset = Math.floor((4 - shape[0].length) / 2);
    const yOffset = Math.floor((4 - shape.length) / 2);

    holdctx.fillStyle = color;
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                holdctx.fillRect((x + xOffset) * BLOCK_SIZE, (y + yOffset) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        }
    }
}

function drawNextPiece(piece){
    const shape = piece.nextShape;
    const color = getColor(shape[1][1] || shape[0][1]);
    const xOffset = Math.floor((4 - shape[0].length) / 2);
    const yOffset = Math.floor((4 - shape.length) / 2);

    nextctx.fillStyle = color;
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                nextctx.fillRect((x + xOffset) * BLOCK_SIZE, (y + yOffset) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        }
    }
}

export function updateScoreLevel(score, level){
    scoreElement.textContent = `Score: ${score}`;
    levelElement.textContent = `Level: ${level}`;
}