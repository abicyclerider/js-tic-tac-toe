// Gameboard Module (IIFE - Immediately Invoked Function Expression)
const Gameboard = (() => {
    let board = ["", "", "", "", "", "", "", "", ""];

    const getBoard = () => board;

    const setMark = (index, mark) => {
        if (index >= 0 && index < 9 && board[index] === "") {
            board[index] = mark;
            return true;
        }
        return false;
    };

    const reset = () => {
        board = ["", "", "", "", "", "", "", "", ""]
    };

    return { getBoard, setMark, reset };
})();

const Player = (name, marker) => {
    return { name, marker }
}

// GameController Module (IIFE)
const GameController = (() => {
    let players = [];
    let currentPlayerIndex = 0;
    let gameOver = false;

    const startGame = (player1Name, player2Name) => {
        players = [Player(player1Name, "X"), Player(player2Name, "O")];
        currentPlayerIndex = 0;
        gameOver = false;
        Gameboard.reset();
    };

    const getCurrentPlayer = () => players[currentPlayerIndex];

    const switchPlayer = () => {
        currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
    };

    const checkWinner = () => {
        const board = Gameboard.getBoard();
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
            [0, 4, 8], [2, 4, 6]              // diagonals
        ];

        for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a]; // Return "X" or "O"
            }
        }
        return null; // No winner
    };

    const checkTie = () => {
        return Gameboard.getBoard().every(cell => cell !== "");
    };

    const playRound = (index) => {
        if (gameOver) return null;

        const currentPlayer = getCurrentPlayer();

        if (Gameboard.setMark(index, currentPlayer.marker)) {
            const winner = checkWinner();

            if (winner) {
                gameOver = true;
                return { type: "winner", player: currentPlayer };
            }

            if (checkTie()) {
                gameOver = true;
                return { type: "tie" };
            }

            switchPlayer();
            return { type: "continue" };
        }

        return null;
    };

    const isGameOver = () => gameOver;

    return { startGame, getCurrentPlayer, playRound, isGameOver };
})();

// DisplayController Module (IIFE - handles all DOM interactions)
const DisplayController = (() => {
    const gameboardDiv = document.getElementById("gameboard");
    const gameStatusDiv = document.querySelector(".game-status");
    const startBtn = document.getElementById("start-btn");
    const restartBtn = document.getElementById("restart-btn");
    const player1Input = document.getElementById("player1-name");
    const player2Input = document.getElementById("player2-name");

    const renderBoard = () => {
        gameboardDiv.innerHTML = "";
        const board = Gameboard.getBoard();

        board.forEach((cell, index) => {
            const cellDiv = document.createElement("div");
            cellDiv.classList.add("cell");
            cellDiv.dataset.index = index;
            cellDiv.textContent = cell;

            if (cell === "X") cellDiv.classList.add("x");
            if (cell === "O") cellDiv.classList.add("o");
            if (GameController.isGameOver()) cellDiv.classList.add("disabled");

            gameboardDiv.appendChild(cellDiv);
        });
    };

    const updateStatus = (message, className = "") => {
        gameStatusDiv.textContent = message;
        gameStatusDiv.className = "game-status " + className;
    };

    const handleCellClick = (e) => {
        if (!e.target.classList.contains("cell")) return;

        const index = parseInt(e.target.dataset.index);
        const result = GameController.playRound(index);

        if (result === null) return; // Invalid move

        renderBoard();

        if (result.type === "winner") {
            updateStatus(`${result.player.name} wins!`, "winner");
            restartBtn.style.display = "block";
        } else if (result.type === "tie") {
            updateStatus("It's a tie!", "tie");
            restartBtn.style.display = "block";
        } else {
            updateStatus(`${GameController.getCurrentPlayer().name}'s turn (${GameController.getCurrentPlayer().marker})`);
        }
    };

    const startGame = () => {
        const player1Name = player1Input.value.trim() || "Player 1";
        const player2Name = player2Input.value.trim() || "Player 2";

        GameController.startGame(player1Name, player2Name);
        renderBoard();
        updateStatus(`${GameController.getCurrentPlayer().name}'s turn (${GameController.getCurrentPlayer().marker})`);

        startBtn.style.display = "none";
        restartBtn.style.display = "block";
        player1Input.disabled = true;
        player2Input.disabled = true;
    };

    const restartGame = () => {
        startBtn.style.display = "block";
        restartBtn.style.display = "none";
        player1Input.disabled = false;
        player2Input.disabled = false;
        updateStatus("");
        Gameboard.reset();
        renderBoard();
    };

    // Event listeners
    gameboardDiv.addEventListener("click", handleCellClick);
    startBtn.addEventListener("click", startGame);
    restartBtn.addEventListener("click", restartGame);

    // Initial render
    renderBoard();

    return { renderBoard, updateStatus };
})();
