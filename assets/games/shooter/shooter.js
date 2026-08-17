/* ============================
   SPASO Cyberpunk Shooter
   BOUNDARY + ENEMY MOVEMENT FIX
   ============================ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// =====================================================
// CANVAS
// =====================================================

function resizeGame() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Keep player inside new screen size
    if (typeof player !== "undefined") {
        player.x = Math.max(
            boundary.padding + player.size,
            Math.min(
                canvas.width - boundary.padding - player.size,
                player.x
            )
        );

        player.y = Math.max(
            boundary.padding + player.size,
            Math.min(
                canvas.height - boundary.padding - player.size,
                player.y
            )
        );
    }
}

window.addEventListener("resize", resizeGame);


// =====================================================
// GAME STATE
// =====================================================

let gameRunning = false;
let wave = 1;


// =====================================================
// GAME BOUNDARY
// =====================================================

const boundary = {
    padding: 40
};


// =====================================================
// PLAYER
// =====================================================

let player = {
    x: 0,
    y: 0,

    size: 22,

    speed: 4,

    hp: 100
};


// Set player after canvas exists
resizeGame();

player.x = canvas.width / 2;
player.y = canvas.height / 2;


// =====================================================
// OBJECTS
// =====================================================

let bullets = [];
let enemies = [];


// =====================================================
// INPUT
// =====================================================

let mouseX = 0;
let mouseY = 0;

let keys = {};


// =====================================================
// EVENTS
// =====================================================

window.addEventListener("mousemove", (e) => {

    mouseX = e.clientX;
    mouseY = e.clientY;

});


window.addEventListener("keydown", (e) => {

    keys[e.key.toLowerCase()] = true;

});


window.addEventListener("keyup", (e) => {

    keys[e.key.toLowerCase()] = false;

});


window.addEventListener("mousedown", shoot);


// =====================================================
// SHOOT
// =====================================================

function shoot() {

    if (!gameRunning) return;


    const angle = Math.atan2(
        mouseY - player.y,
        mouseX - player.x
    );


    bullets.push({

        x: player.x,
        y: player.y,

        dx: Math.cos(angle) * 8,
        dy: Math.sin(angle) * 8,

        size: 6

    });

}


// =====================================================
// SPAWN WAVE
// =====================================================

function spawnWave() {

    const count = 4 + wave * 2;


    for (let i = 0; i < count; i++) {

        let ex;
        let ey;

        let safe = false;


        // =============================================
        // Spawn enemies INSIDE boundary
        // =============================================

        while (!safe) {

            ex =
                boundary.padding +
                Math.random() *
                (
                    canvas.width -
                    boundary.padding * 2
                );


            ey =
                boundary.padding +
                Math.random() *
                (
                    canvas.height -
                    boundary.padding * 2
                );


            // Don't spawn too close to player

            if (
                Math.hypot(
                    ex - player.x,
                    ey - player.y
                ) > 200
            ) {

                safe = true;

            }

        }


        enemies.push({

            x: ex,
            y: ey,

            size: 20,

            speed:
                1 +
                wave * 0.25,

            hp:
                20 +
                wave * 5

        });

    }

}


// =====================================================
// UPDATE LOOP
// =====================================================

function update() {

    if (!gameRunning) return;


    // =================================================
    // PLAYER MOVEMENT
    // =================================================

    if (keys["w"]) {
        player.y -= player.speed;
    }

    if (keys["s"]) {
        player.y += player.speed;
    }

    if (keys["a"]) {
        player.x -= player.speed;
    }

    if (keys["d"]) {
        player.x += player.speed;
    }


    // =================================================
    // PLAYER BOUNDARY
    // =================================================

    player.x = Math.max(

        boundary.padding + player.size,

        Math.min(

            canvas.width -
            boundary.padding -
            player.size,

            player.x

        )

    );


    player.y = Math.max(

        boundary.padding + player.size,

        Math.min(

            canvas.height -
            boundary.padding -
            player.size,

            player.y

        )

    );


    // =================================================
    // BULLETS
    // =================================================

    for (
        let i = bullets.length - 1;
        i >= 0;
        i--
    ) {

        const b = bullets[i];


        b.x += b.dx;
        b.y += b.dy;


        // Remove bullets outside boundary

        if (

            b.x <
            boundary.padding ||

            b.x >
            canvas.width -
            boundary.padding ||

            b.y <
            boundary.padding ||

            b.y >
            canvas.height -
            boundary.padding

        ) {

            bullets.splice(i, 1);

        }

    }


    // =================================================
    // ENEMIES
    // =================================================

    for (
        let i = enemies.length - 1;
        i >= 0;
        i--
    ) {

        const e = enemies[i];


        // =============================================
        // Calculate direction to player
        // =============================================

        const dx =
            player.x - e.x;

        const dy =
            player.y - e.y;

        const distance =
            Math.hypot(dx, dy);


        // =============================================
        // ENEMY MOVEMENT
        // =============================================

        if (distance > 0) {

            const directionX =
                dx / distance;

            const directionY =
                dy / distance;


            e.x +=
                directionX *
                e.speed;

            e.y +=
                directionY *
                e.speed;

        }


        // =============================================
        // ENEMY BOUNDARY
        // =============================================

        e.x = Math.max(

            boundary.padding + e.size,

            Math.min(

                canvas.width -
                boundary.padding -
                e.size,

                e.x

            )

        );


        e.y = Math.max(

            boundary.padding + e.size,

            Math.min(

                canvas.height -
                boundary.padding -
                e.size,

                e.y

            )

        );


        // =============================================
        // ENEMY → PLAYER COLLISION
        // =============================================

        const playerDistance =
            Math.hypot(
                player.x - e.x,
                player.y - e.y
            );


        if (
            playerDistance <
            player.size + e.size
        ) {

            player.hp -= 0.3;


            player.hp =
                Math.max(
                    0,
                    player.hp
                );


            const healthBar =
                document.getElementById(
                    "healthBar"
                );


            if (healthBar) {

                healthBar.style.width =
                    player.hp + "%";

            }

        }


        // =============================================
        // BULLET → ENEMY
        // =============================================

        for (
            let bi = bullets.length - 1;
            bi >= 0;
            bi--
        ) {

            const b = bullets[bi];


            const hitDistance =
                Math.hypot(
                    b.x - e.x,
                    b.y - e.y
                );


            if (
                hitDistance <
                e.size + b.size
            ) {

                e.hp -= 12;


                bullets.splice(
                    bi,
                    1
                );


                // One bullet = one hit

                break;

            }

        }


        // =============================================
        // REMOVE DEAD ENEMY
        // =============================================

        if (e.hp <= 0) {

            enemies.splice(
                i,
                1
            );

        }

    }


    // =================================================
    // NEXT WAVE
    // =================================================

    if (enemies.length === 0) {

        wave++;


        const waveInfo =
            document.getElementById(
                "waveInfo"
            );


        if (waveInfo) {

            waveInfo.textContent =
                "Wave " + wave;

        }


        spawnWave();

    }


    // =================================================
    // PLAYER DEATH
    // =================================================

    if (player.hp <= 0) {

        endGame();

        return;

    }


    // =================================================
    // DRAW
    // =================================================

    draw();


    requestAnimationFrame(update);

}


// =====================================================
// DRAW
// =====================================================

function draw() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // =================================================
    // BOUNDARY
    // =================================================

    ctx.save();


    ctx.strokeStyle =
        "rgba(0, 255, 174, 0.65)";


    ctx.lineWidth = 2;


    ctx.shadowBlur = 12;

    ctx.shadowColor =
        "#00ffae";


    ctx.strokeRect(

        boundary.padding,

        boundary.padding,

        canvas.width -
        boundary.padding * 2,

        canvas.height -
        boundary.padding * 2

    );


    ctx.restore();


    // =================================================
    // PLAYER
    // =================================================

    ctx.save();


    ctx.shadowBlur = 20;

    ctx.shadowColor =
        "#00ffae";


    ctx.fillStyle =
        "#00ffae";


    ctx.beginPath();


    ctx.arc(

        player.x,

        player.y,

        player.size,

        0,

        Math.PI * 2

    );


    ctx.fill();


    ctx.restore();


    // =================================================
    // BULLETS
    // =================================================

    bullets.forEach((b) => {

        ctx.save();


        ctx.fillStyle =
            "#00ffae";


        ctx.shadowBlur = 10;

        ctx.shadowColor =
            "#00ffae";


        ctx.beginPath();


        ctx.arc(

            b.x,

            b.y,

            b.size,

            0,

            Math.PI * 2

        );


        ctx.fill();


        ctx.restore();

    });


    // =================================================
    // ENEMIES
    // =================================================

    enemies.forEach((e) => {

        ctx.save();


        ctx.fillStyle =
            "#ff0066";


        ctx.shadowBlur = 15;

        ctx.shadowColor =
            "#ff0066";


        ctx.beginPath();


        ctx.arc(

            e.x,

            e.y,

            e.size,

            0,

            Math.PI * 2

        );


        ctx.fill();


        ctx.restore();

    });

}


// =====================================================
// START GAME
// =====================================================

function startGame() {

    const startScreen =
        document.getElementById(
            "startScreen"
        );


    if (startScreen) {

        startScreen.style.display =
            "none";

    }


    // Reset

    wave = 1;

    player.hp = 100;

    player.x =
        canvas.width / 2;

    player.y =
        canvas.height / 2;

    enemies = [];

    bullets = [];


    const healthBar =
        document.getElementById(
            "healthBar"
        );


    if (healthBar) {

        healthBar.style.width =
            "100%";

    }


    const waveInfo =
        document.getElementById(
            "waveInfo"
        );


    if (waveInfo) {

        waveInfo.textContent =
            "Wave 1";

    }


    gameRunning = true;


    spawnWave();


    update();

}


// =====================================================
// END GAME
// =====================================================

function endGame() {

    gameRunning = false;


    const finalScore =
        document.getElementById(
            "finalScore"
        );


    if (finalScore) {

        finalScore.textContent =
            "Waves Survived: " +
            Math.max(0, wave - 1);

    }


    const gameOver =
        document.getElementById(
            "gameOver"
        );


    if (gameOver) {

        gameOver.style.display =
            "flex";

    }

}


// =====================================================
// RESTART
// =====================================================

function restartGame() {

    location.reload();

}