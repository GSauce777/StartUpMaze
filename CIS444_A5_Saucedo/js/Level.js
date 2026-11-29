class Level {
    constructor(containerElement, levelNumber, onWallTouchCallback, onGoalReachCallback) {
        this.container = containerElement;
        this.levelNumber = levelNumber;
        this.onWallTouch = onWallTouchCallback;
        this.onGoalReach = onGoalReachCallback;
        this.active = false;
        this.started = false; // Player must click START before maze tracking begins

        // Bind event handlers so 'this' stays pointing at this level instance
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleStartClick = this.handleStartClick.bind(this);

        // Build level
        this.buildMaze();
    }

    buildMaze() {
        // Clear any previous level
        this.container.innerHTML = '';

        // Create wall
        this.wallElement = document.createElement('div');
        this.wallElement.classList.add('maze-wall');
        this.wallElement.id = 'wall-' + this.levelNumber;
        this.container.appendChild(this.wallElement);

        // Get path layout data for this level
        const paths = this.getPathLayout();

        // Create each path segment
        this.pathElements = [];
        paths.forEach(segment => {
            const pathDiv = document.createElement('div');
            pathDiv.classList.add('maze-path');
            pathDiv.style.left = segment.x + 'px';
            pathDiv.style.top = segment.y + 'px';
            pathDiv.style.width = segment.w + 'px';
            pathDiv.style.height = segment.h + 'px';
            this.container.appendChild(pathDiv);
            this.pathElements.push(pathDiv);
        });

        // Create start zone
        const startData = this.getStartZone();
        this.startZone = document.createElement('button');
        this.startZone.classList.add('maze-start');
        this.startZone.textContent = 'START';
        this.startZone.style.left = startData.x + 'px';
        this.startZone.style.top = startData.y + 'px';
        this.startZone.style.width = startData.w + 'px';
        this.startZone.style.height = startData.h + 'px';
        this.container.appendChild(this.startZone);

        // Store start zone rect data for hit testing
        this.startData = startData;

        // Create goal zone
        const goalData = this.getGoalZone();
        this.goalZone = document.createElement('div');
        this.goalZone.classList.add('maze-goal');
        this.goalZone.textContent = 'GOAL';
        this.goalZone.id = 'goal-' + this.levelNumber;
        this.goalZone.style.left = goalData.x + 'px';
        this.goalZone.style.top = goalData.y + 'px';
        this.goalZone.style.width = goalData.w + 'px';
        this.goalZone.style.height = goalData.h + 'px';
        this.container.appendChild(this.goalZone);
    }

    // Enable the level
    activate() {
        this.active = true;
        this.started = false;
        this.startZone.classList.add('maze-start--waiting');
        this.startZone.addEventListener('click', this.handleStartClick);
    }

    // Player clicked the start button = now begin tracking mouse
    handleStartClick(event) {
        event.stopPropagation();
        this.started = true;
        this.startZone.classList.remove('maze-start--waiting');
        this.startZone.classList.add('maze-start--active');
        this.startZone.textContent = 'GO!';
        this.startZone.removeEventListener('click', this.handleStartClick);

        // Begin wall/goal detection via mousemove
        this.container.addEventListener('mousemove', this.handleMouseMove);

        // Detect if cursor leaves the maze area entirely
        this.handleMouseLeave = () => {
            if (this.active && this.started) {
                this.onWallTouch(this.levelNumber);
            }
        };
        this.container.addEventListener('mouseleave', this.handleMouseLeave);
    }

    // Mouse tracking off
    deactivate() {
        this.active = false;
        this.started = false;
        this.container.removeEventListener('mousemove', this.handleMouseMove);
        if (this.handleMouseLeave) {
            this.container.removeEventListener('mouseleave', this.handleMouseLeave);
        }
        this.startZone.removeEventListener('click', this.handleStartClick);
    }

    // Check what the mouse is hovering over
    handleMouseMove(event) {
        if (!this.active || !this.started) return;

        const target = document.elementFromPoint(event.clientX, event.clientY);

        // Touching goal = win
        if (target && target.classList.contains('maze-goal')) {
            this.deactivate();
            this.onGoalReach(this.levelNumber);
            return;
        }

        // On the start zone or a path segment
        if (target && (target.classList.contains('maze-start') || target.classList.contains('maze-path'))) {
            return;
        }

        // Anything else = fail
        if (target && target.classList.contains('maze-wall')) {
            this.onWallTouch(this.levelNumber);
        }
    }

    // Level layouy
    getPathLayout() {
        switch (this.levelNumber) {

            case 1:
                // Level 1: simple L-shaped path
                return [
                    { x: 0,   y: 160, w: 460, h: 80 }, // horizontal bar
                    { x: 380, y: 40,  w: 80,  h: 200 }, // vertical bar up
                    { x: 380, y: 40,  w: 320, h: 80 }, // horizontal bar right at top
                ];

            case 2:
                // Level 2: winding S-curve, medium width
                return [
                    { x: 0,   y: 30,  w: 350, h: 50 }, // top-left horizontal
                    { x: 300, y: 30,  w: 50,  h: 180 }, // right vertical down
                    { x: 300, y: 160, w: -250, h: 50 },

                    { x: 50,  y: 160, w: 300, h: 50 }, // middle horizontal left
                    { x: 50,  y: 160, w: 50,  h: 180 }, // left vertical down
                    { x: 50,  y: 290, w: 400, h: 50 }, // bottom horizontal right
                    { x: 400, y: 290, w: 50,  h: -200 },

                    { x: 400, y: 120, w: 50,  h: 220 }, // right vertical connector
                    { x: 400, y: 120, w: 300, h: 50 }, // exit horizontal right
                ];

            case 3:
                // Level 3: extremely narrow winding path
                return [
                    { x: 0,   y: 50,  w: 240, h: 22 }, // top-left narrow
                    { x: 218, y: 50,  w: 22,  h: 140 }, // down
                    { x: 100, y: 168, w: 140, h: 22 }, // left
                    { x: 100, y: 168, w: 22,  h: 120 }, // down
                    { x: 100, y: 268, w: 240, h: 22 }, // right
                    { x: 318, y: 168, w: 22,  h: 122 }, // up connector
                    { x: 318, y: 168, w: 200, h: 22 }, // right
                    { x: 496, y: 50,  w: 22,  h: 140 }, // up
                    { x: 496, y: 50,  w: 204, h: 22 }, // exit right
                ];

            default:
                return [];
        }
    }

    getStartZone() {
        switch (this.levelNumber) {
            case 1: return { x: 0,   y: 165, w: 60, h: 70 };
            case 2: return { x: 0,   y: 33,  w: 55, h: 44 };
            case 3: return { x: 0,   y: 52,  w: 45, h: 18 };
            default: return { x: 0, y: 0, w: 40, h: 40 };
        }
    }

    getGoalZone() {
        switch (this.levelNumber) {
            case 1: return { x: 648, y: 44,  w: 50, h: 72 };
            case 2: return { x: 648, y: 124, w: 50, h: 44 };
            case 3: return { x: 656, y: 52,  w: 42, h: 18 };
            default: return { x: 660, y: 0, w: 40, h: 40 };
        }
    }
}
