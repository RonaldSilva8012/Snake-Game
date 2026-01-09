const canvas = document.querySelector("canvas")
const ctx = canvas.getContext("2d")

const score = document.querySelector(".score--value")
const finalScore = document.querySelector(".final-score > span")
const menu = document.querySelector(".menu-screen")
const buttonPlay = document.querySelector(".btn-play")

const audio = new Audio('../assets/audio.mp3')

const size = 30
const initialPosition = { x: 0, y: 0 }
let snake = [initialPosition]

let direction, loopId

// Ajuste do canvas baseado no dispositivo
function ajustarCanvasParaDispositivo() {
    const isMobile = window.innerWidth <= 768
    if (isMobile) {
        const largura = Math.floor(window.innerWidth / size) * size
        const altura = Math.floor(window.innerHeight / size) * size
        canvas.width = largura
        canvas.height = altura
    } else {
        canvas.width = 600
        canvas.height = 600
    }
}
ajustarCanvasParaDispositivo()

const incrementScore = () => {
    score.innerText = +score.innerText + 10
}

const randomNumber = (min, max) => {
    return Math.round(Math.random() * (max - min) + min)
}

const randomPosition = () => {
    const numberX = randomNumber(0, canvas.width - size)
    const numberY = randomNumber(0, canvas.height - size)

    return {
        x: Math.floor(numberX / size) * size,
        y: Math.floor(numberY / size) * size
    }
}

const randomColor = () => {
    const red = randomNumber(0, 255)
    const green = randomNumber(0, 255)
    const blue = randomNumber(0, 255)

    return `rgb(${red}, ${green}, ${blue})`
}

const food = {
    ...randomPosition(),
    color: randomColor()
}

const drawFood = () => {
    const { x, y, color } = food
    ctx.shadowColor = color
    ctx.shadowBlur = 6
    ctx.fillStyle = color
    ctx.fillRect(x, y, size, size)
    ctx.shadowBlur = 0
}

const drawSnake = () => {
    ctx.fillStyle = "#ddd"
    snake.forEach((position, index) => {
        ctx.fillStyle = (index === snake.length - 1) ? "white" : "#ddd"
        ctx.fillRect(position.x, position.y, size, size)
    })
}

const moveSnake = () => {
    const head = snake[snake.length - 1]
    if (!direction) return

    if (direction === "right") snake.push({ x: head.x + size, y: head.y })
    if (direction === "left") snake.push({ x: head.x - size, y: head.y })
    if (direction === "down") snake.push({ x: head.x, y: head.y + size })
    if (direction === "up") snake.push({ x: head.x, y: head.y - size })

    drawSnake()
    snake.shift()
}

const drawGrid = () => {
    ctx.lineWidth = 1
    ctx.strokeStyle = "#191919"

    for (let i = size; i < canvas.width; i += size) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i, canvas.height)
        ctx.stroke()
    }

    for (let i = size; i < canvas.height; i += size) {
        ctx.beginPath()
        ctx.moveTo(0, i)
        ctx.lineTo(canvas.width, i)
        ctx.stroke()
    }
}

const chackEat = () => {
    const head = snake[snake.length - 1]

    if (head.x === food.x && head.y === food.y) {
        incrementScore()
        snake.push(head)
        audio.play()

        let pos = randomPosition()
        while (snake.find(position => position.x === pos.x && position.y === pos.y)) {
            pos = randomPosition()
        }

        food.x = pos.x
        food.y = pos.y
        food.color = randomColor()
    }
}

const checkCollision = () => {
    const head = snake[snake.length - 1]
    const canvasLimit = { x: canvas.width - size, y: canvas.height - size }
    const neckIndex = snake.length - 2

    const wallCollision = head.x < 0 || head.x > canvasLimit.x || head.y < 0 || head.y > canvasLimit.y
    const selfCollision = snake.find((position, index) =>
        index < neckIndex && position.x === head.x && position.y === head.y)

    if (wallCollision || selfCollision) {
        gameOver()
    }
}

const gameOver = () => {
    direction = undefined
    menu.style.display = "flex"
    finalScore.innerText = score.innerText
    canvas.style.filter = "blur(4px)"
}

const gameLoop = () => {
    clearInterval(loopId)
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    drawFood()
    drawGrid()
    moveSnake()
    drawSnake()
    chackEat()
    checkCollision()

    loopId = setTimeout(gameLoop, 150)
}

gameLoop()

// Teclado (PC)
document.addEventListener("keydown", ({ key }) => {
    if (key === "ArrowRight" && direction !== "left") direction = "right"
    if (key === "ArrowLeft" && direction !== "right") direction = "left"
    if (key === "ArrowDown" && direction !== "up") direction = "down"
    if (key === "ArrowUp" && direction !== "down") direction = "up"
})

// Swipe (mobile)
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    let touchStartX = 0
    let touchStartY = 0

    canvas.addEventListener("touchstart", (e) => {
        const touch = e.touches[0]
        touchStartX = touch.clientX
        touchStartY = touch.clientY
    })

    canvas.addEventListener("touchend", (e) => {
        const touch = e.changedTouches[0]
        const deltaX = touch.clientX - touchStartX
        const deltaY = touch.clientY - touchStartY

        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX > 30 && direction !== "left") direction = "right"
            if (deltaX < -30 && direction !== "right") direction = "left"
        } else {
            if (deltaY > 30 && direction !== "up") direction = "down"
            if (deltaY < -30 && direction !== "down") direction = "up"
        }
    })
}

buttonPlay.addEventListener("click", () => {
    score.innerText = "00"
    menu.style.display = "none"
    canvas.style.filter = "none"
    snake = [initialPosition]
})
