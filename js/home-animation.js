/* ============================================================
   Birthday Particle Text & 3D Beating Heart Finale Engine
   (Fixed race conditions, leading blank frame, multiline wrapping,
    responsive heart resize, replay & skip support)
   ============================================================ */

(function () {
    "use strict";

    let heartAnimationState = null;
    let hasStartedExperience = false;

    const S = {
        initialized: false,
        init: function () {
            if (!S.initialized) {
                S.Drawing.init();
                document.body.classList.add("body--ready");
                S.Drawing.loop(function () {
                    S.Shape.render();
                });
                S.initialized = true;
            }
            S.startSequence();
        },
        startSequence: function () {
            stopHeartAnimation();
            document.getElementById("skipHeartBtn")?.classList.remove("hidden");

            const d = window.customData;
            const items = [
                "#countdown 3",
                "HAPPY BIRTHDAY",
                (d.name || "NGƯỜI ĐẶC BIỆT").toUpperCase(),
                d.date || "01.01.00",
                `HAPPY ${d.age || "22"}+`
            ];
            if (Array.isArray(d.wishes)) {
                d.wishes.forEach((wish) => {
                    const clean = String(wish || "").trim();
                    if (clean) items.push(clean);
                });
            }
            S.UI.simulate(items);
        },
        skipToHeart: function () {
            S.UI.cancel();
            S.Shape.scatterDots();
            document.getElementById("skipHeartBtn")?.classList.add("hidden");
            setTimeout(() => {
                startHeartAnimation();
            }, 650);
        }
    };

    S.Drawing = (function () {
        let canvas, context, renderFn;
        const requestFrame =
            window.requestAnimationFrame ||
            window.webkitRequestAnimationFrame ||
            function (cb) {
                window.setTimeout(cb, 1000 / 60);
            };

        return {
            init: function () {
                canvas = document.createElement("canvas");
                canvas.className = "canvas";
                document.body.appendChild(canvas);
                context = canvas.getContext("2d");
                this.adjustCanvas();
                window.addEventListener("resize", () => S.Drawing.adjustCanvas());
            },
            loop: function (fn) {
                renderFn = !renderFn ? fn : renderFn;
                this.clearFrame();
                renderFn();
                requestFrame.call(window, this.loop.bind(this));
            },
            adjustCanvas: function () {
                if (!canvas) return;
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
            },
            clearFrame: function () {
                context.clearRect(0, 0, canvas.width, canvas.height);
            },
            getArea: function () {
                return { w: canvas.width, h: canvas.height };
            },
            drawCircle: function (p, c) {
                context.fillStyle = c.render();
                context.beginPath();
                context.arc(p.x, p.y, p.z, 0, 2 * Math.PI, true);
                context.closePath();
                context.fill();
            }
        };
    })();

    // Clean timer-safe UI sequencer (zero overlapping timers or premature finale!)
    S.UI = (function () {
        let activeTimer = null;
        let activeToken = 0;

        function cancel() {
            activeToken++;
            if (activeTimer) {
                clearTimeout(activeTimer);
                activeTimer = null;
            }
        }

        function runQueue(items, token) {
            if (token !== activeToken) return;

            if (!items.length) {
                activeTimer = setTimeout(() => {
                    if (token !== activeToken) return;
                    S.Shape.scatterDots();
                    document.getElementById("skipHeartBtn")?.classList.add("hidden");
                    activeTimer = setTimeout(() => {
                        if (token !== activeToken) return;
                        startHeartAnimation();
                    }, 1200);
                }, 1400);
                return;
            }

            const current = items.shift();
            if (typeof current === "string" && current.startsWith("#countdown")) {
                const count = Math.max(1, parseInt(current.split(" ")[1], 10) || 3);
                runCountdown(count, items, token);
                return;
            }

            S.Shape.switchShape(S.ShapeBuilder.letter(current));
            // Give longer wishes slightly more reading time
            const holdMs = current.length > 22 ? 4000 : 3200;
            activeTimer = setTimeout(() => runQueue(items, token), holdMs);
        }

        function runCountdown(n, remainingItems, token) {
            if (token !== activeToken) return;
            if (n <= 0) {
                runQueue(remainingItems, token);
                return;
            }
            S.Shape.switchShape(S.ShapeBuilder.letter(String(n)), true);
            activeTimer = setTimeout(() => runCountdown(n - 1, remainingItems, token), 1350);
        }

        return {
            simulate: function (items) {
                cancel();
                const token = activeToken;
                runQueue([...items], token);
            },
            cancel
        };
    })();

    S.Point = function (args) {
        this.x = args.x;
        this.y = args.y;
        this.z = args.z;
        this.a = args.a;
        this.h = args.h;
    };

    S.Color = function (r, g, b, a) {
        this.r = r;
        this.g = g;
        this.b = b;
        this.a = a;
    };
    S.Color.prototype = {
        render: function () {
            return `rgba(${this.r},${this.g},${this.b},${this.a})`;
        }
    };

    S.Dot = function (x, y) {
        const theme = window.activeCelebrationTheme || window.getCelebrationTheme?.("rose");
        const rgb = (theme && theme.dotColor) || [255, 255, 255];
        this.p = new S.Point({ x, y, z: 6, a: 1, h: 0 });
        this.e = 0.14;
        this.s = true;
        this.c = new S.Color(rgb[0], rgb[1], rgb[2], this.p.a);
        this.t = this.clone();
        this.q = [];
    };

    S.Dot.prototype = {
        clone: function () {
            return new S.Point({ x: this.p ? this.p.x : 0, y: this.p ? this.p.y : 0, z: 5, a: 1, h: 0 });
        },
        _draw: function () {
            this.c.a = this.p.a;
            S.Drawing.drawCircle(this.p, this.c);
        },
        _moveTowards: function (n) {
            const details = this.distanceTo(n, true);
            const dx = details[0],
                dy = details[1],
                dist = details[2];
            const e = this.e * dist;
            if (this.p.h === -1) {
                this.p.x = n.x;
                this.p.y = n.y;
                return true;
            }
            if (dist > 1) {
                this.p.x -= (dx / dist) * e;
                this.p.y -= (dy / dist) * e;
            } else if (this.p.h > 0) {
                this.p.h--;
            } else {
                return true;
            }
            return false;
        },
        _update: function () {
            if (this._moveTowards(this.t)) {
                const p = this.q.shift();
                if (p) {
                    this.t.x = p.x ?? this.p.x;
                    this.t.y = p.y ?? this.p.y;
                    this.t.z = p.z ?? this.p.z;
                    this.t.a = p.a ?? this.p.a;
                    this.p.h = p.h ?? 0;
                } else if (this.s) {
                    this.p.x -= Math.sin(Math.random() * Math.PI) * 0.6;
                    this.p.y -= Math.sin(Math.random() * Math.PI) * 0.6;
                } else {
                    this.move(
                        new S.Point({
                            x: this.p.x + Math.random() * 44 - 22,
                            y: this.p.y + Math.random() * 44 - 22
                        })
                    );
                }
            }
            const da = this.p.a - this.t.a;
            this.p.a = Math.max(0, this.p.a - da * 0.06);
            const dz = this.p.z - this.t.z;
            this.p.z = Math.max(0.5, this.p.z - dz * 0.06);
        },
        distanceTo: function (n, details) {
            const dx = this.p.x - n.x;
            const dy = this.p.y - n.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            return details ? [dx, dy, d] : d;
        },
        move: function (p, avoidStatic) {
            if (!avoidStatic || this.distanceTo(p) > 1) {
                this.q.push(p);
            }
        },
        render: function () {
            this._update();
            this._draw();
        }
    };

    // Multi-line aware ShapeBuilder so long Vietnamese wishes stay crisp & readable!
    S.ShapeBuilder = (function () {
        const shapeCanvas = document.createElement("canvas");
        const shapeContext = shapeCanvas.getContext("2d", { willReadFrequently: true });
        const baseFontSize = 420;
        const fontFamily = "'Be Vietnam Pro', Arial, sans-serif";

        function getGap() {
            return window.innerWidth <= 640 ? 6 : 8;
        }

        function fit() {
            const gap = getGap();
            shapeCanvas.width = Math.max(gap, Math.floor(window.innerWidth / gap) * gap);
            shapeCanvas.height = Math.max(gap, Math.floor(window.innerHeight / gap) * gap);
            shapeContext.fillStyle = "red";
            shapeContext.textBaseline = "middle";
            shapeContext.textAlign = "center";
        }

        function processCanvas() {
            const gap = getGap();
            const pixels = shapeContext.getImageData(0, 0, shapeCanvas.width, shapeCanvas.height).data;
            const dots = [];
            let x = 0,
                y = 0,
                fx = shapeCanvas.width,
                fy = shapeCanvas.height,
                w = 0,
                h = 0;

            for (let p = 0; p < pixels.length; p += 4 * gap) {
                if (pixels[p + 3] > 60) {
                    dots.push(new S.Point({ x, y }));
                    if (x > w) w = x;
                    if (y > h) h = y;
                    if (x < fx) fx = x;
                    if (y < fy) fy = y;
                }
                x += gap;
                if (x >= shapeCanvas.width) {
                    x = 0;
                    y += gap;
                    p += gap * 4 * shapeCanvas.width;
                }
            }
            return { dots, w: w + fx, h: h + fy };
        }

        function setFontSize(s) {
            shapeContext.font = `800 ${s}px ${fontFamily}`;
        }

        function isNumber(n) {
            return !isNaN(parseFloat(n)) && isFinite(n);
        }

        // Split long phrases into 2 balanced lines for much larger, clearer particle letters
        function splitLines(text) {
            const clean = String(text || "").trim();
            if (clean.length <= 16 || !clean.includes(" ")) {
                return [clean];
            }
            const words = clean.split(/\s+/);
            if (words.length <= 2) return [clean];
            const mid = Math.ceil(clean.length / 2);
            let bestIdx = 1;
            let bestDiff = Infinity;
            let running = 0;
            for (let i = 0; i < words.length - 1; i++) {
                running += words[i].length + (i > 0 ? 1 : 0);
                const diff = Math.abs(running - mid);
                if (diff < bestDiff) {
                    bestDiff = diff;
                    bestIdx = i + 1;
                }
            }
            return [words.slice(0, bestIdx).join(" "), words.slice(bestIdx).join(" ")];
        }

        fit();
        window.addEventListener("resize", fit);

        return {
            letter: function (text) {
                fit();
                const lines = splitLines(text);
                setFontSize(baseFontSize);

                const longestWidth = Math.max(
                    1,
                    ...lines.map((line) => shapeContext.measureText(line).width)
                );

                const widthFactor = window.innerWidth <= 640 ? 0.86 : 0.84;
                const heightFactor = isNumber(text) ? 0.62 : lines.length > 1 ? 0.28 : 0.42;

                const s = Math.min(
                    baseFontSize,
                    (shapeCanvas.width / longestWidth) * widthFactor * baseFontSize,
                    shapeCanvas.height * heightFactor
                );

                setFontSize(Math.max(26, Math.floor(s)));
                shapeContext.clearRect(0, 0, shapeCanvas.width, shapeCanvas.height);

                if (lines.length === 1) {
                    shapeContext.fillText(lines[0], shapeCanvas.width / 2, shapeCanvas.height / 2);
                } else {
                    const lineGap = s * 1.28;
                    const startY = shapeCanvas.height / 2 - ((lines.length - 1) * lineGap) / 2;
                    lines.forEach((line, idx) => {
                        shapeContext.fillText(line, shapeCanvas.width / 2, startY + idx * lineGap);
                    });
                }
                return processCanvas();
            }
        };
    })();

    S.Shape = (function () {
        const dots = [];
        let width = 0,
            height = 0,
            cx = 0,
            cy = 0;

        function compensate() {
            const a = S.Drawing.getArea();
            cx = a.w / 2 - width / 2;
            cy = a.h / 2 - height / 2;
        }

        return {
            switchShape: function (n, fast) {
                const a = S.Drawing.getArea();
                const theme = window.activeCelebrationTheme || window.getCelebrationTheme?.("rose");
                const rgb = (theme && theme.dotColor) || [255, 255, 255];

                width = n.w;
                height = n.h;
                compensate();

                if (n.dots.length > dots.length) {
                    const extra = n.dots.length - dots.length;
                    for (let k = 0; k < extra; k++) {
                        dots.push(new S.Dot(a.w / 2, a.h / 2));
                    }
                }

                const dotRadius = window.innerWidth <= 640 ? 3.2 : 4.4;
                let d = 0;
                const remaining = n.dots.slice();

                while (remaining.length > 0) {
                    const idx = (Math.random() * remaining.length) | 0;
                    const targetPt = remaining[idx];
                    // Fast O(1) swap-pop instead of O(n) slice+concat!
                    remaining[idx] = remaining[remaining.length - 1];
                    remaining.pop();

                    dots[d].c.r = rgb[0];
                    dots[d].c.g = rgb[1];
                    dots[d].c.b = rgb[2];
                    dots[d].e = fast ? 0.28 : dots[d].s ? 0.19 : 0.14;
                    if (dots[d].s) {
                        dots[d].move(new S.Point({ z: Math.random() * 14 + 6, a: Math.random() * 0.7 + 0.3, h: 12 }));
                    } else {
                        dots[d].move(new S.Point({ z: Math.random() * 4 + 4, h: fast ? 10 : 18 }));
                    }
                    dots[d].s = true;
                    dots[d].move(
                        new S.Point({
                            x: targetPt.x + cx,
                            y: targetPt.y + cy,
                            a: 1,
                            z: dotRadius,
                            h: 0
                        })
                    );
                    d++;
                }

                for (let i = d; i < dots.length; i++) {
                    if (dots[i].s) {
                        dots[i].move(new S.Point({ z: Math.random() * 12 + 4, a: 0.35, h: 18 }));
                        dots[i].s = false;
                        dots[i].e = 0.04;
                        dots[i].move(
                            new S.Point({
                                x: Math.random() * a.w,
                                y: Math.random() * a.h,
                                a: 0.2,
                                z: Math.random() * 2.5 + 1,
                                h: 0
                            })
                        );
                    }
                }
            },
            render: function () {
                for (let d = 0; d < dots.length; d++) {
                    dots[d].render();
                }
            },
            scatterDots: function () {
                const a = S.Drawing.getArea();
                for (let d = 0; d < dots.length; d++) {
                    dots[d].e = 0.03;
                    dots[d].s = false;
                    dots[d].move(
                        new S.Point({
                            x: Math.random() * a.w,
                            y: Math.random() * a.h,
                            a: 0,
                            z: 0.5,
                            h: 25
                        })
                    );
                }
            }
        };
    })();

    // ===== 3D BEATING HEART FINALE =====
    function stopHeartAnimation() {
        if (!heartAnimationState) return;
        cancelAnimationFrame(heartAnimationState.rafId);
        clearInterval(heartAnimationState.wishTimer);
        window.removeEventListener("resize", heartAnimationState.onResize);
        heartAnimationState.canvas?.remove();
        document.getElementById("heartWishStage")?.classList.add("hidden");
        heartAnimationState = null;
    }

    function startHeartAnimation() {
        stopHeartAnimation();

        const theme = window.activeCelebrationTheme || window.getCelebrationTheme?.("rose");
        const heartColor = (theme && theme.heartColor) || "#ff5ca4";

        const heartCanvas = document.createElement("canvas");
        heartCanvas.id = "heartCanvas";
        document.body.appendChild(heartCanvas);

        const context = heartCanvas.getContext("2d");
        const particles = new ParticlePool(1400);
        const particleRate = 680;
        let lastTime = 0;
        let heartScale = computeHeartScale();

        function computeHeartScale() {
            const minDim = Math.min(window.innerWidth, window.innerHeight);
            return Math.max(0.55, Math.min(1.45, minDim / 500));
        }

        function onResize() {
            heartCanvas.width = window.innerWidth;
            heartCanvas.height = window.innerHeight;
            heartScale = computeHeartScale();
        }
        onResize();
        window.addEventListener("resize", onResize);

        // Setup interactive wish carousel inside heart
        const wishes =
            window.customData.wishes && window.customData.wishes.length > 0
                ? window.customData.wishes
                : ["Chúc mừng sinh nhật thật hạnh phúc! ❤️"];

        const stageEl = document.getElementById("heartWishStage");
        const textEl = document.getElementById("heartWishText");
        const counterEl = document.getElementById("wishCounter");
        const navEl = document.getElementById("heartWishNav");
        let wishIdx = 0;

        function renderWish(index) {
            wishIdx = (index + wishes.length) % wishes.length;
            if (!textEl) return;
            textEl.classList.add("fading");
            setTimeout(() => {
                textEl.textContent = wishes[wishIdx];
                if (counterEl) counterEl.textContent = `${wishIdx + 1} / ${wishes.length}`;
                textEl.classList.remove("fading");
            }, 240);
        }

        if (stageEl) stageEl.classList.remove("hidden");
        if (navEl) navEl.classList.toggle("hidden", wishes.length <= 1);
        renderWish(0);

        const prevBtn = document.getElementById("prevWishBtn");
        const nextBtn = document.getElementById("nextWishBtn");

        let wishTimer = setInterval(() => {
            if (wishes.length > 1) renderWish(wishIdx + 1);
        }, 3800);

        function resetWishAutoRotate() {
            clearInterval(wishTimer);
            wishTimer = setInterval(() => {
                if (wishes.length > 1) renderWish(wishIdx + 1);
            }, 4200);
            if (heartAnimationState) heartAnimationState.wishTimer = wishTimer;
        }

        if (prevBtn) {
            prevBtn.onclick = () => {
                renderWish(wishIdx - 1);
                resetWishAutoRotate();
            };
        }
        if (nextBtn) {
            nextBtn.onclick = () => {
                renderWish(wishIdx + 1);
                resetWishAutoRotate();
            };
        }

        function pointOnHeart(t) {
            const baseX = 200 * heartScale;
            const baseY = 160 * heartScale;
            return {
                x: baseX * Math.pow(Math.sin(t), 3),
                y:
                    baseY * Math.cos(t) -
                    baseY * 0.38 * Math.cos(2 * t) -
                    baseY * 0.15 * Math.cos(3 * t) -
                    baseY * 0.08 * Math.cos(4 * t) +
                    baseY * 0.19
            };
        }

        const heartImg = createHeartImage(heartColor);

        function render(now) {
            if (!heartAnimationState) return;
            heartAnimationState.rafId = requestAnimationFrame(render);

            const tSec = now / 1000;
            const dt = lastTime ? Math.min(0.05, Math.max(0.001, tSec - lastTime)) : 0.016;
            lastTime = tSec;

            context.clearRect(0, 0, heartCanvas.width, heartCanvas.height);

            const amount = particleRate * dt;
            for (let i = 0; i < amount; i++) {
                const pos = pointOnHeart(Math.PI - 2 * Math.PI * Math.random());
                const dir = normalizePoint(pos, 78 * heartScale);
                particles.add(
                    heartCanvas.width / 2 + pos.x,
                    heartCanvas.height / 2 - pos.y,
                    dir.x,
                    -dir.y
                );
            }
            particles.update(dt);
            particles.draw(context, heartImg);
        }

        heartAnimationState = {
            canvas: heartCanvas,
            rafId: 0,
            wishTimer,
            onResize
        };
        heartAnimationState.rafId = requestAnimationFrame(render);

        // Celebrate reaching heart finale with gentle confetti
        window.burstConfetti?.(75);
    }

    function createHeartImage(fillColor) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = 14;
        canvas.height = 14;
        function to(t) {
            const point = {
                x: 160 * Math.pow(Math.sin(t), 3),
                y: 130 * Math.cos(t) - 50 * Math.cos(2 * t) - 20 * Math.cos(3 * t) - 10 * Math.cos(4 * t) + 25
            };
            point.x = 7 + (point.x * 14) / 350;
            point.y = 7 - (point.y * 14) / 350;
            return point;
        }
        ctx.beginPath();
        let t = -Math.PI;
        let pt = to(t);
        ctx.moveTo(pt.x, pt.y);
        while (t < Math.PI) {
            t += 0.02;
            pt = to(t);
            ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();

        const img = new Image();
        img.src = canvas.toDataURL();
        return img;
    }

    function normalizePoint(point, length) {
        const len = Math.sqrt(point.x * point.x + point.y * point.y);
        if (len < 0.0001) return { x: 0, y: -length };
        return { x: (point.x / len) * length, y: (point.y / len) * length };
    }

    function Particle() {
        this.position = { x: 0, y: 0 };
        this.velocity = { x: 0, y: 0 };
        this.acceleration = { x: 0, y: 0 };
        this.age = 0;
    }
    Particle.prototype.initialize = function (x, y, dx, dy) {
        this.position.x = x;
        this.position.y = y;
        this.velocity.x = dx;
        this.velocity.y = dy;
        this.acceleration.x = dx * -1.3;
        this.acceleration.y = dy * -1.3;
        this.age = 0;
    };
    Particle.prototype.update = function (dt) {
        this.position.x += this.velocity.x * dt;
        this.position.y += this.velocity.y * dt;
        this.velocity.x += this.acceleration.x * dt;
        this.velocity.y += this.acceleration.y * dt;
        this.age += dt;
    };
    Particle.prototype.draw = function (ctx, image) {
        if (!image.complete || !image.width) return;
        const ease = (t) => --t * t * t + 1;
        const size = image.width * ease(this.age / 2);
        ctx.globalAlpha = Math.max(0, 1 - this.age / 2);
        ctx.drawImage(image, this.position.x - size / 2, this.position.y - size / 2, size, size);
    };

    function ParticlePool(length) {
        this.particles = new Array(length);
        for (let i = 0; i < length; i++) this.particles[i] = new Particle();
        this.firstActive = 0;
        this.firstFree = 0;
        this.duration = 2;
    }
    ParticlePool.prototype.add = function (x, y, dx, dy) {
        this.particles[this.firstFree].initialize(x, y, dx, dy);
        this.firstFree = (this.firstFree + 1) % this.particles.length;
        if (this.firstActive === this.firstFree) {
            this.firstActive = (this.firstActive + 1) % this.particles.length;
        }
    };
    ParticlePool.prototype.update = function (dt) {
        const len = this.particles.length;
        if (this.firstActive < this.firstFree) {
            for (let i = this.firstActive; i < this.firstFree; i++) this.particles[i].update(dt);
        } else if (this.firstFree < this.firstActive) {
            for (let i = this.firstActive; i < len; i++) this.particles[i].update(dt);
            for (let i = 0; i < this.firstFree; i++) this.particles[i].update(dt);
        }
        while (this.particles[this.firstActive].age >= this.duration && this.firstActive !== this.firstFree) {
            this.firstActive = (this.firstActive + 1) % len;
        }
    };
    ParticlePool.prototype.draw = function (ctx, image) {
        const len = this.particles.length;
        if (this.firstActive < this.firstFree) {
            for (let i = this.firstActive; i < this.firstFree; i++) this.particles[i].draw(ctx, image);
        } else if (this.firstFree < this.firstActive) {
            for (let i = this.firstActive; i < len; i++) this.particles[i].draw(ctx, image);
            for (let i = 0; i < this.firstFree; i++) this.particles[i].draw(ctx, image);
        }
        ctx.globalAlpha = 1;
    };

    // ===== STARTUP EXPERIENCE FLOW =====
    function beginExperience(playMusic) {
        if (hasStartedExperience) return;
        hasStartedExperience = true;

        const overlay = document.getElementById("giftOverlay");
        if (overlay) overlay.classList.add("fade-out");

        if (playMusic) {
            window.startBirthdayMusic?.();
        }
        window.burstConfetti?.(85);
        S.init();
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.getElementById("openGiftBtn")?.addEventListener("click", () => beginExperience(true));
        document.getElementById("openSilentBtn")?.addEventListener("click", () => beginExperience(false));

        document.getElementById("replayBtn")?.addEventListener("click", () => {
            if (!hasStartedExperience) {
                beginExperience(true);
                return;
            }
            S.startSequence();
            window.showHomeToast?.("🔄 Đang phát lại hiệu ứng sinh nhật!");
        });

        document.getElementById("skipHeartBtn")?.addEventListener("click", () => {
            if (!hasStartedExperience) {
                beginExperience(true);
            }
            S.skipToHeart();
        });
    });

    window.BirthdayAnimation = S;
})();
