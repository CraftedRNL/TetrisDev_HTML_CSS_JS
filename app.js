document.addEventListener('DOMContentLoaded', () => {
    const grid = document.querySelector('.grid');
    const container = document.querySelector('.container');
    let squares = Array.from(document.querySelectorAll('.grid div'));
    const scoreDisplay = document.querySelector('#score');
    const startBtn = document.querySelector('#start-button');
    const width = 10;
    
    let timerId;
    let score = 0;
    let currentPosition = 4;
    let currentRotation = 0;

    const colors = [
        '#FFC800',
        '#ED6A5A',
        '#60495A',
        '#38A3A5',
        '#7DBA60',
        '#A75A5A',
        '#C2D11B'
    ];
    
    // Balanced, jitter-free Main Grid Tetromino Layouts
    const lTetromino = [
        [1, width+1, width*2+1, 2],           
        [width, width+1, width+2, width*2+2], 
        [1, width+1, width*2+1, width*2],     
        [0, width, width+1, width+2]          
    ];
    const zTetromino = [
        [0, 1, width+1, width+2],             
        [2, width+1, width+2, width*2+1],     
        [0, 1, width+1, width+2],
        [2, width+1, width+2, width*2+1]
    ];
    const tTetromino = [
        [1, width, width+1, width+2],         
        [1, width+1, width+2, width*2+1],     
        [width, width+1, width+2, width*2+1], 
        [1, width, width+1, width*2+1]        
    ];
    const oTetromino = [
        [0, 1, width, width+1],
        [0, 1, width, width+1],
        [0, 1, width, width+1],
        [0, 1, width, width+1]
    ];
    const iTetromino = [
        [1, width+1, width*2+1, width*3+1],
        [width, width+1, width+2, width+3],
        [1, width+1, width*2+1, width*3+1],
        [width, width+1, width+2, width+3]
    ];
    const jTetromino = [
        [1, width+1, width*2+1, width*2+2],   
        [width, width+1, width+2, width*2],   
        [0, 1, width+1, width*2+1],           
        [2, width, width+1, width+2]          
    ];
    const sTetromino = [
        [1, 2, width, width+1],               
        [0, width, width+1, width*2+1],       
        [1, 2, width, width+1],
        [0, width, width+1, width*2+1]
    ];

    const theTetrominoes = [lTetromino, zTetromino, tTetromino, oTetromino, iTetromino, jTetromino, sTetromino];
    
    let random = Math.floor(Math.random() * theTetrominoes.length);
    let nextRandom = Math.floor(Math.random() * theTetrominoes.length);
    let current = theTetrominoes[random][currentRotation];
    
    function draw() {
        current.forEach(index => {
            if (squares[currentPosition + index]) {
                squares[currentPosition + index].classList.add('tetromino');
                squares[currentPosition + index].style.backgroundColor = colors[random];
            }
        });
        grid.style.background = `linear-gradient(180deg, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, ${colors[random]} 0%, black 100%)`;
        grid.style.backgroundSize = '20px 20px, 20px 20px, 100% 100%';
        grid.style.backgroundPosition = '0 0, 0 0, 0 0';
    }
    
    function undraw() {
        current.forEach(index => {
            if (squares[currentPosition + index]) {
                squares[currentPosition + index].classList.remove('tetromino');
                squares[currentPosition + index].style.backgroundColor = '';
            }
        });
    }
    
    function control(e) {
        if (timerId) {
            if (e.key === 'ArrowLeft') {
                moveLeft();
            } else if (e.key === 'ArrowUp') {
                rotate();
            } else if (e.key === 'ArrowRight') {
                moveRight();
            } else if (e.key === 'ArrowDown') {
                moveDown();
            }
        }   
    }
    document.addEventListener('keydown', control);
    
    function moveDown() {
        undraw();
        currentPosition += width;
        draw();
        freeze();
    }

    function freeze() {
        const hittingBottom = current.some(index => {
            const nextIndex = currentPosition + index + width;
            return nextIndex >= squares.length || squares[nextIndex].classList.contains('taken');
        });

        if (hittingBottom) {
            current.forEach(index => squares[currentPosition + index].classList.add('taken'));
            
            random = nextRandom;
            nextRandom = Math.floor(Math.random() * theTetrominoes.length);
            currentRotation = 0; 
            current = theTetrominoes[random][currentRotation];
            currentPosition = 4;
            
            if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
                scoreDisplay.innerHTML = 'end';
                clearInterval(timerId);
                timerId = null;
                return;
            }

            draw();
            displayShape();
            addScore();
        }
    }
    
    function moveLeft() {
        undraw();
        const isAtLeftEdge = current.some(index => (currentPosition + index) % width === 0);
        if (!isAtLeftEdge) currentPosition -= 1;
        if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            currentPosition += 1;
        }
        draw();
    }

    function moveRight() {
        undraw();
        const isAtRightEdge = current.some(index => (currentPosition + index) % width === width - 1);
        if (!isAtRightEdge) currentPosition += 1;
        if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            currentPosition -= 1;
        }
        draw();
    }   
    
    function rotate() {
        undraw();
        const oldRotation = currentRotation;
        currentRotation = (currentRotation + 1) % theTetrominoes[random].length;
        current = theTetrominoes[random][currentRotation];
        
        checkRotatedPosition();

        const invalidRotation = current.some(index => 
            currentPosition + index >= squares.length || 
            squares[currentPosition + index].classList.contains('taken')
        );

        if (invalidRotation) {
            currentRotation = oldRotation;
            current = theTetrominoes[random][currentRotation];
        }
        draw();
    }

    function checkRotatedPosition() {
        const isAtLeft = current.some(index => (currentPosition + index) % width === 0);
        const isAtRight = current.some(index => (currentPosition + index) % width === width - 1);
        
        if (isAtLeft && isAtRight) {
            if ((currentPosition % width) > 5) {
                currentPosition -= 1;
            } else {
                currentPosition += 1;
            }
            checkRotatedPosition();
        }
    }
    
    // Auto-Injector: Builds mini-grid layout instantly if HTML structure is blank
    const miniGrid = document.querySelector('.mini-grid');
    if (miniGrid && miniGrid.children.length === 0) {
        for (let i = 0; i < 16; i++) {
            const div = document.createElement('div');
            miniGrid.appendChild(div);
        }
    }

    const displaySquares = document.querySelectorAll('.mini-grid div');
    const displayWidth = 4;
    const displayIndex = 0;

    // Correctly scaled 4x4 Mini-Grid offsets matching the main shapes
    const upNextTetrominoes = [
        [1, displayWidth+1, displayWidth*2+1, 2],                 // lTetromino
        [0, 1, displayWidth+1, displayWidth+2],                   // zTetromino
        [1, displayWidth, displayWidth+1, displayWidth+2],        // tTetromino
        [0, 1, displayWidth, displayWidth+1],                     // oTetromino
        [1, displayWidth+1, displayWidth*2+1, displayWidth*3+1],   // iTetromino
        [1, displayWidth+1, displayWidth*2+1, displayWidth*2+2],   // jTetromino
        [1, 2, displayWidth, displayWidth+1]                      // sTetromino
    ];
    
    function displayShape() {
        displaySquares.forEach(square => {
            square.classList.remove('tetromino');
            square.style.backgroundColor = '';
        });
        upNextTetrominoes[nextRandom].forEach(index => {
            if (displaySquares[displayIndex + index]) {
                displaySquares[displayIndex + index].classList.add('tetromino');
                displaySquares[displayIndex + index].style.backgroundColor = colors[nextRandom];
            }
        });
    }

    function resetGame() {
        for (let i = 0; i < 200; i++) {
            if (squares[i]) {
                squares[i].classList.remove('taken', 'tetromino');
                squares[i].style.backgroundColor = '';
            }
        }
        score = 0;
        scoreDisplay.innerHTML = score;
        currentPosition = 4;
        currentRotation = 0;
        random = Math.floor(Math.random() * theTetrominoes.length);
        nextRandom = Math.floor(Math.random() * theTetrominoes.length);
        current = theTetrominoes[random][currentRotation];
        grid.style.background = '';
    }
    
    startBtn.addEventListener('click', () => {
        if (scoreDisplay.innerHTML === 'end') {
            resetGame();
        }
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        } else {
            draw();
            timerId = setInterval(moveDown, 1000);
            displayShape(); 
        }
    });
    
    function addScore() {
        // Changed upper guard to 200 to clear the absolute bottom row of the board
        for (let i = 0; i < 200; i += width) {
            const row = [i, i+1, i+2, i+3, i+4, i+5, i+6, i+7, i+8, i+9];
            if (row.every(index => squares[index] && squares[index].classList.contains('taken'))) {
                score += 10;
                scoreDisplay.innerHTML = score;
                row.forEach(index => {
                    squares[index].classList.remove('taken', 'tetromino');
                    squares[index].style.backgroundColor = '';
                });
                const squaresRemoved = squares.splice(i, width);
                squares = squaresRemoved.concat(squares);
                squares.forEach(cell => grid.appendChild(cell));
                
                i -= width; 
            }
        }
    }
});