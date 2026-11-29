class JumpScare {
    constructor() {
        this.restartOverlay = document.querySelector('#restart-overlay');
        this.blackOverlay = document.querySelector('#black-overlay');

        // Bind methods
        this.trigger        = this.trigger.bind(this);
        this.showRestart    = this.showRestart.bind(this);
        this.shutdown       = this.shutdown.bind(this);
    }

    // Trigger
    trigger() {
        // Slight screen flicker
        document.body.classList.add('flicker');

        // After tiny flicker delay, show black screen
        setTimeout(this.showRestart, 300);
    }

    // Shows "restart"
    showRestart() {
        document.body.classList.remove('flicker');

        // Hide game UI entirely
        const gameContainer = document.querySelector('#game-container');
        if (gameContainer) gameContainer.style.display = 'none';

        // Show black screen
        this.restartOverlay.classList.remove('hidden');

        // After delay, cut to black
        setTimeout(this.shutdown, 4000);
    }

    // Cut to black
    shutdown() {
        this.restartOverlay.classList.add('hidden');

        // Show black
        this.blackOverlay.classList.remove('hidden');

        // Set body background to black and hide cursor
        document.body.style.backgroundColor = '#000000';
        document.body.style.cursor = 'none';

        this.playRestartSound();

        // Silence any remaining audio after a little bit
        setTimeout(() => {}, 1000);
    }

    // Play restart sound
    playRestartSound() {
        const audio = new Audio('audio/startupsound.mp3');
        audio.play();
    }
}
