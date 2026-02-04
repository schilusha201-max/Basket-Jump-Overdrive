const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const translations = {
    en: { lang: "LANGUAGE", play: "PLAY", pass: "BATTLE PASS", best: "BEST SCORE", score: "SCORE", exp: "EXP", guide: "HOW TO PLAY", back: "BACK", close: "CLOSE", use: "USE", remove: "REMOVE", next: "Next reward at", gh1: "GOAL", gp1: "Jump on platforms to climb high.", gh2: "CONTROLS", gp2: "A / D, Arrows or Tap Screen.", gh3: "REWARDS", gp3: "Score is converted to EXP.", r_skin: "Skin", r_title: "Title" },
    ru: { lang: "ЯЗЫК", play: "ИГРАТЬ", pass: "БОЕВОЙ ПРОПУСК", best: "РЕКОРД", score: "СЧЕТ", exp: "ОПЫТ", guide: "КАК ИГРАТЬ", back: "НАЗАД", close: "ЗАКРЫТЬ", use: "ВЗЯТЬ", remove: "СБРОС", next: "След. награда на", gh1: "ЦЕЛЬ", gp1: "Прыгай по платформам вверх.", gh2: "УПРАВЛЕНИЕ", gp2: "A / D, стрелки или нажатие на экран.", gh3: "НАГРАДЫ", gp3: "Счет превращается в ОПЫТ.", r_skin: "Скин", r_title: "Титул" },
    ua: { lang: "МОВА", play: "ГРАТИ", pass: "БОЙОВИЙ ПРОПУСК", best: "РЕКОРД", score: "РАХУНОК", exp: "ДОСВІД", guide: "ЯК ГРАТИ", back: "НАЗАД", close: "ЗАКРИТИ", use: "ВЗЯТИ", remove: "СКИДАННЯ", next: "Наступна нагорода на", gh1: "МЕТА", gp1: "Стрибай по платформах вгору.", gh2: "КЕРУВАННЯ", gp2: "Використовуй A / D, стрілки або екран.", gh3: "ПРОГРЕС", gp3: "Бали стають ДОСВІДОМ.", r_skin: "Скін", r_title: "Титул" }
};

const baseTitles = ["ROOKIE", "JUMPER", "BOUNCER", "SCOUT", "ATHLETE", "PRO", "EXPERT", "ELITE", "MASTER", "CHAMPION", "HERO", "LEGEND", "GODLIKE", "TITAN", "IMMORTAL"];
const skinColors = ["#ef4444", "#3b82f6", "#84cc16", "#eab308", "#a855f7", "#ec4899", "#06b6d4", "#f97316", "#10b981", "#ffffff"];

const passData = [];
for (let i = 1; i <= 50; i++) {
    const isSkin = i % 2 !== 0;
    passData.push({ pts: i * 100, type: isSkin ? "skin" : "title", val: isSkin ? skinColors[i % skinColors.length] : (i % baseTitles.length), id: i });
}

let userData = {
    best: parseInt(localStorage.getItem('bj_best')) || 0,
    exp: parseInt(localStorage.getItem('bj_exp')) || 0,
    skin: localStorage.getItem('bj_skin') || '#f97316',
    titleIdx: parseInt(localStorage.getItem('bj_title_idx')) || 0
};

let particles = [];
let shakeTime = 0;

function createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
        particles.push({ x, y, vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10, life: 1, color });
    }
}

function setLang(l) { localStorage.setItem('bj_lang', l); updateUI(); document.getElementById('lang-dropdown').style.display='none'; }
function toggleLangMenu() { const d = document.getElementById('lang-dropdown'); d.style.display = d.style.display==='flex'?'none':'flex'; }
function togglePass(s) { document.getElementById('lobby').style.display=s?'none':'flex'; document.getElementById('pass-screen').style.display=s?'flex':'none'; if(s) renderPass(); }
function toggleGuide(s) { document.getElementById('lobby').style.display=s?'none':'flex'; document.getElementById('guide-screen').style.display=s?'flex':'none'; }

function updateUI() {
    const T = translations[localStorage.getItem('bj_lang') || 'en'];
    document.getElementById('btn-language-label').innerText = T.lang;
    document.getElementById('btn-play').innerText = T.play;
    document.getElementById('btn-pass').innerText = T.pass;
    document.getElementById('btn-guide').innerText = T.guide;
    document.getElementById('best-score-display').innerText = `${T.best}: ${userData.best}`;
    document.getElementById('total-exp').innerText = userData.exp;
    document.getElementById('txt-exp').innerText = T.exp;
    document.getElementById('txt-pass-title').innerText = T.pass;
    document.getElementById('btn-pass-back').innerText = T.back;
    document.getElementById('txt-guide-title').innerText = T.guide;
    document.getElementById('btn-guide-back').innerText = T.close;
    document.getElementById('txt-score-ui').innerText = T.score;
    document.getElementById('player-title').innerText = baseTitles[userData.titleIdx % baseTitles.length];
    document.getElementById('g-h1').innerText = T.gh1; document.getElementById('g-p1').innerText = T.gp1;
    document.getElementById('g-h2').innerText = T.gh2; document.getElementById('g-p2').innerText = T.gp2;
    document.getElementById('g-h3').innerText = T.gh3; document.getElementById('g-p3').innerText = T.gp3;
    const next = passData.find(r => r.pts > userData.exp);
    document.getElementById('next-reward').innerText = next ? `${T.next} ${next.pts}` : "MAX LEVEL";
}

function renderPass() {
    const T = translations[localStorage.getItem('bj_lang') || 'en'];
    const list = document.getElementById('pass-list'); list.innerHTML = '';
    passData.forEach(r => {
        const unlocked = userData.exp >= r.pts;
        const isCurrent = (r.type === 'skin' && userData.skin === r.val) || (r.type === 'title' && userData.titleIdx == r.val);
        list.innerHTML += `<div class="pass-item ${unlocked?'unlocked':''} ${isCurrent?'active-item':''}">
            <div><div style="font-size:10px">LVL ${r.id}</div><b>${r.type==='skin'?T.r_skin:T.r_title}</b></div>
            <button class="small-btn" onclick="apply('${r.type}','${r.val}',${unlocked && isCurrent})" ${unlocked?'':'disabled'}>${unlocked && isCurrent?T.remove:T.use}</button>
        </div>`;
    });
}

function apply(type, val, isReset) {
    if(type==='skin') userData.skin = isReset ? '#f97316' : val;
    else userData.titleIdx = isReset ? 0 : parseInt(val);
    localStorage.setItem('bj_skin', userData.skin); localStorage.setItem('bj_title_idx', userData.titleIdx);
    updateUI(); if(document.getElementById('pass-screen').style.display==='flex') renderPass();
}

let score = 0, gameActive = false, platforms = [], lavaY = 0;
const ball = { x: 0, y: 0, r: 18, vx: 0, vy: 0, jump: -14, grav: 0.45, stretch: 1 };

function resize() { canvas.width = Math.min(window.innerWidth, 450); canvas.height = window.innerHeight; }

function spawnPlatform(y) {
    const type = Math.random() < 0.15 ? 'gold' : 'normal';
    platforms.push({ x: Math.random()*(canvas.width-100)+10, y, w: 80, h: 16, touched: false, type });
}

function startGame() {
    document.getElementById('lobby').style.display = 'none';
    document.getElementById('ui').style.display = 'block';
    score = 0; gameActive = true; particles = []; lavaY = canvas.height + 200;
    ball.x = canvas.width/2; ball.y = canvas.height-150; ball.vy = ball.jump;
    platforms = [{ x: canvas.width/2-60, y: canvas.height-100, w: 120, h: 16, touched: true, type: 'normal' }];
    for(let i=0; i<8; i++) spawnPlatform(canvas.height - (i*140) - 250);
    requestAnimationFrame(loop);
}

function loop() {
    if(!gameActive) return;
    
    let speedMult = 1 + (score / 100);
    document.getElementById('speed-counter').innerText = 'x' + speedMult.toFixed(2);

    ball.vy += ball.grav * speedMult; 
    ball.y += ball.vy; 
    ball.x += ball.vx * speedMult;
    ball.stretch = 1 + Math.abs(ball.vy) * 0.015;

    let hue = 220 + (score * 0.5); 
    canvas.style.background = `hsl(${hue}, 40%, 10%)`;

    if(ball.x > canvas.width) ball.x = 0; if(ball.x < 0) ball.x = canvas.width;
    if(ball.y < canvas.height * 0.4) { 
        let d = canvas.height * 0.4 - ball.y; ball.y += d; lavaY += d;
        platforms.forEach(p => p.y += d); particles.forEach(p => p.y += d);
    }
    
    if(score > 20) lavaY -= (0.5 + (score * 0.01)) * speedMult;

    if(ball.vy > 0) {
        platforms.forEach(p => {
            if(ball.x > p.x && ball.x < p.x + p.w && ball.y + ball.r > p.y && ball.y + ball.r < p.y + p.h + 15) {
                ball.vy = ball.jump * Math.sqrt(speedMult); 
                ball.y = p.y - ball.r;
                createParticles(ball.x, ball.y + ball.r, p.type==='gold'?'#fbbf24':'#10b981');
                if(p.type === 'gold') shakeTime = 10;
                if(!p.touched) { p.touched = true; score += (p.type==='gold'?5:1); }
            }
        });
    }

    if(platforms[0].y > canvas.height) { platforms.shift(); spawnPlatform(platforms[platforms.length-1].y - 140); }
    if(ball.y > canvas.height || ball.y + ball.r > lavaY) {
        gameActive = false;
        if(score > userData.best) { userData.best = score; localStorage.setItem('bj_best', score); }
        userData.exp += score; localStorage.setItem('bj_exp', userData.exp);
        document.getElementById('ui').style.display = 'none'; updateUI();
        document.getElementById('lobby').style.display = 'flex';
    }

    ctx.save();
    if(shakeTime > 0) { ctx.translate((Math.random()-0.5)*7, (Math.random()-0.5)*7); shakeTime--; }
    ctx.clearRect(-10,-10,canvas.width+20,canvas.height+20);
    
    particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.02;
        if(p.life <= 0) particles.splice(i, 1);
        ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    platforms.forEach(p => {
        ctx.fillStyle = p.type==='gold'?'#fbbf24':'#10b981';
        if(p.type==='gold') { ctx.shadowBlur = 15; ctx.shadowColor = '#fbbf24'; }
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 8); ctx.fill();
        ctx.shadowBlur = 0;
    });

    let grad = ctx.createRadialGradient(ball.x-5, ball.y-5, 2, ball.x, ball.y, ball.r);
    grad.addColorStop(0, 'white'); grad.addColorStop(1, userData.skin);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(ball.x, ball.y, ball.r / (ball.stretch*0.8), ball.r * ball.stretch, 0, 0, Math.PI*2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 69, 0, 0.6)';
    ctx.fillRect(0, lavaY, canvas.width, canvas.height - lavaY);
    ctx.restore();

    document.getElementById('score').innerText = score;
    requestAnimationFrame(loop);
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyA' || e.key === 'ArrowLeft') ball.vx = -7;
    if (e.code === 'KeyD' || e.key === 'ArrowRight') ball.vx = 7;
});
window.addEventListener('keyup', (e) => {
    if (['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)) ball.vx = 0;
});
window.addEventListener('touchstart', (e) => {
    if (!gameActive) return;
    const touchX = e.touches[0].clientX;
    ball.vx = touchX < window.innerWidth / 2 ? -7 : 7;
});
window.addEventListener('touchend', () => ball.vx = 0);
window.addEventListener('resize', resize);
resize(); updateUI();