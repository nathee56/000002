document.addEventListener('DOMContentLoaded', () => {

    // --- Navigation ---
    const originalNavigate = window.navigateTo;
    window.navigateTo = function (pageId) {
        document.querySelectorAll('.page-section').forEach(page => {
            page.classList.remove('active');
        });
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
            window.scrollTo(0, 0);
            if (pageId === 'story') {
                setTimeout(() => {
                    const cards = document.querySelectorAll('.story-card');
                    cards.forEach(card => observer.observe(card));
                }, 100);
            }
        }
        document.querySelectorAll('.nav-link-item').forEach(link => {
            link.classList.remove('active');
        });

        if (pageId === 'game' || pageId === 'mini-game' || pageId === 'clicker-game' || pageId === 'maze-game' || pageId === 'future') {
            document.querySelectorAll('.nav-link-item')[3].classList.add('active');
        } else if (pageId === 'home') {
            document.querySelectorAll('.nav-link-item')[0].classList.add('active');
        } else if (pageId === 'story') {
            document.querySelectorAll('.nav-link-item')[1].classList.add('active');
        } else if (pageId === 'feelings') {
            document.querySelectorAll('.nav-link-item')[2].classList.add('active');
        }
    };

    // --- Music ---
    const audio = document.getElementById('bg-music');
    let isMusicStarted = false;
    window.startJourney = function () {
        if (!isMusicStarted && audio) {
            audio.currentTime = 5; audio.volume = 0.5;
            audio.play().catch(e => console.log("Audio play failed:", e));
            isMusicStarted = true;
        }
        navigateTo('story');
    };

    // --- Story Scroll Reveal ---
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                obs.unobserve(entry.target);
            }
        });
    }, { root: null, rootMargin: '0px', threshold: 0.2 });
    document.querySelectorAll('.story-card').forEach(card => observer.observe(card));

    // --- Game 1: Login ---
    window.checkPassword = function () {
        if (document.getElementById('pass-input').value === '051168') {
            document.getElementById('error-msg').style.opacity = '0';
            navigateTo('mini-game');
        } else {
            document.getElementById('error-msg').innerText = "ผิดครับ! วันครบรอบจำไม่ได้เหรอ? 😠";
            document.getElementById('error-msg').style.opacity = '1';
        }
    };

    // --- Game 2: Love Level ---
    window.checkLoveLevel = function (level) {
        if (level < 100) {
            window.openModal('น้อยไปนะ! 😠', 'รักนทีแค่นี้เองเหรอครับ?\nเอาใหม่เลย... กดให้เยอะกว่านี้!');
        } else {
            window.openModal('เก่งมากครับ! 🥰', 'แต่ยังไม่จบนะ...\nไปช่วยกันเติมหัวใจให้นทีหน่อยสิ!');
            setTimeout(() => {
                const closeModalBtn = document.getElementById('close-modal');
                closeModalBtn.onclick = function () {
                    document.getElementById('modal').classList.remove('active');
                    navigateTo('clicker-game'); closeModalBtn.onclick = closeModalFunc; resetClickerGame();
                };
            }, 500);
        }
    };

    // --- Game 3: Clicker ---
    let heartClicks = 0; const clicksToWin = 30;
    window.resetClickerGame = function () {
        heartClicks = 0; updateClickerUI();
        document.getElementById('img-20').classList.remove('show'); document.getElementById('img-20').classList.add('hidden');
        document.getElementById('img-50').classList.remove('show'); document.getElementById('img-50').classList.add('hidden');
        document.getElementById('img-100').classList.remove('show'); document.getElementById('img-100').classList.add('hidden');
    };
    window.clickHeartAction = function () {
        if (heartClicks >= clicksToWin) return;
        heartClicks++; updateClickerUI();
        let percent = (heartClicks / clicksToWin) * 100;
        if (percent >= 20) { document.getElementById('img-20').classList.remove('hidden'); document.getElementById('img-20').classList.add('show'); }
        if (percent >= 50) { document.getElementById('img-50').classList.remove('hidden'); document.getElementById('img-50').classList.add('show'); }
        if (percent >= 100) {
            document.getElementById('img-100').classList.remove('hidden'); document.getElementById('img-100').classList.add('show');
            setTimeout(() => {
                window.openModal('ภารกิจสำเร็จ! 🎉', 'นทียิ้มแล้วครับ!\nแต่เดี๋ยวก่อน... นทียังหาเตโชไม่เจอเลย\n\nช่วยพานทีเดินไปหาเตโชหน่อยนะ! 🏃‍♂️');
                const closeModalBtn = document.getElementById('close-modal');
                closeModalBtn.onclick = function () {
                    document.getElementById('modal').classList.remove('active');
                    navigateTo('maze-game'); initMazeGame(); closeModalBtn.onclick = closeModalFunc;
                };
            }, 500);
        }
    };
    function updateClickerUI() {
        let percent = Math.min((heartClicks / clicksToWin) * 100, 100);
        document.getElementById('heart-bar').style.width = percent + '%';
        document.getElementById('click-count').innerText = Math.floor(percent) + '%';
    }

    // --- Game 4: Maze ---
    const mazeSize = 5; let playerPos = { x: 0, y: 0 }; const targetPos = { x: 4, y: 4 };
    const mazeMap = [[0, 0, 1, 0, 0], [0, 1, 1, 0, 1], [0, 0, 0, 0, 0], [1, 1, 0, 1, 0], [0, 0, 0, 1, 0]];
    window.initMazeGame = function () { playerPos = { x: 0, y: 0 }; renderMaze(); };
    function renderMaze() {
        const grid = document.getElementById('maze-grid'); grid.innerHTML = '';
        for (let y = 0; y < mazeSize; y++) {
            for (let x = 0; x < mazeSize; x++) {
                const cell = document.createElement('div'); cell.classList.add('maze-cell');
                if (x === playerPos.x && y === playerPos.y) cell.classList.add('maze-player');
                else if (x === targetPos.x && y === targetPos.y) cell.classList.add('maze-target');
                else if (mazeMap[y][x] === 1) cell.classList.add('maze-wall');
                grid.appendChild(cell);
            }
        }
    }
    window.movePlayer = function (dx, dy) {
        const newX = playerPos.x + dx; const newY = playerPos.y + dy;
        if (newX < 0 || newX >= mazeSize || newY < 0 || newY >= mazeSize) return;
        if (mazeMap[newY][newX] === 1) return;
        playerPos.x = newX; playerPos.y = newY; renderMaze();
        if (playerPos.x === targetPos.x && playerPos.y === targetPos.y) {
            setTimeout(() => {
                window.openModal('เจอแล้ว! ❤️', 'ในที่สุดนทีก็หาเตโชเจอแล้ว...\nไม่ว่าจะไกลแค่ไหน นทีก็จะไปหาเตโชนะ\n\nพร้อมดูอนาคตของเราหรือยังครับ? 🚀');
                const closeModalBtn = document.getElementById('close-modal');
                closeModalBtn.onclick = function () {
                    document.getElementById('modal').classList.remove('active');
                    navigateTo('future'); closeModalBtn.onclick = closeModalFunc;
                };
            }, 200);
        }
    };

    // --- Helpers ---
    const counter = document.getElementById('counter');
    if (counter) {
        const start = new Date('2025-11-05T00:00:00');
        setInterval(() => {
            const now = new Date(); const diff = now - start;
            if (diff < 0) { counter.innerText = "Waiting..."; return; }
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const secs = Math.floor((diff % (1000 * 60)) / 1000);
            counter.innerText = `${days} วัน ${hours} ชม. ${mins} นาที ${secs} วิ`;
        }, 1000);
    }

    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const modalContent = document.getElementById('modal-content');
    const closeBtn = document.getElementById('close-modal');
    window.openModal = function (title, text) {
        if (modalTitle) modalTitle.innerText = title;
        if (modalContent) modalContent.innerText = text;
        if (modal) modal.classList.add('active');
    };
    const closeModalFunc = () => { if (modal) modal.classList.remove('active'); };
    if (closeBtn) closeBtn.addEventListener('click', closeModalFunc);
    if (modal) { modal.addEventListener('click', (e) => { if (e.target === modal) closeModalFunc(); }); }

    document.querySelectorAll('.mood-btn').forEach(btn => {
        if (!btn.hasAttribute('onclick')) {
            btn.addEventListener('click', () => { window.openModal('จากใจนที ❤️', btn.getAttribute('data-msg')); });
        }
    });

    const canvas = document.getElementById('space-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const resizeCanvas = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
        window.addEventListener('resize', resizeCanvas); resizeCanvas();
        const stars = [];
        for (let i = 0; i < 150; i++) stars.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, radius: Math.random() * 2, speed: Math.random() * 0.5 });
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = 'white';
            stars.forEach(star => { ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2); ctx.fill(); star.y += star.speed; if (star.y > canvas.height) star.y = 0; });
            requestAnimationFrame(animate);
        }
        animate();
    }

    setInterval(() => {
        const futurePage = document.getElementById('future');
        if (futurePage && futurePage.classList.contains('active')) return;
        const element = document.createElement('div');
        element.classList.add('floating-element');
        const icons = ['❤', '💖', '✨', '🌸', '🧸', '💗'];
        element.innerText = icons[Math.floor(Math.random() * icons.length)];
        element.style.left = Math.random() * 100 + 'vw';
        element.style.fontSize = Math.random() * 25 + 15 + 'px';
        element.style.animationDuration = Math.random() * 5 + 5 + 's';
        document.body.appendChild(element);
        setTimeout(() => element.remove(), 10000);
    }, 500);
});