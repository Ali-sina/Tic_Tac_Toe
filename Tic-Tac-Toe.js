
 // Gameboard module using IIFE (module pattern)
        const Gameboard = (() => {
            let board = Array(9).fill('');

            const getBoard = () => board;
            
            const markCell = (index, marker) => {
                if (index >= 0 && index < 9 && board[index] === '') {
                    board[index] = marker;
                    return true;
                }
                return false;
            };
            
            const resetBoard = () => {
                board = Array(9).fill('');
            };
            
            const checkWinner = () => {
                const winPatterns = [
                    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
                    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
                    [0, 4, 8], [2, 4, 6]             // diagonals
                ];
                
                for (const pattern of winPatterns) {
                    const [a, b, c] = pattern;
                    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                        return {
                            winner: board[a],
                            winningCells: pattern
                        };
                    }
                }
                
                return board.includes('') ? null : { winner: 'Tie' };
            };
            
            return {
                getBoard,
                markCell,
                resetBoard,
                checkWinner
            };
        })();

        // Player factory
        const Player = (name, marker) => {
            let score = 0;
            
            const getName = () => name;
            const getMarker = () => marker;
            const getScore = () => score;
            const incrementScore = () => score++;
            
            return {
                getName,
                getMarker,
                getScore,
                incrementScore
            };
        };

        // DisplayController module using IIFE
        const DisplayController = (() => {
            const cells = document.querySelectorAll('.cell');
            const statusElement = document.getElementById('status');
            const player1ScoreElement = document.getElementById('player1-score');
            const player2ScoreElement = document.getElementById('player2-score');
            const tiesScoreElement = document.getElementById('ties-score');
            const player1NameElement = document.getElementById('player1-name');
            const player2NameElement = document.getElementById('player2-name');
            
            const renderBoard = (board) => {
                cells.forEach((cell, index) => {
                    cell.textContent = board[index];
                    cell.className = 'cell';
                    if (board[index] === 'X') {
                        cell.classList.add('x');
                    } else if (board[index] === 'O') {
                        cell.classList.add('o');
                    }
                });
            };
            
            const setCellClickListener = (callback) => {
                cells.forEach(cell => {
                    cell.addEventListener('click', () => {
                        callback(parseInt(cell.getAttribute('data-index')));
                    });
                });
            };
            
            const setStatus = (message) => {
                statusElement.textContent = message;
            };
            
            const updateScores = (player1Score, player2Score, tiesScore) => {
                player1ScoreElement.textContent = player1Score;
                player2ScoreElement.textContent = player2Score;
                tiesScoreElement.textContent = tiesScore;
            };
            
            const updatePlayerNames = (player1Name, player2Name) => {
                player1NameElement.textContent = player1Name;
                player2NameElement.textContent = player2Name;
            };
            
            const highlightWinningCells = (winningCells) => {
                winningCells.forEach(index => {
                    cells[index].style.backgroundColor = '#a3f7bf';
                });
            };
            
            return {
                renderBoard,
                setCellClickListener,
                setStatus,
                updateScores,
                updatePlayerNames,
                highlightWinningCells
            };
        })();

        // GameController module using IIFE
        const GameController = (() => {
            let player1, player2;
            let currentPlayer;
            let gameOver = false;
            let ties = 0;
            
            const startGame = (player1Name, player2Name) => {
                player1 = Player(player1Name, 'X');
                player2 = Player(player2Name, 'O');
                currentPlayer = player1;
                gameOver = false;
                
                Gameboard.resetBoard();
                DisplayController.renderBoard(Gameboard.getBoard());
                DisplayController.setStatus(`Current player: ${currentPlayer.getName()}`);
                DisplayController.updatePlayerNames(player1.getName(), player2.getName());
                DisplayController.updateScores(player1.getScore(), player2.getScore(), ties);
            };
            
            const switchPlayer = () => {
                currentPlayer = currentPlayer === player1 ? player2 : player1;
            };
            
            const playTurn = (cellIndex) => {
                if (gameOver) return;
                
                if (Gameboard.markCell(cellIndex, currentPlayer.getMarker())) {
                    DisplayController.renderBoard(Gameboard.getBoard());
                    
                    const result = Gameboard.checkWinner();
                    if (result) {
                        if (result.winner === 'Tie') {
                            ties++;
                            DisplayController.setStatus("It's a tie!");
                        } else {
                            currentPlayer.incrementScore();
                            DisplayController.setStatus(`${currentPlayer.getName()} wins!`);
                            if (result.winningCells) {
                                DisplayController.highlightWinningCells(result.winningCells);
                            }
                        }
                        gameOver = true;
                    } else {
                        switchPlayer();
                        DisplayController.setStatus(`Current player: ${currentPlayer.getName()}`);
                    }
                    
                    DisplayController.updateScores(player1.getScore(), player2.getScore(), ties);
                }
            };
            
            const isGameOver = () => gameOver;
            
            const getCurrentPlayer = () => currentPlayer;
            
            return {
                startGame,
                playTurn,
                isGameOver,
                getCurrentPlayer
            };
        })();

        // Set up event listeners
        document.getElementById('start-btn').addEventListener('click', () => {
            const player1Name = document.getElementById('player1').value || 'Player 1';
            const player2Name = document.getElementById('player2').value || 'Player 2';
            GameController.startGame(player1Name, player2Name);
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            const player1Name = document.getElementById('player1').value || 'Player 1';
            const player2Name = document.getElementById('player2').value || 'Player 2';
            GameController.startGame(player1Name, player2Name);
        });

        DisplayController.setCellClickListener((index) => {
            GameController.playTurn(index);
        });

        // Initialize the game
        GameController.startGame('Player 1', 'Player 2');