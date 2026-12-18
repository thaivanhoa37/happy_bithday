/* ============================================================
   Birthday Celebration Page — Data Loader, Theme, Card & Controls
   ============================================================ */

(function () {
    "use strict";

    const urlParams = new URLSearchParams(window.location.search);
    const shortId = urlParams.get("id");
    const previewMode = urlParams.get("preview");

    // Global data consumed by home-effects.js & home-animation.js
    window.customData = {
        name: "Người đặc biệt ❤️",
        age: "22",
        date: "01.01.00",
        title: "Chúc mừng sinh nhật",
        wishes: [
            "Chúc mừng sinh nhật thật rực rỡ và hạnh phúc! 🎂",
            "Mong mọi điều ước của bạn đều trở thành hiện thực ✨",
            "Tuổi mới thật nhiều sức khỏe, bình an và niềm vui ❤️"
        ],
        theme: "rose",
        finaleEffect: "heart",
        coverStyle: "luxury",
        coverBgImage: null,
        coverBadge: null,
        coverKicker: null,
        coverSubtitle: null,
        coverButtonText: null,
        avatarUrl: null,
        secretLetter: null,
        fireworkLink: null,
        music: { enabled: true, data: null, name: "Happy Birthday ♪" }
    };

    // Toast helper
    let toastTimer = null;
    window.showHomeToast = function (msg, duration = 2600) {
        const el = document.getElementById("homeToast");
        if (!el) return;
        el.textContent = msg;
        el.classList.remove("hidden");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.add("hidden"), duration);
    };

    function applyTheme(themeId) {
        const theme = window.getCelebrationTheme
            ? window.getCelebrationTheme(themeId)
            : null;
        if (!theme) return;
        window.activeCelebrationTheme = theme;
        const root = document.documentElement;
        root.style.setProperty("--theme-bg", theme.bgGradient);
        root.style.setProperty("--theme-accent", theme.accent);
        root.style.setProperty("--theme-accent-2", theme.accentSecondary);
        root.style.setProperty("--theme-glow", theme.glow);
        root.style.setProperty("--theme-heart-text", theme.heartTextColor);
        root.style.setProperty("--theme-snowflake", theme.snowflakeColor);
    }

    function normalizeLoadedData(raw) {
        if (!raw || typeof raw !== "object") return;
        window.customData = {
            name: raw.name || window.customData.name,
            age: raw.age || window.customData.age,
            date: raw.date || window.customData.date,
            title: raw.title || window.customData.title,
            wishes:
                Array.isArray(raw.wishes) && raw.wishes.length > 0
                    ? raw.wishes
                    : window.customData.wishes,
            theme: raw.theme || "rose",
            finaleEffect: raw.finaleEffect || "heart",
            coverStyle: raw.coverStyle || "luxury",
            coverBgImage: raw.coverBgImage || null,
            coverBadge: raw.coverBadge || null,
            coverKicker: raw.coverKicker || null,
            coverSubtitle: raw.coverSubtitle || null,
            coverButtonText: raw.coverButtonText || null,
            avatarUrl: raw.avatarUrl || null,
            secretLetter: raw.secretLetter || null,
            fireworkLink: raw.fireworkLink || null,
            music: raw.music || window.customData.music
        };
    }

    function populateUIWithData() {
        const d = window.customData;
        document.title = d.title || "Chúc Mừng Sinh Nhật";
        applyTheme(d.theme);

        // Sync skip-to-finale button tooltip & icon
        const skipBtn = document.getElementById("skipHeartBtn");
        const finaleEff = window.getBirthdayFinaleEffect?.(d.finaleEffect);
        if (skipBtn && finaleEff) {
            skipBtn.title = `Chuyển nhanh đến ${finaleEff.name}`;
            skipBtn.innerHTML = `<i class="fas ${finaleEff.icon}"></i>`;
        }

        // Update firework links (keep shared birthday recipients in read-only view even on default fireworks)
        const defaultFwHref = shortId ? "HappyNewYeah/index.html?view=1" : "HappyNewYeah/index.html";
        const fwHref = d.fireworkLink || defaultFwHref;
        const letterBtn = document.getElementById("letterBtn");
        const cardFwLink = document.getElementById("cardFireworkLink");
        if (letterBtn) letterBtn.href = fwHref;
        if (cardFwLink) cardFwLink.href = fwHref;

        // Welcome Gift Overlay content & custom cover design
        const coverCard = document.getElementById("giftCoverCard");
        const coverBgEl = document.getElementById("giftCoverBg");
        const coverBadgeEl = document.getElementById("giftCoverBadge");
        const coverSubtitleEl = document.getElementById("giftCoverSubtitle");
        const recipientEl = document.getElementById("giftRecipient");
        const kickerEl = document.getElementById("giftKicker");
        const metaEl = document.getElementById("giftMeta");
        const giftAvatarImg = document.getElementById("giftAvatarImg");
        const giftEmoji = document.getElementById("giftEmoji");

        const coverStyle = window.BIRTHDAY_COVER_STYLES?.[d.coverStyle] ? d.coverStyle : "luxury";
        if (coverCard) {
            coverCard.classList.remove("cover-luxury", "cover-photo", "cover-pastel", "cover-cosmos", "cover-minimal");
            coverCard.classList.add(`cover-${coverStyle}`);
        }

        const bgSrc = d.coverBgImage || (coverStyle === "photo" ? d.avatarUrl : null);
        if (coverBgEl) {
            if (bgSrc) {
                coverBgEl.style.backgroundImage = `url("${bgSrc.replace(/"/g, '\\"')}")`;
                coverBgEl.classList.remove("hidden");
            } else {
                coverBgEl.style.backgroundImage = "";
                coverBgEl.classList.add("hidden");
            }
        }

        if (coverBadgeEl) {
            coverBadgeEl.textContent = d.coverBadge || "✨ SPECIAL BIRTHDAY EDITION";
        }
        if (kickerEl) {
            kickerEl.textContent = d.coverKicker || "✨ Một món quà sinh nhật đặc biệt dành cho";
        }
        if (recipientEl) recipientEl.textContent = d.name;
        if (metaEl) metaEl.textContent = `HAPPY ${d.age}+ • ${d.date}`;
        if (coverSubtitleEl) {
            coverSubtitleEl.textContent =
                d.coverSubtitle || "Chạm để mở thiệp, nghe nhạc và khám phá điều bất ngờ nhé!";
        }

        if (d.avatarUrl && giftAvatarImg && giftEmoji) {
            giftAvatarImg.src = d.avatarUrl;
            giftAvatarImg.onload = () => {
                giftAvatarImg.classList.remove("hidden");
                giftEmoji.classList.add("hidden");
            };
        }

        const openGiftBtn = document.getElementById("openGiftBtn");
        const openSilentBtn = document.getElementById("openSilentBtn");
        const btnLabel = d.coverButtonText || "Mở Quà Ngay";
        if (openGiftBtn) {
            openGiftBtn.disabled = false;
            openGiftBtn.innerHTML = `<i class="fas fa-gift"></i><span>${btnLabel}</span>`;
        }
        if (openSilentBtn && (!d.music || d.music.enabled !== false)) {
            openSilentBtn.classList.remove("hidden");
        }

        // Populate Interactive Birthday Card Modal
        const cardTitle = document.getElementById("cardModalTitle");
        const cardAgeBadge = document.getElementById("cardAgeBadge");
        const cardDateLine = document.getElementById("cardDateLine");
        const cardAvatarImg = document.getElementById("cardAvatarImg");
        const cardAvatarFallback = document.getElementById("cardAvatarFallback");

        if (cardTitle) cardTitle.textContent = `${d.title} — ${d.name}`;
        if (cardAgeBadge) cardAgeBadge.textContent = `HAPPY ${d.age}+`;
        if (cardDateLine) cardDateLine.textContent = `Ngày sinh: ${d.date}`;

        if (d.avatarUrl && cardAvatarImg && cardAvatarFallback) {
            cardAvatarImg.src = d.avatarUrl;
            cardAvatarImg.onload = () => {
                cardAvatarImg.classList.remove("hidden");
                cardAvatarFallback.classList.add("hidden");
            };
        }

        const letterBox = document.getElementById("secretLetterBox");
        const letterContent = document.getElementById("secretLetterContent");
        if (d.secretLetter && letterBox && letterContent) {
            letterContent.textContent = d.secretLetter;
            letterBox.classList.remove("hidden");
        }

        const wishesListEl = document.getElementById("cardWishesList");
        if (wishesListEl) {
            wishesListEl.innerHTML = "";
            d.wishes.forEach((wish) => {
                const li = document.createElement("li");
                li.textContent = wish;
                wishesListEl.appendChild(li);
            });
        }
    }

    // Load data deterministically via Promise (fixes Firebase race condition!)
    function loadBirthdayData() {
        return new Promise((resolve) => {
            if (previewMode === "local") {
                try {
                    const localData = JSON.parse(localStorage.getItem("birthday_test") || "null");
                    if (localData) normalizeLoadedData(localData);
                } catch (_) {}
                populateUIWithData();
                resolve(window.customData);
                return;
            }

            if (shortId && window.db) {
                let settled = false;
                const finish = (notFound = false) => {
                    if (settled) return;
                    settled = true;
                    populateUIWithData();
                    if (notFound) {
                        window.showHomeToast("Không tìm thấy ID trên máy chủ — đang hiển thị bản mẫu.", 3500);
                    }
                    resolve(window.customData);
                };

                const timeout = setTimeout(() => finish(false), 4500);

                window.db
                    .ref("birthdays/" + shortId)
                    .once("value")
                    .then((snapshot) => {
                        clearTimeout(timeout);
                        const data = snapshot.val();
                        if (data) {
                            normalizeLoadedData(data);
                            finish(false);
                        } else {
                            finish(true);
                        }
                    })
                    .catch((err) => {
                        clearTimeout(timeout);
                        console.error("[Home] Lỗi tải dữ liệu Firebase:", err);
                        finish(false);
                    });
            } else {
                try {
                    const localData = JSON.parse(localStorage.getItem("birthday_test") || "null");
                    if (localData) normalizeLoadedData(localData);
                } catch (_) {}
                populateUIWithData();
                resolve(window.customData);
            }
        });
    }

    window.birthdayDataReady = loadBirthdayData();

    // ===== INTERACTIVE CONTROLS & MODALS =====
    document.addEventListener("DOMContentLoaded", () => {
        // Portrait rotate overlay -> Auto Fullscreen + Landscape Orientation Lock
        const dismissRotateBtn = document.getElementById("dismissRotateBtn");
        const autoRotateFsBtn = document.getElementById("autoRotateFullscreenBtn");
        const rotateOverlay = document.getElementById("rotateOverlay");

        function triggerCanvasReflow() {
            window.scrollTo(0, 1);
            window.dispatchEvent(new Event("resize"));
            setTimeout(() => window.dispatchEvent(new Event("resize")), 180);
            setTimeout(() => window.dispatchEvent(new Event("resize")), 480);
        }

        async function enterFullscreenLandscape(lockLandscape = true) {
            const elem = document.documentElement;
            let enteredFs = isFullscreen();
            if (!enteredFs) {
                const req = elem.requestFullscreen || elem.webkitRequestFullscreen || elem.msRequestFullscreen;
                if (req) {
                    try {
                        await req.call(elem, { navigationUI: "hide" });
                        enteredFs = true;
                    } catch (_) {
                        try {
                            await req.call(elem);
                            enteredFs = true;
                        } catch (__) {}
                    }
                }
            }
            if (lockLandscape && screen.orientation && typeof screen.orientation.lock === "function") {
                try {
                    await screen.orientation.lock("landscape");
                } catch (_) {}
            }
            triggerCanvasReflow();
            return enteredFs;
        }

        if (autoRotateFsBtn && rotateOverlay) {
            autoRotateFsBtn.addEventListener("click", async () => {
                rotateOverlay.classList.add("dismissed");
                const ok = await enterFullscreenLandscape(true);
                if (!ok) {
                    window.showHomeToast(
                        "Nếu dùng iPhone Safari, hãy xoay ngang máy hoặc chọn Chia sẻ → Thêm vào MH chính để ẩn thanh địa chỉ nhé!",
                        4200
                    );
                }
            });
        }

        if (dismissRotateBtn && rotateOverlay) {
            dismissRotateBtn.addEventListener("click", () => {
                rotateOverlay.classList.add("dismissed");
                triggerCanvasReflow();
            });
        }

        // Also request fullscreen on mobile when clicking "Mở Quà Ngay" so address bar hides cleanly
        const isTouchMobile = window.matchMedia?.("(pointer: coarse)").matches || window.innerWidth <= 920;
        if (isTouchMobile) {
            document.getElementById("openGiftBtn")?.addEventListener("click", () => {
                if (!isFullscreen()) {
                    enterFullscreenLandscape(false);
                }
            });
        }

        // Keep canvases perfectly full-screen when device rotates or browser bars collapse
        window.addEventListener("orientationchange", triggerCanvasReflow);
        window.visualViewport?.addEventListener("resize", () => {
            window.dispatchEvent(new Event("resize"));
        });

        // Birthday Card Modal open/close
        const cardModal = document.getElementById("birthdayCardModal");
        const openCard = () => cardModal && cardModal.classList.remove("hidden");
        const closeCard = () => cardModal && cardModal.classList.add("hidden");

        document.getElementById("cardBtn")?.addEventListener("click", openCard);
        document.getElementById("closeCardModalBtn")?.addEventListener("click", closeCard);
        document.getElementById("cardModalBackdrop")?.addEventListener("click", closeCard);
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeCard();
        });

        // Interactive Blow-Out Candles
        const miniCake = document.getElementById("miniCake");
        const blowBtn = document.getElementById("blowCandleBtn");
        const cakeStatus = document.getElementById("cakeStatus");
        let candlesBlown = false;

        function toggleCandles() {
            candlesBlown = !candlesBlown;
            miniCake?.classList.toggle("blown-out", candlesBlown);
            if (candlesBlown) {
                if (cakeStatus) {
                    cakeStatus.textContent = "🎉 Điều ước của bạn chắc chắn sẽ trở thành hiện thực!";
                }
                if (blowBtn) {
                    blowBtn.innerHTML = `<i class="fas fa-fire"></i> Thắp lại nến`;
                }
                window.burstConfetti?.(140);
                window.showHomeToast("🎂 Chúc mừng sinh nhật! Điều ước đã được gửi lên bầu trời ✨", 3200);
            } else {
                if (cakeStatus) {
                    cakeStatus.textContent = "Nhắm mắt ước một điều thật đẹp rồi thổi nến nhé ✨";
                }
                if (blowBtn) {
                    blowBtn.innerHTML = `<i class="fas fa-wind"></i> Thổi nến & Ước nguyện!`;
                }
            }
        }

        miniCake?.addEventListener("click", toggleCandles);
        miniCake?.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleCandles();
            }
        });
        blowBtn?.addEventListener("click", toggleCandles);

        // Confetti quick button
        document.getElementById("confettiBtn")?.addEventListener("click", () => {
            window.burstConfetti?.(100);
        });

        // Clean explicit fullscreen toggle button
        const fsBtn = document.getElementById("fullscreenBtn");
        function isFullscreen() {
            return !!(
                document.fullscreenElement ||
                document.webkitFullscreenElement ||
                document.msFullscreenElement
            );
        }
        function syncFsIcon() {
            if (!fsBtn) return;
            fsBtn.innerHTML = isFullscreen()
                ? `<i class="fas fa-compress"></i>`
                : `<i class="fas fa-expand"></i>`;
        }
        fsBtn?.addEventListener("click", async () => {
            if (isFullscreen()) {
                try {
                    await (document.exitFullscreen || document.webkitExitFullscreen || (() => {})).call(document);
                    screen.orientation?.unlock?.();
                } catch (_) {}
                triggerCanvasReflow();
            } else {
                const ok = await enterFullscreenLandscape(isTouchMobile);
                if (!ok) {
                    window.showHomeToast("Trình duyệt không hỗ trợ toàn màn hình trực tiếp (iPhone Safari hãy Thêm vào MH chính).", 3600);
                }
            }
        });
        document.addEventListener("fullscreenchange", syncFsIcon);
        document.addEventListener("webkitfullscreenchange", syncFsIcon);
    });
})();
