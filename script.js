/* ==========================================================
   1. CẤU HÌNH DỮ LIỆU CÁ NHÂN (CHỈNH SỬA TẠI ĐÂY)
========================================================== */
const CONFIG = {
    girlfriendName: "Bé Yêu",
    senderName: "Người thương em",
    anniversary: "15/08",

    /* ------------------------------------------------------
       ĐƯỜNG DẪN FILE NHẠC MP3
       - Cách 1: Bỏ file .mp3 chung thư mục (vd: "bgm.mp3")
       - Cách 2: Dán link nhạc trực tuyến có đuôi .mp3
    ------------------------------------------------------ */
    musicSrc: "bgm.mp3", 
    musicVolume: 1.0, // Âm lượng tối đa (0.0 đến 1.0)

    messages: {
        scene1_part1: "Đêm nay trăng đẹp thật…",
        scene1_part2: "…nhưng hình như vẫn thiếu một người.",
        
        lantern1: "Có những khoảnh khắc rất bình thường, nhưng vì có em nên chúng bỗng hóa đặc biệt.",
        lantern2: "Có những ngày chẳng có sự kiện gì to tát, chỉ là trong từng suy nghĩ đều bất chợt nhớ đến em.",
        lantern3: "Cảm ơn em vì đã xuất hiện và đồng hành cùng anh qua những ngày tháng ý nghĩa này.",
        lantern4: "Cuối con đường rực rỡ này, có một góc quán ấm áp đang chờ đôi mình...",

        cake1: "Có những ngày bận rộn vô cùng, nhưng chỉ cần nghỉ tay một giây là tâm trí lại hướng về em.",
        cake2: "Anh không phải người giỏi nói lời đường mật, nhưng sự trân trọng anh dành cho em luôn là thật nhất.",
        cake3: "Cảm ơn em vì sự thấu hiểu, nụ cười và những ấm áp dịu dàng em mang lại cho cuộc đời anh.",
        cake4: "Nếu đôi lúc anh vô tâm làm em phiền lòng, cho anh xin lỗi nhé. Anh vẫn luôn học cách yêu em tốt hơn từng ngày.",
        
        finalPoem: [
            "Trung Thu năm nay...",
            "có thể chúng mình chưa thể trọn vẹn từng khoảnh khắc bên nhau.",
            "Nhưng anh vẫn muốn em biết rằng...",
            "Em luôn là điều đẹp đẽ và ấm áp nhất trong lòng anh."
        ],

        finalWish: "Chúc em một mùa Trung Thu ngập tràn tiếng cười, an yên và thật hạnh phúc. Cảm ơn em vì đã là một phần tuyệt vời của anh."
    },

    photos: [
        "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=500&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=500&auto=format&fit=crop&q=80"
    ]
};

/* ==========================================================
   2. HỆ THỐNG ÂM THANH (CHUẨN NATIVE - PHÁT LIÊN TỤC KHÔNG TẮT)
========================================================== */
const bgMusic = new Audio();
bgMusic.src = CONFIG.musicSrc;
bgMusic.loop = true;
bgMusic.volume = CONFIG.musicVolume || 0.6;
bgMusic.preload = "auto";

let isMusicPlaying = false;

function toggleAudio() {
    const label = document.getElementById('audio-label');
    const icon = document.getElementById('audio-icon');

    if (!isMusicPlaying) {
        bgMusic.play().then(() => {
            isMusicPlaying = true;
            label.innerText = "Tắt nhạc";
            icon.className = "fa-solid fa-volume-xmark";
        }).catch(err => {
            console.warn("Trình duyệt chặn autoplay hoặc chưa tìm thấy file nhạc:", err);
        });
    } else {
        bgMusic.pause();
        isMusicPlaying = false;
        label.innerText = "Bật nhạc";
        icon.className = "fa-solid fa-volume-high";
    }
}

// Sound Effect Web Audio nhẹ nhàng khi click tương tác
let sfxAudioCtx = null;
function playTone(freq, type = 'sine', duration = 1, gainLevel = 0.1) {
    try {
        if (!sfxAudioCtx) sfxAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (sfxAudioCtx.state === 'suspended') sfxAudioCtx.resume();
        const osc = sfxAudioCtx.createOscillator();
        const gain = sfxAudioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, sfxAudioCtx.currentTime);
        gain.gain.setValueAtTime(gainLevel, sfxAudioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, sfxAudioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(sfxAudioCtx.destination);
        osc.start();
        osc.stop(sfxAudioCtx.currentTime + duration);
    } catch(e) {}
}

const SFX = {
    click: () => { playTone(587.33, 'sine', 0.4, 0.08); },
    openBox: () => {
        playTone(440, 'sine', 0.5, 0.1);
        setTimeout(() => playTone(659.25, 'sine', 0.8, 0.1), 120);
        setTimeout(() => playTone(880, 'sine', 1.2, 0.08), 240);
    },
    magic: () => {
        [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
            setTimeout(() => playTone(f, 'triangle', 1.2, 0.06), i * 160);
        });
    },
    firework: () => {
        playTone(180, 'triangle', 0.6, 0.15);
        setTimeout(() => playTone(520, 'sine', 0.8, 0.05), 150);
    }
};

/* ==========================================================
   3. CANVAS PARTICLES & FIREWORKS ENGINE
========================================================== */
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
let width, height;
let particles = [];

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor(x, y, type = 'star') {
        this.x = x || Math.random() * width;
        this.y = y || Math.random() * height;
        this.type = type;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = type === 'firework' ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 0.4 - 0.2;
        this.size = type === 'firework' ? Math.random() * 3 + 1 : Math.random() * 2 + 0.5;
        this.alpha = type === 'firework' ? 1 : Math.random() * 0.8 + 0.2;
        this.decay = type === 'firework' ? Math.random() * 0.02 + 0.015 : 0;
        this.color = type === 'firework' ? (Math.random() > 0.5 ? '#fef08a' : '#f97316') : '#fff';
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.type === 'firework') {
            this.alpha -= this.decay;
            this.vy += 0.05;
        } else {
            if (this.x < 0) this.x = width;
            if (this.x > width) this.x = 0;
            if (this.y < 0) this.y = height;
            if (this.y > height) this.y = 0;
        }
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

for (let i = 0; i < 70; i++) {
    particles.push(new Particle());
}

function triggerFireworks(x, y) {
    SFX.firework();
    for (let i = 0; i < 35; i++) {
        const p = new Particle(x, y, 'firework');
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        particles.push(p);
    }
}

function loop() {
    ctx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();
        if (p.type === 'firework' && p.alpha <= 0) {
            particles.splice(i, 1);
        }
    }
    requestAnimationFrame(loop);
}
loop();

/* ==========================================================
   4. CINEMATIC FLOW & SCENE INTERACTIONS
========================================================== */
let currentScene = 1;
let openedCakes = new Set();

function goToScene(sceneNumber) {
    SFX.magic();
    const flash = document.getElementById('flash-overlay');
    flash.style.opacity = '1';

    setTimeout(() => {
        document.querySelectorAll('.scene').forEach(el => el.classList.remove('active'));
        const nextScene = document.getElementById(`scene-${sceneNumber}`);
        if (nextScene) {
            nextScene.classList.add('active');
        }
        currentScene = sceneNumber;
        flash.style.opacity = '0';

        if (sceneNumber === 4) {
            startScene4Animation();
        }
    }, 700);
}

function startScene1() {
    const textEl = document.getElementById('scene1-text');
    const btnEl = document.getElementById('scene1-btn');
    
    textEl.innerHTML = `
        <span class="fade-line" id="line-1">${CONFIG.messages.scene1_part1}</span>
        <span class="fade-line" id="line-2" style="color: var(--text-gold); margin-top: 8px;">${CONFIG.messages.scene1_part2}</span>
    `;

    setTimeout(() => {
        document.getElementById('line-1').classList.add('visible');
    }, 600);

    setTimeout(() => {
        document.getElementById('line-2').classList.add('visible');
    }, 2200);

    setTimeout(() => {
        btnEl.style.opacity = '1';
    }, 3600);
}
window.addEventListener('DOMContentLoaded', startScene1);

function openLantern(id) {
    SFX.click();
    const modal = document.getElementById('story-modal');
    const title = document.getElementById('modal-title');
    const text = document.getElementById('modal-text');
    const gallery = document.getElementById('modal-gallery');
    const btn = document.getElementById('modal-btn');

    gallery.style.display = 'none';
    gallery.innerHTML = '';

    if (id === 1) {
        title.innerText = "Kỷ Niệm";
        text.innerText = CONFIG.messages.lantern1;
        btn.innerHTML = `<span>Tiếp tục</span> <i class="fa-solid fa-arrow-right"></i>`;
        btn.onclick = closeModal;
    } else if (id === 2) {
        title.innerText = "Nỗi Nhớ";
        text.innerText = CONFIG.messages.lantern2;
        if (CONFIG.photos.length > 0) {
            gallery.style.display = 'grid';
            gallery.innerHTML = `<img src="${CONFIG.photos[0]}" alt="Memories" style="grid-column: span 2; height: 140px;"/>`;
        }
        btn.innerHTML = `<span>Tiếp tục</span> <i class="fa-solid fa-arrow-right"></i>`;
        btn.onclick = closeModal;
    } else if (id === 3) {
        title.innerText = "Lời Cảm Ơn";
        text.innerText = CONFIG.messages.lantern3;
        if (CONFIG.photos.length > 1) {
            gallery.style.display = 'grid';
            CONFIG.photos.slice(0, 2).forEach(src => {
                gallery.innerHTML += `<img src="${src}" alt="Memories"/>`;
            });
        }
        btn.innerHTML = `<span>Tiếp tục</span> <i class="fa-solid fa-arrow-right"></i>`;
        btn.onclick = closeModal;
    } else if (id === 4) {
        title.innerText = "Tiệm Bánh Cuối Phố";
        text.innerText = CONFIG.messages.lantern4;
        btn.innerHTML = `<span>Vào tiệm bánh 🥮</span> <i class="fa-solid fa-arrow-right"></i>`;
        btn.onclick = () => {
            closeModal();
            goToScene(3);
        };
    }

    modal.classList.add('active');
}

function closeModal() {
    SFX.click();
    document.getElementById('story-modal').classList.remove('active');
}

function openCake(id) {
    if (id <= 4) {
        SFX.openBox();
        openedCakes.add(id);
        const el = document.getElementById(`cake-${id}`);
        el.classList.add('opened');
        
        const msgs = [CONFIG.messages.cake1, CONFIG.messages.cake2, CONFIG.messages.cake3, CONFIG.messages.cake4];
        const titles = ["Bánh Nhớ", "Bánh Thương", "Bánh Cảm Ơn", "Bánh Xin Lỗi"];

        const modal = document.getElementById('story-modal');
        document.getElementById('modal-title').innerText = titles[id - 1];
        document.getElementById('modal-text').innerText = msgs[id - 1];
        document.getElementById('modal-gallery').style.display = 'none';
        const btn = document.getElementById('modal-btn');
        btn.innerHTML = `<span>Đã cất vào tim</span> <i class="fa-solid fa-heart" style="color:#f43f5e;"></i>`;
        btn.onclick = closeModal;
        modal.classList.add('active');

        if (openedCakes.size === 4) {
            const specialCake = document.getElementById('cake-5');
            specialCake.classList.add('ready-special');
            document.getElementById('cake-5-icon').innerText = "🌕";
            document.getElementById('cake-5-title').innerText = "Mở Điều Ước 🌕";
        }
    } else if (id === 5) {
        if (openedCakes.size < 4) {
            const el = document.getElementById('cake-5');
            el.classList.add('shake');
            setTimeout(() => el.classList.remove('shake'), 600);
            
            const modal = document.getElementById('story-modal');
            document.getElementById('modal-title').innerText = "Chưa thể mở...";
            document.getElementById('modal-text').innerText = "Hãy mở hết 4 chiếc bánh trước để gom trọn yêu thương nhé!";
            document.getElementById('modal-gallery').style.display = 'none';
            const btn = document.getElementById('modal-btn');
            btn.innerHTML = `<span>Anh hiểu rồi</span> <i class="fa-solid fa-check"></i>`;
            btn.onclick = closeModal;
            modal.classList.add('active');
        } else {
            goToScene(4);
        }
    }
}

function startScene4Animation() {
    const target = document.getElementById('final-typewriter');
    const giftWrapper = document.getElementById('gift-wrapper');
    const finalCard = document.getElementById('final-card');
    
    target.innerHTML = '';
    giftWrapper.style.display = 'block';
    giftWrapper.classList.remove('visible');
    finalCard.style.display = 'none';
    finalCard.classList.remove('show');
    
    CONFIG.messages.finalPoem.forEach((line, index) => {
        const span = document.createElement('span');
        span.className = 'fade-line';
        span.innerText = line;
        span.style.marginTop = index > 0 ? '8px' : '0px';
        target.appendChild(span);

        setTimeout(() => {
            span.classList.add('visible');
        }, (index + 1) * 1400);
    });

    const totalPoemTime = (CONFIG.messages.finalPoem.length * 1400) + 1500;
    
    setTimeout(() => {
        giftWrapper.classList.add('visible');
    }, totalPoemTime);
}

function openGift() {
    SFX.openBox();
    triggerFireworks(width / 2, height / 2);
    setTimeout(() => triggerFireworks(width / 3, height / 3), 300);
    setTimeout(() => triggerFireworks((width * 2) / 3, height / 2.5), 600);

    document.getElementById('gift-wrapper').style.display = 'none';
    const card = document.getElementById('final-card');
    card.style.display = 'block';
    
    setTimeout(() => {
        card.classList.add('show');
    }, 50);

    document.getElementById('final-photo-img').src = CONFIG.photos[0] || '';
    document.getElementById('final-to-name').innerText = `Gửi ${CONFIG.girlfriendName} của anh,`;
    document.getElementById('final-custom-msg').innerText = CONFIG.messages.finalWish;
    document.getElementById('final-sender-name').innerText = `— ${CONFIG.senderName} (${CONFIG.anniversary}) —`;
}
