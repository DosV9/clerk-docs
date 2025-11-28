const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 게임 상수
const SCREEN_WIDTH = canvas.width;
const SCREEN_HEIGHT = canvas.height;

// 색상 정의
const COLORS = {
    BLACK: '#000000',
    GREEN: '#00FF00',
    YELLOW: '#FFFF00',
    BLUE: '#0000FF',
    WHITE: '#FFFFFF'
};

// 게임 객체들

// 용
const dragon = {
    x: (SCREEN_WIDTH - 50) / 2,
    y: (SCREEN_HEIGHT - 50) / 2,
    width: 50,
    height: 50,
    speed: 5,
    dx: 0,
    dy: 0
};

// 여의주
const yeouiju = {
    radius: 10
};

// 괴물
let monsters = [];
const MONSTER_COUNT = 5;
const monsterProto = {
    width: 40,
    height: 40,
    speed: 3
};

function createMonster() {
    return {
        x: Math.random() * (SCREEN_WIDTH - monsterProto.width),
        y: Math.random() * -100 - monsterProto.height,
        width: monsterProto.width,
        height: monsterProto.height,
        color: `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`
    };
}


for (let i = 0; i < MONSTER_COUNT; i++) {
    monsters.push(createMonster());
}

// 별
let stars = [];
const STAR_COUNT = 100;
for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
        x: Math.random() * SCREEN_WIDTH,
        y: Math.random() * SCREEN_HEIGHT,
        radius: 1
    });
}

// 번개
let lightningTimer = Math.random() * 180 + 120;
let lightningDuration = 0;

// 점수
let score = 0;

// 그리기 함수들
function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawText(text, x, y, color) {
    ctx.fillStyle = color;
    ctx.font = '24px sans-serif';
    ctx.fillText(text, x, y);
}

// 키보드 이벤트 처리
const keys = {};
document.addEventListener('keydown', (e) => keys[e.code] = true);
document.addEventListener('keyup', (e) => keys[e.code] = false);

function updateDragonPosition() {
    dragon.dx = 0;
    dragon.dy = 0;
    if (keys.ArrowLeft && dragon.x > 0) dragon.dx = -dragon.speed;
    if (keys.ArrowRight && dragon.x < SCREEN_WIDTH - dragon.width) dragon.dx = dragon.speed;
    if (keys.ArrowUp && dragon.y > 0) dragon.dy = -dragon.speed;
    if (keys.ArrowDown && dragon.y < SCREEN_HEIGHT - dragon.height) dragon.dy = dragon.speed;

    dragon.x += dragon.dx;
    dragon.y += dragon.dy;
}

function updateGameMechanics() {
    // 괴물 업데이트
    monsters.forEach(monster => {
        monster.y += monsterProto.speed;
        monster.color = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`;

        if (monster.y > SCREEN_HEIGHT) {
            Object.assign(monster, createMonster());
        }

        // 충돌 감지
        if (
            dragon.x < monster.x + monster.width &&
            dragon.x + dragon.width > monster.x &&
            dragon.y < monster.y + monster.height &&
            dragon.y + dragon.height > monster.y
        ) {
            score += 10;
            Object.assign(monster, createMonster());
        }
    });

    // 번개 업데이트
    lightningTimer--;
    if (lightningTimer <= 0) {
        if (Math.random() < 0.01) {
            lightningDuration = Math.random() * 10 + 5;
        }
        lightningTimer = Math.random() * 180 + 120;
    }
}


// 게임 루프
function gameLoop() {
    updateDragonPosition();
    updateGameMechanics();

    // 화면 그리기
    if (lightningDuration > 0) {
        drawRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, COLORS.WHITE);
        lightningDuration--;
    } else {
        drawRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, COLORS.BLACK);
    }

    // 바다 그리기
    drawRect(0, SCREEN_HEIGHT - 100, SCREEN_WIDTH, 100, COLORS.BLUE);

    // 별 그리기
    stars.forEach(star => {
        drawCircle(star.x, star.y, star.radius, COLORS.WHITE);
    });

    // 괴물 그리기
    monsters.forEach(monster => {
        drawRect(monster.x, monster.y, monster.width, monster.height, monster.color);
    });

    // 용 그리기
    drawRect(dragon.x, dragon.y, dragon.width, dragon.height, COLORS.GREEN);

    // 여의주 그리기
    const yeouijuX = dragon.x + dragon.width / 2;
    const yeouijuY = dragon.y - yeouiju.radius - 5;
    drawCircle(yeouijuX, yeouijuY, yeouiju.radius, COLORS.YELLOW);

    // 점수 표시
    drawText(`Score: ${score}`, 10, 30, COLORS.WHITE);


    requestAnimationFrame(gameLoop);
}

// 게임 시작
gameLoop();
