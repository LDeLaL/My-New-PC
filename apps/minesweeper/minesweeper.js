
/* =====================================================
   RETRO DESKTOP - MINESWEEPER
   Windows XP Inspired Minesweeper
   ===================================================== */

export function mountApp(container, api) {

    /* ================================================
       1. APPLICATION STATE
       ================================================ */

    const state = {
        rows: 9,
        cols: 9,
        mineCount: 10,

        board: [],

        flags: 0,
        revealed: 0,

        firstClick: true,

        gameOver: false,
        won: false,

        timer: 0,
        timerStarted: false,
        timerInterval: null,

        difficulty: "beginner",

        custom: false
    };


    /* ================================================
       2. HELPERS
       ================================================ */

    function createElement(tag, className, text = "") {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== "") {
            element.textContent = text;
        }

        return element;

    }


    function getNeighbors(index) {

        const row = Math.floor(index / state.cols);
        const col = index % state.cols;

        const neighbors = [];

        for (let dy = -1; dy <= 1; dy++) {

            for (let dx = -1; dx <= 1; dx++) {

                if (dx === 0 && dy === 0) continue;

                const newRow = row + dy;
                const newCol = col + dx;

                if (
                    newRow >= 0 &&
                    newRow < state.rows &&
                    newCol >= 0 &&
                    newCol < state.cols
                ) {

                    neighbors.push(
                        newRow * state.cols + newCol
                    );

                }

            }

        }

        return neighbors;

    }


    /* ================================================
       3. APPLICATION ELEMENT
       ================================================ */

    const app = createElement(
        "div",
        "minesweeper-app"
    );


    /* ================================================
       4. MENU BAR
       ================================================ */

    const menuBar = createElement(
        "div",
        "minesweeper-menubar"
    );

    const menuDefinitions = {

        Game: [
            ["New", "new"],
            ["Beginner", "beginner"],
            ["Intermediate", "intermediate"],
            ["Expert", "expert"],
            ["Custom...", "custom"],
            ["", "separator"],
            ["Best Times...", "best-times"],
            ["", "separator"],
            ["Exit", "exit"]
        ],

        Help: [
            ["Help Topics", "help"],
            ["", "separator"],
            ["About Minesweeper", "about"]
        ]

    };

    const menuButtons = new Map();
    const menuPopups = new Map();

    let activeMenu = null;


    function closeMenus() {

        menuPopups.forEach(popup => {
            popup.classList.add("is-hidden");
        });

        menuButtons.forEach(button => {
            button.classList.remove("is-active");
        });

        activeMenu = null;

    }


    function openMenu(name) {

        closeMenus();

        const popup = menuPopups.get(name);
        const button = menuButtons.get(name);

        if (!popup || !button) return;

        popup.classList.remove("is-hidden");
        button.classList.add("is-active");

        activeMenu = name;

    }


    Object.entries(menuDefinitions).forEach(([name, items]) => {

        const wrapper = createElement(
            "div",
            "minesweeper-menu"
        );

        const button = createElement(
            "button",
            "minesweeper-menu-button",
            name
        );

        const popup = createElement(
            "div",
            "minesweeper-menu-popup is-hidden"
        );

        items.forEach(([label, action]) => {

            if (action === "separator") {

                popup.appendChild(
                    createElement(
                        "div",
                        "minesweeper-menu-separator"
                    )
                );

                return;

            }

            const item = createElement(
                "button",
                "minesweeper-menu-item",
                label
            );

            item.dataset.action = action;

            item.addEventListener("click", () => {

                closeMenus();

                executeAction(action);

            });

            popup.appendChild(item);

        });


        button.addEventListener("click", event => {

            event.stopPropagation();

            if (activeMenu === name) {
                closeMenus();
            } else {
                openMenu(name);
            }

        });


        button.addEventListener("mouseenter", () => {

            if (activeMenu && activeMenu !== name) {
                openMenu(name);
            }

        });


        wrapper.append(button, popup);

        menuBar.appendChild(wrapper);

        menuButtons.set(name, button);
        menuPopups.set(name, popup);

    });


    /* ================================================
       5. GAME HEADER
       ================================================ */

    const gameHeader = createElement(
        "div",
        "minesweeper-header"
    );


    /* Mine Counter */

    const mineCounter = createElement(
        "div",
        "minesweeper-counter"
    );

    const mineDigits = createElement(
        "span",
        "minesweeper-counter-digits",
        "010"
    );

    mineCounter.appendChild(mineDigits);


    /* Smile Button */

    const faceButton = createElement(
        "button",
        "minesweeper-face"
    );

    faceButton.type = "button";
    faceButton.title = "New Game";
    faceButton.textContent = "☺";

    faceButton.addEventListener("click", () => {
        newGame();
    });


    /* Timer */

    const timerCounter = createElement(
        "div",
        "minesweeper-counter"
    );

    const timerDigits = createElement(
        "span",
        "minesweeper-counter-digits",
        "000"
    );

    timerCounter.appendChild(timerDigits);


    gameHeader.append(
        mineCounter,
        faceButton,
        timerCounter
    );


    /* ================================================
       6. BOARD AREA
       ================================================ */

    const boardArea = createElement(
        "div",
        "minesweeper-board-area"
    );

    const board = createElement(
        "div",
        "minesweeper-board"
    );

    board.setAttribute("role", "grid");

    boardArea.appendChild(board);


    /* ================================================
       7. FOOTER
       ================================================ */

    const footer = createElement(
        "div",
        "minesweeper-footer"
    );

    const statusText = createElement(
        "span",
        "minesweeper-status",
        "Ready"
    );

    const difficultyText = createElement(
        "span",
        "minesweeper-difficulty",
        "Beginner"
    );

    footer.append(
        statusText,
        difficultyText
    );


    /* ================================================
       8. BUILD APPLICATION
       ================================================ */

    app.append(
        menuBar,
        gameHeader,
        boardArea,
        footer
    );

    container.appendChild(app);


    /* ================================================
       9. COUNTER DISPLAY
       ================================================ */

    function updateMineCounter() {

        const remaining =
            state.mineCount - state.flags;

        const sign = remaining < 0 ? "-" : "";

        const digits = String(
            Math.abs(remaining)
        ).padStart(3, "0").slice(-3);

        mineDigits.textContent = sign + digits;

    }


    function updateTimerDisplay() {

        timerDigits.textContent = String(
            Math.min(state.timer, 999)
        ).padStart(3, "0");

    }


    /* ================================================
       10. BEST TIMES
       ================================================ */

    function getBestTimes() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "retro-minesweeper-records"
                )
            ) || {};

        } catch {

            return {};

        }

    }


    function saveBestTime() {

        if (!state.won || state.custom) return;

        const records = getBestTimes();

        const current = records[state.difficulty];

        if (
            current === undefined ||
            state.timer < current
        ) {

            records[state.difficulty] = state.timer;

            try {

                localStorage.setItem(
                    "retro-minesweeper-records",
                    JSON.stringify(records)
                );

            } catch (error) {

                console.warn(
                    "Could not save game record:",
                    error
                );

            }

        }

    }


    function showBestTimes() {

        const records = getBestTimes();

        const beginner =
            records.beginner ?? "--";

        const intermediate =
            records.intermediate ?? "--";

        const expert =
            records.expert ?? "--";


        alert(
            "Best Times\n\n" +
            "Beginner: " + beginner + " seconds\n" +
            "Intermediate: " + intermediate + " seconds\n" +
            "Expert: " + expert + " seconds"
        );

    }


    /* ================================================
       11. TIMER
       ================================================ */

    function stopTimer() {

        if (state.timerInterval !== null) {

            clearInterval(state.timerInterval);

            state.timerInterval = null;

        }

    }


    function startTimer() {

        if (state.timerStarted || state.gameOver) return;

        state.timerStarted = true;

        const startTime = Date.now();

        state.timerInterval = setInterval(() => {

            state.timer = Math.floor(
                (Date.now() - startTime) / 1000
            );

            updateTimerDisplay();

        }, 250);

    }


    /* ================================================
       12. FACE BUTTON
       ================================================ */

    function setFace(type) {

        const faces = {
            normal: "☺",
            surprised: "😮",
            dead: "☹",
            won: "😎"
        };

        faceButton.textContent =
            faces[type] || faces.normal;

        faceButton.dataset.face = type;

    }


    /* ================================================
       13. GAME BOARD GENERATION
       ================================================ */

    function createEmptyBoard() {

        const total = state.rows * state.cols;

        state.board = Array.from(
            { length: total },
            () => ({
                mine: false,
                revealed: false,
                flagged: false,
                adjacent: 0
            })
        );

    }


    function placeMines(firstIndex) {

        const safeCells = new Set([
            firstIndex,
            ...getNeighbors(firstIndex)
        ]);

        let available = state.board
            .map((cell, index) => index)
            .filter(index => !safeCells.has(index));


        // Ensure enough positions are available.

        if (available.length < state.mineCount) {

            available = state.board
                .map((cell, index) => index)
                .filter(index => index !== firstIndex);

        }


        // Fisher-Yates shuffle

        for (let i = available.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [available[i], available[j]] =
                [available[j], available[i]];

        }


        for (let i = 0; i < state.mineCount; i++) {

            state.board[available[i]].mine = true;

        }


        // Calculate neighboring mine counts

        state.board.forEach((cell, index) => {

            if (cell.mine) return;

            cell.adjacent = getNeighbors(index)
                .filter(neighbor => state.board[neighbor].mine)
                .length;

        });

    }


    /* ================================================
       14. CREATE CELL ELEMENTS
       ================================================ */

    function createBoardElements() {

        board.replaceChildren();

        board.style.gridTemplateColumns =
            `repeat(${state.cols}, var(--mine-cell-size))`;

        board.style.gridTemplateRows =
            `repeat(${state.rows}, var(--mine-cell-size))`;


        state.board.forEach((cell, index) => {

            const button = createElement(
                "button",
                "minesweeper-cell"
            );

            button.type = "button";

            button.dataset.index = index;

            button.setAttribute("role", "gridcell");

            button.setAttribute(
                "aria-label",
                "Covered cell"
            );


            button.addEventListener("click", event => {

                if (event.button !== 0) return;

                handleLeftClick(index);

            });


            button.addEventListener("contextmenu", event => {

                event.preventDefault();

                handleRightClick(index);

            });


            button.addEventListener("mousedown", event => {

                if (!state.gameOver && event.button === 0) {
                    setFace("surprised");
                }

            });


            button.addEventListener("mouseup", () => {

                if (!state.gameOver) {
                    setFace("normal");
                }

            });


            // Chord click with middle mouse button

            button.addEventListener("auxclick", event => {

                if (event.button !== 1) return;

                event.preventDefault();

                handleChordClick(index);

            });


            board.appendChild(button);

        });

    }


    /* ================================================
       15. RENDER CELL
       ================================================ */

    const numberColors = {
        1: "#0000ff",
        2: "#008000",
        3: "#ff0000",
        4: "#000080",
        5: "#800000",
        6: "#008080",
        7: "#000000",
        8: "#808080"
    };


    function renderCell(index) {

        const cell = state.board[index];

        const element = board.children[index];

        if (!element) return;


        element.className = "minesweeper-cell";

        element.textContent = "";

        element.removeAttribute("data-number");


        if (cell.flagged) {

            element.classList.add("flagged");

            element.textContent = "⚑";

            element.setAttribute(
                "aria-label",
                "Flagged cell"
            );

        }


        if (cell.revealed) {

            element.classList.add("revealed");

            element.setAttribute(
                "aria-label",
                cell.mine
                    ? "Mine"
                    : cell.adjacent
                        ? cell.adjacent + " adjacent mines"
                        : "Empty cell"
            );

            if (cell.mine) {

                element.textContent = "✹";

                element.classList.add("mine");

            }

            else if (cell.adjacent > 0) {

                element.textContent = cell.adjacent;

                element.dataset.number = cell.adjacent;

                element.style.color =
                    numberColors[cell.adjacent];

            }

        }

    }


    function renderAllCells() {

        state.board.forEach((cell, index) => {
            renderCell(index);
        });

    }


    /* ================================================
       16. START NEW GAME
       ================================================ */

    function newGame() {

        stopTimer();

        state.board = [];

        state.flags = 0;
        state.revealed = 0;

        state.firstClick = true;

        state.gameOver = false;
        state.won = false;

        state.timer = 0;
        state.timerStarted = false;

        createEmptyBoard();

        createBoardElements();

        updateMineCounter();

        updateTimerDisplay();

        setFace("normal");

        statusText.textContent = "Ready";

        api.setTitle("Minesweeper");

        boardArea.scrollTop = 0;
        boardArea.scrollLeft = 0;

    }


    /* ================================================
       17. LEFT CLICK
       ================================================ */

    function handleLeftClick(index) {

        if (state.gameOver) return;

        const cell = state.board[index];

        if (!cell || cell.flagged) return;


        if (cell.revealed) {

            handleChordClick(index);

            return;

        }


        if (state.firstClick) {

            placeMines(index);

            state.firstClick = false;

            startTimer();

        }


        if (cell.mine) {

            loseGame(index);

            return;

        }


        revealArea(index);

        checkWin();

    }


    /* ================================================
       18. REVEAL CELLS
       ================================================ */

    function revealArea(startIndex) {

        const queue = [startIndex];

        const visited = new Set();


        while (queue.length > 0) {

            const index = queue.shift();

            if (visited.has(index)) continue;

            visited.add(index);


            const cell = state.board[index];

            if (
                !cell ||
                cell.revealed ||
                cell.flagged ||
                cell.mine
            ) {
                continue;
            }


            cell.revealed = true;

            state.revealed++;

            renderCell(index);


            // Expand empty areas.

            if (cell.adjacent === 0) {

                getNeighbors(index).forEach(neighbor => {

                    const next = state.board[neighbor];

                    if (
                        next &&
                        !next.revealed &&
                        !next.flagged &&
                        !next.mine
                    ) {

                        queue.push(neighbor);

                    }

                });

            }

        }

    }


    /* ================================================
       19. RIGHT CLICK / FLAG
       ================================================ */

    function handleRightClick(index) {

        if (state.gameOver) return;

        const cell = state.board[index];

        if (!cell || cell.revealed) return;


        cell.flagged = !cell.flagged;

        state.flags += cell.flagged ? 1 : -1;


        renderCell(index);

        updateMineCounter();

    }


    /* ================================================
       20. CHORD CLICK
       ================================================ */

    function handleChordClick(index) {

        if (state.gameOver) return;

        const cell = state.board[index];

        if (!cell || !cell.revealed || cell.adjacent === 0) {
            return;
        }


        const neighbors = getNeighbors(index);

        const flaggedCount = neighbors.filter(
            neighbor => state.board[neighbor].flagged
        ).length;


        if (flaggedCount !== cell.adjacent) return;


        const targets = neighbors.filter(
            neighbor => !state.board[neighbor].flagged &&
                        !state.board[neighbor].revealed
        );


        for (const target of targets) {

            if (state.board[target].mine) {

                loseGame(target);

                return;

            }

        }


        targets.forEach(target => {
            revealArea(target);
        });


        checkWin();

    }


    /* ================================================
       21. GAME OVER
       ================================================ */

    function loseGame(explodedIndex) {

        state.gameOver = true;

        stopTimer();

        setFace("dead");

        statusText.textContent = "Game Over";


        state.board.forEach((cell, index) => {

            const element = board.children[index];

            if (cell.mine) {

                cell.revealed = true;

            }

            renderCell(index);


            if (cell.flagged && !cell.mine) {

                element.classList.add("wrong-flag");

                element.textContent = "✕";

            }

        });


        board.children[explodedIndex]
            ?.classList.add("exploded");

    }


    /* ================================================
       22. WIN CHECK
       ================================================ */

    function checkWin() {

        const safeCells =
            state.rows * state.cols - state.mineCount;


        if (state.revealed !== safeCells) return;


        state.gameOver = true;

        state.won = true;

        stopTimer();

        state.flags = state.mineCount;


        state.board.forEach((cell, index) => {

            if (cell.mine) {

                cell.flagged = true;

            }

            renderCell(index);

        });


        updateMineCounter();

        setFace("won");

        statusText.textContent = "You Win!";

        saveBestTime();

    }


    /* ================================================
       23. DIFFICULTY
       ================================================ */

    function setDifficulty(difficulty) {

        const settings = {

            beginner: {
                rows: 9,
                cols: 9,
                mines: 10,
                label: "Beginner"
            },

            intermediate: {
                rows: 16,
                cols: 16,
                mines: 40,
                label: "Intermediate"
            },

            expert: {
                rows: 16,
                cols: 30,
                mines: 99,
                label: "Expert"
            }

        };


        const config = settings[difficulty];

        if (!config) return;


        state.rows = config.rows;
        state.cols = config.cols;
        state.mineCount = config.mines;

        state.difficulty = difficulty;

        state.custom = false;

        difficultyText.textContent = config.label;


        menuPopups.get("Game")
            .querySelectorAll(".minesweeper-menu-item")
            .forEach(item => {

                item.classList.toggle(
                    "selected",
                    item.dataset.action === difficulty
                );

            });


        newGame();

    }


    /* ================================================
       24. CUSTOM GAME
       ================================================ */

    function customGame() {

        const rows = Number(prompt(
            "Number of rows (5 - 30):",
            "12"
        ));

        if (!Number.isInteger(rows) || rows < 5 || rows > 30) {
            return;
        }


        const cols = Number(prompt(
            "Number of columns (5 - 40):",
            "12"
        ));

        if (!Number.isInteger(cols) || cols < 5 || cols > 40) {
            return;
        }


        const maxMines = rows * cols - 9;

        const mines = Number(prompt(
            "Number of mines (1 - " + maxMines + "):",
            "20"
        ));

        if (
            !Number.isInteger(mines) ||
            mines < 1 ||
            mines > rows * cols - 1
        ) {
            return;
        }


        state.rows = rows;
        state.cols = cols;
        state.mineCount = mines;

        state.difficulty = "custom";

        state.custom = true;

        difficultyText.textContent = "Custom";

        newGame();

    }


    /* ================================================
       25. MENU ACTIONS
       ================================================ */

    function executeAction(action) {

        switch (action) {

            case "new":

                newGame();

                break;


            case "beginner":

            case "intermediate":

            case "expert":

                setDifficulty(action);

                break;


            case "custom":

                customGame();

                break;


            case "best-times":

                showBestTimes();

                break;


            case "help":

                alert(
                    "MINESWEEPER HELP\n\n" +
                    "Left Click: Reveal a cell\n" +
                    "Right Click: Place or remove a flag\n" +
                    "Click a revealed number: Open surrounding cells\n\n" +
                    "Numbers show how many mines are nearby.\n" +
                    "Find all safe cells to win!"
                );

                break;


            case "about":

                alert(
                    "Minesweeper\n\n" +
                    "Retro Desktop Edition\n" +
                    "Windows XP Inspired Game\n\n" +
                    "Version 1.0"
                );

                break;


            case "exit":

                api.close();

                break;

        }

    }


    /* ================================================
       26. GLOBAL EVENTS
       ================================================ */

    function handleOutsideClick(event) {

        if (!app.contains(event.target)) {
            closeMenus();
        }

    }

    document.addEventListener(
        "click",
        handleOutsideClick
    );


    function handleKeyboard(event) {

        if (event.key === "F2") {

            event.preventDefault();

            newGame();

        }

        if (event.key === "Escape") {

            closeMenus();

        }

    }

    app.addEventListener(
        "keydown",
        handleKeyboard
    );


    /* ================================================
       27. INITIALIZATION
       ================================================ */

    setDifficulty("beginner");

    api.setTitle("Minesweeper");

    console.log("Minesweeper initialized.");


    /* ================================================
       28. CLEANUP
       ================================================ */

    return function cleanup() {

        stopTimer();

        document.removeEventListener(
            "click",
            handleOutsideClick
        );

        app.removeEventListener(
            "keydown",
            handleKeyboard
        );

        console.log("Minesweeper closed.");

    };

}
