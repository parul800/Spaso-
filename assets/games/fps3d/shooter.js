window.addEventListener("load", () => {

    console.log("SPASO GAME ENGINE LOADED");

    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");

    const startBtn = document.getElementById("startBtn");
    const startScreen = document.getElementById("startScreen");
    const gameOver = document.getElementById("gameOver");
    const hpText = document.getElementById("hp");
    const waveText = document.getElementById("wave");
    const finalScore = document.getElementById("finalScore");


    /* =========================
       CANVAS
    ========================= */

    function resize() {

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

    }

    resize();

    window.addEventListener("resize", resize);


    /* =========================
       GAME
    ========================= */

    let running = false;

    let wave = 1;

    let hp = 100;

    let score = 0;

    let bullets = [];

    let enemies = [];


    /* =========================
       PLAYER
    ========================= */

    const player = {

        x: canvas.width / 2,

        y: canvas.height / 2,

        radius: 18,

        speed: 5

    };


    /* =========================
       BOUNDARY
    ========================= */

    const boundary = 50;


    /* =========================
       INPUT
    ========================= */

    const keys = {};

    let mouseX = canvas.width / 2;

    let mouseY = canvas.height / 2;

    let shooting = false;


    window.addEventListener("keydown", e => {

        keys[e.key.toLowerCase()] = true;

    });


    window.addEventListener("keyup", e => {

        keys[e.key.toLowerCase()] = false;

    });


    window.addEventListener("mousemove", e => {

        mouseX = e.clientX;

        mouseY = e.clientY;

    });


    window.addEventListener("mousedown", e => {

        if (e.button === 0) {

            shooting = true;

        }

    });


    window.addEventListener("mouseup", e => {

        if (e.button === 0) {

            shooting = false;

        }

    });


    /* =========================
       START
    ========================= */

    startBtn.addEventListener("click", () => {

        console.log("GAME STARTED");

        startScreen.style.display = "none";

        gameOver.style.display = "none";

        running = true;

        wave = 1;

        hp = 100;

        score = 0;

        bullets = [];

        enemies = [];

        player.x = canvas.width / 2;

        player.y = canvas.height / 2;

        updateHUD();

        spawnWave();

        requestAnimationFrame(gameLoop);

    });


    /* =========================
       SPAWN WAVE
    ========================= */

    function spawnWave() {

        const amount =
            3 + wave * 2;


        for (
            let i = 0;
            i < amount;
            i++
        ) {

            spawnEnemy();

        }

    }


    /* =========================
       SPAWN ENEMY
    ========================= */

    function spawnEnemy() {

        let x;
        let y;

        const side =
            Math.floor(
                Math.random() * 4
            );


        if (side === 0) {

            x =
                boundary +
                Math.random() *
                (
                    canvas.width -
                    boundary * 2
                );

            y =
                boundary;

        }

        else if (side === 1) {

            x =
                canvas.width -
                boundary;

            y =
                boundary +
                Math.random() *
                (
                    canvas.height -
                    boundary * 2
                );

        }

        else if (side === 2) {

            x =
                boundary +
                Math.random() *
                (
                    canvas.width -
                    boundary * 2
                );

            y =
                canvas.height -
                boundary;

        }

        else {

            x =
                boundary;

            y =
                boundary +
                Math.random() *
                (
                    canvas.height -
                    boundary * 2
                );

        }


        enemies.push({

            x: x,

            y: y,

            radius: 18,

            speed:
                1 +
                wave * 0.15,

            hp:
                30 +
                wave * 5

        });

    }


    /* =========================
       PLAYER MOVEMENT
    ========================= */

    function updatePlayer() {

        let dx = 0;

        let dy = 0;


        if (keys["w"]) dy--;

        if (keys["s"]) dy++;

        if (keys["a"]) dx--;

        if (keys["d"]) dx++;


        if (dx !== 0 || dy !== 0) {

            const length =
                Math.hypot(dx, dy);

            dx /= length;

            dy /= length;


            player.x +=
                dx * player.speed;

            player.y +=
                dy * player.speed;

        }


        /* Boundary */

        player.x = Math.max(
            boundary +
            player.radius,

            Math.min(
                canvas.width -
                boundary -
                player.radius,

                player.x
            )
        );


        player.y = Math.max(
            boundary +
            player.radius,

            Math.min(
                canvas.height -
                boundary -
                player.radius,

                player.y
            )
        );

    }


    /* =========================
       SHOOT
    ========================= */

    function shoot() {

        if (!shooting) return;


        const angle =
            Math.atan2(
                mouseY - player.y,
                mouseX - player.x
            );


        bullets.push({

            x: player.x,

            y: player.y,

            dx:
                Math.cos(angle) * 12,

            dy:
                Math.sin(angle) * 12,

            radius: 4

        });

    }


    /* =========================
       UPDATE BULLETS
    ========================= */

    function updateBullets() {

        bullets.forEach(
            bullet => {

                bullet.x +=
                    bullet.dx;

                bullet.y +=
                    bullet.dy;

            }
        );


        bullets =
            bullets.filter(
                bullet =>

                    bullet.x > 0 &&
                    bullet.x < canvas.width &&
                    bullet.y > 0 &&
                    bullet.y < canvas.height

            );

    }


    /* =========================
       UPDATE ENEMIES
    ========================= */

    function updateEnemies() {

        enemies.forEach(
            enemy => {

                const dx =
                    player.x -
                    enemy.x;

                const dy =
                    player.y -
                    enemy.y;


                const distance =
                    Math.hypot(
                        dx,
                        dy
                    );


                if (distance > 1) {

                    enemy.x +=
                        dx /
                        distance *
                        enemy.speed;

                    enemy.y +=
                        dy /
                        distance *
                        enemy.speed;

                }


                /* Player collision */

                if (
                    distance <
                    player.radius +
                    enemy.radius
                ) {

                    hp -= 0.5;

                    updateHUD();

                }

            }
        );

    }


    /* =========================
       BULLET COLLISION
    ========================= */

    function bulletCollision() {

        for (
            let b = bullets.length - 1;
            b >= 0;
            b--
        ) {

            for (
                let e = enemies.length - 1;
                e >= 0;
                e--
            ) {

                const bullet =
                    bullets[b];

                const enemy =
                    enemies[e];


                const distance =
                    Math.hypot(
                        bullet.x -
                        enemy.x,

                        bullet.y -
                        enemy.y
                    );


                if (
                    distance <
                    bullet.radius +
                    enemy.radius
                ) {

                    enemy.hp -= 15;

                    bullets.splice(
                        b,
                        1
                    );

                    if (
                        enemy.hp <= 0
                    ) {

                        enemies.splice(
                            e,
                            1
                        );

                        score += 100;

                    }

                    break;

                }

            }

        }

    }


    /* =========================
       DRAW
    ========================= */

    function draw() {

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );


        /* Background */

        ctx.fillStyle =
            "#020807";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );


        /* Grid */

        ctx.strokeStyle =
            "rgba(0,255,174,0.04)";

        ctx.lineWidth = 1;


        for (
            let x = 0;
            x < canvas.width;
            x += 60
        ) {

            ctx.beginPath();

            ctx.moveTo(x, 0);

            ctx.lineTo(
                x,
                canvas.height
            );

            ctx.stroke();

        }


        for (
            let y = 0;
            y < canvas.height;
            y += 60
        ) {

            ctx.beginPath();

            ctx.moveTo(0, y);

            ctx.lineTo(
                canvas.width,
                y
            );

            ctx.stroke();

        }


        /* Boundary */

        ctx.save();

        ctx.strokeStyle =
            "#00ffae";

        ctx.lineWidth = 2;

        ctx.shadowBlur = 15;

        ctx.shadowColor =
            "#00ffae";

        ctx.strokeRect(

            boundary,

            boundary,

            canvas.width -
            boundary * 2,

            canvas.height -
            boundary * 2

        );

        ctx.restore();


        /* Player */

        ctx.save();

        ctx.fillStyle =
            "#00ffae";

        ctx.shadowBlur = 25;

        ctx.shadowColor =
            "#00ffae";

        ctx.beginPath();

        ctx.arc(
            player.x,
            player.y,
            player.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();


        /* Bullets */

        bullets.forEach(
            bullet => {

                ctx.save();

                ctx.fillStyle =
                    "#ffffff";

                ctx.shadowBlur = 15;

                ctx.shadowColor =
                    "#00ffae";

                ctx.beginPath();

                ctx.arc(
                    bullet.x,
                    bullet.y,
                    bullet.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fill();

                ctx.restore();

            }
        );


        /* Enemies */

        enemies.forEach(
            enemy => {

                ctx.save();

                ctx.fillStyle =
                    "#ff0066";

                ctx.shadowBlur = 20;

                ctx.shadowColor =
                    "#ff0066";

                ctx.beginPath();

                ctx.arc(
                    enemy.x,
                    enemy.y,
                    enemy.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fill();

                ctx.restore();

            }
        );


        /* Crosshair */

        ctx.save();

        ctx.strokeStyle =
            "#ffffff";

        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.arc(
            mouseX,
            mouseY,
            8,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        ctx.restore();

    }


    /* =========================
       HUD
    ========================= */

    function updateHUD() {

        hpText.textContent =
            Math.max(
                0,
                Math.floor(hp)
            );

        waveText.textContent =
            wave;

    }


    /* =========================
       GAME LOOP
    ========================= */

    let lastShot = 0;


    function gameLoop(time) {

        if (!running) return;


        updatePlayer();

        updateEnemies();

        updateBullets();

        bulletCollision();


        /* Fire rate */

        if (
            shooting &&
            time - lastShot > 90
        ) {

            shoot();

            lastShot = time;

        }


        /* New wave */

        if (
            enemies.length === 0
        ) {

            wave++;

            updateHUD();

            spawnWave();

        }


        /* Death */

        if (hp <= 0) {

            running = false;

            gameOver.style.display =
                "flex";

            finalScore.textContent =
                "Wave " +
                wave +
                " — Score " +
                score;

            return;

        }


        draw();


        requestAnimationFrame(
            gameLoop
        );

    }


    console.log(
        "SPASO GAME READY"
    );

});