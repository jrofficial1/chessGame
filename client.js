let canvas = document.getElementById('canvas')
let ctx = canvas.getContext('2d')

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

alert("for commit");

let cells = [];
let pieces = [];
let assets = [];
let client = {
    mouseX: 0,
    mouseY: 0
}

const boardCells = 8;


var mouseDown = false,
    holdingPiece,
    lastCollisionCell

function drawRect(obj) {
    ctx.save()
    ctx.beginPath();
    ctx.translate(obj.x, obj.y);
    ctx.globalAlpha = 0.5;
    ctx.rect(0, 0, obj.width, obj.height);
    ctx.fillStyle = 'green';
    ctx.fill();
    ctx.restore()
}

function drawBackground(colour) {
    ctx.save()
    ctx.beginPath();
    ctx.rect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = colour;
    ctx.fill()
    ctx.restore()
}

// drawRect(500, 500, 'red')

let loadImg = (url) => {
    var img = new Image()
    img.src = url;
    return img;
}

function drawBoardCell(obj) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.beginPath();
    ctx.rect(0, 0, obj.width, obj.height);
    ctx.fillStyle = obj.colour;
    ctx.fill();
    ctx.restore();
}

function drawPiece(obj) {
    let pieceImg;
    if (!assets[obj.colour+obj.imgName]) {
        var img = loadImg(`./assets/pieces/maya/${obj.colour+obj.imgName}.png`)
        assets[obj.colour+obj.imgName] = img;
        pieceImg = img;
    } else {
        pieceImg = assets[obj.colour+obj.imgName];
    }
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.drawImage(pieceImg, 0, 0, obj.width, obj.height)
    ctx.restore();
    // drawRect(obj)
}

function generateBoardCells(rows, columns) {
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < columns; j++) {
            var cellColour = ((i+j) % 2) ? '#363333' : 'white';
            var cell = {
                x: (canvas.width / 3 + 20) + j * 75,
                y: canvas.height / 5 + i * 75,
                width: 75,
                height: 75,
                colour: cellColour,
            }
            if (!cells[i]) cells[i] = [];
            cells[i][j] = cell;
        }
    }
}

function generateBoardPieces(rows, columns) {
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < columns; j++) {
            // var cellColour = ((i+j) % 2) ? 'b' : 'w';
            var cellColour = i < 2 ? 'b' : i > 5 ? 'w' : undefined;
            if (cellColour == undefined) {
                continue;
            }
            var piece = {
                x: (canvas.width / 3 + 20) + j * 75,
                y: canvas.height / 5 + i * 75,
                width: 75,
                height: 75,
                colour: cellColour,
                imgName: 'k',
                cell: cells[i][j],
                row: i,
            }
            cells[i][j].piece = piece; 
            if (!pieces[i]) pieces[i] = [];
            pieces[i][j] = piece;
        }
    }
}

function drawChessBoard(rows, columns) {
    for (let i = 0; i < rows; i++) { 
        for (let j = 0; j < columns; j++) {
            drawBoardCell(cells[i][j]);
        }
    }
    for (let i = 0; i < rows; i++) { 
        for (let j = 0; j < columns; j++) {
            if (pieces[i] && pieces[i][j]) {    
                if ((mouseHoverPieceTest(pieces[i][j]) || holdingPiece) && mouseDown && (!holdingPiece || holdingPiece == pieces[i][j])) {
                    movePiece(pieces[i][j])
                }

                drawPiece(pieces[i][j])
            }
        }
    }
}

function collisionCheck() {
    if (!holdingPiece) return;
    // for (const row of Object.values(pieces)) {
    //     for (const p1 of row) {
    for (const row of Object.values(cells)) {
        for (const cell of row) {
            if (collisionBetweenPiecesTest(holdingPiece, cell)) {
                if (lastCollisionCell) {
                    var distance1 = Math.hypot(holdingPiece.x - cell.x, holdingPiece.y - cell.y);
                    var distance2 = Math.hypot(holdingPiece.x - lastCollisionCell.x, holdingPiece.y - lastCollisionCell.y)
                    if (distance1 < distance2) {
                        lastCollisionCell = cell;
                        if (!lastCollisionCell.piece) {
                            lastCollisionCell.piece = holdingPiece;
                        }
                        // lastCollisionCell.piece = holdingPiece;
                    }
                    continue;

                }
                lastCollisionCell = cell;
                // lastCollisionCell.piece = holdingPiece;

                // console.log(pieces[p2.row].indexOf(p2));
                // pieces.splice(pieces[p2.row].indexOf(p2), 1);
            }
        }
    }
        // }
    // }
}

generateBoardCells(boardCells, boardCells);

generateBoardPieces(boardCells, boardCells);

canvas.addEventListener('mousemove', (e) => {
    client.mouseX = e.clientX;
    client.mouseY = e.clientY;
})

canvas.addEventListener('mousedown', (e) => {
    mouseDown = true;
})

canvas.addEventListener('mouseup', (e) => {
    console.log(lastCollisionCell);
    
    takePiece(lastCollisionCell)
    if (lastCollisionCell) {
        holdingPiece.x = lastCollisionCell.x;
        holdingPiece.y = lastCollisionCell.y
    }
    mouseDown = false;
    holdingPiece = undefined;
    lastCollisionCell = undefined;
})

let mouseHoverPieceTest = (piece) => {
    if (piece.x - client.mouseX <= 0 && client.mouseX - piece.x <= piece.width && piece.y - client.mouseY <= 0 && client.mouseY - piece.y <= piece.height) {
        return true;
    }
    return false;
}

let collisionBetweenPiecesTest = (piece1, piece2) => {
    return (
        piece1.x < piece2.x + piece2.width && 
        piece1.x + piece1.width > piece2.x && 
        piece1.y < piece2.y + piece2.height && 
        piece1.y + piece1.height > piece2.y  
    );
};

let movePiece = (piece) => {
    holdingPiece = piece;
    piece.x = client.mouseX - piece.width/2;
    piece.y = client.mouseY - piece.height/2;
}

let takePiece = (cell) => {
    if (!cell || !cell.piece || cell.piece == holdingPiece) return;
    pieces[cell.piece.row].splice(pieces[cell.piece.row].indexOf(cell.piece), 1);
    cell.piece = undefined;
}

setInterval(() => {
    collisionCheck()
}, 50)

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    drawBackground('grey')
    drawChessBoard(boardCells, boardCells);
    requestAnimationFrame(gameLoop)
}

requestAnimationFrame(gameLoop)


