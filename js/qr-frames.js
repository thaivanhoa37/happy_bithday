/* ============================================================================
   Festive QR Frame & Custom Image Composer Engine (Canvas 2D High-Res)
   ----------------------------------------------------------------------------
   1) Bộ khung mẫu thiết kế tinh tế (ảnh 3D Blender thật + thiệp giấy cao cấp,
      không dùng hình vẽ thô; dễ mở rộng qua mảng FRAMES_CONFIG).
   2) Bộ ghép mã QR lên khung ảnh tự tải lên (JPG / PNG trong suốt):
      hỗ trợ kéo thả vị trí (X, Y), phóng to/thu nhỏ, xoay góc, bo góc,
      chế độ QR nằm trên ảnh hoặc luồn DƯỚI khung PNG trong suốt,
      căn giữa nam châm (snap guides) và xuất PNG giữ nguyên độ nét gốc!
   ============================================================================ */

(function () {
    "use strict";

    const QR_FRAME_CATEGORIES = [
        { id: "custom", label: "Tự tải khung (JPG/PNG)", icon: "🖼️" },
        { id: "all", label: "Tất cả mẫu", icon: "✨" },
        { id: "christmas", label: "Giáng sinh", icon: "🎄" },
        { id: "newyear", label: "Năm mới (Tết)", icon: "🧧" },
        { id: "birthday", label: "Sinh nhật", icon: "🎂" },
        { id: "general", label: "Tối giản & Đa dụng", icon: "🤍" }
    ];

    const QR_COLOR_PRESETS = [
        { id: "auto", label: "Theo mẫu", color: "auto" },
        { id: "black", label: "Đen tuyền", color: "#111827" },
        { id: "white", label: "Trắng (nền tối)", color: "#ffffff" },
        { id: "crimson", label: "Đỏ đô", color: "#881322" },
        { id: "pine", label: "Xanh thông", color: "#0b3d28" },
        { id: "navy", label: "Xanh đêm", color: "#172554" },
        { id: "rose", label: "Hồng rượu", color: "#9d174d" }
    ];

    // =========================================================================
    // FRAMES_CONFIG — Bộ khung thiết kế tinh tế (dễ thêm mới về sau)
    // =========================================================================
    const FRAMES_CONFIG = [
        // --- 1. GIÁNG SINH (SỬ DỤNG ẢNH BLENDER 3D THẬT + THIỆP LUXURY) ---
        {
            id: "xmas-blender-tree",
            category: "christmas",
            name: "Noel 3D Cây Thông Vàng",
            bgImage: "christmas/assets/christmas-tree-3d.jpg",
            overlayTint: "rgba(12, 8, 8, 0.34)",
            bgColor: "#1a0e0c",
            bgColor2: "#0a0707",
            borderColor: "#f3cb72",
            textColor: "#fff4d2",
            subTextColor: "rgba(255, 240, 200, 0.84)",
            qrColor: "#78101e",
            decorType: "photo-luxury",
            headerBadge: "MERRY CHRISTMAS",
            defaultCaption: "Quét để mở thiệp Giáng sinh 3D ✨"
        },
        {
            id: "xmas-blender-cocoa",
            category: "christmas",
            name: "Noel 3D Cacao & Lò Sưởi",
            bgImage: "christmas/assets/gift-cocoa.jpg",
            overlayTint: "rgba(26, 12, 10, 0.38)",
            bgColor: "#2d1410",
            bgColor2: "#140908",
            borderColor: "#f6d78a",
            textColor: "#fff6de",
            subTextColor: "rgba(255, 242, 212, 0.84)",
            qrColor: "#7c141d",
            decorType: "photo-luxury",
            headerBadge: "WARM HOLIDAY WISHES",
            defaultCaption: "Gửi bạn chút hơi ấm đêm đông ☕"
        },
        {
            id: "xmas-blender-window",
            category: "christmas",
            name: "Noel 3D Đêm Tuyết Lồng Đèn",
            bgImage: "christmas/assets/gift-windowsill.jpg",
            overlayTint: "rgba(10, 16, 28, 0.38)",
            bgColor: "#101a2d",
            bgColor2: "#070c16",
            borderColor: "#f3d186",
            textColor: "#f8fafc",
            subTextColor: "rgba(241, 245, 249, 0.82)",
            qrColor: "#172554",
            decorType: "photo-luxury",
            headerBadge: "SILENT NIGHT • WINTER",
            defaultCaption: "Chúc bạn mùa Giáng sinh an lành ❄️"
        },
        {
            id: "xmas-velvet-foil",
            category: "christmas",
            name: "Nhung Đỏ Ép Kim Hoàng Gia",
            bgColor: "#6e0d1a",
            bgColor2: "#2c050a",
            borderColor: "#f4cf7a",
            textColor: "#fce7af",
            subTextColor: "rgba(252, 231, 175, 0.76)",
            qrColor: "#78101e",
            decorType: "editorial-gold",
            headerBadge: "MERRY CHRISTMAS",
            defaultCaption: "Quét để mở món quà Noel 🎁"
        },

        // --- 2. CHÚC MỪNG NĂM MỚI (TẾT) ---
        {
            id: "tet-imperial-gold",
            category: "newyear",
            name: "Đỏ Hoàng Kim Cung Đình",
            bgColor: "#9c101e",
            bgColor2: "#4d050c",
            borderColor: "#f8d472",
            textColor: "#ffe9a8",
            subTextColor: "rgba(255, 233, 168, 0.78)",
            qrColor: "#881322",
            decorType: "editorial-oriental",
            headerBadge: "CHÚC MỪNG NĂM MỚI",
            defaultCaption: "An Khang Thịnh Vượng • Vạn Sự Như Ý"
        },
        {
            id: "tet-silk-ivory",
            category: "newyear",
            name: "Lụa Kem Ép Kim Xuân",
            bgColor: "#fbf4e3",
            bgColor2: "#efe0be",
            borderColor: "#b87f24",
            textColor: "#7a1816",
            subTextColor: "rgba(122, 24, 22, 0.72)",
            qrColor: "#7a1816",
            decorType: "editorial-oriental-light",
            headerBadge: "XUÂN NHƯ Ý • PHÁT TÀI",
            defaultCaption: "Quét mã nhận lời chúc đầu năm ✨"
        },
        {
            id: "tet-sunset-2027",
            category: "newyear",
            name: "Hiện Đại Đỏ Cam 2027",
            bgColor: "#be123c",
            bgColor2: "#ea580c",
            borderColor: "#fef08a",
            textColor: "#fffbeb",
            subTextColor: "rgba(255, 251, 235, 0.84)",
            qrColor: "#881337",
            decorType: "modern-gradient",
            headerBadge: "HAPPY NEW YEAR • 2027",
            defaultCaption: "Chào năm mới 2027 rực rỡ!"
        },

        // --- 3. SINH NHẬT ---
        {
            id: "bday-midnight-glow",
            category: "birthday",
            name: "Dạ Tiệc Ngân Hà",
            bgColor: "#1e1b4b",
            bgColor2: "#4c1d95",
            borderColor: "#f9a8d4",
            textColor: "#fdf4ff",
            subTextColor: "rgba(253, 244, 255, 0.78)",
            qrColor: "#312e81",
            decorType: "modern-gradient",
            headerBadge: "HAPPY BIRTHDAY",
            defaultCaption: "Quét để mở quà sinh nhật nhé 🎂"
        },
        {
            id: "bday-blush-silk",
            category: "birthday",
            name: "Hồng Pastel Lụa Mịn",
            bgColor: "#fff0f6",
            bgColor2: "#e0f2fe",
            borderColor: "#ec4899",
            textColor: "#701a4e",
            subTextColor: "rgba(112, 26, 78, 0.72)",
            qrColor: "#9d174d",
            decorType: "soft-stationery",
            headerBadge: "HAPPY BIRTHDAY TO YOU",
            defaultCaption: "Chúc mừng sinh nhật thật rực rỡ ✨"
        },
        {
            id: "bday-rosegold-luxe",
            category: "birthday",
            name: "Vàng Hồng Rose-Gold",
            bgColor: "#fdfaf6",
            bgColor2: "#f5eae2",
            borderColor: "#cc838c",
            textColor: "#4a272d",
            subTextColor: "rgba(74, 39, 45, 0.68)",
            qrColor: "#4a272d",
            decorType: "editorial-gold",
            headerBadge: "SPECIAL BIRTHDAY GIFT",
            defaultCaption: "Món quà nhỏ gửi tặng riêng bạn ♥"
        },

        // --- 4. TỐI GIẢN & ĐA DỤNG ---
        {
            id: "gen-scanme-card",
            category: "general",
            name: "Thẻ Đen SCAN ME Cao Cấp",
            bgColor: "#14161f",
            bgColor2: "#090a0f",
            borderColor: "rgba(255, 255, 255, 0.22)",
            textColor: "#f8fafc",
            subTextColor: "rgba(248, 250, 252, 0.66)",
            qrColor: "#111827",
            decorType: "scanme-pro",
            headerBadge: "SCAN ME",
            defaultCaption: "Quét mã bằng Camera hoặc Zalo"
        },
        {
            id: "gen-polaroid-studio",
            category: "general",
            name: "Polaroid Studio Cổ Điển",
            bgColor: "#eae3d7",
            bgColor2: "#d8cec0",
            borderColor: "#ffffff",
            textColor: "#26201c",
            subTextColor: "rgba(38, 32, 28, 0.62)",
            qrColor: "#111827",
            decorType: "polaroid-clean",
            headerBadge: "",
            defaultCaption: "Kỷ niệm đẹp gửi riêng bạn ♥",
            handwrittenCaption: true
        },
        {
            id: "gen-clean-white",
            category: "general",
            name: "Trắng Tối Giản In Ấn",
            bgColor: "#ffffff",
            bgColor2: "#f8fafc",
            borderColor: "#e2e8f0",
            textColor: "#0f172a",
            subTextColor: "rgba(15, 23, 42, 0.58)",
            qrColor: "#111827",
            decorType: "minimal-clean",
            headerBadge: "",
            defaultCaption: "Quét để mở thiệp chúc mừng"
        }
    ];

    // Cache loaded preset background images so re-renders are instant (60fps!)
    const presetImageCache = new Map();
    function getPresetBgImage(src, onLoadCb) {
        if (!src) return null;
        const cached = presetImageCache.get(src);
        if (cached) {
            if (cached.complete && cached.naturalWidth > 0) return cached;
            if (onLoadCb) cached.addEventListener("load", onLoadCb, { once: true });
            return null;
        }
        const img = new Image();
        img.crossOrigin = "anonymous";
        if (onLoadCb) img.addEventListener("load", onLoadCb, { once: true });
        img.src = src;
        presetImageCache.set(src, img);
        return null;
    }

    // =========================================================================
    // HELPERS
    // =========================================================================
    function roundRectPath(ctx, x, y, w, h, r) {
        const radius = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function drawImageCover(ctx, img, x, y, w, h) {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        if (!iw || !ih) return;
        const scale = Math.max(w / iw, h / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }

    function drawSubtleSparkle(ctx, cx, cy, r, color, alpha) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const rad = i % 2 === 0 ? r : r * 0.16;
            if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function drawCornerFiligree(ctx, x, y, size, color, flipX, flipY, lw) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, size);
        ctx.lineTo(0, size * 0.22);
        ctx.quadraticCurveTo(0, 0, size * 0.22, 0);
        ctx.lineTo(size, 0);
        ctx.stroke();

        ctx.lineWidth = lw * 0.65;
        ctx.beginPath();
        ctx.moveTo(size * 0.22, size * 0.72);
        ctx.lineTo(size * 0.22, size * 0.28);
        ctx.quadraticCurveTo(size * 0.22, size * 0.22, size * 0.28, size * 0.22);
        ctx.lineTo(size * 0.72, size * 0.22);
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

    // Generate crisp QR Canvas via QRious (supports 100% transparent PNG background!)
    function generateQrCanvas(text, fgColor = "#111827", size = 700, transparentBg = false) {
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        if (typeof QRious !== "undefined") {
            const safeFg = fgColor || "#111827";
            if (transparentBg) {
                // Draw crisp black modules onto solid white first if needed, OR use native backgroundAlpha: 0
                new QRious({
                    element: c,
                    value: text || "https://happy-bithday-olive.vercel.app",
                    size,
                    level: text && text.length > 120 ? "L" : "M",
                    background: "rgba(0,0,0,0)",
                    backgroundAlpha: 0,
                    foreground: safeFg,
                    foregroundAlpha: 1,
                    padding: 0
                });

                // Safety check: if a browser/QRious build still painted an opaque background, strip it cleanly
                try {
                    const ctx = c.getContext("2d", { willReadFrequently: true });
                    const probe = ctx.getImageData(0, 0, size, size);
                    const data = probe.data;
                    let hasTransparentPixel = false;
                    for (let i = 3; i < data.length; i += 64) {
                        if (data[i] === 0) {
                            hasTransparentPixel = true;
                            break;
                        }
                    }
                    if (!hasTransparentPixel) {
                        // Fallback: render black-on-white mask, convert white -> transparent, tint black -> safeFg
                        const mask = document.createElement("canvas");
                        mask.width = size;
                        mask.height = size;
                        new QRious({
                            element: mask,
                            value: text || "https://happy-bithday-olive.vercel.app",
                            size,
                            level: text && text.length > 120 ? "L" : "M",
                            background: "#ffffff",
                            foreground: "#000000",
                            padding: 0
                        });
                        const mCtx = mask.getContext("2d", { willReadFrequently: true });
                        const mImg = mCtx.getImageData(0, 0, size, size);
                        const md = mImg.data;
                        // Parse hex safeFg
                        const hex = safeFg.replace("#", "");
                        const fr = parseInt(hex.slice(0, 2), 16) || 0;
                        const fg = parseInt(hex.slice(2, 4), 16) || 0;
                        const fb = parseInt(hex.slice(4, 6), 16) || 0;
                        for (let i = 0; i < md.length; i += 4) {
                            if (md[i] > 180 && md[i + 1] > 180 && md[i + 2] > 180) {
                                md[i + 3] = 0;
                            } else {
                                md[i] = fr;
                                md[i + 1] = fg;
                                md[i + 2] = fb;
                                md[i + 3] = 255;
                            }
                        }
                        ctx.clearRect(0, 0, size, size);
                        ctx.putImageData(mImg, 0, 0);
                    }
                } catch (_) { }
            } else {
                new QRious({
                    element: c,
                    value: text || "https://happy-bithday-olive.vercel.app",
                    size,
                    level: text && text.length > 120 ? "L" : "M",
                    background: "#ffffff",
                    backgroundAlpha: 1,
                    foreground: safeFg,
                    padding: 0
                });
            }
        }
        return c;
    }

    // =========================================================================
    // PART 1: EDITORIAL / PHOTO-LUXURY PRESET FRAME RENDERER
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
        const resolvedQrColor =
            !options.qrColor || options.qrColor === "auto" ? frame.qrColor || "#111827" : options.qrColor;
        const caption = options.caption !== undefined ? String(options.caption).trim() : frame.defaultCaption;
        const isThumb = Boolean(options.isThumbnail);

        ctx.clearRect(0, 0, W, H);

        // 1. Rich Studio Backdrop (Gradient or Real Photorealistic Blender 3D Photo)
        const bgGrad = ctx.createLinearGradient(0, 0, W * 0.35, H);
        bgGrad.addColorStop(0, frame.bgColor);
        bgGrad.addColorStop(1, frame.bgColor2 || frame.bgColor);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        if (frame.bgImage) {
            const bgImg = getPresetBgImage(frame.bgImage, options.onAssetLoaded);
            if (bgImg) {
                ctx.save();
                drawImageCover(ctx, bgImg, 0, 0, W, H);
                ctx.fillStyle = frame.overlayTint || "rgba(10, 8, 8, 0.36)";
                ctx.fillRect(0, 0, W, H);
                // Smooth top/bottom editorial vignette for crisp typography legibility
                const vig = ctx.createLinearGradient(0, 0, 0, H);
                vig.addColorStop(0, "rgba(0,0,0,0.48)");
                vig.addColorStop(0.28, "rgba(0,0,0,0.08)");
                vig.addColorStop(0.68, "rgba(0,0,0,0.14)");
                vig.addColorStop(1, "rgba(0,0,0,0.68)");
                ctx.fillStyle = vig;
                ctx.fillRect(0, 0, W, H);
                ctx.restore();
            }
        }

        // 2. Refined Editorial Borders & Lighting (Zero cartoon clip-art!)
        const t = frame.decorType;
        if (t === "photo-luxury" || t === "editorial-gold") {
            // Luminous subtle studio halo
            if (!frame.bgImage) {
                const halo = ctx.createRadialGradient(W * 0.5, H * 0.42, 30 * s, W * 0.5, H * 0.45, W * 0.65);
                halo.addColorStop(0, "rgba(255, 224, 150, 0.16)");
                halo.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = halo;
                ctx.fillRect(0, 0, W, H);
            }
            // Double metallic hairline border + ornate architectural corners
            ctx.strokeStyle = frame.borderColor;
            ctx.globalAlpha = 0.85;
            ctx.lineWidth = 4 * s;
            roundRectPath(ctx, 42 * s, 42 * s, W - 84 * s, H - 84 * s, 30 * s);
            ctx.stroke();

            ctx.globalAlpha = 0.42;
            ctx.lineWidth = 1.8 * s;
            roundRectPath(ctx, 62 * s, 62 * s, W - 124 * s, H - 124 * s, 20 * s);
            ctx.stroke();
            ctx.globalAlpha = 1;

            drawCornerFiligree(ctx, 74 * s, 74 * s, 68 * s, frame.borderColor, false, false, 3.2 * s);
            drawCornerFiligree(ctx, W - 74 * s, 74 * s, 68 * s, frame.borderColor, true, false, 3.2 * s);
            drawCornerFiligree(ctx, 74 * s, H - 74 * s, 68 * s, frame.borderColor, false, true, 3.2 * s);
            drawCornerFiligree(ctx, W - 74 * s, H - 74 * s, 68 * s, frame.borderColor, true, true, 3.2 * s);

            drawSubtleSparkle(ctx, W * 0.5, 92 * s, 18 * s, frame.borderColor, 0.9);
        } else if (t === "editorial-oriental" || t === "editorial-oriental-light") {
            const isLight = t === "editorial-oriental-light";
            ctx.strokeStyle = frame.borderColor;
            ctx.lineWidth = 6 * s;
            roundRectPath(ctx, 44 * s, 44 * s, W - 88 * s, H - 88 * s, 20 * s);
            ctx.stroke();

            ctx.lineWidth = 2.2 * s;
            roundRectPath(ctx, 66 * s, 66 * s, W - 132 * s, H - 132 * s, 12 * s);
            ctx.stroke();

            // Classic Eastern geometric corner locks
            [
                [66, 66],
                [W / s - 116, 66],
                [66, H / s - 116],
                [W / s - 116, H / s - 116]
            ].forEach(([cx, cy]) => {
                ctx.strokeStyle = frame.borderColor;
                ctx.lineWidth = 3 * s;
                ctx.strokeRect(cx * s, cy * s, 50 * s, 50 * s);
                ctx.strokeRect((cx + 12) * s, (cy + 12) * s, 26 * s, 26 * s);
            });

            // Subtle radial silk medallion sheen behind QR
            const medallion = ctx.createRadialGradient(W * 0.5, H * 0.46, 30 * s, W * 0.5, H * 0.46, 420 * s);
            medallion.addColorStop(0, isLight ? "rgba(217, 155, 42, 0.14)" : "rgba(255, 212, 108, 0.18)");
            medallion.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = medallion;
            ctx.fillRect(0, 0, W, H);
        } else if (t === "modern-gradient" || t === "soft-stationery") {
            // Soft luminous ambient orbs
            const orb1 = ctx.createRadialGradient(W * 0.15, H * 0.14, 10 * s, W * 0.15, H * 0.14, 340 * s);
            orb1.addColorStop(0, t === "soft-stationery" ? "rgba(244, 114, 182, 0.25)" : "rgba(255, 255, 255, 0.18)");
            orb1.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = orb1;
            ctx.fillRect(0, 0, W, H);

            const orb2 = ctx.createRadialGradient(W * 0.88, H * 0.86, 10 * s, W * 0.88, H * 0.86, 360 * s);
            orb2.addColorStop(0, t === "soft-stationery" ? "rgba(96, 165, 250, 0.24)" : "rgba(251, 191, 36, 0.2)");
            orb2.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = orb2;
            ctx.fillRect(0, 0, W, H);

            ctx.strokeStyle = frame.borderColor;
            ctx.globalAlpha = t === "soft-stationery" ? 0.42 : 0.55;
            ctx.lineWidth = 3 * s;
            roundRectPath(ctx, 48 * s, 48 * s, W - 96 * s, H - 96 * s, 42 * s);
            ctx.stroke();
            ctx.globalAlpha = 1;
        } else if (t === "scanme-pro") {
            // Sleek matte charcoal tech-card with subtle top spotlight
            const spot = ctx.createRadialGradient(W * 0.5, 0, 20 * s, W * 0.5, 0, 560 * s);
            spot.addColorStop(0, "rgba(255, 255, 255, 0.12)");
            spot.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = spot;
            ctx.fillRect(0, 0, W, H);

            ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
            ctx.lineWidth = 3 * s;
            roundRectPath(ctx, 44 * s, 44 * s, W - 88 * s, H - 88 * s, 46 * s);
            ctx.stroke();
        } else if (t === "polaroid-clean") {
            ctx.save();
            ctx.shadowColor = "rgba(38, 28, 18, 0.24)";
            ctx.shadowBlur = 48 * s;
            ctx.shadowOffsetY = 22 * s;
            roundRectPath(ctx, 74 * s, 68 * s, W - 148 * s, H - 136 * s, 14 * s);
            ctx.fillStyle = "#fcfaf6";
            ctx.fill();
            ctx.restore();

            const wellPad = 126 * s;
            const wellW = W - wellPad * 2;
            const wellH = Math.min(wellW, H * 0.62);
            ctx.fillStyle = "#f2eee6";
            roundRectPath(ctx, wellPad, 118 * s, wellW, wellH, 10 * s);
            ctx.fill();
        } else {
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 3 * s;
            roundRectPath(ctx, 30 * s, 30 * s, W - 60 * s, H - 60 * s, 30 * s);
            ctx.stroke();
        }

        // 3. Crisp Header Typography
        if (frame.headerBadge && !isThumb) {
            ctx.save();
            ctx.fillStyle = frame.textColor;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const isScanMe = t === "scanme-pro";
            const badgeSize = Math.round((isScanMe ? 54 : isSquare ? 30 : 34) * s);
            ctx.font = `${isScanMe ? 800 : 700} ${badgeSize}px 'Be Vietnam Pro', -apple-system, sans-serif`;
            const badgeY = (isSquare ? 140 : 178) * s;
            ctx.fillText(frame.headerBadge, W * 0.5, badgeY);

            // Subtle luxury rule below header
            if (!isScanMe) {
                ctx.strokeStyle = frame.borderColor;
                ctx.globalAlpha = 0.55;
                ctx.lineWidth = 2 * s;
                ctx.beginPath();
                ctx.moveTo(W * 0.5 - 90 * s, badgeY + 34 * s);
                ctx.lineTo(W * 0.5 + 90 * s, badgeY + 34 * s);
                ctx.stroke();
            }
            ctx.restore();
        }

        // 4. Guaranteed Pure-White Rounded Quiet Zone Card + Sharp QR
        const qrCardSize = Math.round((isThumb ? W * 0.64 : isSquare ? 556 : 620) * (isThumb ? 1 : s));
        const qrCardX = Math.round((W - qrCardSize) / 2);
        let qrCardY = isThumb
            ? Math.round((H - qrCardSize) / 2)
            : Math.round((isSquare ? 220 : 284) * s);
        if (!isThumb && t === "polaroid-clean") {
            qrCardY = Math.round((isSquare ? 150 : 194) * s);
        }

        ctx.save();
        if (t !== "minimal-clean") {
            ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
            ctx.shadowBlur = 38 * s;
            ctx.shadowOffsetY = 14 * s;
        }
        roundRectPath(ctx, qrCardX, qrCardY, qrCardSize, qrCardSize, (isThumb ? 16 : 34 * s));
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.restore();

        // Thin delicate frame border around white QR card on photo-luxury presets
        if (!isThumb && frame.bgImage) {
            ctx.save();
            roundRectPath(ctx, qrCardX - 6 * s, qrCardY - 6 * s, qrCardSize + 12 * s, qrCardSize + 12 * s, 38 * s);
            ctx.strokeStyle = "rgba(252, 224, 148, 0.62)";
            ctx.lineWidth = 3 * s;
            ctx.stroke();
            ctx.restore();
        }

        const quietPad = Math.round(qrCardSize * 0.092);
        const qrDrawSize = qrCardSize - quietPad * 2;
        const qrSrc = generateQrCanvas(qrText, resolvedQrColor, isThumb ? 160 : 680);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(qrSrc, qrCardX + quietPad, qrCardY + quietPad, qrDrawSize, qrDrawSize);
        ctx.restore();

        // 5. Crisp Auto-Contrast Caption Underneath
        if (caption && !isThumb) {
            ctx.save();
            ctx.fillStyle = frame.textColor;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const isHandwritten = Boolean(frame.handwrittenCaption);
            const fontSize = Math.round((isHandwritten ? (isSquare ? 52 : 62) : (isSquare ? 34 : 40)) * s);
            ctx.font = isHandwritten
                ? `700 ${fontSize}px 'Dancing Script', cursive`
                : `700 ${fontSize}px 'Be Vietnam Pro', -apple-system, sans-serif`;

            const lines = wrapTextLines(ctx, caption, W - 160 * s, 2);
            const areaTop = qrCardY + qrCardSize;
            const areaBot = t === "polaroid-clean" ? H - 90 * s : H - 78 * s;
            const centerY = areaTop + (areaBot - areaTop) * 0.44;
            const lineH = fontSize * 1.32;
            const startY = centerY - ((lines.length - 1) * lineH) / 2;
            lines.forEach((line, idx) => ctx.fillText(line, W * 0.5, startY + idx * lineH));

            if (!isSquare && t !== "polaroid-clean") {
                ctx.fillStyle = frame.subTextColor || frame.textColor;
                ctx.font = `500 ${Math.round(22 * s)}px 'Be Vietnam Pro', sans-serif`;
                ctx.fillText("Mở Camera điện thoại hoặc Zalo để quét", W * 0.5, H - 96 * s);
            }
            ctx.restore();
        }
    }

    // =========================================================================
    // PART 2: CUSTOM UPLOADED FRAME (JPG / PNG) INTERACTIVE QR COMPOSITOR
    // =========================================================================
    /**
     * Renders an uploaded JPG/PNG frame with an interactively positioned, sized,
     * rotated & styled QR code (supports both "QR on top of image" AND
     * "QR tucked behind transparent PNG cutouts"!).
     *
     * @param {HTMLCanvasElement} targetCanvas
     * @param {Object} opts
     *   - bgImage: HTMLImageElement (uploaded JPG/PNG)
     *   - text: string (QR content/URL)
     *   - qrColor: string (hex)
     *   - qrX: number (0..1 normalized center X)
     *   - qrY: number (0..1 normalized center Y)
     *   - qrScale: number (0.12..0.85 fraction of min(W,H))
     *   - qrRotation: number (degrees -45..45)
     *   - qrRadius: number (0..40 corner radius normalized at 1080px)
     *   - qrPadPct: number (0.04..0.16 quiet-zone padding percentage)
     *   - qrShadow: boolean
     *   - qrBgOpacity: number (0..1 white quiet-zone card opacity, default 1)
     *   - layerMode: "above" | "behind" (behind works cleanly with transparent PNG frames!)
     *   - showCaption: boolean
     *   - caption: string
     *   - captionColor: string
     *   - captionYOffset: number (pixels relative to QR bottom at 1080 scale)
     *   - showEditorOverlay: boolean (draws dashed selection box, resize handle & magnetic snap lines)
     *   - snapX: boolean
     *   - snapY: boolean
     */
    function renderCustomFrameQrToCanvas(targetCanvas, opts = {}) {
        if (!targetCanvas) return null;
        const W = targetCanvas.width;
        const H = targetCanvas.height;
        const ctx = targetCanvas.getContext("2d");
        const minDim = Math.min(W, H);
        const s = minDim / 1080;

        ctx.clearRect(0, 0, W, H);

        // Checkerboard subtle preview backdrop if image is transparent PNG (only in editor overlay mode)
        if (opts.showEditorOverlay) {
            ctx.fillStyle = "#11162a";
            ctx.fillRect(0, 0, W, H);
        } else if (opts.layerMode === "behind") {
            // Solid clean white canvas underneath transparent PNG on export
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, W, H);
        }

        const qrSize = Math.round(minDim * Math.max(0.12, Math.min(0.88, opts.qrScale ?? 0.42)));
        const cx = W * (opts.qrX ?? 0.5);
        const cy = H * (opts.qrY ?? 0.5);
        const rotRad = ((opts.qrRotation || 0) * Math.PI) / 180;
        const cornerR = (opts.qrRadius ?? 18) * s;
        const padPct = opts.qrPadPct ?? 0.085;
        const fgColor = !opts.qrColor || opts.qrColor === "auto" ? "#111827" : opts.qrColor;
        const qrBgOpacity = opts.qrBgOpacity !== undefined ? opts.qrBgOpacity : 0;
        const isTransparentQr = qrBgOpacity <= 0.01;

        function drawQrLayer() {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rotRad);

            // Optional white quiet-zone card (OFF by default on custom frames -> pure transparent PNG QR!)
            if (!isTransparentQr) {
                ctx.save();
                ctx.globalAlpha = qrBgOpacity;
                if (opts.qrShadow !== false) {
                    ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
                    ctx.shadowBlur = 28 * s;
                    ctx.shadowOffsetY = 10 * s;
                }
                roundRectPath(ctx, -qrSize / 2, -qrSize / 2, qrSize, qrSize, cornerR);
                ctx.fillStyle = "#ffffff";
                ctx.fill();
                ctx.restore();
            }

            // Sharp QR modules (true transparent PNG background when white pad is disabled!)
            const quietPad = isTransparentQr ? 0 : Math.round(qrSize * padPct);
            const drawSz = Math.max(16, qrSize - quietPad * 2);
            const qrSrc = generateQrCanvas(
                opts.text || window.location.href,
                fgColor,
                Math.min(820, Math.max(360, drawSz)),
                isTransparentQr
            );
            ctx.save();
            if (isTransparentQr && opts.qrShadow) {
                ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
                ctx.shadowBlur = 14 * s;
                ctx.shadowOffsetY = 4 * s;
            }
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(qrSrc, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
            ctx.restore();

            ctx.restore();
        }

        function drawFrameImage() {
            if (opts.bgImage && (opts.bgImage.naturalWidth || opts.bgImage.width)) {
                ctx.save();
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = "high";
                ctx.drawImage(opts.bgImage, 0, 0, W, H);
                ctx.restore();
            }
        }

        // Layer ordering: QR behind transparent PNG OR QR on top of JPG/PNG
        if (opts.layerMode === "behind") {
            drawQrLayer();
            drawFrameImage();
        } else {
            drawFrameImage();
            drawQrLayer();
        }

        // Optional Caption Text below QR
        if (opts.showCaption && opts.caption && String(opts.caption).trim()) {
            ctx.save();
            const fontSize = Math.round(38 * s);
            ctx.font = `700 ${fontSize}px 'Be Vietnam Pro', -apple-system, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const textColor = opts.captionColor || "#ffffff";
            const textY = Math.min(H - 36 * s, cy + qrSize / 2 + 44 * s);

            // Soft legibility pill/shadow behind caption
            ctx.shadowColor = textColor.toLowerCase() === "#ffffff" ? "rgba(0,0,0,0.65)" : "rgba(255,255,255,0.65)";
            ctx.shadowBlur = 12 * s;
            ctx.fillStyle = textColor;
            const lines = wrapTextLines(ctx, opts.caption, W - 80 * s, 2);
            lines.forEach((line, i) => ctx.fillText(line, cx, textY + i * fontSize * 1.25));
            ctx.restore();
        }

        // Interactive Editor Guides (dashed bounding box, corner resize handle & magnetic snap lines — NEVER exported!)
        if (opts.showEditorOverlay) {
            ctx.save();
            // Magnetic center snap guide lines
            if (opts.snapX) {
                ctx.strokeStyle = "rgba(34, 211, 238, 0.85)";
                ctx.lineWidth = Math.max(1.5, 2 * s);
                ctx.setLineDash([8 * s, 6 * s]);
                ctx.beginPath();
                ctx.moveTo(W * 0.5, 0);
                ctx.lineTo(W * 0.5, H);
                ctx.stroke();
            }
            if (opts.snapY) {
                ctx.strokeStyle = "rgba(34, 211, 238, 0.85)";
                ctx.lineWidth = Math.max(1.5, 2 * s);
                ctx.setLineDash([8 * s, 6 * s]);
                ctx.beginPath();
                ctx.moveTo(0, H * 0.5);
                ctx.lineTo(W, H * 0.5);
                ctx.stroke();
            }
            ctx.setLineDash([]);

            // Selection bounding box & bottom-right drag resize handle
            ctx.translate(cx, cy);
            ctx.rotate(rotRad);
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = Math.max(2, 3.2 * s);
            ctx.setLineDash([10 * s, 7 * s]);
            roundRectPath(ctx, -qrSize / 2 - 4 * s, -qrSize / 2 - 4 * s, qrSize + 8 * s, qrSize + 8 * s, cornerR + 3 * s);
            ctx.stroke();
            ctx.setLineDash([]);

            // Resize handle knob (bottom-right corner)
            const handleR = Math.max(10, 18 * s);
            ctx.fillStyle = "#ec4899";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = Math.max(2, 3.5 * s);
            ctx.beginPath();
            ctx.arc(qrSize / 2, qrSize / 2, handleR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // Return geometry metrics for accurate mouse/touch hit-testing!
        return { cx, cy, qrSize, rotRad, handleR: Math.max(16, 26 * s) };
    }

    function exportRawQrDataUrl(text, fgColor = "#111827", size = 1000, transparentBg = true) {
        const out = document.createElement("canvas");
        out.width = size;
        out.height = size;
        const ctx = out.getContext("2d");
        if (!transparentBg) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, size, size);
        } else {
            ctx.clearRect(0, 0, size, size);
        }

        const pad = Math.round(size * 0.06);
        const safeColor = !fgColor || fgColor === "auto" ? "#111827" : fgColor;
        const qrSrc = generateQrCanvas(text, safeColor, size - pad * 2, transparentBg);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(qrSrc, pad, pad, size - pad * 2, size - pad * 2);
        return out.toDataURL("image/png");
    }

    window.QR_FRAME_CATEGORIES = QR_FRAME_CATEGORIES;
    window.QR_COLOR_PRESETS = QR_COLOR_PRESETS;
    window.FRAMES_CONFIG = FRAMES_CONFIG;
    window.renderFestiveQrToCanvas = renderFestiveQrToCanvas;
    window.renderCustomFrameQrToCanvas = renderCustomFrameQrToCanvas;
    window.exportRawQrDataUrl = exportRawQrDataUrl;
})();
