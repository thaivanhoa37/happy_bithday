/* ============================================================================
   Festive QR Frame Engine — 100% Client-Side High-Resolution Canvas 2D
   ----------------------------------------------------------------------------
   Để thêm mẫu khung lễ hội mới, chỉ cần thêm 1 object vào mảng FRAMES_CONFIG
   (gồm: id, category, name, bgColor, borderColor, textColor, decorType, defaultCaption)
   ============================================================================ */

(function () {
    "use strict";

    // Danh mục dịp lễ
    const QR_FRAME_CATEGORIES = [
        { id: "christmas", label: "Giáng sinh", icon: "🎄" },
        { id: "newyear", label: "Năm mới (Tết)", icon: "🧧" },
        { id: "birthday", label: "Sinh nhật", icon: "🎂" },
        { id: "general", label: "Cơ bản / Đa dụng", icon: "🌸" }
    ];

    // Bảng màu mã QR đảm bảo độ tương phản cao, camera điện thoại quét tức thì
    const QR_COLOR_PRESETS = [
        { id: "black", label: "Đen tuyền", color: "#111827" },
        { id: "crimson", label: "Đỏ đô", color: "#881322" },
        { id: "pine", label: "Xanh thông đậm", color: "#0c422c" },
        { id: "navy", label: "Xanh đêm", color: "#172554" }
    ];

    // =========================================================================
    // FRAMES_CONFIG — Danh sách 12 mẫu khung lễ hội (dễ dàng thêm/sửa về sau)
    // =========================================================================
    const FRAMES_CONFIG = [
        // --- 1. GIÁNG SINH (NOEL) ---
        {
            id: "xmas-classic",
            category: "christmas",
            name: "Cổ điển Đỏ – Xanh thông",
            bgColor: "#78101e",
            bgColor2: "#2c060c",
            borderColor: "#f3cb72",
            accentColor: "#145338",
            textColor: "#fce7ad",
            subTextColor: "rgba(252, 231, 173, 0.78)",
            decorType: "xmas-classic",
            headerBadge: "MERRY CHRISTMAS",
            defaultCaption: "Quét để mở thiệp Giáng sinh 🎄"
        },
        {
            id: "xmas-luxury-gold",
            category: "christmas",
            name: "Sang trọng Vàng ánh kim",
            bgColor: "#0c2233",
            bgColor2: "#07121d",
            borderColor: "#f6d37c",
            accentColor: "#d49a38",
            textColor: "#fce6a8",
            subTextColor: "rgba(246, 224, 162, 0.76)",
            decorType: "xmas-luxury-gold",
            headerBadge: "SILENT NIGHT • NOEL",
            defaultCaption: "Giáng sinh an lành & ấm áp ✨"
        },
        {
            id: "xmas-kraft",
            category: "christmas",
            name: "Ấm áp Kraft & Đèn dây",
            bgColor: "#cfa97e",
            bgColor2: "#a88055",
            borderColor: "#fff1c7",
            accentColor: "#ffcf66",
            textColor: "#3b200e",
            subTextColor: "rgba(59, 32, 14, 0.78)",
            decorType: "xmas-kraft",
            headerBadge: "WARM HOLIDAY WISHES",
            defaultCaption: "Món quà nhỏ đêm Noel gửi bạn 🎁"
        },

        // --- 2. CHÚC MỪNG NĂM MỚI (TẾT) ---
        {
            id: "tet-royal-red",
            category: "newyear",
            name: "Sắc Đỏ Truyền thống",
            bgColor: "#a61121",
            bgColor2: "#5c060f",
            borderColor: "#f8d36a",
            accentColor: "#ffde7a",
            textColor: "#ffe79e",
            subTextColor: "rgba(255, 231, 158, 0.8)",
            decorType: "tet-royal-red",
            headerBadge: "CHÚC MỪNG NĂM MỚI",
            defaultCaption: "Quét để nhận lời chúc Tết an khang 🧧"
        },
        {
            id: "tet-apricot-cream",
            category: "newyear",
            name: "Hoa Mai Vàng Phú Quý",
            bgColor: "#fbf2dd",
            bgColor2: "#f1dfba",
            borderColor: "#c88a28",
            accentColor: "#eab308",
            textColor: "#7c1d18",
            subTextColor: "rgba(124, 29, 24, 0.75)",
            decorType: "tet-apricot-cream",
            headerBadge: "XUÂN AN KHANG • THỊNH VƯỢNG",
            defaultCaption: "Vạn sự như ý • Phát tài phát lộc 🌼"
        },
        {
            id: "tet-modern-2027",
            category: "newyear",
            name: "Tối giản Hiện đại (2027)",
            bgColor: "#e11d48",
            bgColor2: "#ea580c",
            borderColor: "#fde68a",
            accentColor: "#fef08a",
            textColor: "#fffbeb",
            subTextColor: "rgba(255, 251, 235, 0.84)",
            decorType: "tet-modern-2027",
            headerBadge: "HAPPY NEW YEAR 2027",
            defaultCaption: "Chào xuân 2027 rực rỡ sắc màu 🏮"
        },

        // --- 3. SINH NHẬT ---
        {
            id: "bday-party",
            category: "birthday",
            name: "Party Sặc sỡ",
            bgColor: "#241b57",
            bgColor2: "#130d35",
            borderColor: "#fbbf24",
            accentColor: "#ff5ca4",
            textColor: "#ffffff",
            subTextColor: "rgba(241, 245, 249, 0.8)",
            decorType: "bday-party",
            headerBadge: "HAPPY BIRTHDAY PARTY",
            defaultCaption: "Quét để mở quà sinh nhật nhé 🎂"
        },
        {
            id: "bday-pastel",
            category: "birthday",
            name: "Pastel Ngọt ngào",
            bgColor: "#ffe4f0",
            bgColor2: "#dbeafe",
            borderColor: "#f472b6",
            accentColor: "#fb7185",
            textColor: "#6d214f",
            subTextColor: "rgba(109, 33, 79, 0.72)",
            decorType: "bday-pastel",
            headerBadge: "SWEET BIRTHDAY",
            defaultCaption: "Chúc mừng sinh nhật thật ngọt ngào 🧁"
        },
        {
            id: "bday-rosegold",
            category: "birthday",
            name: "Tối giản Tinh tế",
            bgColor: "#fdfaf6",
            bgColor2: "#f7efe6",
            borderColor: "#d68c94",
            accentColor: "#c97a84",
            textColor: "#4a2c31",
            subTextColor: "rgba(74, 44, 49, 0.72)",
            decorType: "bday-rosegold",
            headerBadge: "SPECIAL DAY",
            defaultCaption: "Gửi tặng bạn món quà đặc biệt 🎀"
        },

        // --- 4. CƠ BẢN / ĐA DỤNG (CẢM ƠN, KỶ NIỆM, 8/3, 20/10) ---
        {
            id: "gen-floral",
            category: "general",
            name: "Khung Hoa dịu nhẹ",
            bgColor: "#fff5f8",
            bgColor2: "#fce7ef",
            borderColor: "#e598b2",
            accentColor: "#ec4899",
            textColor: "#5e233b",
            subTextColor: "rgba(94, 35, 59, 0.72)",
            decorType: "gen-floral",
            headerBadge: "WITH LOVE & GRATITUDE",
            defaultCaption: "Cảm ơn bạn thật nhiều 🌸"
        },
        {
            id: "gen-polaroid",
            category: "general",
            name: "Khung Polaroid cổ điển",
            bgColor: "#ebe4d8",
            bgColor2: "#d8cec0",
            borderColor: "#ffffff",
            accentColor: "#948472",
            textColor: "#2d2520",
            subTextColor: "rgba(45, 37, 32, 0.65)",
            decorType: "gen-polaroid",
            headerBadge: "",
            defaultCaption: "Kỷ niệm đẹp gửi riêng bạn ♥",
            handwrittenCaption: true
        },
        {
            id: "gen-minimal",
            category: "general",
            name: "Tối giản không viền",
            bgColor: "#ffffff",
            bgColor2: "#f8fafc",
            borderColor: "#e2e8f0",
            accentColor: "#64748b",
            textColor: "#0f172a",
            subTextColor: "rgba(15, 23, 42, 0.62)",
            decorType: "gen-minimal",
            headerBadge: "",
            defaultCaption: "Quét mã QR để mở thiệp"
        }
    ];

    // =========================================================================
    // CANVAS DRAWING HELPERS
    // =========================================================================
    function roundRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function createSeededRand(seed) {
        let s = seed;
        return function () {
            s = (s * 16807) % 2147483647;
            return (s - 1) / 2147483646;
        };
    }

    function drawFourPointStar(ctx, cx, cy, outerR, color, alpha = 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const r = i % 2 === 0 ? outerR : outerR * 0.22;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function drawSnowflake(ctx, cx, cy, r, color, alpha = 0.85, lineWidth = 2.5) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const ex = Math.cos(a) * r;
            const ey = Math.sin(a) * r;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(ex, ey);
            ctx.stroke();

            const bx = Math.cos(a) * (r * 0.62);
            const by = Math.sin(a) * (r * 0.62);
            const arm = r * 0.28;
            ctx.beginPath();
            ctx.moveTo(bx + Math.cos(a + 0.7) * arm, by + Math.sin(a + 0.7) * arm);
            ctx.lineTo(bx, by);
            ctx.lineTo(bx + Math.cos(a - 0.7) * arm, by + Math.sin(a - 0.7) * arm);
            ctx.stroke();
        }
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, lineWidth * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function drawBlossom(ctx, cx, cy, r, petalColor, centerColor) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = petalColor;
        for (let i = 0; i < 5; i++) {
            const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
            ctx.beginPath();
            ctx.ellipse(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.45, r * 0.34, a, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = centerColor;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function drawPineSprig(ctx, x0, y0, len, angle, scale) {
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(angle);
        ctx.strokeStyle = "#114730";
        ctx.lineWidth = 6 * scale;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();

        const steps = 16;
        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const px = t * len;
            const nLen = (34 - t * 14) * scale;
            ctx.strokeStyle = i % 2 === 0 ? "#1b6b48" : "#0e432c";
            ctx.lineWidth = 3.2 * scale;
            ctx.beginPath();
            ctx.moveTo(px, 0);
            ctx.lineTo(px + nLen * 0.52, -nLen);
            ctx.moveTo(px, 0);
            ctx.lineTo(px + nLen * 0.52, nLen);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawRibbonBow(ctx, cx, cy, scale, mainColor, trimColor) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);

        // Tails
        ctx.fillStyle = mainColor;
        ctx.strokeStyle = trimColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, 6);
        ctx.quadraticCurveTo(-34, 42, -56, 62);
        ctx.lineTo(-34, 60);
        ctx.lineTo(-24, 72);
        ctx.quadraticCurveTo(-8, 44, -2, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(10, 6);
        ctx.quadraticCurveTo(34, 42, 56, 62);
        ctx.lineTo(34, 60);
        ctx.lineTo(24, 72);
        ctx.quadraticCurveTo(8, 44, 2, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Loops
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.bezierCurveTo(-48, -44, -84, -14, -68, 16);
        ctx.bezierCurveTo(-56, 36, -24, 24, -4, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.bezierCurveTo(48, -44, 84, -14, 68, 16);
        ctx.bezierCurveTo(56, 36, 24, 24, 4, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Center knot
        roundRectPath(ctx, -16, -13, 32, 28, 10);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    function drawBauble(ctx, cx, cy, r, color) {
        ctx.save();
        const g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.1, cx, cy, r);
        g.addColorStop(0, "#fff8e0");
        g.addColorStop(0.28, color);
        g.addColorStop(1, "rgba(0,0,0,0.55)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f5d278";
        ctx.fillRect(cx - r * 0.25, cy - r - r * 0.22, r * 0.5, r * 0.26);
        ctx.restore();
    }

    function drawLantern(ctx, cx, cy, scale) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        // String
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -56);
        ctx.lineTo(0, -28);
        ctx.stroke();

        // Lantern glow
        const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
        g.addColorStop(0, "rgba(255, 224, 130, 0.55)");
        g.addColorStop(1, "rgba(255, 160, 40, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.fill();

        // Lantern body
        const bodyG = ctx.createRadialGradient(-8, -6, 4, 0, 0, 32);
        bodyG.addColorStop(0, "#ff6b6b");
        bodyG.addColorStop(0.55, "#dc2626");
        bodyG.addColorStop(1, "#7f1d1d");
        ctx.fillStyle = bodyG;
        ctx.beginPath();
        ctx.ellipse(0, 0, 30, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 25, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Caps & Tassel
        ctx.fillStyle = "#f5c451";
        ctx.fillRect(-13, -30, 26, 7);
        ctx.fillRect(-11, 24, 22, 7);
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, 31);
        ctx.lineTo(0, 58);
        ctx.moveTo(-4, 34);
        ctx.lineTo(-7, 54);
        ctx.moveTo(4, 34);
        ctx.lineTo(7, 54);
        ctx.stroke();
        ctx.restore();
    }

    function drawBalloon(ctx, cx, cy, r, color) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy + r * 1.12);
        ctx.quadraticCurveTo(cx + 12, cy + r * 1.75, cx - 6, cy + r * 2.35);
        ctx.stroke();

        const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.32, r * 0.1, cx, cy, r * 1.15);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.24, color);
        g.addColorStop(1, "rgba(0,0,0,0.35)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.88, r * 1.08, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function drawMiniBirthdayCake(ctx, cx, cy, scale) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);

        // Plate
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(0, 34, 58, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cake body
        roundRectPath(ctx, -44, -8, 88, 42, 10);
        ctx.fillStyle = "#f9a8d4";
        ctx.fill();

        // Dripping cream icing
        ctx.fillStyle = "#fff7fb";
        ctx.beginPath();
        ctx.moveTo(-44, -6);
        ctx.lineTo(44, -6);
        ctx.lineTo(44, 6);
        for (let x = 36; x >= -44; x -= 16) {
            ctx.quadraticCurveTo(x + 4, 18, x - 4, 6);
        }
        ctx.closePath();
        ctx.fill();

        // 3 Candles + Glowing Flames
        [-20, 0, 20].forEach((kx, idx) => {
            ctx.fillStyle = idx === 1 ? "#60a5fa" : "#fb7185";
            roundRectPath(ctx, kx - 4, -34, 8, 28, 3);
            ctx.fill();

            const fg = ctx.createRadialGradient(kx, -44, 1, kx, -44, 14);
            fg.addColorStop(0, "rgba(255, 250, 200, 0.95)");
            fg.addColorStop(0.45, "rgba(251, 191, 36, 0.55)");
            fg.addColorStop(1, "rgba(251, 191, 36, 0)");
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.arc(kx, -44, 14, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.ellipse(kx, -43, 4.5, 8, 0, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.restore();
    }

    function drawMiniGiftIcon(ctx, cx, cy, scale, strokeColor) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 3.2;
        ctx.lineJoin = "round";
        roundRectPath(ctx, -26, -8, 52, 40, 5);
        ctx.stroke();
        roundRectPath(ctx, -31, -20, 62, 14, 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(0, 32);
        ctx.moveTo(-26, 12);
        ctx.lineTo(26, 12);
        ctx.stroke();
        // Delicate bow loops
        ctx.beginPath();
        ctx.ellipse(-11, -28, 12, 7, -0.35, 0, Math.PI * 2);
        ctx.ellipse(11, -28, 12, 7, 0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    function wrapTextLines(ctx, text, maxWidth, maxLines = 2) {
        const words = String(text || "").trim().split(/\s+/).filter(Boolean);
        if (!words.length) return [];
        const lines = [];
        let current = words[0];
        for (let i = 1; i < words.length; i++) {
            const candidate = current + " " + words[i];
            if (ctx.measureText(candidate).width <= maxWidth) {
                current = candidate;
            } else {
                lines.push(current);
                current = words[i];
                if (lines.length >= maxLines - 1) {
                    const rest = words.slice(i).join(" ");
                    let trimmed = rest;
                    while (trimmed.length > 3 && ctx.measureText(trimmed + "…").width > maxWidth) {
                        trimmed = trimmed.slice(0, -1);
                    }
                    lines.push(trimmed === rest ? rest : trimmed + "…");
                    return lines;
                }
            }
        }
        lines.push(current);
        return lines;
    }

    // =========================================================================
    // DECORATIVE FRAME PAINTERS (ALL 12 TEMPLATES AT FULL VECTOR FIDELITY)
    // =========================================================================
    function paintFrameArtwork(ctx, W, H, frame) {
        const s = W / 1080; // scale factor relative to 1080px master resolution
        const rand = createSeededRand(frame.id.split("").reduce((a, c) => a + c.charCodeAt(0) * 19, 101));

        // Base backdrop gradient
        const bgGrad = ctx.createLinearGradient(0, 0, W * 0.25, H);
        bgGrad.addColorStop(0, frame.bgColor);
        bgGrad.addColorStop(1, frame.bgColor2 || frame.bgColor);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        switch (frame.decorType) {
            case "xmas-classic": {
                // Soft warm center candlelight glow + deep pine corners
                const glow = ctx.createRadialGradient(W * 0.5, H * 0.45, 40 * s, W * 0.5, H * 0.45, W * 0.65);
                glow.addColorStop(0, "rgba(255, 200, 108, 0.22)");
                glow.addColorStop(1, "rgba(10, 40, 26, 0.35)");
                ctx.fillStyle = glow;
                ctx.fillRect(0, 0, W, H);

                // Ornate gold double frame
                ctx.strokeStyle = frame.borderColor;
                ctx.lineWidth = 6 * s;
                roundRectPath(ctx, 44 * s, 44 * s, W - 88 * s, H - 88 * s, 38 * s);
                ctx.stroke();

                ctx.strokeStyle = "rgba(243, 203, 114, 0.45)";
                ctx.lineWidth = 2.5 * s;
                roundRectPath(ctx, 64 * s, 64 * s, W - 128 * s, H - 128 * s, 28 * s);
                ctx.stroke();

                // Lush pine boughs in corners & top
                drawPineSprig(ctx, 44 * s, 90 * s, 240 * s, -0.18, s * 1.1);
                drawPineSprig(ctx, 50 * s, 115 * s, 195 * s, 0.72, s * 0.95);
                drawPineSprig(ctx, W - 44 * s, 90 * s, 240 * s, Math.PI + 0.18, s * 1.1);
                drawPineSprig(ctx, W - 50 * s, 115 * s, 195 * s, Math.PI - 0.72, s * 0.95);
                drawPineSprig(ctx, 48 * s, H - 80 * s, 210 * s, -0.58, s * 0.92);
                drawPineSprig(ctx, W - 48 * s, H - 80 * s, 210 * s, Math.PI + 0.58, s * 0.92);

                // Glossy red & gold baubles
                drawBauble(ctx, 136 * s, 148 * s, 28 * s, "#d91e36");
                drawBauble(ctx, 210 * s, 108 * s, 22 * s, "#f3c358");
                drawBauble(ctx, W - 136 * s, 148 * s, 28 * s, "#f3c358");
                drawBauble(ctx, W - 210 * s, 108 * s, 22 * s, "#d91e36");
                drawBauble(ctx, 128 * s, H - 128 * s, 24 * s, "#f3c358");
                drawBauble(ctx, W - 128 * s, H - 128 * s, 24 * s, "#d91e36");

                // Crimson satin bow crowning top center
                drawRibbonBow(ctx, W * 0.5, 92 * s, 1.05 * s, "#be182d", "#fae099");

                // Soft falling snowflakes around border
                for (let i = 0; i < 36; i++) {
                    const sx = (55 + rand() * 970) * s;
                    const sy = (55 + rand() * (H / s - 110)) * s;
                    ctx.fillStyle = `rgba(255,250,240,${0.25 + rand() * 0.5})`;
                    ctx.beginPath();
                    ctx.arc(sx, sy, (2.5 + rand() * 5) * s, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;
            }

            case "xmas-luxury-gold": {
                // Deep starlight halo
                const glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 30 * s, W * 0.5, H * 0.45, W * 0.65);
                glow.addColorStop(0, "rgba(246, 211, 124, 0.2)");
                glow.addColorStop(1, "rgba(4, 10, 18, 0.4)");
                ctx.fillStyle = glow;
                ctx.fillRect(0, 0, W, H);

                // Double metallic gold border with corner diamond medallions
                const goldGrad = ctx.createLinearGradient(0, 0, W, H);
                goldGrad.addColorStop(0, "#fff2bd");
                goldGrad.addColorStop(0.5, "#d8a03c");
                goldGrad.addColorStop(1, "#fae095");
                ctx.strokeStyle = goldGrad;
                ctx.lineWidth = 7 * s;
                roundRectPath(ctx, 42 * s, 42 * s, W - 84 * s, H - 84 * s, 32 * s);
                ctx.stroke();

                ctx.lineWidth = 2.5 * s;
                roundRectPath(ctx, 64 * s, 64 * s, W - 128 * s, H - 128 * s, 22 * s);
                ctx.stroke();

                // Ornate snowflakes & twinkling 4-point stars
                drawSnowflake(ctx, 130 * s, 136 * s, 48 * s, "#fce39a", 0.85, 3 * s);
                drawSnowflake(ctx, W - 130 * s, 136 * s, 48 * s, "#fce39a", 0.85, 3 * s);
                drawSnowflake(ctx, 130 * s, H - 136 * s, 42 * s, "#f3c766", 0.72, 2.6 * s);
                drawSnowflake(ctx, W - 130 * s, H - 136 * s, 42 * s, "#f3c766", 0.72, 2.6 * s);
                drawSnowflake(ctx, W * 0.5, 104 * s, 34 * s, "#fff1c2", 0.9, 2.8 * s);

                for (let i = 0; i < 24; i++) {
                    drawFourPointStar(
                        ctx,
                        (70 + rand() * 940) * s,
                        (70 + rand() * (H / s - 140)) * s,
                        (10 + rand() * 18) * s,
                        "#ffeaa8",
                        0.3 + rand() * 0.6
                    );
                }
                break;
            }

            case "xmas-kraft": {
                // Organic kraft paper fiber grain
                for (let i = 0; i < 650; i++) {
                    ctx.fillStyle = i % 2 === 0 ? "rgba(84, 52, 24, 0.08)" : "rgba(255, 245, 225, 0.08)";
                    ctx.fillRect(rand() * W, rand() * H, (3 + rand() * 14) * s, (1.5 + rand() * 2.5) * s);
                }
                // Stitched dark-brown craft inner border
                ctx.save();
                ctx.strokeStyle = "rgba(74, 42, 18, 0.38)";
                ctx.lineWidth = 3 * s;
                ctx.setLineDash([12 * s, 10 * s]);
                roundRectPath(ctx, 56 * s, 56 * s, W - 112 * s, H - 112 * s, 30 * s);
                ctx.stroke();
                ctx.restore();

                // Warm golden fairy-light wires draping around all 4 edges!
                const perimeterPts = [];
                const topCount = 10;
                for (let i = 0; i <= topCount; i++) {
                    const t = i / topCount;
                    perimeterPts.push([54 * s + t * (W - 108 * s), 68 * s + Math.sin(t * Math.PI * 3) * 20 * s]);
                }
                const sideCount = 10;
                for (let i = 1; i <= sideCount; i++) {
                    const t = i / sideCount;
                    perimeterPts.push([W - 64 * s + Math.sin(t * Math.PI * 3) * 16 * s, 68 * s + t * (H - 136 * s)]);
                }
                for (let i = 1; i <= topCount; i++) {
                    const t = i / topCount;
                    perimeterPts.push([W - 54 * s - t * (W - 108 * s), H - 68 * s + Math.sin(t * Math.PI * 3) * 18 * s]);
                }
                for (let i = 1; i < sideCount; i++) {
                    const t = i / sideCount;
                    perimeterPts.push([64 * s + Math.sin(t * Math.PI * 3) * 16 * s, H - 68 * s - t * (H - 136 * s)]);
                }

                // Wire strand
                ctx.strokeStyle = "rgba(68, 42, 20, 0.65)";
                ctx.lineWidth = 3.2 * s;
                ctx.beginPath();
                perimeterPts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
                ctx.closePath();
                ctx.stroke();

                // Glowing warm amber fairy bulbs
                perimeterPts.forEach(([px, py]) => {
                    const glow = ctx.createRadialGradient(px, py, 2 * s, px, py, 34 * s);
                    glow.addColorStop(0, "rgba(255, 250, 215, 1)");
                    glow.addColorStop(0.32, "rgba(255, 210, 100, 0.72)");
                    glow.addColorStop(1, "rgba(255, 170, 42, 0)");
                    ctx.fillStyle = glow;
                    ctx.beginPath();
                    ctx.arc(px, py, 34 * s, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = "#fffbeb";
                    ctx.beginPath();
                    ctx.arc(px, py, 6.5 * s, 0, Math.PI * 2);
                    ctx.fill();
                });
                break;
            }

            case "tet-royal-red": {
                // Imperial red radial radiance
                const glow = ctx.createRadialGradient(W * 0.5, H * 0.44, 50 * s, W * 0.5, H * 0.46, W * 0.68);
                glow.addColorStop(0, "rgba(255, 196, 82, 0.2)");
                glow.addColorStop(1, "rgba(40, 4, 8, 0.42)");
                ctx.fillStyle = glow;
                ctx.fillRect(0, 0, W, H);

                // Double imperial gold border with traditional corner notches
                ctx.strokeStyle = "#f8d36a";
                ctx.lineWidth = 7 * s;
                roundRectPath(ctx, 42 * s, 42 * s, W - 84 * s, H - 84 * s, 26 * s);
                ctx.stroke();
                ctx.lineWidth = 2.8 * s;
                roundRectPath(ctx, 62 * s, 62 * s, W - 124 * s, H - 124 * s, 18 * s);
                ctx.stroke();

                // Traditional golden corner fret squares
                [
                    [62, 62],
                    [W / s - 108, 62],
                    [62, H / s - 108],
                    [W / s - 108, H / s - 108]
                ].forEach(([cx, cy]) => {
                    ctx.strokeStyle = "#f8d36a";
                    ctx.lineWidth = 3 * s;
                    ctx.strokeRect(cx * s, cy * s, 46 * s, 46 * s);
                });

                // Celebratory golden firework bursts at top corners
                [
                    [200 * s, 140 * s, 68 * s],
                    [W - 200 * s, 140 * s, 68 * s]
                ].forEach(([fx, fy, fr]) => {
                    ctx.save();
                    ctx.strokeStyle = "rgba(255, 224, 128, 0.55)";
                    ctx.lineWidth = 2.6 * s;
                    for (let i = 0; i < 14; i++) {
                        const a = (i / 14) * Math.PI * 2;
                        ctx.beginPath();
                        ctx.moveTo(fx + Math.cos(a) * fr * 0.22, fy + Math.sin(a) * fr * 0.22);
                        ctx.lineTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr);
                        ctx.stroke();
                    }
                    ctx.restore();
                });

                // Blooming yellow apricot (hoa mai) & pink peach blossoms in corners
                drawBlossom(ctx, 118 * s, 122 * s, 32 * s, "#fde047", "#d97706");
                drawBlossom(ctx, 168 * s, 96 * s, 22 * s, "#fda4af", "#be123c");
                drawBlossom(ctx, W - 118 * s, 122 * s, 32 * s, "#fde047", "#d97706");
                drawBlossom(ctx, W - 168 * s, 96 * s, 22 * s, "#fda4af", "#be123c");
                drawBlossom(ctx, 124 * s, H - 122 * s, 28 * s, "#fde047", "#d97706");
                drawBlossom(ctx, W - 124 * s, H - 122 * s, 28 * s, "#fde047", "#d97706");
                break;
            }

            case "tet-apricot-cream": {
                // Traditional golden cloud-wave border frame
                ctx.strokeStyle = "#c88a28";
                ctx.lineWidth = 5 * s;
                roundRectPath(ctx, 44 * s, 44 * s, W - 88 * s, H - 88 * s, 34 * s);
                ctx.stroke();

                // Soft decorative golden cloud wave arcs along bottom & top
                ctx.strokeStyle = "rgba(200, 138, 40, 0.28)";
                ctx.lineWidth = 3 * s;
                for (let x = 90 * s; x < W - 90 * s; x += 72 * s) {
                    ctx.beginPath();
                    ctx.arc(x, H - 52 * s, 34 * s, Math.PI, 0);
                    ctx.stroke();
                }

                // Graceful drooping dark-wood apricot branches from upper corners
                ctx.strokeStyle = "#5c361d";
                ctx.lineWidth = 9 * s;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(40 * s, 140 * s);
                ctx.quadraticCurveTo(190 * s, 90 * s, 330 * s, 180 * s);
                ctx.moveTo(155 * s, 126 * s);
                ctx.quadraticCurveTo(175 * s, 200 * s, 118 * s, 250 * s);
                ctx.moveTo(W - 40 * s, 120 * s);
                ctx.quadraticCurveTo(W - 210 * s, 80 * s, W - 310 * s, 175 * s);
                ctx.stroke();

                // Golden apricot flowers (hoa mai vàng) & red buds
                [
                    [124, 128, 30], [198, 118, 34], [268, 146, 26], [318, 176, 22], [126, 236, 24],
                    [W / s - 120, 116, 32], [W / s - 208, 110, 28], [W / s - 290, 162, 24]
                ].forEach(([bx, by, br]) => drawBlossom(ctx, bx * s, by * s, br * s, "#facc15", "#b45309"));

                [
                    [162, 166], [236, 120], [W / s - 164, 148], [W / s - 248, 136]
                ].forEach(([bx, by]) => {
                    ctx.fillStyle = "#dc2626";
                    ctx.beginPath();
                    ctx.arc(bx * s, by * s, 8 * s, 0, Math.PI * 2);
                    ctx.fill();
                });
                break;
            }

            case "tet-modern-2027": {
                // Sleek modern rounded minimal gold frame
                ctx.strokeStyle = "rgba(254, 240, 138, 0.82)";
                ctx.lineWidth = 5 * s;
                roundRectPath(ctx, 48 * s, 48 * s, W - 96 * s, H - 96 * s, 46 * s);
                ctx.stroke();

                // Soft geometric sunset circle accent
                const sun = ctx.createRadialGradient(W * 0.5, H * 0.16, 10 * s, W * 0.5, H * 0.16, 260 * s);
                sun.addColorStop(0, "rgba(254, 240, 138, 0.25)");
                sun.addColorStop(1, "rgba(254, 240, 138, 0)");
                ctx.fillStyle = sun;
                ctx.fillRect(0, 0, W, H * 0.45);

                // Minimalist hanging red-gold lanterns
                drawLantern(ctx, 146 * s, 146 * s, 1.05 * s);
                drawLantern(ctx, W - 146 * s, 146 * s, 1.05 * s);

                // Subtle bottom sparkle dots
                for (let i = 0; i < 16; i++) {
                    drawFourPointStar(ctx, (100 + rand() * 880) * s, (H / s - 240 + rand() * 170) * s, (10 + rand() * 10) * s, "#fef08a", 0.55);
                }
                break;
            }

            case "bday-party": {
                // Festive colorful bunting pennant flags draped across top
                const flagColors = ["#ff5ca4", "#fbbf24", "#22d3ee", "#a78bfa", "#34d399", "#fb7185"];
                ctx.strokeStyle = "rgba(255,255,255,0.65)";
                ctx.lineWidth = 3.5 * s;
                ctx.beginPath();
                ctx.moveTo(40 * s, 60 * s);
                ctx.quadraticCurveTo(W * 0.5, 130 * s, W - 40 * s, 60 * s);
                ctx.stroke();

                const numFlags = 11;
                for (let i = 0; i < numFlags; i++) {
                    const t1 = i / numFlags;
                    const t2 = (i + 1) / numFlags;
                    const x1 = 46 * s + t1 * (W - 92 * s);
                    const x2 = 46 * s + t2 * (W - 92 * s);
                    const xm = (x1 + x2) / 2;
                    const y1 = 60 * s + Math.sin(t1 * Math.PI) * 58 * s;
                    const y2 = 60 * s + Math.sin(t2 * Math.PI) * 58 * s;
                    ctx.fillStyle = flagColors[i % flagColors.length];
                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.lineTo(xm, (y1 + y2) / 2 + 54 * s);
                    ctx.closePath();
                    ctx.fill();
                }

                // Glossy party balloons on corners
                drawBalloon(ctx, 118 * s, 215 * s, 48 * s, "#ff5ca4");
                drawBalloon(ctx, 178 * s, 260 * s, 38 * s, "#fbbf24");
                drawBalloon(ctx, W - 118 * s, 215 * s, 48 * s, "#22d3ee");
                drawBalloon(ctx, W - 178 * s, 260 * s, 38 * s, "#a78bfa");

                // Vibrant confetti falling around frame
                for (let i = 0; i < 64; i++) {
                    ctx.save();
                    ctx.translate((50 + rand() * 980) * s, (120 + rand() * (H / s - 170)) * s);
                    ctx.rotate(rand() * Math.PI * 2);
                    ctx.fillStyle = flagColors[i % flagColors.length];
                    ctx.globalAlpha = 0.78;
                    ctx.fillRect(-7 * s, -3.5 * s, 14 * s, 7 * s);
                    ctx.restore();
                }

                // Bright gold outline frame
                ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
                ctx.lineWidth = 4 * s;
                roundRectPath(ctx, 38 * s, 38 * s, W - 76 * s, H - 76 * s, 34 * s);
                ctx.stroke();
                break;
            }

            case "bday-pastel": {
                // Soft pastel border + sprinkles
                ctx.strokeStyle = "rgba(244, 114, 182, 0.45)";
                ctx.lineWidth = 5 * s;
                roundRectPath(ctx, 44 * s, 44 * s, W - 88 * s, H - 88 * s, 44 * s);
                ctx.stroke();

                const pastelCols = ["#f472b6", "#60a5fa", "#fbbf24", "#c084fc", "#34d399"];
                for (let i = 0; i < 48; i++) {
                    ctx.save();
                    ctx.translate((70 + rand() * 940) * s, (70 + rand() * (H / s - 140)) * s);
                    ctx.rotate(rand() * Math.PI);
                    ctx.fillStyle = pastelCols[i % pastelCols.length];
                    ctx.globalAlpha = 0.55;
                    roundRectPath(ctx, -9 * s, -3.5 * s, 18 * s, 7 * s, 3.5 * s);
                    ctx.fill();
                    ctx.restore();
                }

                // Cute mini frosted birthday cake with glowing candles at top center
                drawMiniBirthdayCake(ctx, W * 0.5, 116 * s, 1.05 * s);
                drawFourPointStar(ctx, 160 * s, 130 * s, 22 * s, "#f472b6", 0.65);
                drawFourPointStar(ctx, W - 160 * s, 130 * s, 22 * s, "#60a5fa", 0.65);
                break;
            }

            case "bday-rosegold": {
                // Delicate hairline double rose-gold metallic frame
                const rgGrad = ctx.createLinearGradient(0, 0, W, H);
                rgGrad.addColorStop(0, "#e6a4ac");
                rgGrad.addColorStop(0.5, "#c97b84");
                rgGrad.addColorStop(1, "#ebb6bd");
                ctx.strokeStyle = rgGrad;
                ctx.lineWidth = 3.2 * s;
                roundRectPath(ctx, 56 * s, 56 * s, W - 112 * s, H - 112 * s, 24 * s);
                ctx.stroke();

                ctx.lineWidth = 1.6 * s;
                roundRectPath(ctx, 74 * s, 74 * s, W - 148 * s, H - 148 * s, 16 * s);
                ctx.stroke();

                // Miniature rose-gold gift box icon crowning top
                drawMiniGiftIcon(ctx, W * 0.5, 132 * s, 1.0 * s, "#cc7f88");
                drawFourPointStar(ctx, 128 * s, 128 * s, 14 * s, "#d68c94", 0.65);
                drawFourPointStar(ctx, W - 128 * s, 128 * s, 14 * s, "#d68c94", 0.65);
                break;
            }

            case "gen-floral": {
                // Delicate watercolor floral corners & sage leaves
                ctx.strokeStyle = "rgba(229, 152, 178, 0.52)";
                ctx.lineWidth = 3.5 * s;
                roundRectPath(ctx, 50 * s, 50 * s, W - 100 * s, H - 100 * s, 38 * s);
                ctx.stroke();

                const corners = [
                    [116, 122, 0.3],
                    [W / s - 116, 122, 2.8],
                    [116, H / s - 122, -0.4],
                    [W / s - 116, H / s - 122, -2.7]
                ];
                corners.forEach(([cx, cy, ang]) => {
                    ctx.save();
                    ctx.translate(cx * s, cy * s);
                    ctx.rotate(ang);
                    // Sage leaves
                    ctx.fillStyle = "rgba(116, 168, 138, 0.58)";
                    ctx.beginPath();
                    ctx.ellipse(46 * s, -12 * s, 34 * s, 14 * s, -0.35, 0, Math.PI * 2);
                    ctx.ellipse(38 * s, 24 * s, 30 * s, 12 * s, 0.45, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();

                    drawBlossom(ctx, cx * s, cy * s, 36 * s, "#f9a8d4", "#fef08a");
                    drawBlossom(ctx, (cx + (cx < 500 ? 48 : -48)) * s, (cy + (cy < 500 ? -24 : 24)) * s, 22 * s, "#ffffff", "#f472b6");
                });
                break;
            }

            case "gen-polaroid": {
                // Tactile cream-white Polaroid photo card resting with realistic drop shadow
                ctx.save();
                ctx.shadowColor = "rgba(45, 32, 20, 0.24)";
                ctx.shadowBlur = 46 * s;
                ctx.shadowOffsetY = 22 * s;
                roundRectPath(ctx, 76 * s, 68 * s, W - 152 * s, H - 136 * s, 14 * s);
                ctx.fillStyle = "#fdfbf7";
                ctx.fill();
                ctx.restore();

                // Soft photo-well frame around the upper area where QR sits
                const wellPad = 128 * s;
                const wellW = W - wellPad * 2;
                const wellH = Math.min(wellW, H * 0.62);
                ctx.fillStyle = "#f4f1ea";
                roundRectPath(ctx, wellPad, 118 * s, wellW, wellH, 10 * s);
                ctx.fill();
                ctx.strokeStyle = "rgba(148, 132, 114, 0.2)";
                ctx.lineWidth = 2 * s;
                ctx.stroke();
                break;
            }

            case "gen-minimal":
            default: {
                // Ultra-clean borderless white studio look with subtle hairline card edge
                ctx.strokeStyle = "rgba(15, 23, 42, 0.07)";
                ctx.lineWidth = 2 * s;
                roundRectPath(ctx, 24 * s, 24 * s, W - 48 * s, H - 48 * s, 28 * s);
                ctx.stroke();
                break;
            }
        }
    }

    // =========================================================================
    // HIGH-RES QR GENERATOR (uses QRious with crisp sharp modules)
    // =========================================================================
    function generateQrCanvas(text, fgColor = "#111827", size = 640) {
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        if (typeof QRious !== "undefined") {
            new QRious({
                element: c,
                value: text || "https://happy-bithday-olive.vercel.app",
                size,
                level: text && text.length > 120 ? "L" : "M",
                background: "#ffffff",
                foreground: fgColor || "#111827",
                padding: 0
            });
        } else {
            const ctx = c.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, size, size);
            ctx.fillStyle = fgColor;
            ctx.font = `bold ${Math.round(size * 0.06)}px sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText("QR Code", size / 2, size / 2);
        }
        return c;
    }

    // =========================================================================
    // MAIN COMPOSITOR: FRAME + GUARANTEED WHITE QUIET ZONE + QR + CAPTION
    // =========================================================================
    function renderFestiveQrToCanvas(targetCanvas, options = {}) {
        if (!targetCanvas) return;
        const W = targetCanvas.width;
        const H = targetCanvas.height;
        const s = W / 1080;
        const isSquare = Math.abs(W - H) < 40;
        const ctx = targetCanvas.getContext("2d");

        const frame = FRAMES_CONFIG.find((f) => f.id === options.frameId) || FRAMES_CONFIG[0];
        const qrText = String(options.text || "").trim() || window.location.href;
        const qrColor = options.qrColor || "#111827";
        const caption = options.caption !== undefined ? String(options.caption).trim() : frame.defaultCaption;
        const isThumb = Boolean(options.isThumbnail);

        ctx.clearRect(0, 0, W, H);

        // 1. Paint crisp decorative festive background & frame
        paintFrameArtwork(ctx, W, H, frame);

        // 2. Optional top header badge (skipped on Polaroid / Minimal / Thumbnails for clean balance)
        if (frame.headerBadge && !isThumb) {
            ctx.save();
            ctx.fillStyle = frame.textColor;
            ctx.globalAlpha = 0.92;
            const badgeSize = Math.round((isSquare ? 28 : 31) * s);
            ctx.font = `700 ${badgeSize}px 'Be Vietnam Pro', -apple-system, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const badgeY =
                frame.decorType === "xmas-classic" || frame.decorType === "bday-pastel" || frame.decorType === "bday-rosegold"
                    ? (isSquare ? 186 : 212) * s
                    : (isSquare ? 132 : 168) * s;
            ctx.fillText(frame.headerBadge, W * 0.5, badgeY);
            ctx.restore();
        }

        // 3. Guaranteed Pure-White Rounded Quiet Zone Pad (NEVER overlapped by any ornament!)
        const qrCardSize = Math.round((isSquare ? 560 : 620) * s);
        const qrCardX = Math.round((W - qrCardSize) / 2);
        let qrCardY;
        if (frame.decorType === "gen-polaroid") {
            qrCardY = Math.round((isSquare ? 150 : 196) * s);
        } else {
            qrCardY = Math.round((isSquare ? 228 : 292) * s);
        }

        ctx.save();
        if (frame.decorType !== "gen-minimal") {
            ctx.shadowColor = "rgba(0, 0, 0, 0.24)";
            ctx.shadowBlur = 32 * s;
            ctx.shadowOffsetY = 12 * s;
        }
        roundRectPath(ctx, qrCardX, qrCardY, qrCardSize, qrCardSize, 32 * s);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.restore();

        // Subtle clean inner edge on minimal white card
        if (frame.decorType === "gen-minimal") {
            ctx.save();
            roundRectPath(ctx, qrCardX, qrCardY, qrCardSize, qrCardSize, 32 * s);
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 3 * s;
            ctx.stroke();
            ctx.restore();
        }

        // 4. Draw Sharp QR Code centered inside pure-white quiet zone (10% padding on every side!)
        const quietPad = Math.round(qrCardSize * 0.095);
        const qrDrawSize = qrCardSize - quietPad * 2;
        const qrSrc = generateQrCanvas(qrText, qrColor, isThumb ? 180 : 640);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(qrSrc, qrCardX + quietPad, qrCardY + quietPad, qrDrawSize, qrDrawSize);
        ctx.restore();

        // 5. Render Caption underneath QR Code with auto-contrast typography
        if (caption && !isThumb) {
            ctx.save();
            ctx.fillStyle = frame.textColor;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            const isHandwritten = Boolean(frame.handwrittenCaption);
            const fontSize = Math.round((isHandwritten ? (isSquare ? 52 : 62) : (isSquare ? 36 : 42)) * s);
            ctx.font = isHandwritten
                ? `700 ${fontSize}px 'Dancing Script', cursive`
                : `700 ${fontSize}px 'Be Vietnam Pro', -apple-system, sans-serif`;

            const maxTextW = W - 180 * s;
            const lines = wrapTextLines(ctx, caption, maxTextW, 2);
            const captionAreaTop = qrCardY + qrCardSize;
            const captionAreaBottom = frame.decorType === "gen-polaroid" ? H - 96 * s : H - 76 * s;
            const centerY = captionAreaTop + (captionAreaBottom - captionAreaTop) * 0.44;
            const lineHeight = fontSize * 1.32;
            const startY = centerY - ((lines.length - 1) * lineHeight) / 2;

            lines.forEach((line, idx) => {
                ctx.fillText(line, W * 0.5, startY + idx * lineHeight);
            });

            // Subtle helper sub-hint below main caption on tall 4:5 portrait export
            if (!isSquare && frame.decorType !== "gen-polaroid") {
                ctx.fillStyle = frame.subTextColor || frame.textColor;
                ctx.font = `500 ${Math.round(23 * s)}px 'Be Vietnam Pro', sans-serif`;
                ctx.fillText("Mở camera điện thoại hoặc Zalo để quét", W * 0.5, H - 104 * s);
            }
            ctx.restore();
        }
    }

    // Export standalone high-res raw QR code PNG with clean white quiet zone
    function exportRawQrDataUrl(text, fgColor = "#111827", size = 1000) {
        const out = document.createElement("canvas");
        out.width = size;
        out.height = size;
        const ctx = out.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size, size);

        const pad = Math.round(size * 0.09);
        const qrSrc = generateQrCanvas(text, fgColor, size - pad * 2);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(qrSrc, pad, pad, size - pad * 2, size - pad * 2);
        return out.toDataURL("image/png");
    }

    // Expose globally
    window.QR_FRAME_CATEGORIES = QR_FRAME_CATEGORIES;
    window.QR_COLOR_PRESETS = QR_COLOR_PRESETS;
    window.FRAMES_CONFIG = FRAMES_CONFIG;
    window.renderFestiveQrToCanvas = renderFestiveQrToCanvas;
    window.exportRawQrDataUrl = exportRawQrDataUrl;
})();
