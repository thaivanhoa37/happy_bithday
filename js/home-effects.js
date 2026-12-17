/* ============================================================
   Birthday Effects — Rain Matrix, Snowflakes, Confetti & Audio
   ============================================================ */

(function () {
    "use strict";

    // ===== 1. MATRIX RAIN BACKGROUND (Resize-safe & Theme-aware) =====
    const rainCanvas = document.getElementById("rainCanvas");
    const rainCtx = rainCanvas ? rainCanvas.getContext("2d") : null;
    const letters = "HAPPY BIRTHDAY ★ ♥ ".split("");
    const fontSize = 16;
    let drops = [];

    function resizeRainCanvas() {
        if (!rainCanvas) return;
        rainCanvas.width = window.innerWidth;
        rainCanvas.height = window.innerHeight;
        const columns = Math.max(1, Math.floor(rainCanvas.width / fontSize));
        const nextDrops = new Array(columns);
        for (let i = 0; i < columns; i++) {
            nextDrops[i] =
                i < drops.length ? drops[i] : Math.floor(Math.random() * -(rainCanvas.height / fontSize));
        }
        drops = nextDrops;
    }

    if (rainCanvas && rainCtx) {
        resizeRainCanvas();
        window.addEventListener("resize", resizeRainCanvas);

        let lastRainTime = 0;
        function animateRain(ts) {
            requestAnimationFrame(animateRain);
            if (ts - lastRainTime < 55) return;
            lastRainTime = ts;

            const theme = window.activeCelebrationTheme || window.getCelebrationTheme("rose");
            rainCtx.fillStyle = theme.rainTrail || "rgba(15, 6, 20, 0.09)";
            rainCtx.fillRect(0, 0, rainCanvas.width, rainCanvas.height);

            rainCtx.fillStyle = theme.rainColor || "#f584b7";
            rainCtx.font = `600 ${fontSize}px 'Be Vietnam Pro', sans-serif`;

            for (let i = 0; i < drops.length; i++) {
                const char = letters[(Math.random() * letters.length) | 0];
                if (drops[i] >= 0) {
                    rainCtx.fillText(char, i * fontSize, drops[i] * fontSize);
                }
                if (drops[i] * fontSize > rainCanvas.height && Math.random() > 0.96) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
        }
        requestAnimationFrame(animateRain);
    }

    // ===== 2. FLOATING SPARKLES / SNOWFLAKES =====
    function initSnowflakes() {
        const container = document.getElementById("snowflakes");
        if (!container) return;
        const symbols = ["❄", "✦", "✧", "✩", "♥", "✿"];
        setInterval(() => {
            if (document.hidden || container.children.length >= 34) return;
            const el = document.createElement("div");
            el.className = "snowflake";
            el.textContent = symbols[(Math.random() * symbols.length) | 0];
            el.style.left = Math.random() * 100 + "vw";
            el.style.fontSize = Math.random() * 14 + 10 + "px";
            const dur = Math.random() * 4 + 4;
            el.style.animationDuration = dur + "s";
            el.style.opacity = String(Math.random() * 0.65 + 0.25);
            container.appendChild(el);
            setTimeout(() => el.remove(), (dur + 0.5) * 1000);
        }, 420);
    }
    initSnowflakes();

    // ===== 3. INTERACTIVE CONFETTI ENGINE =====
    const confettiCanvas = document.getElementById("confettiCanvas");
    const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
    const confettiParticles = [];
    let confettiRunning = false;

    function resizeConfetti() {
        if (!confettiCanvas) return;
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    }

    if (confettiCanvas) {
        resizeConfetti();
        window.addEventListener("resize", resizeConfetti);
    }

    window.burstConfetti = function (count = 100, originX, originY) {
        if (!confettiCanvas || !confettiCtx) return;
        const colors = ["#ff5ca4", "#fbbf24", "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#ffffff"];
        const cx = originX ?? confettiCanvas.width / 2;
        const cy = originY ?? confettiCanvas.height * 0.45;

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 4 + Math.random() * 11;
            confettiParticles.push({
                x: cx,
                y: cy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 4,
                size: 5 + Math.random() * 6,
                color: colors[(Math.random() * colors.length) | 0],
                rot: Math.random() * 360,
                vRot: (Math.random() - 0.5) * 14,
                life: 1,
                decay: 0.008 + Math.random() * 0.008,
                shape: Math.random() < 0.5 ? "rect" : "circle"
            });
        }

        if (!confettiRunning) {
            confettiRunning = true;
            requestAnimationFrame(renderConfetti);
        }
    };

    function renderConfetti() {
        if (!confettiCtx || !confettiCanvas) return;
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

        for (let i = confettiParticles.length - 1; i >= 0; i--) {
            const p = confettiParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.22; // gravity
            p.vx *= 0.99;
            p.rot += p.vRot;
            p.life -= p.decay;

            if (p.life <= 0 || p.y > confettiCanvas.height + 20) {
                confettiParticles.splice(i, 1);
                continue;
            }

            confettiCtx.save();
            confettiCtx.globalAlpha = Math.max(0, p.life);
            confettiCtx.translate(p.x, p.y);
            confettiCtx.rotate((p.rot * Math.PI) / 180);
            confettiCtx.fillStyle = p.color;
            if (p.shape === "rect") {
                confettiCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
            } else {
                confettiCtx.beginPath();
                confettiCtx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
                confettiCtx.fill();
            }
            confettiCtx.restore();
        }

        if (confettiParticles.length > 0) {
            requestAnimationFrame(renderConfetti);
        } else {
            confettiRunning = false;
        }
    }

    // ===== 4. UNIFIED AUDIO + YOUTUBE CONTROLLER =====
    const audio = document.getElementById("backgroundMusic");
    const musicControl = document.getElementById("musicControl");
    const musicStatus = document.getElementById("musicStatus");

    let trackName = "Happy Birthday ♪";
    let musicEnabled = true;
    let usingFallback = false;

    function syncMusicUI(isPlayingOverride) {
        if (!musicControl || !musicStatus) return;
        if (!musicEnabled) {
            musicControl.classList.add("hidden");
            return;
        }
        musicControl.classList.remove("hidden");
        const playing =
            typeof isPlayingOverride === "boolean"
                ? isPlayingOverride
                : bgPlayer
                ? bgPlayer.isPlaying()
                : false;
        musicControl.classList.toggle("is-playing", playing);
        musicStatus.textContent = playing ? trackName : "Bật nhạc";
    }

    const bgPlayer = new window.CelebrationAudioPlayer({
        audioElement: audio,
        volume: 55,
        loop: true,
        onStateChange: ({ playing }) => {
            syncMusicUI(playing);
        },
        onError: (err) => {
            console.warn("[BirthdayMusic] Playback error:", err);
            if (!usingFallback) {
                usingFallback = true;
                trackName = "Happy Birthday ♪";
                bgPlayer.setSource("music/hpbd.mp3");
                bgPlayer.play().catch(() => {});
                if (err.mode === "youtube") {
                    window.showHomeToast?.(
                        "Video YouTube tắt phát nhúng — đã chuyển sang nhạc Happy Birthday mặc định ♪",
                        3600
                    );
                }
            }
            syncMusicUI(false);
        }
    });

    window.startBirthdayMusic = function () {
        if (!musicEnabled) return;
        bgPlayer.play().catch(() => syncMusicUI(false));
    };

    window.toggleBirthdayMusic = function () {
        if (!musicEnabled) return;
        bgPlayer.toggle().catch(() => {
            window.showHomeToast?.("Không thể phát nhạc lúc này.");
        });
    };

    musicControl?.addEventListener("click", (e) => {
        e.stopPropagation();
        window.toggleBirthdayMusic();
    });

    // Configure audio/YouTube AFTER Firebase data resolves (pre-loads player before gift open click!)
    (window.birthdayDataReady || Promise.resolve(window.customData)).then((data) => {
        const m = data && data.music;
        if (m && m.enabled === false) {
            musicEnabled = false;
            syncMusicUI(false);
            return;
        }
        musicEnabled = true;
        const src = m && m.data ? m.data : "music/hpbd.mp3";
        const startSeconds = m && Number(m.startSeconds) > 0 ? Number(m.startSeconds) : 0;
        const yt = window.parseYouTubeUrl?.(src);
        trackName = (m && m.name) || (yt ? "Nhạc YouTube ♪" : "Happy Birthday ♪");
        usingFallback = src === "music/hpbd.mp3";
        bgPlayer.setSource(src, { startSeconds });
        syncMusicUI(false);
    });
})();
