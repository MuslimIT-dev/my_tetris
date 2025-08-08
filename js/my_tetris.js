import { startGame, setGameMode } from './logic.js';
import { controll } from './controller.js';
import { BLOCK_SIZE, PLAYFIELD_COLUMNS, VISABLE_ROWS } from './constants.js';

const backAudio = new Audio('../audios/korobeiniki.mp3');
backAudio.play();
const canvas = document.getElementById('canvas');
const holdCanvas = document.getElementById('holdPiece');
const nextCanvas = document.getElementById('nextPiece');
const startBtn = document.getElementById('startBtn');

canvas.width = BLOCK_SIZE * PLAYFIELD_COLUMNS;
canvas.height = BLOCK_SIZE * VISABLE_ROWS;
holdCanvas.width = BLOCK_SIZE * 4;
holdCanvas.height = BLOCK_SIZE * 4;
nextCanvas.width = BLOCK_SIZE * 4;
nextCanvas.height = BLOCK_SIZE * 4;

const urlParams = new URLSearchParams(window.location.search);
const mode = urlParams.get('mode') || 'Marathon';
const time = urlParams.get('time');

setGameMode(mode, time);

startBtn.addEventListener('click', startGame);

export function phoneControl(code) {
    const event = { code };
    controll(event);
}

window.phoneControl = phoneControl;

document.addEventListener('keydown', controll);