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

    // ===== TRUE 3D MULTI-EFFECT FINALE & 3D ORBITING WISHES ENGINE =====
    function stopHeartAnimation() {
        if (!heartAnimationState) return;
        cancelAnimationFrame(heartAnimationState.rafId);
        heartAnimationState.cleanup?.();
        heartAnimationState.canvas?.remove();
        document.body.classList.remove("finale-3d-active", "is-dragging");
        const wishesLayer = document.getElementById("finale3dWishes");
        if (wishesLayer) {
            wishesLayer.innerHTML = "";
            wishesLayer.classList.add("hidden");
        }
        document.getElementById("finaleOrbitHint")?.classList.add("hidden");
        document.getElementById("finaleEffectSwitcher")?.classList.add("hidden");
        heartAnimationState = null;
    }

    function startHeartAnimation(effectOverride) {
        stopHeartAnimation();

        const theme = window.activeCelebrationTheme || window.getCelebrationTheme?.("rose");
        const primaryColor = (theme && theme.heartColor) || "#ff5ca4";
        const secondaryColor = (theme && theme.accentSecondary) || "#fbbf24";
        const initialEffectId =
            effectOverride ||
            (window.customData && window.customData.finaleEffect) ||
            "heart";
        let activeEffectId = window.BIRTHDAY_FINALE_EFFECTS?.[initialEffectId] ? initialEffectId : "heart";

        const heartCanvas = document.createElement("canvas");
        heartCanvas.id = "heartCanvas";
        document.body.appendChild(heartCanvas);
        document.body.classList.add("finale-3d-active");

        const context = heartCanvas.getContext("2d");
        let lastTime = 0;
        let elapsedSec = 0;
        let heartScale = computeHeartScale();

        function computeHeartScale() {
            const minDim = Math.min(window.innerWidth, window.innerHeight);
            return Math.max(0.56, Math.min(1.35, minDim / 520));
        }

        function onResize() {
            heartCanvas.width = window.innerWidth;
            heartCanvas.height = window.innerHeight;
            heartScale = computeHeartScale();
        }
        onResize();
        window.addEventListener("resize", onResize);

        // Pre-build sprites for all 7 3D finale effects
        const sprites = {
            heart: createHeartImage(primaryColor),
            star: createStarImage(primaryColor, "#fff7cc"),
            flower: createPetalImage(primaryColor, secondaryColor),
            galaxy: createGlowDotImage(primaryColor, secondaryColor),
            butterfly: createDiamondImage(primaryColor, secondaryColor),
            fireworks: createSparkImage(primaryColor, secondaryColor),
            glow: createGlowDotImage("#ffffff", secondaryColor),
            marsRed: createGlowDotImage("#ff5a2f", "#d9381e"),
            marsAmber: createGlowDotImage("#ffb36b", "#ff7733"),
            ringGold: createGlowDotImage("#fff3c4", "#f59e0b"),
            nebulaCyan: createGlowDotImage("#e0f2fe", "#38bdf8"),
            nebulaViolet: createGlowDotImage("#f3e8ff", "#a855f7"),
            starWhite: createStarImage("#e0f2fe", "#ffffff")
        };

        // ===== 3D CAMERA & ORBIT STATE =====
        let rotY = 0;
        let rotX = 0.14;
        let velY = 0;
        let velX = 0;
        let zoom = 1.0;
        let targetRotY = null;
        let autoRotatePauseUntil = 0;
        let isDragging = false;
        let dragMoved = false;
        let lastPointerX = 0;
        let lastPointerY = 0;
        let activePinchDist = null;

        const CAMERA_DIST = 780;
        const FOV = 640;

        function project3D(x, y, z, cosY, sinY, cosX, sinX, cx, cy) {
            const x1 = x * cosY - z * sinY;
            const z1 = x * sinY + z * cosY;
            const y2 = y * cosX - z1 * sinX;
            const z2 = y * sinX + z1 * cosX;
            const denom = Math.max(140, CAMERA_DIST - z2);
            const scale = (FOV * zoom) / denom;
            return {
                sx: cx + x1 * scale,
                sy: cy - y2 * scale,
                z: z2,
                scale
            };
        }

        // ===== 3D SCULPTURE GENERATORS =====
        let shapePoints = [];
        let fw3dSparks = [];
        let fwBurstTimer = 0;

        function build3DShape(effectId) {
            const pts = [];
            fw3dSparks = [];
            fwBurstTimer = 0;

            if (effectId === "heart") {
                // True 3D volumetric Taubin heart shell: (x^2 + 2.25*z^2 + y^2 - 1)^3 - x^2*y^3 - 0.1125*z^2*y^3 <= 0
                const count = 1350;
                let tries = 0;
                while (pts.length < count && tries < 60000) {
                    tries++;
                    const x = (Math.random() * 2 - 1) * 1.32;
                    const y = (Math.random() * 2 - 1) * 1.32;
                    const z = (Math.random() * 2 - 1) * 0.85;
                    const a = x * x + 2.25 * z * z + y * y - 1;
                    const f = a * a * a - x * x * y * y * y - 0.1125 * z * z * y * y * y;
                    if (f <= 0 && f >= -0.16) {
                        pts.push({
                            x: x * 138,
                            y: (y - 0.08) * 138,
                            z: z * 138,
                            size: 8.5 + Math.random() * 5.5,
                            phase: Math.random() * Math.PI * 2,
                            useGlow: Math.random() < 0.22
                        });
                    }
                }
            } else if (effectId === "star") {
                // True 3D 5-pointed faceted polyhedral star (20 triangular faces + ridge highlights)
                const spikes = 5;
                const outerR = 175;
                const innerR = 74;
                const depth = 64;
                const ring = [];
                for (let i = 0; i < spikes * 2; i++) {
                    const r = i % 2 === 0 ? outerR : innerR;
                    const a = (i * Math.PI) / spikes + Math.PI / 2;
                    ring.push({ x: r * Math.cos(a), y: r * Math.sin(a), z: 0 });
                }
                const frontApex = { x: 0, y: 0, z: depth };
                const backApex = { x: 0, y: 0, z: -depth };

                const sampleTri = (p1, p2, p3, n) => {
                    for (let k = 0; k < n; k++) {
                        let u = Math.random();
                        let v = Math.random();
                        if (u + v > 1) {
                            u = 1 - u;
                            v = 1 - v;
                        }
                        const w = 1 - u - v;
                        pts.push({
                            x: p1.x * u + p2.x * v + p3.x * w,
                            y: p1.y * u + p2.y * v + p3.y * w,
                            z: p1.z * u + p2.z * v + p3.z * w,
                            size: 8 + Math.random() * 6,
                            phase: Math.random() * Math.PI * 2,
                            useGlow: Math.random() < 0.35
                        });
                    }
                };
                const sampleEdge = (p1, p2, n) => {
                    for (let k = 0; k < n; k++) {
                        const t = Math.random();
                        pts.push({
                            x: p1.x + (p2.x - p1.x) * t,
                            y: p1.y + (p2.y - p1.y) * t,
                            z: p1.z + (p2.z - p1.z) * t,
                            size: 10 + Math.random() * 5,
                            phase: Math.random() * Math.PI * 2,
                            useGlow: true
                        });
                    }
                };

                for (let i = 0; i < ring.length; i++) {
                    const curr = ring[i];
                    const next = ring[(i + 1) % ring.length];
                    sampleTri(frontApex, curr, next, 42);
                    sampleTri(backApex, curr, next, 42);
                    sampleEdge(curr, next, 18);
                    sampleEdge(frontApex, curr, 14);
                    sampleEdge(backApex, curr, 14);
                }
            } else if (effectId === "flower") {
                // True 3D blooming 3-tier lotus / rose with golden stamen core
                const tiers = [
                    { petals: 6, rMin: 18, rMax: 85, lift: 58, tilt: 0.35, count: 320 },
                    { petals: 8, rMin: 26, rMax: 135, lift: 34, tilt: 0.65, count: 460 },
                    { petals: 10, rMin: 34, rMax: 175, lift: -6, tilt: 0.92, count: 520 }
                ];
                tiers.forEach((tier, ti) => {
                    const offset = ti * 0.31;
                    for (let i = 0; i < tier.count; i++) {
                        const pIdx = i % tier.petals;
                        const u = Math.random(); // radial along petal
                        const v = (Math.random() * 2 - 1); // width across petal
                        const widthCurve = Math.sin(u * Math.PI);
                        const baseAngle = (pIdx / tier.petals) * Math.PI * 2 + offset;
                        const angle = baseAngle + v * 0.34 * widthCurve;
                        const r = tier.rMin + u * (tier.rMax - tier.rMin);
                        const cupY = Math.sin(u * Math.PI * 0.85) * 46 * (1 - tier.tilt * 0.45) + tier.lift - (1 - widthCurve) * 10;
                        pts.push({
                            x: r * Math.cos(angle),
                            y: cupY,
                            z: r * Math.sin(angle),
                            size: 9 + Math.random() * 5,
                            phase: Math.random() * Math.PI * 2,
                            useGlow: Math.random() < 0.25
                        });
                    }
                });
                // Glowing 3D stamen center
                for (let i = 0; i < 140; i++) {
                    const theta = Math.random() * Math.PI * 2;
                    const phi = Math.random() * Math.PI * 0.55;
                    const r = 10 + Math.random() * 26;
                    pts.push({
                        x: r * Math.sin(phi) * Math.cos(theta),
                        y: 30 + r * Math.cos(phi),
                        z: r * Math.sin(phi) * Math.sin(theta),
                        size: 9 + Math.random() * 5,
                        phase: Math.random() * Math.PI * 2,
                        useGlow: true
                    });
                }
            } else if (effectId === "galaxy") {
                // True 3D 3-arm spiral galaxy with luminous bulge & halo
                const arms = 3;
                for (let i = 0; i < 1150; i++) {
                    const arm = i % arms;
                    const u = Math.pow(Math.random(), 0.72);
                    const radius = 16 + u * 185;
                    const baseAngle = (arm * Math.PI * 2) / arms + u * 3.4 + (Math.random() - 0.5) * (0.55 - u * 0.22);
                    const thickness = (1 - u * 0.72) * 32;
                    const y = (Math.random() * 2 - 1) * thickness;
                    pts.push({
                        x: radius * Math.cos(baseAngle),
                        y,
                        z: radius * Math.sin(baseAngle),
                        radius,
                        angle: baseAngle,
                        angularVel: 0.45 / (0.35 + u),
                        size: 7.5 + (1 - u) * 6.5 + Math.random() * 3,
                        phase: Math.random() * Math.PI * 2,
                        useGlow: u < 0.25 || Math.random() < 0.35
                    });
                }
                // Spherical halo stars
                for (let i = 0; i < 220; i++) {
                    const theta = Math.random() * Math.PI * 2;
                    const phi = Math.acos(2 * Math.random() - 1);
                    const r = 45 + Math.random() * 145;
                    pts.push({
                        x: r * Math.sin(phi) * Math.cos(theta),
                        y: r * Math.cos(phi) * 0.55,
                        z: r * Math.sin(phi) * Math.sin(theta),
                        radius: r * Math.sin(phi),
                        angle: theta,
                        angularVel: 0.16,
                        size: 6 + Math.random() * 5,
                        phase: Math.random() * Math.PI * 2,
                        useGlow: true
                    });
                }
            } else if (effectId === "butterfly") {
                // True 3D butterfly with dynamic hinged flapping wings + 3D body & antennae
                for (let i = 0; i < 1200; i++) {
                    const t = Math.random() * Math.PI * 12;
                    const s = Math.sin(t / 12);
                    const r = (Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.pow(s, 5)) * 52;
                    const fill = 0.28 + 0.72 * Math.pow(Math.random(), 0.45);
                    const bx = r * Math.sin(t) * fill;
                    const by = r * Math.cos(t) * fill;
                    const side = bx >= 0 ? 1 : -1;
                    pts.push({
                        wx: Math.abs(bx),
                        wy: by,
                        wz: (Math.random() - 0.5) * 8,
                        side,
                        isBody: false,
                        size: 7.5 + Math.random() * 5.5,
                        phase: Math.random() * Math.PI * 2,
                        useGlow: fill > 0.88 || Math.random() < 0.25
                    });
                }
                // 3D body & antennae
                for (let i = 0; i < 110; i++) {
                    const u = Math.random() * 2 - 1;
                    const a = Math.random() * Math.PI * 2;
                    const bodyR = (1 - Math.abs(u) * 0.65) * 9;
                    pts.push({
                        wx: Math.cos(a) * bodyR,
                        wy: u * 62,
                        wz: Math.sin(a) * bodyR,
                        side: 0,
                        isBody: true,
                        size: 8.5,
                        phase: Math.random() * Math.PI * 2,
                        useGlow: true
                    });
                }
            } else if (effectId === "fireworks") {
                // Luminous 3D core ring + continuous 3D spherical bursts
                for (let i = 0; i < 240; i++) {
                    const a = (i / 240) * Math.PI * 2;
                    pts.push({
                        x: Math.cos(a) * 145,
                        y: Math.sin(a * 3) * 16,
                        z: Math.sin(a) * 145,
                        size: 7 + Math.random() * 4,
                        phase: Math.random() * Math.PI * 2,
                        useGlow: true
                    });
                }
                spawn3DFireworkBurst();
                spawn3DFireworkBurst();
            } else if (effectId === "cosmos") {
                // 1) 3D Mars sphere with red-orange Martian surface bands & subtle polar cap glow
                const marsR = 84;
                for (let i = 0; i < 640; i++) {
                    const u = Math.random();
                    const v = Math.random();
                    const theta = u * Math.PI * 2;
                    const phi = Math.acos(2 * v - 1);
                    const sinPhi = Math.sin(phi);
                    const cosPhi = Math.cos(phi);
                    const isPolar = Math.abs(cosPhi) > 0.91;
                    const isBand = Math.sin(phi * 5 + Math.cos(theta * 2) * 0.6) > 0.15;
                    pts.push({
                        kind: "mars",
                        baseR: marsR * sinPhi,
                        y: marsR * cosPhi,
                        angle: theta,
                        angularVel: 0.22,
                        size: isPolar ? 7.5 : 8.5 + Math.random() * 4.5,
                        phase: Math.random() * Math.PI * 2,
                        spriteKey: isPolar ? "ringGold" : isBand ? "marsAmber" : "marsRed"
                    });
                }

                // 2) Glowing tilted planetary ring (vòng quang sao) with subtle Cassini gap
                for (let i = 0; i < 520; i++) {
                    let r = 114 + Math.random() * 86;
                    if (r > 152 && r < 162) r += 12; // subtle ring gap
                    const a = Math.random() * Math.PI * 2;
                    const bandThickness = (Math.random() - 0.5) * 4.5;
                    pts.push({
                        kind: "ring",
                        baseR: r,
                        y: bandThickness,
                        angle: a,
                        angularVel: 0.36 / (0.6 + (r - 100) / 140),
                        size: 6.5 + Math.random() * 5,
                        phase: Math.random() * Math.PI * 2,
                        spriteKey: Math.random() < 0.72 ? "ringGold" : "marsAmber"
                    });
                }

                // 3) 3D starry nebula / galaxy sky dome surrounding the planet
                for (let i = 0; i < 420; i++) {
                    const isMilkyBand = i < 210;
                    const theta = Math.random() * Math.PI * 2;
                    let phi;
                    let r;
                    if (isMilkyBand) {
                        // Diagonal nebula band across the cosmos
                        phi = Math.PI / 2 + (Math.random() - 0.5) * 0.65;
                        r = 225 + Math.random() * 175;
                    } else {
                        phi = Math.acos(2 * Math.random() - 1);
                        r = 240 + Math.random() * 185;
                    }
                    let sx = r * Math.sin(phi) * Math.cos(theta);
                    let sy = r * Math.cos(phi);
                    let sz = r * Math.sin(phi) * Math.sin(theta);
                    if (isMilkyBand) {
                        // Tilt Milky Way band by ~32 deg
                        const tilt = 0.56;
                        const ny = sy * Math.cos(tilt) - sz * Math.sin(tilt);
                        const nz = sy * Math.sin(tilt) + sz * Math.cos(tilt);
                        sy = ny;
                        sz = nz;
                    }
                    const roll = Math.random();
                    pts.push({
                        kind: "sky",
                        x: sx,
                        y: sy,
                        z: sz,
                        size: roll < 0.25 ? 9 + Math.random() * 5 : 5 + Math.random() * 4.5,
                        phase: Math.random() * Math.PI * 2,
                        spriteKey: roll < 0.22 ? "starWhite" : roll < 0.6 ? "nebulaCyan" : "nebulaViolet"
                    });
                }
            }

            shapePoints = pts;
        }

        function spawn3DFireworkBurst() {
            const bx = (Math.random() * 2 - 1) * 135;
            const by = (Math.random() * 2 - 1) * 115;
            const bz = (Math.random() * 2 - 1) * 135;
            const count = 88;
            for (let i = 0; i < count; i++) {
                // Fibonacci-like 3D spherical burst
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                const spd = 65 + Math.random() * 85;
                fw3dSparks.push({
                    x: bx,
                    y: by,
                    z: bz,
                    vx: Math.sin(phi) * Math.cos(theta) * spd,
                    vy: Math.cos(phi) * spd,
                    vz: Math.sin(phi) * Math.sin(theta) * spd,
                    age: 0,
                    life: 1.5 + Math.random() * 0.7,
                    size: 9 + Math.random() * 6,
                    useGlow: Math.random() < 0.4
                });
            }
            if (fw3dSparks.length > 720) {
                fw3dSparks.splice(0, fw3dSparks.length - 720);
            }
        }

        build3DShape(activeEffectId);

        // ===== 3D ORBITING WISH CARDS AROUND THE SCULPTURE =====
        const wishes =
            window.customData.wishes && window.customData.wishes.length > 0
                ? window.customData.wishes.slice(0, 12)
                : ["Chúc mừng sinh nhật thật hạnh phúc! ❤️"];

        const wishesLayer = document.getElementById("finale3dWishes");
        const hintEl = document.getElementById("finaleOrbitHint");
        const wishNodes = [];

        if (wishesLayer) {
            wishesLayer.innerHTML = "";
            wishesLayer.classList.remove("hidden");

            wishes.forEach((wishText, idx) => {
                const card = document.createElement("div");
                card.className = "orbit-wish-card";
                card.setAttribute("role", "button");
                card.setAttribute("tabindex", "0");
                card.title = "Bấm để xoay lời chúc này ra phía trước";
                card.innerHTML = `
                    <span class="orbit-wish-badge">✨ Lời chúc #${idx + 1}</span>
                    <p class="orbit-wish-text"></p>
                `;
                card.querySelector(".orbit-wish-text").textContent = wishText;

                const baseAngle = (idx / wishes.length) * Math.PI * 2;
                const yOffset =
                    wishes.length <= 2
                        ? (idx === 0 ? -10 : 10)
                        : Math.sin(baseAngle * 2 + 0.4) * 52;

                const focusThisWish = () => {
                    if (dragMoved) return;
                    // Align baseAngle to front (+Z): sin(baseAngle + rotY) = 0, cos(baseAngle + rotY) = +1 => rotY = -baseAngle (mod 2PI)
                    const desired = -baseAngle;
                    const diff = Math.atan2(Math.sin(desired - rotY), Math.cos(desired - rotY));
                    targetRotY = rotY + diff;
                    velY = 0;
                    autoRotatePauseUntil = elapsedSec + 5.5;
                };

                card.addEventListener("click", (e) => {
                    e.stopPropagation();
                    focusThisWish();
                });
                card.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        focusThisWish();
                    }
                });

                wishesLayer.appendChild(card);
                wishNodes.push({ el: card, baseAngle, yOffset });
            });
        }

        const urlQuery = new URLSearchParams(window.location.search);
        const isSharedRecipientView = Boolean(urlQuery.get("id")) || urlQuery.get("view") === "1";

        if (hintEl) {
            hintEl.classList.remove("hidden", "faded");
            hintEl.classList.toggle("solo-hint", isSharedRecipientView);
        }

        // ===== LIVE EFFECT SWITCHER BAR (only in local preview/editor, hidden on shared links) =====
        const switcherEl = document.getElementById("finaleEffectSwitcher");
        function renderSwitcher() {
            if (!switcherEl || !window.BIRTHDAY_FINALE_EFFECTS) return;
            if (isSharedRecipientView) {
                switcherEl.innerHTML = "";
                switcherEl.classList.add("hidden");
                return;
            }
            switcherEl.innerHTML = "";
            Object.values(window.BIRTHDAY_FINALE_EFFECTS).forEach((eff) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "finale-switch-btn" + (eff.id === activeEffectId ? " active" : "");
                btn.setAttribute("role", "radio");
                btn.setAttribute("aria-checked", String(eff.id === activeEffectId));
                btn.title = `${eff.name} — ${eff.desc}`;
                btn.innerHTML = `<span aria-hidden="true">${eff.emoji}</span><span class="finale-switch-label">${eff.name}</span>`;
                btn.addEventListener("click", () => {
                    if (activeEffectId === eff.id) return;
                    activeEffectId = eff.id;
                    build3DShape(activeEffectId);
                    renderSwitcher();
                    window.showHomeToast?.(`✨ Hiệu ứng 3D: ${eff.emoji} ${eff.name}`, 1800);
                });
                switcherEl.appendChild(btn);
            });
            switcherEl.classList.remove("hidden");
        }
        renderSwitcher();

        // ===== POINTER / TOUCH / WHEEL 3D ORBIT CONTROLS =====
        function isInteractiveUI(target) {
            if (!target || !target.closest) return false;
            return Boolean(
                target.closest(".hud-bar") ||
                target.closest(".finale-switcher") ||
                target.closest(".card-modal") ||
                target.closest(".gift-overlay") ||
                target.closest(".rotate-overlay")
            );
        }

        function onPointerDown(e) {
            if (isInteractiveUI(e.target)) return;
            if (e.button !== undefined && e.button !== 0) return;
            isDragging = true;
            dragMoved = false;
            targetRotY = null;
            velY = 0;
            velX = 0;
            lastPointerX = e.clientX;
            lastPointerY = e.clientY;
            document.body.classList.add("is-dragging");
            if (hintEl) hintEl.classList.add("faded");
        }

        function onPointerMove(e) {
            if (!isDragging) return;
            const dx = e.clientX - lastPointerX;
            const dy = e.clientY - lastPointerY;
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
            lastPointerX = e.clientX;
            lastPointerY = e.clientY;

            const sens = 0.0072;
            rotY += dx * sens;
            rotX = Math.max(-0.85, Math.min(0.85, rotX + dy * sens));
            velY = dx * sens * 14;
            velX = dy * sens * 12;
            autoRotatePauseUntil = elapsedSec + 3.2;
        }

        function onPointerUp() {
            if (!isDragging) return;
            isDragging = false;
            document.body.classList.remove("is-dragging");
            setTimeout(() => {
                dragMoved = false;
            }, 60);
        }

        function onTouchStart(e) {
            if (isInteractiveUI(e.target)) return;
            if (e.touches.length === 2) {
                isDragging = false;
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                activePinchDist = Math.hypot(dx, dy);
            }
        }

        function onTouchMove(e) {
            if (e.touches.length === 2 && activePinchDist) {
                e.preventDefault();
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const dist = Math.hypot(dx, dy);
                const ratio = dist / activePinchDist;
                zoom = Math.max(0.72, Math.min(1.4, zoom * ratio));
                activePinchDist = dist;
            }
        }

        function onTouchEnd(e) {
            if (e.touches.length < 2) activePinchDist = null;
        }

        function onWheel(e) {
            if (isInteractiveUI(e.target)) return;
            zoom = Math.max(0.72, Math.min(1.4, zoom - e.deltaY * 0.0008));
        }

        window.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("pointercancel", onPointerUp);
        window.addEventListener("touchstart", onTouchStart, { passive: true });
        window.addEventListener("touchmove", onTouchMove, { passive: false });
        window.addEventListener("touchend", onTouchEnd);
        window.addEventListener("wheel", onWheel, { passive: true });

        // ===== MAIN 3D RENDER LOOP =====
        function render(now) {
            if (!heartAnimationState) return;
            heartAnimationState.rafId = requestAnimationFrame(render);

            const tSec = now / 1000;
            const dt = lastTime ? Math.min(0.05, Math.max(0.001, tSec - lastTime)) : 0.016;
            lastTime = tSec;
            elapsedSec += dt;

            // Update camera rotation (target focus, inertia, or gentle auto-orbit)
            if (targetRotY !== null) {
                const diff = targetRotY - rotY;
                rotY += diff * Math.min(1, dt * 7);
                if (Math.abs(diff) < 0.004) {
                    rotY = targetRotY;
                    targetRotY = null;
                }
            } else if (!isDragging) {
                rotY += velY * dt;
                rotX = Math.max(-0.85, Math.min(0.85, rotX + velX * dt));
                const damp = Math.pow(0.04, dt);
                velY *= damp;
                velX *= damp;
                if (elapsedSec > autoRotatePauseUntil && Math.abs(velY) < 0.05) {
                    rotY += 0.28 * dt;
                }
            }

            const cx = heartCanvas.width / 2;
            const cy = heartCanvas.height / 2;
            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);

            context.clearRect(0, 0, heartCanvas.width, heartCanvas.height);

            // Build projected particle draw list for painter's depth sorting
            const drawList = [];
            const mainSprite = sprites[activeEffectId] || sprites.heart;
            const glowSprite = sprites.glow;

            const heartPulse =
                activeEffectId === "heart"
                    ? 1 + 0.06 * Math.pow(Math.max(0, Math.sin(elapsedSec * 2.8)), 4)
                    : 1;
            const starPulse = activeEffectId === "star" ? 1 + 0.035 * Math.sin(elapsedSec * 2.4) : 1;
            const wingFlap = activeEffectId === "butterfly" ? 0.34 + 0.44 * Math.sin(elapsedSec * 3.4) : 0;
            const cosFlap = Math.cos(wingFlap);
            const sinFlap = Math.sin(wingFlap);

            for (let i = 0; i < shapePoints.length; i++) {
                const p = shapePoints[i];
                let px, py, pz;

                if (activeEffectId === "galaxy") {
                    p.angle += p.angularVel * dt;
                    px = p.radius * Math.cos(p.angle) * heartScale;
                    py = p.y * heartScale;
                    pz = p.radius * Math.sin(p.angle) * heartScale;
                } else if (activeEffectId === "butterfly") {
                    if (p.isBody) {
                        px = p.wx * heartScale;
                        py = p.wy * heartScale;
                        pz = p.wz * heartScale;
                    } else {
                        // Hinge left & right wings in 3D around Y-axis!
                        const hx = p.wx * cosFlap;
                        const hz = p.wz - p.wx * sinFlap;
                        px = p.side * hx * heartScale;
                        py = p.wy * heartScale;
                        pz = hz * heartScale;
                    }
                } else if (activeEffectId === "flower") {
                    const sway = 1 + 0.03 * Math.sin(elapsedSec * 2.1 + p.phase);
                    px = p.x * heartScale * sway;
                    py = p.y * heartScale * sway;
                    pz = p.z * heartScale * sway;
                } else if (activeEffectId === "cosmos") {
                    if (p.kind === "mars") {
                        p.angle += p.angularVel * dt;
                        px = p.baseR * Math.cos(p.angle) * heartScale;
                        py = p.y * heartScale;
                        pz = p.baseR * Math.sin(p.angle) * heartScale;
                    } else if (p.kind === "ring") {
                        p.angle += p.angularVel * dt;
                        const rx = p.baseR * Math.cos(p.angle);
                        const ry = p.y;
                        const rz = p.baseR * Math.sin(p.angle);
                        // Tilt ring ~24 deg in X and ~12 deg in Z for classic planetary look
                        const tiltX = 0.42;
                        const tiltZ = 0.22;
                        const y1 = ry * Math.cos(tiltX) - rz * Math.sin(tiltX);
                        const z1 = ry * Math.sin(tiltX) + rz * Math.cos(tiltX);
                        const x2 = rx * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
                        const y2 = rx * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
                        px = x2 * heartScale;
                        py = y2 * heartScale;
                        pz = z1 * heartScale;
                    } else {
                        px = p.x * heartScale;
                        py = p.y * heartScale;
                        pz = p.z * heartScale;
                    }
                } else {
                    const mult = heartScale * heartPulse * starPulse;
                    px = p.x * mult;
                    py = p.y * mult;
                    pz = p.z * mult;
                }

                const pr = project3D(px, py, pz, cosY, sinY, cosX, sinX, cx, cy);
                const twinkle = 0.72 + 0.28 * Math.sin(elapsedSec * 3.4 + p.phase);
                const depthAlpha = Math.max(0.22, Math.min(1, (pr.z + 260) / 420));
                const chosenSprite = p.spriteKey
                    ? sprites[p.spriteKey] || mainSprite
                    : p.useGlow
                        ? glowSprite
                        : mainSprite;
                drawList.push({
                    sx: pr.sx,
                    sy: pr.sy,
                    z: pr.z,
                    size: p.size * pr.scale * heartScale,
                    alpha: depthAlpha * twinkle,
                    sprite: chosenSprite
                });
            }

            // Dynamic 3D firework bursts
            if (activeEffectId === "fireworks") {
                fwBurstTimer -= dt;
                if (fwBurstTimer <= 0) {
                    fwBurstTimer = 0.65;
                    spawn3DFireworkBurst();
                }
                for (let i = fw3dSparks.length - 1; i >= 0; i--) {
                    const sp = fw3dSparks[i];
                    sp.age += dt;
                    if (sp.age >= sp.life) {
                        fw3dSparks.splice(i, 1);
                        continue;
                    }
                    sp.x += sp.vx * dt;
                    sp.y += sp.vy * dt;
                    sp.z += sp.vz * dt;
                    sp.vx *= Math.pow(0.28, dt);
                    sp.vy = sp.vy * Math.pow(0.28, dt) - 18 * dt;
                    sp.vz *= Math.pow(0.28, dt);

                    const pr = project3D(
                        sp.x * heartScale,
                        sp.y * heartScale,
                        sp.z * heartScale,
                        cosY,
                        sinY,
                        cosX,
                        sinX,
                        cx,
                        cy
                    );
                    const lifeAlpha = Math.max(0, 1 - sp.age / sp.life);
                    drawList.push({
                        sx: pr.sx,
                        sy: pr.sy,
                        z: pr.z,
                        size: sp.size * pr.scale * heartScale * (0.55 + 0.65 * lifeAlpha),
                        alpha: lifeAlpha,
                        sprite: sp.useGlow ? glowSprite : mainSprite
                    });
                }
            }

            // Painter's depth sort (back-to-front)
            drawList.sort((a, b) => a.z - b.z);

            for (let i = 0; i < drawList.length; i++) {
                const item = drawList[i];
                const img = item.sprite;
                if (!img || !img.complete || !img.width) continue;
                const s = Math.max(2, item.size);
                context.globalAlpha = item.alpha;
                context.drawImage(img, item.sx - s / 2, item.sy - s / 2, s, s);
            }
            context.globalAlpha = 1;

            // Update 3D orbiting wish cards around the sculpture
            const orbitRadius = (window.innerWidth <= 640 ? 225 : 275) * heartScale;
            let frontIdx = -1;
            let maxZ = -Infinity;
            const projectedWishes = [];

            for (let i = 0; i < wishNodes.length; i++) {
                const node = wishNodes[i];
                const wx = Math.sin(node.baseAngle) * orbitRadius;
                const wz = Math.cos(node.baseAngle) * orbitRadius;
                const wy = node.yOffset * heartScale + Math.sin(elapsedSec * 1.4 + i) * 6;
                const pr = project3D(wx, wy, wz, cosY, sinY, cosX, sinX, cx, cy);
                projectedWishes.push(pr);
                if (pr.z > maxZ) {
                    maxZ = pr.z;
                    frontIdx = i;
                }
            }

            for (let i = 0; i < wishNodes.length; i++) {
                const node = wishNodes[i];
                const pr = projectedWishes[i];
                const cardScale = Math.max(0.58, Math.min(1.12, pr.scale * 1.05));
                const depthNorm = Math.max(0, Math.min(1, (pr.z + orbitRadius) / (2 * orbitRadius)));
                const opacity = 0.28 + depthNorm * 0.72;
                // Cards with z >= 0 render in front of #heartCanvas (z-index 10); z < 0 render behind it!
                const zIndex = pr.z >= 0 ? 12 + Math.round(depthNorm * 6) : 6 + Math.round(depthNorm * 3);

                node.el.style.transform = `translate3d(${pr.sx.toFixed(1)}px, ${pr.sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${cardScale.toFixed(3)})`;
                node.el.style.opacity = opacity.toFixed(3);
                node.el.style.zIndex = String(zIndex);
                node.el.classList.toggle("is-front", i === frontIdx);
            }
        }

        heartAnimationState = {
            canvas: heartCanvas,
            rafId: 0,
            cleanup: () => {
                window.removeEventListener("resize", onResize);
                window.removeEventListener("pointerdown", onPointerDown);
                window.removeEventListener("pointermove", onPointerMove);
                window.removeEventListener("pointerup", onPointerUp);
                window.removeEventListener("pointercancel", onPointerUp);
                window.removeEventListener("touchstart", onTouchStart);
                window.removeEventListener("touchmove", onTouchMove);
                window.removeEventListener("touchend", onTouchEnd);
                window.removeEventListener("wheel", onWheel);
            }
        };
        heartAnimationState.rafId = requestAnimationFrame(render);

        // Celebrate reaching 3D finale with gentle confetti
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

    function createStarImage(fillColor, coreColor) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = 16;
        canvas.height = 16;
        const cx = 8, cy = 8, spikes = 5, outerR = 7, innerR = 3.1;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const a = (i * Math.PI) / spikes - Math.PI / 2;
            const x = cx + Math.cos(a) * r;
            const y = cy + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, outerR);
        grad.addColorStop(0, coreColor || "#fff");
        grad.addColorStop(1, fillColor);
        ctx.fillStyle = grad;
        ctx.fill();
        const img = new Image();
        img.src = canvas.toDataURL();
        return img;
    }

    function createPetalImage(primaryColor, secondaryColor) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = 16;
        canvas.height = 16;
        ctx.translate(8, 8);
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.5, 3.6, 0, 0, Math.PI * 2);
        const grad = ctx.createLinearGradient(-6, 0, 6, 0);
        grad.addColorStop(0, primaryColor);
        grad.addColorStop(1, secondaryColor || "#ffe4f2");
        ctx.fillStyle = grad;
        ctx.fill();
        const img = new Image();
        img.src = canvas.toDataURL();
        return img;
    }

    function createGlowDotImage(primaryColor, secondaryColor) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = 16;
        canvas.height = 16;
        const grad = ctx.createRadialGradient(8, 8, 0.8, 8, 8, 7.5);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.4, secondaryColor || primaryColor);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(8, 8, 7.5, 0, Math.PI * 2);
        ctx.fill();
        const img = new Image();
        img.src = canvas.toDataURL();
        return img;
    }

    function createDiamondImage(primaryColor, secondaryColor) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = 16;
        canvas.height = 16;
        ctx.beginPath();
        ctx.moveTo(8, 1);
        ctx.lineTo(14, 8);
        ctx.lineTo(8, 15);
        ctx.lineTo(2, 8);
        ctx.closePath();
        const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 7);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.45, secondaryColor || primaryColor);
        grad.addColorStop(1, primaryColor);
        ctx.fillStyle = grad;
        ctx.fill();
        const img = new Image();
        img.src = canvas.toDataURL();
        return img;
    }

    function createSparkImage(primaryColor, secondaryColor) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = 16;
        canvas.height = 16;
        const grad = ctx.createRadialGradient(8, 8, 0.5, 8, 8, 7.5);
        grad.addColorStop(0, "#fffbeb");
        grad.addColorStop(0.35, "#fbbf24");
        grad.addColorStop(0.7, primaryColor || secondaryColor);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(8, 8, 7.5, 0, Math.PI * 2);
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
