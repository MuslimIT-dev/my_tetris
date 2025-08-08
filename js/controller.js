import { currentPiece, gameInterval, resetInterval } from './logic.js';
import { draw } from './renderer.js';

let stop = 0;

export function controll(e){
    if (!currentPiece) return;

    switch(e.code){
        case 'ArrowLeft':
        case 'Numpad4':
            stop == 0 ? currentPiece.move(-1, 0) : null;
            break;
        case 'ArrowRight':
        case 'Numpad6':
            stop == 0 ? currentPiece.move(1, 0) : null;
            break;
        case 'ArrowDown':
        case 'Numpad2':
            stop == 0 ? currentPiece.move(0, 1) : null;
            break;
        case 'Space':
        case 'Numpad8':
            stop == 0 ? currentPiece.hardDrop() : null
            break;
        case 'KeyZ':
        case 'Numpad3':
        case 'Numpad7':
            stop == 0 ? currentPiece.rotate(-1) : null;
            break;
        case 'ArrowUp':
        case 'Enter':
        case 'KeyX':
        case 'Numpad1':
        case 'Numpad5':
        case 'Numpad9':
            stop == 0 ? currentPiece.rotate(1) : null;
            break;
        case 'ShiftLeft':
        case 'KeyC':
        case 'Numpad0':
            stop == 0 ? currentPiece.hold() : null;
            break;
        case 'Escape':
        case 'F1':
        case 'ChannelUp':
        case 'ContextMenu':
            if(stop == 0){
                clearInterval(gameInterval);
                stop = 1;
            } else {
                stop = 0;
                resetInterval();
            }
            break;
        default:
            break;
    }
    draw();
}