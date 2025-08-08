const backAudio = new Audio('../audios/korobeiniki2.mp3');
backAudio.play();
const menuButtons = document.querySelectorAll('.menu-btn');
const timeInput = document.getElementById('timeInput');

menuButtons.forEach(button => {
    button.addEventListener('click', () => {
        const mode = button.dataset.mode;

        if (mode === 'Ultra') {
            const time = timeInput.value || 180;
            window.location.href = `game.html?mode=${mode}&time=${time}`;
        } else {
            window.location.href = `game.html?mode=${mode}`;
        }
    });
});