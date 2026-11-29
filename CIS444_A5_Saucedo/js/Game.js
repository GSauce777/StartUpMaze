class Game {
    constructor() {
        this.statusText = document.querySelector('#status');
        this.levelIndicator = document.querySelector('#level-indicator');
        this.startBtn = document.querySelector('#start-btn');
        this.mazeArea = document.querySelector('#maze-area');

        // Game state
        this.currentLevel = 1;
        this.totalLevels = 3;
        this.level = null;

        this.jumpScare = new JumpScare();

        // Bind all callback methods so 'this' always refers to this Game instance
        this.startGame = this.startGame.bind(this);
        this.handleWallTouch = this.handleWallTouch.bind(this);
        this.handleGoalReach = this.handleGoalReach.bind(this);

        // Wire up the start button
        this.startBtn.addEventListener('click', this.startGame);
    }

    // Initializes game from level 1
    startGame() {
        this.currentLevel = 1;
        this.startBtn.style.display = 'none';
        this.mazeArea.style.display = 'block';

        this.loadLevel(this.currentLevel);
    }

    // Builds and activates given level number
    loadLevel(levelNum) {
        this.statusText.textContent = 'Click START to begin!';
        this.statusText.style.color = '#eee';
        this.levelIndicator.textContent = 'Level ' + levelNum + ' of ' + this.totalLevels;

        // Create new level
        this.level = new Level(
            this.mazeArea,
            levelNum,
            this.handleWallTouch,
            this.handleGoalReach
        );

        // Activate immediately, level waits for start click internally
        this.level.activate();
    }

    // Callback invoked by level when player's mouse touches wall
    // Resets player to the start of current level
    handleWallTouch(levelNum) {
        // Deactivate current level to prevent rapid re-triggers
        if (this.level) {
            this.level.deactivate();
        }

        this.statusText.textContent = 'You hit the wall! Click START again.';
        this.statusText.style.color = '#e74c3c';

        // Brief delay then reload same level
        setTimeout(() => {
            this.loadLevel(levelNum);
        }, 600);
    }

    // when player reaches goal, advances to next level, or triggers jump scare on final level
    handleGoalReach(levelNum) {
        if (levelNum < this.totalLevels) {
            // Advance to next level
            this.currentLevel = levelNum + 1;

            this.statusText.textContent = 'Nice! Get ready for Level ' + this.currentLevel + '!';
            this.statusText.style.color = '#2ecc71';

            setTimeout(() => {
                this.loadLevel(this.currentLevel);
            }, 750);
        } else {
            // Final level complete = trigger jumpscare
            this.statusText.textContent = 'You win!';
            this.statusText.style.color = '#f1c40f';

            // Small fake "loading" delay to build false security
            setTimeout(() => {
                this.jumpScare.trigger();
            }, 800);
        }
    }
}
