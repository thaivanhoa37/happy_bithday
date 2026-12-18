/* ============================================================
   Celebration Studio — Creator Logic, Wish Library, Live Previews,
   QR Sharing & Created History
   ============================================================ */

(function () {
    "use strict";

    // ===== STORAGE KEYS =====
    const KEYS = {
        bdayDraft: "studio_birthday_draft_v2",
        bdayWishes: "current_wishes",
        fwTitle: "happynewyear_title",
        fwWishes: "happynewyear_wishes",
        fwImages: "happynewyear_images",
        fwVideos: "happynewyear_videos",
        fwConfig: "happynewyear_config_v2",
        xmasDraft: "christmas_preview_draft",
        history: "studio_created_history_v1"
    };

    const FALLBACK_IMG_SVG =
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
                <rect width="80" height="80" rx="12" fill="#181c36"/>
                <path d="M22 54l12-15 9 11 7-8 10 12H22z" fill="#64748b"/>
                <circle cx="31" cy="29" r="5" fill="#94a3b8"/>
            </svg>`
        );

    // ===== STATE =====
    let wishes = safeParseJSON(localStorage.getItem(KEYS.bdayWishes), []);
    let fireworkWishes = safeParseJSON(localStorage.getItem(KEYS.fwWishes), []);
    let fireworkImages = safeParseJSON(localStorage.getItem(KEYS.fwImages), []);
    let fireworkVideos = safeParseJSON(localStorage.getItem(KEYS.fwVideos), []);
    let historyItems = safeParseJSON(localStorage.getItem(KEYS.history), []);

    let selectedTheme = "rose";
    let selectedFinaleEffect = "heart";
    let selectedCoverStyle = "luxury";
    let uploadedCoverBgDataUrl = "";
    let musicMode = "default";
    const editingLinkIds = { birthday: null, firework: null, christmas: null };
    let pendingGuestEntryToSync = null;
    let uploadedAvatarDataUrl = "";
    let lastCreatedFireworkUrl = null;
    let activeHistoryFilter = "all";
    let currentQrUrl = "";
    let previewWishIdx = 0;

    // Firework extended config state
    const DEFAULT_FW_CONFIG = {
        skyTheme: "midnight",
        defaultShell: "Random",
        countdownMode: "none",
        countdownTarget: "",
        openingSalvo: true,
        skyWords: ["2026", "HAPPY"],
        portraitFireworks: [],
        musicUrl: "",
        musicStartSeconds: 0
    };
    let fwConfig = Object.assign(
        {},
        DEFAULT_FW_CONFIG,
        safeParseJSON(localStorage.getItem(KEYS.fwConfig), {})
    );
    if (!Array.isArray(fwConfig.skyWords)) fwConfig.skyWords = [];
    if (!Array.isArray(fwConfig.portraitFireworks)) fwConfig.portraitFireworks = [];

    // Christmas 3D Card Studio default state
    const DEFAULT_XMAS_DATA = {
        cover: {
            badge: "Mùa Lễ Hội 2026",
            title: "Giáng Sinh An Lành",
            subtitle: "Mở tấm thiệp này để xoay 360° ngắm cây thông Noel 3D lung linh và khám phá 8 hộp quà kỷ niệm xung quanh gốc cây.",
            buttonText: "Mở Thiệp"
        },
        greeting: {
            kicker: "MERRY CHRISTMAS • GIÁNG SINH AN LÀNH",
            dateLabel: "Đêm Giáng Sinh • 24.12",
            headline: "Chúc Mừng Giáng Sinh Ấm Áp!",
            recipient: "Gửi Người Thương Quý,",
            paragraphs: [
                "Giữa tiết trời se lạnh của đêm đông, mong rằng ánh đèn lung linh từ cây thông nhỏ này sẽ sưởi ấm trái tim bạn và mang đến thật nhiều bình an, niềm vui trọn vẹn.",
                "Hãy xoay cây thông 360° sang mọi góc để tìm và bật mở 8 hộp quà kỷ niệm ẩn quanh gốc cây nhé — mỗi hộp quà đều cất giữ một bức ảnh và một lời chúc riêng dành tặng bạn!"
            ],
            signature: "Thân mến, Gửi trọn yêu thương ♥"
        },
        music: {
            mode: "builtin",
            customUrl: "",
            startSeconds: 0,
            volume: 0.55
        },
        gifts: [
            {
                id: "gift-1",
                tag: "Hộp Quà #1",
                name: "Hơi Ấm Mùa Đông",
                image: "christmas/assets/gift-cocoa.jpg",
                caption: "Ly cacao nóng bên ánh lửa hồng ấm áp",
                wish: "Chúc những ngày đông của bạn luôn ngọt ngào và ấm áp như ly cacao nóng bên ánh lửa bập bùng — dù ngoài kia gió lạnh đến đâu, trong lòng vẫn luôn rộn ràng hạnh phúc."
            },
            {
                id: "gift-2",
                tag: "Hộp Quà #2",
                name: "Ánh Sao Ước Nguyện",
                image: "christmas/assets/gift-starlight.jpg",
                caption: "Ngôi sao vàng tỏa sáng trên đỉnh thông xanh",
                wish: "Nguyện chúc ngôi sao Giáng sinh sẽ dẫn lối cho mọi dự định và ước mơ của bạn tỏa sáng rực rỡ, mang đến thật nhiều may mắn, sức khỏe và thành công trong năm mới."
            },
            {
                id: "gift-3",
                tag: "Hộp Quà #3",
                name: "Khoảnh Khắc Lung Linh",
                image: "christmas/assets/gift-ornaments.jpg",
                caption: "Sắc châu vàng đỏ lấp lánh đêm Noel",
                wish: "Mong rằng mỗi ngày trôi qua của bạn đều lấp lánh những kỷ niệm đẹp đẽ, luôn giữ trên môi nụ cười thật tươi và đón nhận thật nhiều điều bất ngờ dịu dàng."
            },
            {
                id: "gift-4",
                tag: "Hộp Quà #4",
                name: "Bình An Đêm Tuyết",
                image: "christmas/assets/gift-windowsill.jpg",
                caption: "Ánh đèn lồng ấm bên khung cửa mùa đông",
                wish: "Chúc tâm hồn bạn luôn nhẹ nhõm, an yên như đêm tuyết rơi dịu dàng — bên cạnh luôn có những người trân quý sẵn sàng sẻ chia mọi khoảnh khắc trong cuộc sống."
            },
            {
                id: "gift-5",
                tag: "Hộp Quà #5",
                name: "Ngọn Lửa Sum Vầy",
                image: "christmas/assets/gift-fireplace.jpg",
                caption: "Ánh lửa lò sưởi tí tách đêm Giáng sinh",
                wish: "Chúc gia đình và những người bạn yêu thương luôn quây quần ấm áp bên nhau, ngập tràn tiếng cười giòn tan và giữ mãi ngọn lửa yêu thương suốt bốn mùa."
            },
            {
                id: "gift-6",
                tag: "Hộp Quà #6",
                name: "Ánh Đèn Dẫn Lối",
                image: "christmas/assets/gift-lantern.jpg",
                caption: "Chiếc đèn lồng đồng cổ tỏa sáng dịu dàng",
                wish: "Dù chặng đường phía trước có lúc bộn bề, mong rằng bạn luôn có một ánh sáng ấm áp dẫn lối, giữ vững niềm tin và tìm thấy niềm vui từ những điều nhỏ bé nhất."
            },
            {
                id: "gift-7",
                tag: "Hộp Quà #7",
                name: "Vòng Tay Mùa Đông",
                image: "christmas/assets/gift-scarf.jpg",
                caption: "Chiếc khăn len đỏ ấm áp và những quả thông tuyết",
                wish: "Gửi tặng bạn một cái ôm thật chặt giữa gió đông — chúc bạn luôn khỏe mạnh, bình an, được yêu thương thật nhiều và chẳng bao giờ cảm thấy cô đơn."
            },
            {
                id: "gift-8",
                tag: "Hộp Quà #8",
                name: "Khung Cửa Tuyết Rơi",
                image: "christmas/assets/gift-snowforest.jpg",
                caption: "Rừng thông phủ tuyết qua ô cửa sổ đêm đông",
                wish: "Chúc năm mới đang tới sẽ mở ra trước mắt bạn những chân trời tuyệt đẹp, tràn đầy cơ hội mới, sức khỏe dồi dào và những hành trình đáng nhớ nhất!"
            }
        ]
    };

    const XMAS_GREETING_TEMPLATES = {
        warm: {
            headline: "Chúc Mừng Giáng Sinh Ấm Áp!",
            message: "Giữa tiết trời se lạnh của đêm đông, mong rằng ánh đèn lung linh từ cây thông nhỏ này sẽ sưởi ấm trái tim bạn và mang đến thật nhiều bình an, niềm vui trọn vẹn.\n\nChúc bạn một mùa Giáng sinh an lành bên những người yêu thương, mọi ước nguyện đều sớm thành hiện thực!"
        },
        love: {
            headline: "Giáng Sinh Ngọt Ngào Bên Em ♥",
            message: "Mùa đông năm nay chẳng hề lạnh chút nào vì anh đã có em ở bên. Cảm ơn em vì luôn là ánh sáng dịu dàng và món quà tuyệt vời nhất trong cuộc đời anh.\n\nChúc em một đêm Giáng sinh thật ấm áp, hạnh phúc và mãi cười tươi như thế nhé!"
        },
        friends: {
            headline: "Merry Christmas Bạn Thân Ơi! 🎄",
            message: "Một mùa Noel nữa lại về rồi! Chúc người bạn tuyệt vời của tớ luôn vui vẻ, tràn đầy năng lượng, tiền đầy túi, tình đầy tim và sớm hoàn thành mọi mục tiêu đã đặt ra.\n\nCảm ơn vì đã luôn đồng hành cùng nhau suốt năm qua nhé!"
        },
        family: {
            headline: "Giáng Sinh An Lành & Sum Vầy 🏡",
            message: "Kính chúc cả gia đình mình một mùa Giáng sinh thật nhiều sức khỏe, bình an và ngập tràn tiếng cười ấm áp. Dù đi đâu xa, gia đình vẫn luôn là ngọn lửa sưởi ấm trái tim con.\n\nChúc năm mới sắp tới sẽ mang thật nhiều may mắn đến với mọi người!"
        }
    };

    let xmasData = (function loadInitialXmas() {
        const saved = safeParseJSON(localStorage.getItem(KEYS.xmasDraft), null);
        const base = JSON.parse(JSON.stringify(DEFAULT_XMAS_DATA));
        if (!saved) return base;
        if (saved.cover) Object.assign(base.cover, saved.cover);
        if (saved.greeting) Object.assign(base.greeting, saved.greeting);
        if (saved.music) Object.assign(base.music, saved.music);
        if (Array.isArray(saved.gifts) && saved.gifts.length) {
            base.gifts = base.gifts.map((def, i) => Object.assign({}, def, saved.gifts[i] || {}));
        }
        return base;
    })();

    // Wish Library Modal state
    let libMode = "birthday"; // 'birthday' | 'firework'
    let libActiveCategory = "all";
    let libSelectedSet = new Set();

    // ===== UTILITIES =====
    function safeParseJSON(raw, fallback) {
        try {
            const parsed = JSON.parse(raw);
            return parsed !== null && parsed !== undefined ? parsed : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function normalizeSearch(str) {
        return String(str || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d");
    }

    function generateShortId(length = 6) {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
        let out = "";
        for (let i = 0; i < length; i++) {
            out += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return out;
    }

    function buildRelativeUrl(relativePath) {
        try {
            return new URL(relativePath, window.location.href).href;
        } catch (_) {
            return relativePath;
        }
    }

    function convertToDirectImageUrl(url) {
        if (!url) return "";
        const trimmed = url.trim();
        const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (driveMatch) {
            return `https://drive.google.com/uc?export=view&id=${driveMatch[1]}`;
        }
        const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
        if (driveOpenMatch) {
            return `https://drive.google.com/uc?export=view&id=${driveOpenMatch[1]}`;
        }
        if (trimmed.includes("dropbox.com")) {
            return trimmed
                .replace("www.dropbox.com", "dl.dropboxusercontent.com")
                .replace("dl=0", "raw=1");
        }
        return trimmed;
    }

    function isSupportedVideoUrl(url) {
        if (!url) return false;
        const lower = url.trim().toLowerCase();
        return lower.includes("catbox.moe") || /\.(mp4|webm|ogg|mov)(\?.*)?$/.test(lower);
    }

    function formatTimestamp(ts) {
        try {
            return new Intl.DateTimeFormat("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }).format(new Date(ts));
        } catch (_) {
            return "";
        }
    }

    function saveFwConfig() {
        localStorage.setItem(KEYS.fwConfig, JSON.stringify(fwConfig));
    }

    // ===== TOAST & CONFIRM =====
    function showToast(message, type = "info", duration = 3200) {
        const container = document.getElementById("toastContainer");
        if (!container) return;

        const icons = {
            success: "fa-circle-check",
            error: "fa-circle-exclamation",
            warning: "fa-triangle-exclamation",
            info: "fa-circle-info"
        };

        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span></span>`;
        toast.querySelector("span").textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add("leaving");
            setTimeout(() => toast.remove(), 240);
        }, duration);
    }

    function showConfirm(message, title = "Xác nhận thao tác") {
        return new Promise((resolve) => {
            const modal = document.getElementById("confirmModal");
            const titleEl = document.getElementById("confirmModalTitle");
            const msgEl = document.getElementById("confirmModalMessage");
            const okBtn = document.getElementById("btnConfirmOk");
            const cancelBtn = document.getElementById("btnConfirmCancel");
            const backdrop = document.getElementById("confirmBackdrop");

            titleEl.textContent = title;
            msgEl.textContent = message;
            modal.classList.remove("hidden");

            function cleanup(result) {
                modal.classList.add("hidden");
                okBtn.removeEventListener("click", onOk);
                cancelBtn.removeEventListener("click", onCancel);
                backdrop.removeEventListener("click", onCancel);
                document.removeEventListener("keydown", onKey);
                resolve(result);
            }

            const onOk = () => cleanup(true);
            const onCancel = () => cleanup(false);
            const onKey = (e) => {
                if (e.key === "Escape") cleanup(false);
            };

            okBtn.addEventListener("click", onOk);
            cancelBtn.addEventListener("click", onCancel);
            backdrop.addEventListener("click", onCancel);
            document.addEventListener("keydown", onKey);
        });
    }

    async function copyText(text, successMsg = "Đã sao chép đường link!") {
        try {
            await navigator.clipboard.writeText(text);
            showToast(successMsg, "success");
        } catch (_) {
            const temp = document.createElement("textarea");
            temp.value = text;
            temp.style.position = "fixed";
            temp.style.opacity = "0";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            temp.remove();
            showToast(successMsg, "success");
        }
    }

    // ===== WISH LIBRARY BROWSER MODAL =====
    function getLibraryCategories() {
        return libMode === "birthday"
            ? window.BIRTHDAY_WISH_CATEGORIES || []
            : window.FIREWORK_WISH_CATEGORIES || [];
    }

    function getCurrentTargetList() {
        return libMode === "birthday" ? wishes : fireworkWishes;
    }

    function openWishLibrary(mode) {
        libMode = mode;
        libActiveCategory = "all";
        libSelectedSet = new Set();

        const modal = document.getElementById("wishLibraryModal");
        const titleEl = document.getElementById("wishLibTitle");
        const searchEl = document.getElementById("wishLibSearch");
        const applyBtn = document.getElementById("btnApplySelectedWishes");

        const cats = getLibraryCategories();
        const total = cats.reduce((acc, c) => acc + c.wishes.length, 0);

        titleEl.innerHTML =
            mode === "birthday"
                ? `<i class="fas fa-cake-candles"></i> Thư Viện Lời Chúc Sinh Nhật (${total} mẫu)`
                : `<i class="fas fa-fire-flame-curved"></i> Thư Viện Lời Chúc Pháo Hoa (${total} mẫu)`;

        applyBtn.classList.toggle("cta-firework", mode === "firework");
        searchEl.value = "";

        renderLibraryCategories();
        renderLibraryGrid();
        updateLibraryFooter();
        modal.classList.remove("hidden");
        setTimeout(() => searchEl.focus(), 60);
    }

    function renderLibraryCategories() {
        const container = document.getElementById("wishLibCategories");
        const cats = getLibraryCategories();
        const total = cats.reduce((acc, c) => acc + c.wishes.length, 0);
        const warmClass = libMode === "firework" ? " warm" : "";

        container.innerHTML = "";
        const allBtn = document.createElement("button");
        allBtn.type = "button";
        allBtn.className = `lib-cat-btn${warmClass}` + (libActiveCategory === "all" ? " active" : "");
        allBtn.textContent = `✨ Tất cả (${total})`;
        allBtn.addEventListener("click", () => {
            libActiveCategory = "all";
            renderLibraryCategories();
            renderLibraryGrid();
        });
        container.appendChild(allBtn);

        cats.forEach((cat) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `lib-cat-btn${warmClass}` + (libActiveCategory === cat.id ? " active" : "");
            btn.textContent = `${cat.icon} ${cat.label} (${cat.wishes.length})`;
            btn.addEventListener("click", () => {
                libActiveCategory = cat.id;
                renderLibraryCategories();
                renderLibraryGrid();
            });
            container.appendChild(btn);
        });
    }

    function getFilteredLibraryItems() {
        const cats = getLibraryCategories();
        const query = normalizeSearch(document.getElementById("wishLibSearch").value.trim());
        const items = [];
        cats.forEach((cat) => {
            if (libActiveCategory !== "all" && cat.id !== libActiveCategory) return;
            cat.wishes.forEach((text) => {
                if (!query || normalizeSearch(text).includes(query) || normalizeSearch(cat.label).includes(query)) {
                    items.push({ text, catLabel: `${cat.icon} ${cat.label}` });
                }
            });
        });
        return items;
    }

    function renderLibraryGrid() {
        const grid = document.getElementById("wishLibGrid");
        const existingSet = new Set(getCurrentTargetList().map((w) => w.trim()));
        const items = getFilteredLibraryItems();

        grid.innerHTML = "";
        if (items.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-list-state";
            empty.style.gridColumn = "1 / -1";
            empty.textContent = "Không tìm thấy lời chúc phù hợp với từ khóa này.";
            grid.appendChild(empty);
            return;
        }

        items.forEach(({ text, catLabel }) => {
            const already = existingSet.has(text.trim());
            const selected = libSelectedSet.has(text);

            const card = document.createElement("button");
            card.type = "button";
            card.className =
                "lib-wish-card" + (already ? " already-added" : selected ? " selected" : "");

            const body = document.createElement("span");
            body.textContent = text;

            const meta = document.createElement("div");
            meta.className = "lib-wish-card-meta";
            meta.innerHTML = `<span>${escapeHtml(catLabel)}</span><span class="lib-wish-status">${already ? "✓ Đã có" : selected ? "✓ Đã chọn" : "+ Chọn"
                }</span>`;

            card.append(body, meta);

            if (!already) {
                card.addEventListener("click", () => {
                    if (libSelectedSet.has(text)) {
                        libSelectedSet.delete(text);
                    } else {
                        libSelectedSet.add(text);
                    }
                    renderLibraryGrid();
                    updateLibraryFooter();
                });
            }

            grid.appendChild(card);
        });
    }

    function updateLibraryFooter() {
        const info = document.getElementById("wishLibSelectionInfo");
        const applyBtn = document.getElementById("btnApplySelectedWishes");
        const count = libSelectedSet.size;
        info.textContent = count > 0 ? `Đã chọn ${count} lời chúc mới` : "Nhấn vào các thẻ để chọn lời chúc";
        applyBtn.disabled = count === 0;
        applyBtn.innerHTML =
            count > 0
                ? `<i class="fas fa-plus-circle"></i> Thêm ${count} lời chúc`
                : `<i class="fas fa-plus-circle"></i> Thêm lời chúc đã chọn`;
    }

    function initWishLibraryModal() {
        document.getElementById("btnOpenBirthdayLibrary")?.addEventListener("click", () =>
            openWishLibrary("birthday")
        );
        document.getElementById("btnOpenFireworkLibrary")?.addEventListener("click", () =>
            openWishLibrary("firework")
        );

        document.getElementById("wishLibSearch")?.addEventListener("input", renderLibraryGrid);

        document.getElementById("btnLibRandomPick")?.addEventListener("click", () => {
            const existingSet = new Set(getCurrentTargetList().map((w) => w.trim()));
            const pool = getFilteredLibraryItems()
                .map((i) => i.text)
                .filter((t) => !existingSet.has(t.trim()) && !libSelectedSet.has(t));
            if (pool.length === 0) {
                showToast("Không còn lời chúc mới nào trong mục hiện tại!", "info");
                return;
            }
            const shuffled = pool.sort(() => Math.random() - 0.5).slice(0, 4);
            shuffled.forEach((t) => libSelectedSet.add(t));
            renderLibraryGrid();
            updateLibraryFooter();
            showToast(`Đã chọn ngẫu nhiên ${shuffled.length} câu chúc hay! 🎲`, "success", 2000);
        });

        document.getElementById("btnLibSelectCategory")?.addEventListener("click", () => {
            const existingSet = new Set(getCurrentTargetList().map((w) => w.trim()));
            let added = 0;
            getFilteredLibraryItems().forEach(({ text }) => {
                if (!existingSet.has(text.trim()) && !libSelectedSet.has(text)) {
                    libSelectedSet.add(text);
                    added++;
                }
            });
            renderLibraryGrid();
            updateLibraryFooter();
            if (added > 0) showToast(`Đã chọn thêm ${added} lời chúc!`, "success", 1800);
        });

        document.getElementById("btnApplySelectedWishes")?.addEventListener("click", () => {
            const picked = Array.from(libSelectedSet);
            if (!picked.length) return;
            if (libMode === "birthday") {
                wishes.push(...picked);
                saveBirthdayDraft();
                renderWishes();
            } else {
                fireworkWishes.push(...picked);
                localStorage.setItem(KEYS.fwWishes, JSON.stringify(fireworkWishes));
                renderFireworkWishes();
                updateFireworkLivePreview();
            }
            document.getElementById("wishLibraryModal").classList.add("hidden");
            showToast(`Đã thêm ${picked.length} lời chúc từ thư viện! ✨`, "success");
        });
    }

    // ===== SECRET LETTER QUICK TEMPLATES =====
    function renderLetterTemplates() {
        const bar = document.getElementById("letterTemplateBar");
        if (!bar || !window.BIRTHDAY_LETTER_TEMPLATES) return;
        bar.innerHTML = `<span class="template-label"><i class="fas fa-feather"></i> Mẫu thư nhanh:</span>`;

        window.BIRTHDAY_LETTER_TEMPLATES.forEach((tpl) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "template-chip";
            btn.textContent = tpl.label;
            btn.addEventListener("click", () => {
                const ta = document.getElementById("secretLetter");
                ta.value = tpl.content;
                saveBirthdayDraft();
                updateLivePreview();
                showToast(`Đã điền mẫu thư "${tpl.label}" — bạn có thể chỉnh sửa lại cho riêng mình!`, "success");
            });
            bar.appendChild(btn);
        });

        // Groq AI Secret Birthday Letter generator
        const aiNoteInput = document.getElementById("bdayAiLetterNote");
        const aiLetterBtn = document.getElementById("btnAiGenerateSecretLetter");
        if (aiLetterBtn && !aiLetterBtn.dataset.bound) {
            aiLetterBtn.dataset.bound = "1";

            async function runAiGenerateSecretLetter() {
                const apiKey = (localStorage.getItem("celebration_groq_api_key") || "").trim();
                if (!apiKey) {
                    showToast("Chưa có Groq API Key — hãy bấm 'Tạo lời chúc' → mở mục Cài đặt Groq AI để dán Key miễn phí nhé!", "warning", 4500);
                    return;
                }

                const recipientName = (document.getElementById("name")?.value || "").trim() || "người đặc biệt";
                const recipientAge = (document.getElementById("age")?.value || "").trim();
                const noteVal = (aiNoteInput?.value || "").trim();

                const origHtml = aiLetterBtn.innerHTML;
                aiLetterBtn.disabled = true;
                aiLetterBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>AI đang viết thư...</span>';

                const systemPrompt =
                    "Bạn là nhà viết thư chúc mừng sinh nhật tiếng Việt cực kỳ tinh tế, chân thành và giàu cảm xúc. " +
                    "Hãy viết DUY NHẤT nội dung lá thư (gồm lời mở đầu, 2-3 đoạn thân thư giàu cảm xúc và lời kết ấm áp), " +
                    "tổng độ dài khoảng 500–950 ký tự (dưới 1100 ký tự), xuống dòng rõ ràng giữa các đoạn, có 2-4 emoji tinh tế. " +
                    "Không thêm tiêu đề giải thích, không bọc markdown hay dấu ngoặc kép.";

                const userPrompt =
                    `Hãy viết một bức thư sinh nhật bí mật thật cảm động bằng tiếng Việt:\n` +
                    `- Tên người nhận: ${recipientName}${recipientAge ? ` (tròn ${recipientAge} tuổi)` : ""}\n` +
                    `- Đối tượng / kỷ niệm / phong cách mong muốn: ${noteVal || "Ấm áp, chân thành, sâu sắc và chúc tuổi mới thật rực rỡ"}\n` +
                    `Trả về trực tiếp nội dung bức thư.`;

                const callGroq = (modelId) =>
                    fetch("https://api.groq.com/openai/v1/chat/completions", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${apiKey}`
                        },
                        body: JSON.stringify({
                            model: modelId,
                            temperature: 0.85,
                            max_tokens: 1400,
                            messages: [
                                { role: "system", content: systemPrompt },
                                { role: "user", content: userPrompt }
                            ]
                        })
                    });

                try {
                    let model = localStorage.getItem("celebration_groq_model") || "llama-3.1-8b-instant";
                    let res = await callGroq(model);

                    if (!res.ok && (res.status === 400 || res.status === 404) && window.WishGenerator?.fetchAvailableGroqModels) {
                        const live = await window.WishGenerator.fetchAvailableGroqModels(apiKey);
                        const fb = live.find((m) => m.id !== model) || live[0];
                        if (fb) {
                            model = fb.id;
                            localStorage.setItem("celebration_groq_model", model);
                            res = await callGroq(model);
                        }
                    }

                    if (!res.ok) {
                        let detail = "";
                        try {
                            detail = (await res.json())?.error?.message || "";
                        } catch (_) {}
                        throw new Error(detail || `Lỗi Groq API (HTTP ${res.status})`);
                    }

                    let data = await res.json();
                    let text = String(data?.choices?.[0]?.message?.content || "")
                        .replace(/<think>[\s\S]*?<\/think>/gi, "")
                        .replace(/^```[\s\S]*?\n|```$/g, "")
                        .replace(/^["“]|["”]$/g, "")
                        .trim();

                    if (!text && model !== "llama-3.1-8b-instant") {
                        const retry = await callGroq("llama-3.1-8b-instant");
                        if (retry.ok) {
                            data = await retry.json();
                            text = String(data?.choices?.[0]?.message?.content || "")
                                .replace(/<think>[\s\S]*?<\/think>/gi, "")
                                .replace(/^```[\s\S]*?\n|```$/g, "")
                                .replace(/^["“]|["”]$/g, "")
                                .trim();
                        }
                    }

                    if (!text) {
                        throw new Error("Groq AI chưa trả về nội dung thư, hãy thử bấm lại!");
                    }

                    const ta = document.getElementById("secretLetter");
                    if (ta) {
                        ta.value = text.slice(0, 1200);
                    }
                    saveBirthdayDraft();
                    updateLivePreview();
                    showToast("🤖 Groq AI đã viết xong bức thư bí mật! Bạn có thể chỉnh sửa thêm nhé 💌✨", "success", 3600);
                } catch (err) {
                    console.error("[Birthday / Groq AI Letter]", err);
                    showToast(err.message || "Không tạo được bức thư bí mật!", "error", 4200);
                } finally {
                    aiLetterBtn.disabled = false;
                    aiLetterBtn.innerHTML = origHtml;
                }
            }

            aiLetterBtn.addEventListener("click", runAiGenerateSecretLetter);
            aiNoteInput?.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    runAiGenerateSecretLetter();
                }
            });
            document.querySelectorAll("[data-letter-ai-preset]").forEach((chip) => {
                chip.addEventListener("click", () => {
                    if (aiNoteInput) aiNoteInput.value = chip.dataset.letterAiPreset || "";
                    runAiGenerateSecretLetter();
                });
            });
        }
    }

    // ===== QR MODAL =====
    function openQrModal(url, subtitle = "Quét bằng camera điện thoại để mở trang") {
        currentQrUrl = url;
        const modal = document.getElementById("qrModal");
        const canvas = document.getElementById("qrCanvas");
        document.getElementById("qrModalSubtitle").textContent = subtitle;
        document.getElementById("qrUrlText").textContent = url;

        if (typeof QRious !== "undefined") {
            new QRious({
                element: canvas,
                value: url,
                size: 220,
                level: "M",
                background: "#ffffff",
                foreground: "#111827"
            });
        } else {
            const ctx = canvas.getContext("2d");
            canvas.width = 220;
            canvas.height = 220;
            ctx.fillStyle = "#fff";
            ctx.fillRect(0, 0, 220, 220);
            ctx.fillStyle = "#111827";
            ctx.font = "14px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("Không thể tải thư viện QR", 110, 110);
        }

        modal.classList.remove("hidden");
    }

    function initModals() {
        document.querySelectorAll("[data-close-modal]").forEach((el) => {
            el.addEventListener("click", () => {
                const target = document.getElementById(el.dataset.closeModal);
                if (target) target.classList.add("hidden");
            });
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                ["qrModal", "wishLibraryModal"].forEach((id) => {
                    const m = document.getElementById(id);
                    if (m && !m.classList.contains("hidden")) m.classList.add("hidden");
                });
            }
        });

        document.getElementById("btnCopyQrUrl").addEventListener("click", () => {
            if (currentQrUrl) copyText(currentQrUrl);
        });

        document.getElementById("btnDownloadQr").addEventListener("click", () => {
            const canvas = document.getElementById("qrCanvas");
            if (!canvas) return;
            const link = document.createElement("a");
            link.download = "celebration-qr.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
            showToast("Đã tải xuống ảnh mã QR!", "success");
        });
    }

    // ===== TABS =====
    function switchTab(tabName) {
        document.querySelectorAll(".studio-tab").forEach((btn) => {
            const isActive = btn.dataset.tab === tabName;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-selected", String(isActive));
        });

        document.querySelectorAll(".tab-panel").forEach((panel) => {
            panel.classList.toggle("active", panel.id === `tab-${tabName}`);
        });

        if (tabName === "history") renderHistory();
        if (tabName === "firework") updateFireworkLivePreview();
        if (tabName === "christmas") updateChristmasLivePreview();
        syncFloatingEditBar(tabName);
    }

    function initTabs() {
        document.querySelectorAll(".studio-tab").forEach((btn) => {
            btn.addEventListener("click", () => switchTab(btn.dataset.tab));
        });

        document.getElementById("btnGoCreateFirework").addEventListener("click", () => {
            switchTab("firework");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // ===== BIRTHDAY THEME SELECTOR =====
    function renderThemeSelector() {
        const container = document.getElementById("themeSelector");
        if (!container || !window.CELEBRATION_THEMES) return;
        container.innerHTML = "";

        Object.values(window.CELEBRATION_THEMES).forEach((theme) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "theme-option" + (theme.id === selectedTheme ? " active" : "");
            btn.setAttribute("role", "radio");
            btn.setAttribute("aria-checked", String(theme.id === selectedTheme));
            btn.innerHTML = `
                <span class="theme-swatch" style="background: ${theme.swatch};">
                    <i class="fas fa-check"></i>
                </span>
                <span>${escapeHtml(theme.name)}</span>
            `;
            btn.addEventListener("click", () => {
                selectedTheme = theme.id;
                renderThemeSelector();
                saveBirthdayDraft();
                updateLivePreview();
            });
            container.appendChild(btn);
        });
    }

    function renderFinaleEffectSelector() {
        const container = document.getElementById("finaleEffectSelector");
        if (!container || !window.BIRTHDAY_FINALE_EFFECTS) return;
        container.innerHTML = "";

        Object.values(window.BIRTHDAY_FINALE_EFFECTS).forEach((eff) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "finale-option" + (eff.id === selectedFinaleEffect ? " active" : "");
            btn.setAttribute("role", "radio");
            btn.setAttribute("aria-checked", String(eff.id === selectedFinaleEffect));
            btn.innerHTML = `
                <span class="finale-option-emoji" aria-hidden="true">${eff.emoji}</span>
                <span class="finale-option-text">
                    <span class="finale-option-name">${escapeHtml(eff.name)}</span>
                    <span class="finale-option-desc">${escapeHtml(eff.desc)}</span>
                </span>
            `;
            btn.addEventListener("click", () => {
                selectedFinaleEffect = eff.id;
                renderFinaleEffectSelector();
                saveBirthdayDraft();
                updateLivePreview();
            });
            container.appendChild(btn);
        });
    }

    function renderCoverStyleSelector() {
        const container = document.getElementById("bdayCoverStyleSelector");
        if (!container || !window.BIRTHDAY_COVER_STYLES) return;
        container.innerHTML = "";

        Object.values(window.BIRTHDAY_COVER_STYLES).forEach((st) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "finale-option" + (st.id === selectedCoverStyle ? " active" : "");
            btn.setAttribute("role", "radio");
            btn.setAttribute("aria-checked", String(st.id === selectedCoverStyle));
            btn.innerHTML = `
                <span class="finale-option-emoji" aria-hidden="true">${st.emoji}</span>
                <span class="finale-option-text">
                    <span class="finale-option-name">${escapeHtml(st.name)}</span>
                    <span class="finale-option-desc">${escapeHtml(st.desc)}</span>
                </span>
            `;
            btn.addEventListener("click", () => {
                selectedCoverStyle = st.id;
                renderCoverStyleSelector();
                saveBirthdayDraft();
                updateLivePreview();
            });
            container.appendChild(btn);
        });
    }

    function updateCoverBgUploadUI() {
        const preview = document.getElementById("coverBgPreview");
        const label = document.getElementById("coverBgUploadBtnLabel");
        const status = document.getElementById("coverBgUploadStatus");
        const clearBtn = document.getElementById("btnClearCoverBg");
        const hasBg = Boolean(uploadedCoverBgDataUrl);

        if (preview) {
            if (hasBg) {
                preview.src = uploadedCoverBgDataUrl;
                preview.classList.remove("hidden");
            } else {
                preview.classList.add("hidden");
            }
        }
        if (label) label.textContent = hasBg ? "Đổi ảnh nền bìa" : "Tải ảnh nền bìa từ thiết bị";
        if (status) {
            if (hasBg) {
                status.innerHTML = '<i class="fas fa-check-circle"></i> Đã chọn ảnh nền bìa';
                status.classList.remove("hidden");
            } else {
                status.classList.add("hidden");
            }
        }
        if (clearBtn) clearBtn.classList.toggle("hidden", !hasBg);
    }

    // ===== FIREWORK SKY THEME & WORDS CONTROLS =====
    function renderFwSkyThemeSelector() {
        const container = document.getElementById("fwSkyThemeSelector");
        if (!container || !window.FIREWORK_SKY_THEMES) return;
        container.innerHTML = "";

        Object.values(window.FIREWORK_SKY_THEMES).forEach((sky) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "theme-option" + (sky.id === fwConfig.skyTheme ? " active" : "");
            btn.setAttribute("role", "radio");
            btn.setAttribute("aria-checked", String(sky.id === fwConfig.skyTheme));
            btn.innerHTML = `
                <span class="theme-swatch" style="background: ${sky.swatch};">
                    <i class="fas fa-check"></i>
                </span>
                <span>${escapeHtml(sky.name)}</span>
            `;
            btn.addEventListener("click", () => {
                fwConfig.skyTheme = sky.id;
                saveFwConfig();
                renderFwSkyThemeSelector();
                updateFireworkLivePreview();
            });
            container.appendChild(btn);
        });
    }

    function renderFwSkyWords() {
        const container = document.getElementById("fwSkyWordsTags");
        const countPill = document.getElementById("fwWordCountPill");
        if (!container) return;

        countPill.textContent = String(fwConfig.skyWords.length);
        container.innerHTML = "";

        if (fwConfig.skyWords.length === 0) {
            const hint = document.createElement("span");
            hint.style.fontSize = "0.82rem";
            hint.style.color = "var(--text-muted)";
            hint.textContent = "Chưa có pháo hoa chữ — thêm từ ngắn ở trên để chữ nổ phát sáng trên bầu trời!";
            container.appendChild(hint);
            updateFireworkLivePreview();
            return;
        }

        fwConfig.skyWords.forEach((word, idx) => {
            const tag = document.createElement("span");
            tag.className = "sky-word-tag";
            const label = document.createElement("span");
            label.textContent = word;
            const rm = document.createElement("button");
            rm.type = "button";
            rm.title = "Xóa từ này";
            rm.innerHTML = `<i class="fas fa-xmark"></i>`;
            rm.addEventListener("click", () => {
                fwConfig.skyWords.splice(idx, 1);
                saveFwConfig();
                renderFwSkyWords();
            });
            tag.append(label, rm);
            container.appendChild(tag);
        });

        updateFireworkLivePreview();
    }

    function addFwSkyWord(rawWord) {
        const clean = String(rawWord || "").trim().toUpperCase();
        if (!clean) return;
        if (fwConfig.skyWords.length >= 10) {
            showToast("Tối đa 10 pháo hoa chữ để giữ hiệu ứng mượt mà!", "warning");
            return;
        }
        if (fwConfig.skyWords.includes(clean)) {
            showToast(`Từ "${clean}" đã có sẵn!`, "info", 1800);
            return;
        }
        fwConfig.skyWords.push(clean);
        saveFwConfig();
        renderFwSkyWords();
    }

    function syncFwConfigInputs() {
        document.getElementById("fwDefaultShell").value = fwConfig.defaultShell || "Random";
        document.getElementById("fwCountdownMode").value = fwConfig.countdownMode || "none";
        document.getElementById("fwCountdownTarget").value = fwConfig.countdownTarget || "";
        document.getElementById("fwOpeningSalvo").checked = fwConfig.openingSalvo !== false;
        document.getElementById("fwMusicUrl").value = fwConfig.musicUrl || "";
        document.getElementById("fwMusicStart").value =
            fwConfig.musicStartSeconds > 0 ? String(fwConfig.musicStartSeconds) : "";
        document
            .getElementById("fwCountdownDateGroup")
            .classList.toggle("hidden", fwConfig.countdownMode !== "target");
        updateFwMusicUI();
    }

    function updateFireworkLivePreview() {
        const stage = document.getElementById("fwLivePreviewStage");
        if (!stage) return;

        const sky = window.getFireworkSkyTheme(fwConfig.skyTheme);
        stage.style.background = sky.gradient;

        document.getElementById("fwPvAurora").classList.toggle("hidden", sky.id !== "aurora");
        document.getElementById("fwPvCityline").classList.toggle("hidden", sky.id !== "cityline");

        document.getElementById("fwPvSkyBadge").textContent = `${sky.icon} ${sky.name}`;
        document.getElementById("fwPvShellBadge").textContent = `🎇 ${fwConfig.defaultShell || "Random"}`;

        const wordChip = document.getElementById("fwPvWordChip");
        if (fwConfig.skyWords.length > 0) {
            const w = fwConfig.skyWords[previewWishIdx % fwConfig.skyWords.length];
            wordChip.textContent = `✨ ${w} ✨`;
            wordChip.classList.remove("hidden");
        } else {
            wordChip.classList.add("hidden");
        }

        const validWishes = fireworkWishes.map((w) => w.trim()).filter(Boolean);
        const wishEl = document.getElementById("fwPvWishText");
        wishEl.textContent =
            validWishes.length > 0
                ? validWishes[previewWishIdx % validWishes.length]
                : `Chúc mừng năm mới ${new Date().getFullYear()}! 🎆`;

        const cdBox = document.getElementById("fwPvCountdown");
        const cdText = document.getElementById("fwPvCountdownText");
        if (fwConfig.countdownMode === "demo10") {
            cdBox.classList.remove("hidden");
            cdText.textContent = "Đếm ngược 10s mở màn";
        } else if (fwConfig.countdownMode === "target") {
            cdBox.classList.remove("hidden");
            cdText.textContent = fwConfig.countdownTarget
                ? `Đếm ngược: ${fwConfig.countdownTarget.replace("T", " ")}`
                : "Chưa chọn giờ đếm ngược";
        } else {
            cdBox.classList.add("hidden");
        }

        const titleVal = document.getElementById("fireworkTitle").value.trim();
        document.getElementById("fwPvTitleLabel").textContent = titleVal || "🎆 Pháo Hoa 3D";

        const imgCount = fireworkImages.filter((u) => u && u.trim()).length;
        const vidCount = fireworkVideos.filter((v) => isSupportedVideoUrl(v)).length;
        const portraitCount = Array.isArray(fwConfig.portraitFireworks) ? fwConfig.portraitFireworks.length : 0;
        const portraitTag = portraitCount > 0 ? ` • ✨ ${portraitCount} chân dung` : "";
        const fwMusicTag = fwConfig.musicUrl
            ? window.parseYouTubeUrl?.(fwConfig.musicUrl)
                ? " • 🎵 YouTube"
                : " • 🎵 MP3"
            : "";
        document.getElementById("fwPvMediaCounts").textContent = `${validWishes.length} lời chúc • ${imgCount} ảnh • ${vidCount} video${portraitTag}${fwMusicTag}`;
    }

    // ===== PORTRAIT PIXEL-DOT FIREWORK EXTRACTOR & ENCODER =====
    const PORTRAIT_GRID = 96;
    let pendingPortraitImg = null;
    let pendingPortraitEncoded = null;

    function isInsidePortraitMask(nx, ny, shape) {
        // nx, ny normalized in [-1, 1]
        if (shape === "oval") {
            return (nx * nx) / (0.88 * 0.88) + (ny * ny) / (0.94 * 0.94) <= 1;
        }
        if (shape === "heart") {
            const hx = nx * 1.18;
            const hy = -ny * 1.18 - 0.14;
            const a = hx * hx + hy * hy - 1;
            return a * a * a - hx * hx * hy * hy * hy <= 0;
        }
        return true;
    }

    function extractPortraitDotsFromImage(img, options) {
        const grid = PORTRAIT_GRID;
        const off = document.createElement("canvas");
        off.width = grid;
        off.height = grid;
        const ctx = off.getContext("2d", { willReadFrequently: true });

        // Cover-fit crop slightly biased upward on tall portraits so head/face is centered cleanly
        const srcAspect = img.width / Math.max(1, img.height);
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (srcAspect > 1) {
            sw = img.height;
            sx = (img.width - sw) * 0.5;
        } else {
            sh = img.width;
            sy = Math.max(0, (img.height - sh) * 0.22);
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, grid, grid);

        const imgData = ctx.getImageData(0, 0, grid, grid).data;
        const lum = new Float32Array(grid * grid);
        const lumList = [];

        for (let i = 0; i < grid * grid; i++) {
            const o = i * 4;
            const l = (0.299 * imgData[o] + 0.587 * imgData[o + 1] + 0.114 * imgData[o + 2]) / 255;
            lum[i] = l;
            lumList.push(l);
        }

        // Gentle auto-contrast bounds (5th..96th percentile)
        lumList.sort((a, b) => a - b);
        const lowP = lumList[Math.floor(lumList.length * 0.05)] || 0;
        const highP = Math.max(lowP + 0.18, lumList[Math.floor(lumList.length * 0.96)] || 1);

        // Estimate corner background color for smart background suppression
        const cornerCoords = [
            [2, 2], [grid - 3, 2], [2, grid - 3], [grid - 3, grid - 3],
            [Math.floor(grid * 0.5), 2], [2, Math.floor(grid * 0.45)], [grid - 3, Math.floor(grid * 0.45)]
        ];
        let bgR = 0, bgG = 0, bgB = 0;
        cornerCoords.forEach(([cx, cy]) => {
            const o = (cy * grid + cx) * 4;
            bgR += imgData[o];
            bgG += imgData[o + 1];
            bgB += imgData[o + 2];
        });
        bgR /= cornerCoords.length;
        bgG /= cornerCoords.length;
        bgB /= cornerCoords.length;

        // Compute Sobel edge magnitude for crisp facial features (eyes, smile, hair, jawline)
        const edge = new Float32Array(grid * grid);
        for (let y = 1; y < grid - 1; y++) {
            for (let x = 1; x < grid - 1; x++) {
                const i = y * grid + x;
                const gx =
                    -lum[i - grid - 1] + lum[i - grid + 1] -
                    2 * lum[i - 1] + 2 * lum[i + 1] -
                    lum[i + grid - 1] + lum[i + grid + 1];
                const gy =
                    -lum[i - grid - 1] - 2 * lum[i - grid] - lum[i - grid + 1] +
                    lum[i + grid - 1] + 2 * lum[i + grid] + lum[i + grid + 1];
                edge[i] = Math.min(1, Math.hypot(gx, gy) * 0.85);
            }
        }

        const mode = options.mode || "color-edge";
        const shape = options.shape || "oval";
        const thresholdNorm = (Number(options.threshold) || 22) / 100;
        const removeBg = options.removeBg !== false;
        const maxDots = options.density === "ultra" ? 2100 : options.density === "medium" ? 900 : 1450;

        const candidates = [];
        for (let y = 1; y < grid - 1; y++) {
            for (let x = 1; x < grid - 1; x++) {
                const nx = (x / (grid - 1)) * 2 - 1;
                const ny = (y / (grid - 1)) * 2 - 1;
                if (!isInsidePortraitMask(nx, ny, shape)) continue;

                const idx = y * grid + x;
                const o = idx * 4;
                const alpha = imgData[o + 3];
                if (alpha < 40) continue;

                let r = imgData[o];
                let g = imgData[o + 1];
                let b = imgData[o + 2];
                const normL = Math.max(0, Math.min(1, (lum[idx] - lowP) / (highP - lowP)));
                const e = edge[idx];

                // Distance from center (protect subject center from aggressive corner-bg removal)
                const distFromCenter = Math.hypot(nx * 0.92, (ny + 0.04) * 0.85);
                if (removeBg) {
                    const bgDist = Math.hypot(r - bgR, g - bgG, b - bgB) / 441.67;
                    const bgCutoff = (0.11 + thresholdNorm * 0.24) * (distFromCenter > 0.58 ? 1.25 : 0.65);
                    if (bgDist < bgCutoff && e < 0.24) continue;
                }

                // Skip very dark featureless shadows if threshold filters them out
                if (mode === "gold-sketch") {
                    const sketchScore = e * 1.45 + Math.max(0, normL - 0.35) * 0.65;
                    if (sketchScore < 0.16 + thresholdNorm * 0.48) continue;
                    // Luminous warm gold / rose / champagne firework palette
                    const warmMix = Math.min(1, 0.35 + normL * 0.65 + e * 0.4);
                    r = Math.min(255, Math.round(225 + 30 * warmMix));
                    g = Math.min(255, Math.round(145 + 95 * warmMix));
                    b = Math.min(255, Math.round(52 + 135 * Math.pow(warmMix, 1.5)));
                    candidates.push({ x, y, r, g, b, priority: sketchScore });
                } else {
                    if (normL < thresholdNorm * 0.55 && e < 0.22) continue;

                    // Boost luminance & saturation gently so skin tones, eyes & hair glow vividly against night sky
                    const lift = mode === "color-edge" ? 24 + e * 46 : 20;
                    const avg = (r + g + b) / 3;
                    const satBoost = 1.18;
                    r = Math.max(0, Math.min(255, Math.round(avg + (r - avg) * satBoost + lift)));
                    g = Math.max(0, Math.min(255, Math.round(avg + (g - avg) * satBoost + lift * 0.94)));
                    b = Math.max(0, Math.min(255, Math.round(avg + (b - avg) * satBoost + lift * 0.88)));

                    // Priority combines crisp facial edges + balanced grid dithering so face features never drop out
                    const checker = ((x + y) % 2 === 0 ? 0.14 : 0) + (x % 2 === 0 && y % 2 === 0 ? 0.12 : 0);
                    const priority =
                        mode === "color-edge"
                            ? e * 1.6 + normL * 0.42 + checker + (1 - Math.min(1, distFromCenter)) * 0.22
                            : normL * 0.45 + e * 0.55 + checker * 1.6 + (1 - Math.min(1, distFromCenter)) * 0.2;

                    candidates.push({ x, y, r, g, b, priority });
                }
            }
        }

        // Keep top-priority dots (eyes/edges + evenly distributed portrait tones) capped to maxDots
        if (candidates.length > maxDots) {
            candidates.sort((a, b) => b.priority - a.priority);
            candidates.length = maxDots;
        }

        // Pack into super-compact 7-char-per-dot hex string (x[2] y[2] r4[1] g4[1] b4[1])
        let packed = "";
        for (let i = 0; i < candidates.length; i++) {
            const p = candidates[i];
            const xh = p.x.toString(16).padStart(2, "0");
            const yh = p.y.toString(16).padStart(2, "0");
            const rh = Math.min(15, Math.round(p.r / 17)).toString(16);
            const gh = Math.min(15, Math.round(p.g / 17)).toString(16);
            const bh = Math.min(15, Math.round(p.b / 17)).toString(16);
            packed += xh + yh + rh + gh + bh;
        }

        return {
            grid,
            count: candidates.length,
            d: packed
        };
    }

    function drawPackedPortraitToCanvas(canvas, packedStr, grid = PORTRAIT_GRID) {
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Deep starry night preview backdrop
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 6, w * 0.5, h * 0.5, w * 0.6);
        bg.addColorStop(0, "#141a38");
        bg.addColorStop(1, "#050712");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        if (!packedStr) return;
        const pad = w * 0.08;
        const drawSize = w - pad * 2;
        const dotR = Math.max(0.85, w / 145);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i + 7 <= packedStr.length; i += 7) {
            const gx = parseInt(packedStr.slice(i, i + 2), 16);
            const gy = parseInt(packedStr.slice(i + 2, i + 4), 16);
            const r = parseInt(packedStr[i + 4], 16) * 17;
            const g = parseInt(packedStr[i + 5], 16) * 17;
            const b = parseInt(packedStr[i + 6], 16) * 17;

            const px = pad + (gx / (grid - 1)) * drawSize;
            const py = pad + (gy / (grid - 1)) * drawSize;

            ctx.fillStyle = `rgba(${r},${g},${b},0.92)`;
            ctx.beginPath();
            ctx.arc(px, py, dotR, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function refreshPortraitWorkbenchPreview() {
        if (!pendingPortraitImg) return;
        const mode = document.getElementById("fwPortraitMode").value;
        const shape = document.getElementById("fwPortraitShape").value;
        const density = document.getElementById("fwPortraitDensity").value;
        const threshold = document.getElementById("fwPortraitThreshold").value;
        const removeBg = document.getElementById("fwPortraitRemoveBg").checked;

        document.getElementById("fwPortraitThreshVal").textContent = String(threshold);

        const extracted = extractPortraitDotsFromImage(pendingPortraitImg, {
            mode,
            shape,
            density,
            threshold,
            removeBg
        });
        pendingPortraitEncoded = extracted;

        const canvas = document.getElementById("fwPortraitPreviewCanvas");
        drawPackedPortraitToCanvas(canvas, extracted.d, extracted.grid);

        const kb = (extracted.d.length / 1024).toFixed(1);
        document.getElementById("fwPortraitDotStat").textContent = `${extracted.count.toLocaleString("vi-VN")} điểm sáng • ~${kb} KB`;
    }

    function renderFwPortraitsList() {
        const list = document.getElementById("fwPortraitsList");
        const countPill = document.getElementById("fwPortraitCountPill");
        if (!list) return;

        const items = Array.isArray(fwConfig.portraitFireworks) ? fwConfig.portraitFireworks : [];
        if (countPill) countPill.textContent = String(items.length);
        list.innerHTML = "";

        if (items.length === 0) {
            const hint = document.createElement("div");
            hint.style.gridColumn = "1 / -1";
            hint.style.fontSize = "0.8rem";
            hint.style.color = "var(--text-muted)";
            hint.textContent = "Chưa có pháo hoa chân dung nào — bấm \"Tải ảnh tách điểm\" để tạo pháo hoa chân dung người ấy bay nổ trên bầu trời!";
            list.appendChild(hint);
            updateFireworkLivePreview();
            return;
        }

        items.forEach((item, idx) => {
            const card = document.createElement("div");
            card.className = "portrait-saved-card";

            const thumb = document.createElement("canvas");
            thumb.className = "portrait-saved-thumb";
            thumb.width = 64;
            thumb.height = 64;
            drawPackedPortraitToCanvas(thumb, item.d, item.grid || PORTRAIT_GRID);

            const meta = document.createElement("div");
            meta.className = "portrait-saved-meta";
            const dotCount = Math.floor((item.d || "").length / 7);
            meta.innerHTML = `
                <div class="portrait-saved-name">${escapeHtml(item.name || `Chân dung #${idx + 1}`)}</div>
                <div class="portrait-saved-info">✨ ${dotCount.toLocaleString("vi-VN")} điểm ảnh</div>
            `;

            const delBtn = createIconBtn("fa-trash", "Xóa pháo chân dung này", false, () => {
                fwConfig.portraitFireworks.splice(idx, 1);
                saveFwConfig();
                renderFwPortraitsList();
                showToast("Đã xóa pháo hoa chân dung", "info");
            }, true);

            card.append(thumb, meta, delBtn);
            list.appendChild(card);
        });

        updateFireworkLivePreview();
    }

    function initPortraitFireworkStudio() {
        const fileInput = document.getElementById("fwPortraitFileInput");
        const wb = document.getElementById("fwPortraitWorkbench");
        if (!fileInput || !wb) return;

        fileInput.addEventListener("change", (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (!file.type.startsWith("image/")) {
                showToast("Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP)!", "warning");
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    pendingPortraitImg = img;
                    const baseName = file.name.replace(/\.[^.]+$/, "").slice(0, 24);
                    document.getElementById("fwPortraitName").value = baseName || `Chân dung #${fwConfig.portraitFireworks.length + 1}`;
                    wb.classList.remove("hidden");
                    refreshPortraitWorkbenchPreview();
                };
                img.onerror = () => showToast("Không đọc được tệp ảnh này!", "error");
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
            fileInput.value = "";
        });

        ["fwPortraitMode", "fwPortraitShape", "fwPortraitDensity", "fwPortraitThreshold", "fwPortraitRemoveBg"].forEach((id) => {
            document.getElementById(id)?.addEventListener("input", refreshPortraitWorkbenchPreview);
            document.getElementById(id)?.addEventListener("change", refreshPortraitWorkbenchPreview);
        });

        document.getElementById("btnCancelPortraitWb")?.addEventListener("click", () => {
            pendingPortraitImg = null;
            pendingPortraitEncoded = null;
            wb.classList.add("hidden");
        });

        document.getElementById("btnConfirmAddPortrait")?.addEventListener("click", () => {
            if (!pendingPortraitEncoded || pendingPortraitEncoded.count < 25) {
                showToast("Số điểm ảnh quá ít — hãy giảm thanh Lọc nền hoặc chọn ảnh rõ nét hơn!", "warning");
                return;
            }
            if (fwConfig.portraitFireworks.length >= 6) {
                showToast("Tối đa 6 chân dung điểm ảnh để tải nhanh & mượt nhất!", "warning");
                return;
            }
            const name = document.getElementById("fwPortraitName").value.trim() || `Chân dung #${fwConfig.portraitFireworks.length + 1}`;
            fwConfig.portraitFireworks.push({
                name,
                grid: pendingPortraitEncoded.grid,
                d: pendingPortraitEncoded.d
            });
            saveFwConfig();
            pendingPortraitImg = null;
            pendingPortraitEncoded = null;
            wb.classList.add("hidden");
            renderFwPortraitsList();
            showToast(`Đã thêm pháo hoa chân dung "${name}" ✨`, "success");
        });
    }

    // ===== UNIFIED STUDIO MUSIC PREVIEW & YOUTUBE DETECTION =====
    let studioPreviewPlayer = null;
    let studioPreviewOwner = null; // 'birthday' | 'firework' | null

    function ensureStudioPlayer() {
        if (studioPreviewPlayer) return studioPreviewPlayer;
        studioPreviewPlayer = new window.CelebrationAudioPlayer({
            audioElement: document.getElementById("studioAudioPreview"),
            volume: 55,
            loop: false,
            onStateChange: ({ playing }) => {
                updateMusicPreviewBtn(playing && studioPreviewOwner === "birthday");
                updateFwMusicPreviewBtn(playing && studioPreviewOwner === "firework");
                if (!playing && studioPreviewOwner) {
                    // Only clear owner when genuinely paused/ended
                }
            },
            onError: (err) => {
                updateMusicPreviewBtn(false);
                updateFwMusicPreviewBtn(false);
                studioPreviewOwner = null;
                showToast(err.message || "Không thể phát nhạc từ link này!", "error", 4800);
            }
        });
        return studioPreviewPlayer;
    }

    function stopStudioMusicPreview() {
        if (studioPreviewPlayer) {
            studioPreviewPlayer.pause();
        }
        studioPreviewOwner = null;
        updateMusicPreviewBtn(false);
        updateFwMusicPreviewBtn(false);
    }

    function getMusicConfig() {
        if (musicMode === "none") {
            return { enabled: false, data: null, name: "Tắt nhạc", startSeconds: 0 };
        }
        if (musicMode === "custom") {
            const url = document.getElementById("customMusicUrl").value.trim();
            const customName = document.getElementById("customMusicName").value.trim();
            const rawStart = parseInt(document.getElementById("customMusicStart").value, 10);
            const yt = window.parseYouTubeUrl?.(url);
            const startSeconds =
                !isNaN(rawStart) && rawStart > 0 ? rawStart : yt ? yt.startSeconds : 0;
            return {
                enabled: true,
                type: yt ? "youtube" : "audio",
                data: url || null,
                name: customName || (yt ? "Nhạc YouTube ♪" : "Nhạc tùy chỉnh ♪"),
                startSeconds
            };
        }
        return { enabled: true, type: "audio", data: null, name: "Happy Birthday ♪", startSeconds: 0 };
    }

    function updateMusicUI() {
        document.querySelectorAll("#musicModePills .pill-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.musicMode === musicMode);
        });

        const customBox = document.getElementById("customMusicFields");
        const previewBar = document.getElementById("musicPreviewBar");
        const previewLabel = document.getElementById("musicPreviewLabel");
        const ytCard = document.getElementById("bdayYtPreviewCard");
        const ytThumb = document.getElementById("bdayYtThumb");
        const ytInfo = document.getElementById("bdayYtInfo");

        customBox.classList.toggle("hidden", musicMode !== "custom");
        previewBar.classList.toggle("hidden", musicMode === "none");

        if (musicMode === "none") {
            if (studioPreviewOwner === "birthday") stopStudioMusicPreview();
            ytCard?.classList.add("hidden");
        } else if (musicMode === "default") {
            ytCard?.classList.add("hidden");
            previewLabel.textContent = "Happy Birthday ♪ (Nhạc có sẵn)";
        } else {
            const name = document.getElementById("customMusicName").value.trim();
            const url = document.getElementById("customMusicUrl").value.trim();
            const startVal = parseInt(document.getElementById("customMusicStart").value, 10) || 0;
            const yt = window.parseYouTubeUrl?.(url);

            if (yt && ytCard && ytThumb && ytInfo) {
                ytThumb.src = yt.thumbnail;
                const effStart = startVal > 0 ? startVal : yt.startSeconds;
                ytInfo.textContent = `ID: ${yt.videoId}${effStart > 0 ? ` • Bắt đầu từ ${window.formatAudioSeconds(effStart)}` : ""
                    } • Nhấn Nghe thử để kiểm tra phát nhúng`;
                ytCard.classList.remove("hidden");
                previewLabel.textContent = name || `YouTube (${yt.videoId}) ♪`;
            } else {
                ytCard?.classList.add("hidden");
                previewLabel.textContent = name || (url ? url : "Chưa dán link YouTube hoặc .mp3");
            }
        }
        updateLivePreview();
    }

    function updateFwMusicUI() {
        const url = (fwConfig.musicUrl || "").trim();
        const ytCard = document.getElementById("fwYtPreviewCard");
        const ytThumb = document.getElementById("fwYtThumb");
        const ytInfo = document.getElementById("fwYtInfo");
        const extraRow = document.getElementById("fwMusicExtraRow");

        extraRow?.classList.toggle("hidden", !url);
        if (!url && studioPreviewOwner === "firework") {
            stopStudioMusicPreview();
        }

        const yt = window.parseYouTubeUrl?.(url);
        if (yt && ytCard && ytThumb && ytInfo) {
            ytThumb.src = yt.thumbnail;
            const effStart = fwConfig.musicStartSeconds > 0 ? fwConfig.musicStartSeconds : yt.startSeconds;
            ytInfo.textContent = `ID: ${yt.videoId}${effStart > 0 ? ` • Bắt đầu từ ${window.formatAudioSeconds(effStart)}` : ""
                } • Phát nền cùng tiếng pháo hoa`;
            ytCard.classList.remove("hidden");
        } else {
            ytCard?.classList.add("hidden");
        }
        updateFireworkLivePreview();
    }

    function updateMusicPreviewBtn(isPlaying) {
        const btn = document.getElementById("btnPreviewMusic");
        if (!btn) return;
        btn.innerHTML = isPlaying
            ? `<i class="fas fa-pause"></i><span>Dừng nghe</span>`
            : `<i class="fas fa-play"></i><span>Nghe thử nhạc</span>`;
    }

    function updateFwMusicPreviewBtn(isPlaying) {
        const btn = document.getElementById("btnPreviewFwMusic");
        if (!btn) return;
        btn.innerHTML = isPlaying
            ? `<i class="fas fa-pause"></i><span>Dừng nghe</span>`
            : `<i class="fas fa-play"></i><span>Nghe thử nhạc</span>`;
    }

    function initMusicControls() {
        document.querySelectorAll("#musicModePills .pill-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                musicMode = btn.dataset.musicMode;
                if (studioPreviewOwner === "birthday") stopStudioMusicPreview();
                updateMusicUI();
                saveBirthdayDraft();
            });
        });

        // Auto-extract ?t= timestamp when pasting YouTube URL in Birthday music
        document.getElementById("customMusicUrl").addEventListener("input", () => {
            const url = document.getElementById("customMusicUrl").value.trim();
            const yt = window.parseYouTubeUrl?.(url);
            const startInput = document.getElementById("customMusicStart");
            if (yt && yt.startSeconds > 0 && !startInput.value) {
                startInput.value = String(yt.startSeconds);
            }
        });

        // Preview Birthday music (default MP3, custom MP3, or YouTube!)
        document.getElementById("btnPreviewMusic").addEventListener("click", () => {
            const player = ensureStudioPlayer();
            if (studioPreviewOwner === "birthday" && (player.isPlaying() || player.ytPendingPlay)) {
                stopStudioMusicPreview();
                return;
            }
            const src =
                musicMode === "custom"
                    ? document.getElementById("customMusicUrl").value.trim()
                    : "music/hpbd.mp3";

            if (!src) {
                showToast("Hãy dán link YouTube hoặc file nhạc .mp3 trước khi nghe thử!", "warning");
                return;
            }

            const startSeconds =
                musicMode === "custom" ? parseInt(document.getElementById("customMusicStart").value, 10) || 0 : 0;

            stopStudioMusicPreview();
            studioPreviewOwner = "birthday";
            const info = player.setSource(src, { startSeconds });
            if (info.mode === "youtube") {
                updateMusicPreviewBtn(true);
                showToast("Đang tải nhạc từ YouTube...", "info", 1800);
            }
            player.play().catch(() => {
                stopStudioMusicPreview();
                showToast("Không thể phát link nhạc này. Kiểm tra lại đường dẫn!", "error");
            });
        });

        // Preview Firework music (YouTube or MP3!)
        document.getElementById("btnPreviewFwMusic")?.addEventListener("click", () => {
            const player = ensureStudioPlayer();
            if (studioPreviewOwner === "firework" && (player.isPlaying() || player.ytPendingPlay)) {
                stopStudioMusicPreview();
                return;
            }
            const src = (fwConfig.musicUrl || "").trim();
            if (!src) {
                showToast("Hãy dán link YouTube hoặc file .mp3 trước khi nghe thử!", "warning");
                return;
            }

            stopStudioMusicPreview();
            studioPreviewOwner = "firework";
            const info = player.setSource(src, { startSeconds: fwConfig.musicStartSeconds || 0 });
            if (info.mode === "youtube") {
                updateFwMusicPreviewBtn(true);
                showToast("Đang tải nhạc pháo hoa từ YouTube...", "info", 1800);
            }
            player.play().catch(() => {
                stopStudioMusicPreview();
                showToast("Không thể phát link nhạc pháo hoa này!", "error");
            });
        });
    }

    // ===== BIRTHDAY AVATAR & DRAFT PERSISTENCE =====
    function getActiveAvatarUrl() {
        if (uploadedAvatarDataUrl) return uploadedAvatarDataUrl;
        const urlEl = document.getElementById("avatarUrl");
        return convertToDirectImageUrl(urlEl ? urlEl.value.trim() : "");
    }

    function updateAvatarUploadUI() {
        const urlEl = document.getElementById("avatarUrl");
        const labelEl = document.getElementById("avatarUploadBtnLabel");
        const statusEl = document.getElementById("avatarUploadStatus");
        const clearBtn = document.getElementById("btnClearAvatar");
        const hasUrl = Boolean(urlEl && urlEl.value.trim());
        const hasAny = Boolean(uploadedAvatarDataUrl || hasUrl);

        if (labelEl) {
            labelEl.textContent = hasAny ? "Đổi ảnh từ thiết bị" : "Tải ảnh từ thiết bị";
        }
        if (statusEl) {
            if (uploadedAvatarDataUrl) {
                statusEl.innerHTML = `<i class="fas fa-check-circle"></i> Đã tải ảnh từ thiết bị`;
                statusEl.classList.remove("hidden");
            } else if (hasUrl) {
                statusEl.innerHTML = `<i class="fas fa-link"></i> Đang dùng link dự phòng`;
                statusEl.classList.remove("hidden");
            } else {
                statusEl.classList.add("hidden");
            }
        }
        if (clearBtn) {
            clearBtn.classList.toggle("hidden", !hasAny);
        }
    }

    function setActiveAvatarUrl(rawVal) {
        const val = typeof rawVal === "string" ? rawVal.trim() : "";
        const urlEl = document.getElementById("avatarUrl");
        if (val.startsWith("data:image")) {
            uploadedAvatarDataUrl = val;
            if (urlEl) urlEl.value = "";
        } else {
            uploadedAvatarDataUrl = "";
            if (urlEl) urlEl.value = val;
        }
        updateAvatarUploadUI();
    }

    function saveBirthdayDraft() {
        const draft = {
            name: document.getElementById("name").value,
            age: document.getElementById("age").value,
            date: document.getElementById("date").value,
            title: document.getElementById("title").value,
            avatarUrl: getActiveAvatarUrl(),
            secretLetter: document.getElementById("secretLetter").value,
            fireworkLink: document.getElementById("fireworkLink").value,
            theme: selectedTheme,
            finaleEffect: selectedFinaleEffect,
            coverStyle: selectedCoverStyle,
            coverBgImage: uploadedCoverBgDataUrl || "",
            coverBadge: document.getElementById("coverBadge")?.value || "",
            coverKicker: document.getElementById("coverKicker")?.value || "",
            coverSubtitle: document.getElementById("coverSubtitle")?.value || "",
            coverButtonText: document.getElementById("coverButtonText")?.value || "",
            musicMode,
            customMusicUrl: document.getElementById("customMusicUrl").value,
            customMusicName: document.getElementById("customMusicName").value,
            customMusicStart: document.getElementById("customMusicStart").value
        };
        try {
            localStorage.setItem(KEYS.bdayDraft, JSON.stringify(draft));
            localStorage.setItem(KEYS.bdayWishes, JSON.stringify(wishes));
        } catch (_) {
            showToast("Bộ nhớ nháp trình duyệt đã đầy — hãy bấm Tạo Link để lưu lên Firebase!", "warning", 3500);
        }
    }

    function loadBirthdayDraft() {
        const draft = safeParseJSON(localStorage.getItem(KEYS.bdayDraft), null);
        if (!draft) {
            document.getElementById("title").value = "Chúc mừng sinh nhật";
            setActiveAvatarUrl("");
            return;
        }
        document.getElementById("name").value = draft.name || "";
        document.getElementById("age").value = draft.age || "";
        document.getElementById("date").value = draft.date || "";
        document.getElementById("title").value = draft.title || "Chúc mừng sinh nhật";
        setActiveAvatarUrl(draft.avatarUrl || "");
        document.getElementById("secretLetter").value = draft.secretLetter || "";
        document.getElementById("fireworkLink").value = draft.fireworkLink || "";
        selectedTheme = draft.theme && window.CELEBRATION_THEMES[draft.theme] ? draft.theme : "rose";
        selectedFinaleEffect =
            draft.finaleEffect && window.BIRTHDAY_FINALE_EFFECTS?.[draft.finaleEffect]
                ? draft.finaleEffect
                : "heart";
        selectedCoverStyle =
            draft.coverStyle && window.BIRTHDAY_COVER_STYLES?.[draft.coverStyle]
                ? draft.coverStyle
                : "luxury";
        uploadedCoverBgDataUrl = draft.coverBgImage || "";
        if (document.getElementById("coverBadge")) document.getElementById("coverBadge").value = draft.coverBadge || "";
        if (document.getElementById("coverKicker")) document.getElementById("coverKicker").value = draft.coverKicker || "";
        if (document.getElementById("coverSubtitle")) document.getElementById("coverSubtitle").value = draft.coverSubtitle || "";
        if (document.getElementById("coverButtonText")) document.getElementById("coverButtonText").value = draft.coverButtonText || "";
        updateCoverBgUploadUI();
        musicMode = draft.musicMode || "default";
        document.getElementById("customMusicUrl").value = draft.customMusicUrl || "";
        document.getElementById("customMusicName").value = draft.customMusicName || "";
        document.getElementById("customMusicStart").value = draft.customMusicStart || "";
    }

    // ===== LIVE PREVIEW (BIRTHDAY) =====
    function updateLivePreview() {
        const theme = window.getCelebrationTheme(selectedTheme);
        const stage = document.getElementById("livePreviewStage");
        if (!stage) return;

        stage.style.background = theme.bgGradient;
        stage.style.backgroundSize = "260% 260%";
        stage.style.setProperty("--pv-accent", theme.accent);
        stage.style.setProperty("--pv-glow", theme.glow);

        const nameVal = document.getElementById("name").value.trim() || "Người đặc biệt";
        const ageVal = document.getElementById("age").value.trim() || "22";
        const dateVal = document.getElementById("date").value.trim() || "01.01.00";
        const avatarVal = getActiveAvatarUrl();
        updateAvatarUploadUI();
        const letterVal = document.getElementById("secretLetter").value.trim();
        const fwLinkVal = document.getElementById("fireworkLink").value.trim();

        document.getElementById("previewName").textContent = nameVal.toUpperCase();
        document.getElementById("previewAge").textContent = `HAPPY ${ageVal}+`;
        document.getElementById("previewDate").textContent = dateVal;

        const inputAvatarThumb = document.getElementById("avatarPreview");
        const previewAvatarImg = document.getElementById("previewAvatarImg");
        const previewMonogram = document.getElementById("previewMonogram");

        if (avatarVal) {
            inputAvatarThumb.src = avatarVal;
            inputAvatarThumb.classList.remove("hidden");
            inputAvatarThumb.onerror = () => {
                inputAvatarThumb.src = FALLBACK_IMG_SVG;
            };

            previewAvatarImg.src = avatarVal;
            previewAvatarImg.classList.remove("hidden");
            previewMonogram.classList.add("hidden");
            previewAvatarImg.onerror = () => {
                previewAvatarImg.classList.add("hidden");
                previewMonogram.classList.remove("hidden");
            };
        } else {
            inputAvatarThumb.classList.add("hidden");
            previewAvatarImg.classList.add("hidden");
            previewMonogram.classList.remove("hidden");
            previewMonogram.textContent = "🎂";
        }

        const music = getMusicConfig();
        const musicBadge = document.getElementById("previewMusicBadge");
        musicBadge.innerHTML = music.enabled
            ? `<i class="fas fa-music"></i> ${escapeHtml(music.name)}`
            : `<i class="fas fa-volume-xmark"></i> Tắt nhạc`;

        const finaleEff = window.getBirthdayFinaleEffect?.(selectedFinaleEffect);
        const finaleEmojiEl = document.getElementById("previewFinaleEmoji");
        const finaleTagEl = document.getElementById("previewFinaleTag");
        if (finaleEff) {
            if (finaleEmojiEl) finaleEmojiEl.textContent = finaleEff.emoji;
            if (finaleTagEl) finaleTagEl.textContent = `Kết thúc: ${finaleEff.emoji} ${finaleEff.name}`;
        }

        const letterEl = document.getElementById("previewLetterStatus");
        letterEl.innerHTML = letterVal
            ? `<i class="fas fa-envelope-open-text" style="color:${theme.accent}"></i> Có thư bí mật (${letterVal.length} ký tự)`
            : `<i class="fas fa-feather"></i> Chưa có thư bí mật`;

        const fwEl = document.getElementById("previewFireworkStatus");
        fwEl.innerHTML = fwLinkVal
            ? `<i class="fas fa-fire" style="color:#fbbf24"></i> Pháo hoa tùy chỉnh`
            : `<i class="fas fa-fire"></i> Pháo hoa mặc định`;

        document.getElementById("letterCharCount").textContent = `${letterVal.length} / 1200`;

        const validWishes = wishes.map((w) => w.trim()).filter(Boolean);
        const wishTextEl = document.getElementById("previewWishText");
        wishTextEl.textContent =
            validWishes.length > 0
                ? validWishes[previewWishIdx % validWishes.length]
                : "Chúc bạn sinh nhật thật rực rỡ và hạnh phúc!";
    }

    setInterval(() => {
        previewWishIdx++;
        updateLivePreview();
        updateFireworkLivePreview();
    }, 3500);

    // ===== BIRTHDAY WISHES LIST =====
    function renderWishes() {
        const list = document.getElementById("wishesList");
        const countPill = document.getElementById("wishCountPill");
        if (!list) return;

        countPill.textContent = String(wishes.filter((w) => w.trim()).length);
        list.innerHTML = "";

        if (wishes.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-list-state";
            empty.innerHTML = `Chưa có lời chúc nào — mở <strong>"Thư Viện Mẫu (84 câu)"</strong> hoặc nhấn <strong>"Thêm lời chúc mới"</strong>!`;
            list.appendChild(empty);
            updateLivePreview();
            return;
        }

        wishes.forEach((wish, idx) => {
            const row = document.createElement("div");
            row.className = "list-item-row";

            const badge = document.createElement("span");
            badge.className = "item-index-badge";
            badge.textContent = String(idx + 1);

            const input = document.createElement("input");
            input.type = "text";
            input.value = wish;
            input.placeholder = "Nhập lời chúc sinh nhật ý nghĩa...";
            input.maxLength = 140;
            input.addEventListener("input", () => {
                wishes[idx] = input.value;
                countPill.textContent = String(wishes.filter((w) => w.trim()).length);
                saveBirthdayDraft();
                updateLivePreview();
            });
            input.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    addWish();
                }
            });

            const actions = document.createElement("div");
            actions.className = "row-actions";

            const upBtn = createIconBtn("fa-arrow-up", "Đưa lên", idx === 0, () => {
                [wishes[idx - 1], wishes[idx]] = [wishes[idx], wishes[idx - 1]];
                saveBirthdayDraft();
                renderWishes();
            });
            const downBtn = createIconBtn("fa-arrow-down", "Đưa xuống", idx === wishes.length - 1, () => {
                [wishes[idx + 1], wishes[idx]] = [wishes[idx], wishes[idx + 1]];
                saveBirthdayDraft();
                renderWishes();
            });
            const delBtn = createIconBtn("fa-trash", "Xóa", false, () => {
                wishes.splice(idx, 1);
                saveBirthdayDraft();
                renderWishes();
            }, true);

            actions.append(upBtn, downBtn, delBtn);
            row.append(badge, input, actions);
            list.appendChild(row);
        });

        updateLivePreview();
    }

    function createIconBtn(iconClass, title, disabled, onClick, isDanger = false) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "row-icon-btn" + (isDanger ? " danger" : "");
        btn.title = title;
        btn.disabled = disabled;
        btn.innerHTML = `<i class="fas ${iconClass}"></i>`;
        btn.addEventListener("click", onClick);
        return btn;
    }

    function addWish(initialText = "") {
        wishes.push(initialText);
        saveBirthdayDraft();
        renderWishes();
        if (!initialText) {
            const inputs = document.querySelectorAll("#wishesList input");
            if (inputs.length) inputs[inputs.length - 1].focus();
        }
    }

    // ===== BIRTHDAY SUBMIT =====
    function collectBirthdayData(validate = true) {
        const name = document.getElementById("name").value.trim();
        const age = document.getElementById("age").value.trim();
        const date = document.getElementById("date").value.trim();
        const title = document.getElementById("title").value.trim() || "Chúc mừng sinh nhật";
        const avatarUrl = getActiveAvatarUrl();
        const secretLetter = document.getElementById("secretLetter").value.trim();
        const fireworkLink = document.getElementById("fireworkLink").value.trim();
        const filteredWishes = wishes.map((w) => w.trim()).filter(Boolean);

        if (validate) {
            if (!name) {
                showToast("Vui lòng nhập tên người sinh nhật!", "warning");
                document.getElementById("name").focus();
                return null;
            }
            if (!age || Number(age) < 1 || Number(age) > 120) {
                showToast("Vui lòng nhập tuổi hợp lệ (1–120)!", "warning");
                document.getElementById("age").focus();
                return null;
            }
            if (!date) {
                showToast("Vui lòng nhập hoặc chọn ngày sinh!", "warning");
                document.getElementById("date").focus();
                return null;
            }
            if (filteredWishes.length === 0) {
                showToast("Hãy thêm ít nhất 1 lời chúc sinh nhật (hoặc mở Thư Viện Mẫu)!", "warning");
                return null;
            }
        }

        const musicCfg = getMusicConfig();
        if (validate && musicMode === "custom" && !musicCfg.data) {
            showToast("Bạn đã chọn nhạc tùy chỉnh nhưng chưa dán link YouTube hoặc .mp3!", "warning");
            document.getElementById("customMusicUrl").focus();
            return null;
        }

        return {
            name: name || "Người đặc biệt",
            age: age || "22",
            date: date || "01.01.00",
            title,
            wishes: filteredWishes.length ? filteredWishes : ["Chúc mừng sinh nhật thật hạnh phúc! ❤️"],
            theme: selectedTheme,
            finaleEffect: selectedFinaleEffect,
            coverStyle: selectedCoverStyle,
            coverBgImage: uploadedCoverBgDataUrl || null,
            coverBadge: (document.getElementById("coverBadge")?.value || "").trim() || null,
            coverKicker: (document.getElementById("coverKicker")?.value || "").trim() || null,
            coverSubtitle: (document.getElementById("coverSubtitle")?.value || "").trim() || null,
            coverButtonText: (document.getElementById("coverButtonText")?.value || "").trim() || null,
            avatarUrl: avatarUrl || null,
            secretLetter: secretLetter || null,
            fireworkLink: fireworkLink || null,
            music: musicCfg,
            createdAt: Date.now()
        };
    }

    async function handleBirthdaySubmit(e) {
        e.preventDefault();
        const data = collectBirthdayData(true);
        if (!data) return;

        const submitBtn = document.getElementById("btnSubmitBirthday");
        const isUpdating = Boolean(editingLinkIds.birthday);
        const shortId = editingLinkIds.birthday || generateShortId();
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i><span>${isUpdating ? "Đang cập nhật link cũ..." : "Đang lưu lên đám mây..."}</span>`;

        try {
            if (!window.db) {
                throw new Error("Không thể kết nối Firebase Realtime Database");
            }
            const signedUser = window.StudioAuth?.getUser?.();
            if (signedUser) {
                data.ownerUid = signedUser.uid;
                data.ownerEmail = signedUser.email || null;
            }
            await window.db.ref("birthdays/" + shortId).set(data);
            const shareUrl = buildRelativeUrl(`home.html?id=${shortId}`);

            addHistoryEntry({
                id: shortId,
                type: "birthday",
                label: `${data.name} (${data.age} tuổi)`,
                subtitle: `${data.wishes.length} lời chúc • Chủ đề ${window.getCelebrationTheme(data.theme).name}`,
                url: shareUrl,
                createdAt: data.createdAt,
                payload: data
            });

            renderShareResult("result", {
                title: isUpdating ? "Đã cập nhật nội dung vào link cũ!" : "Trang sinh nhật đã sẵn sàng!",
                shortId,
                summary: `Dành tặng ${data.name} (${data.age} tuổi) • ${data.wishes.length} lời chúc`,
                url: shareUrl,
                isFirework: false
            });

            showToast(
                isUpdating
                    ? `Đã cập nhật trực tiếp link sinh nhật (ID: ${shortId})! Link cũ giữ nguyên ✨`
                    : "Đã tạo trang sinh nhật thành công! 🎉",
                "success",
                3800
            );
        } catch (err) {
            console.error("[Birthday] Save failed:", err);
            showToast("Lỗi khi lưu lên Firebase! Kiểm tra kết nối mạng và thử lại.", "error", 4500);
        } finally {
            submitBtn.disabled = false;
            syncEditLinkUI("birthday");
        }
    }

    // ===== SHARE RESULT RENDERER =====
    function renderShareResult(containerId, { title, shortId, summary, url, isFirework }) {
        const box = document.getElementById(containerId);
        if (!box) return;

        const isSignedIn = Boolean(window.StudioAuth?.getUser?.());
        const authNudgeHtml = isSignedIn
            ? ""
            : `
            <div class="share-auth-nudge" data-auth-nudge>
                <div class="share-auth-nudge-text">
                    <strong><i class="fas fa-cloud-arrow-up"></i> Tạo tài khoản để lưu link &amp; sửa nhanh lần sau!</strong>
                    <span>Bạn chưa đăng nhập nên link chỉ lưu tạm trên trình duyệt này. Đăng nhập Google ngay để lưu vĩnh viễn và mở ra chỉnh sửa bất cứ lúc nào trên mọi thiết bị.</span>
                </div>
                <div class="share-auth-nudge-actions">
                    <button type="button" class="auth-google-pill-btn" data-action="nudge-google">
                        <svg class="google-g-icon" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#EA4335" d="M12 5.04c1.64 0 3.1.57 4.26 1.67l3.18-3.18C17.52 1.73 14.99.72 12 .72 7.31.72 3.25 3.41 1.28 7.34l3.7 2.87C5.86 7.56 8.68 5.04 12 5.04z"/>
                            <path fill="#4285F4" d="M23.49 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.44c-.28 1.49-1.12 2.75-2.38 3.6l3.67 2.85c2.15-1.98 3.76-4.9 3.76-8.66z"/>
                            <path fill="#FBBC05" d="M4.98 14.21a7.17 7.17 0 0 1 0-4.42L1.28 6.92a11.98 11.98 0 0 0 0 10.16l3.7-2.87z"/>
                            <path fill="#34A853" d="M12 23.28c3.24 0 5.96-1.07 7.95-2.9l-3.67-2.85c-1.07.72-2.44 1.15-4.28 1.15-3.32 0-6.14-2.52-7.02-5.47l-3.7 2.87C3.25 20.59 7.31 23.28 12 23.28z"/>
                        </svg>
                        <span>Lưu ngay bằng Google</span>
                    </button>
                    <button type="button" class="share-btn" data-action="nudge-signup">
                        <i class="fas fa-user-plus"></i> Tạo tài khoản
                    </button>
                </div>
            </div>`;

        box.classList.remove("hidden");
        box.innerHTML = `
            <div class="share-result-header">
                <h3><i class="fas fa-circle-check"></i> ${escapeHtml(title)}</h3>
                <span class="share-id-chip">ID: ${escapeHtml(shortId)}</span>
            </div>
            <p class="share-summary-text">${escapeHtml(summary)}</p>
            <div class="share-url-box">
                <input type="text" readonly value="${escapeHtml(url)}" aria-label="Đường dẫn chia sẻ">
                <button type="button" class="share-btn share-btn-primary" data-action="copy">
                    <i class="fas fa-copy"></i> Copy Link
                </button>
            </div>
            <div class="share-btn-row">
                <a href="${escapeHtml(url)}" target="_blank" rel="noopener" class="share-btn">
                    <i class="fas fa-external-link-alt"></i> Mở xem ngay
                </a>
                <button type="button" class="share-btn" data-action="qr">
                    <i class="fas fa-qrcode"></i> Mã QR
                </button>
                ${navigator.share
                ? `<button type="button" class="share-btn" data-action="native-share"><i class="fas fa-share-nodes"></i> Chia sẻ</button>`
                : ""
            }
                ${isFirework
                ? `<button type="button" class="share-btn share-btn-accent" data-action="attach-bday"><i class="fas fa-cake-candles"></i> Gắn vào Trang Sinh Nhật</button>`
                : ""
            }
            </div>
            ${authNudgeHtml}
        `;

        box.querySelector('[data-action="nudge-google"]')?.addEventListener("click", () => {
            window.StudioAuth?.signInWithGoogle?.();
        });
        box.querySelector('[data-action="nudge-signup"]')?.addEventListener("click", () => {
            window.StudioAuth?.openAuthModal?.("signup");
        });

        box.querySelector('[data-action="copy"]').addEventListener("click", () => copyText(url));
        box.querySelector('[data-action="qr"]').addEventListener("click", () => {
            const inferredType =
                containerId === "christmas-result"
                    ? "christmas"
                    : isFirework
                        ? "firework"
                        : "birthday";
            openFestiveQrForLink(url, summary, inferredType);
        });

        const nativeBtn = box.querySelector('[data-action="native-share"]');
        if (nativeBtn) {
            nativeBtn.addEventListener("click", () => {
                navigator.share({ title, text: summary, url }).catch(() => { });
            });
        }

        const attachBtn = box.querySelector('[data-action="attach-bday"]');
        if (attachBtn) {
            attachBtn.addEventListener("click", () => attachFireworkToBirthday(url));
        }

        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function attachFireworkToBirthday(url) {
        document.getElementById("fireworkLink").value = url;
        document.getElementById("lastFireworkHint").classList.add("hidden");
        saveBirthdayDraft();
        updateLivePreview();
        switchTab("birthday");
        showToast("Đã gắn link pháo hoa vào trang sinh nhật! 🎇", "success");
        setTimeout(() => {
            document.getElementById("fireworkLink").scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
    }

    // ===== FIREWORK LISTS =====
    function renderFireworkWishes() {
        const list = document.getElementById("fireworkWishesList");
        const countPill = document.getElementById("fwWishCountPill");
        if (!list) return;

        countPill.textContent = String(fireworkWishes.filter((w) => w.trim()).length);
        list.innerHTML = "";

        if (fireworkWishes.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-list-state";
            empty.innerHTML = `Chưa có lời chúc pháo hoa — mở <strong>"Thư Viện Mẫu (56 câu)"</strong> hoặc nhấn <strong>"Thêm lời chúc"</strong>!`;
            list.appendChild(empty);
            updateFireworkLivePreview();
            return;
        }

        fireworkWishes.forEach((wish, idx) => {
            const row = document.createElement("div");
            row.className = "list-item-row";

            const badge = document.createElement("span");
            badge.className = "item-index-badge";
            badge.textContent = String(idx + 1);

            const input = document.createElement("input");
            input.type = "text";
            input.value = wish;
            input.placeholder = "Nhập câu chúc bay trên bầu trời...";
            input.maxLength = 120;
            input.addEventListener("input", () => {
                fireworkWishes[idx] = input.value;
                countPill.textContent = String(fireworkWishes.filter((w) => w.trim()).length);
                localStorage.setItem(KEYS.fwWishes, JSON.stringify(fireworkWishes));
                updateFireworkLivePreview();
            });
            input.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    addFireworkWish();
                }
            });

            const delBtn = createIconBtn("fa-trash", "Xóa", false, () => {
                fireworkWishes.splice(idx, 1);
                localStorage.setItem(KEYS.fwWishes, JSON.stringify(fireworkWishes));
                renderFireworkWishes();
            }, true);

            row.append(badge, input, delBtn);
            list.appendChild(row);
        });

        updateFireworkLivePreview();
    }

    function addFireworkWish(initialText = "") {
        fireworkWishes.push(initialText);
        localStorage.setItem(KEYS.fwWishes, JSON.stringify(fireworkWishes));
        renderFireworkWishes();
        if (!initialText) {
            const inputs = document.querySelectorAll("#fireworkWishesList input");
            if (inputs.length) inputs[inputs.length - 1].focus();
        }
    }

    function saveFwImagesDraft() {
        try {
            localStorage.setItem(KEYS.fwImages, JSON.stringify(fireworkImages));
        } catch (_) {
            showToast("Bộ nhớ nháp trình duyệt đã đầy — hãy bấm Lưu & Tạo Link để lưu lên Firebase!", "warning", 3500);
        }
    }

    function renderFireworkImages() {
        const list = document.getElementById("fireworkImagesList");
        const countPill = document.getElementById("fwImageCountPill");
        if (!list) return;

        const validCount = fireworkImages.filter((u) => u && u.trim()).length;
        countPill.textContent = String(validCount);
        list.innerHTML = "";

        if (fireworkImages.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-list-state";
            empty.textContent = "Chưa có hình ảnh nào — bấm \"Tải ảnh từ thiết bị\" để thêm ảnh bay lên và bùng nổ hình trái tim!";
            list.appendChild(empty);
            updateFireworkLivePreview();
            return;
        }

        fireworkImages.forEach((imgUrl, idx) => {
            const row = document.createElement("div");
            row.className = "list-item-row";
            const isUploaded = typeof imgUrl === "string" && imgUrl.startsWith("data:image");

            const thumb = document.createElement("img");
            thumb.className = "media-thumb";
            thumb.alt = "Xem trước ảnh";
            const direct = isUploaded ? imgUrl : convertToDirectImageUrl(imgUrl);
            thumb.src = direct || FALLBACK_IMG_SVG;
            thumb.onerror = () => {
                thumb.src = FALLBACK_IMG_SVG;
            };

            const replaceLabel = document.createElement("label");
            replaceLabel.className = "fw-row-upload-btn";
            replaceLabel.title = isUploaded ? "Chọn ảnh khác từ thiết bị" : "Tải ảnh từ thiết bị thay cho link";
            replaceLabel.innerHTML = `<i class="fas fa-upload"></i><span>${isUploaded ? "Đổi ảnh" : "Tải ảnh"}</span>`;
            const replaceInput = document.createElement("input");
            replaceInput.type = "file";
            replaceInput.accept = "image/*";
            replaceInput.className = "hidden";
            replaceInput.addEventListener("change", async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                    const dataUrl = await compressUploadedImage(file, 640, 0.74);
                    fireworkImages[idx] = dataUrl;
                    saveFwImagesDraft();
                    renderFireworkImages();
                    showToast(`Đã cập nhật ảnh #${idx + 1} từ thiết bị!`, "success");
                } catch (_) {
                    showToast("Không đọc được tệp ảnh này!", "error");
                }
                e.target.value = "";
            });
            replaceLabel.appendChild(replaceInput);

            let middleEl;
            if (isUploaded) {
                const badge = document.createElement("div");
                badge.className = "fw-uploaded-label";
                badge.innerHTML = `<i class="fas fa-check-circle" style="color:#22d3ee;"></i><span>Ảnh từ thiết bị #${idx + 1}</span>`;
                middleEl = badge;
            } else {
                const input = document.createElement("input");
                input.type = "url";
                input.value = imgUrl || "";
                input.placeholder = "Link dự phòng: https://i.postimg.cc/... hoặc Google Drive";
                input.addEventListener("input", () => {
                    fireworkImages[idx] = input.value.trim();
                    saveFwImagesDraft();
                    const nextDirect = convertToDirectImageUrl(fireworkImages[idx]);
                    thumb.src = nextDirect || FALLBACK_IMG_SVG;
                    countPill.textContent = String(fireworkImages.filter((u) => u && u.trim()).length);
                    updateFireworkLivePreview();
                });
                middleEl = input;
            }

            const delBtn = createIconBtn("fa-trash", "Xóa", false, () => {
                fireworkImages.splice(idx, 1);
                saveFwImagesDraft();
                renderFireworkImages();
            }, true);

            row.append(thumb, middleEl, replaceLabel, delBtn);
            list.appendChild(row);
        });

        updateFireworkLivePreview();
    }

    async function handleFireworkImageFiles(fileList) {
        const files = Array.from(fileList || []).filter((f) => f && f.type.startsWith("image/"));
        if (!files.length) {
            showToast("Vui lòng chọn tệp hình ảnh hợp lệ!", "warning");
            return;
        }
        const MAX_FW_IMAGES = 15;
        let remaining = Math.max(0, MAX_FW_IMAGES - fireworkImages.length);
        if (remaining === 0) {
            showToast(`Tối đa ${MAX_FW_IMAGES} ảnh kỷ niệm để trang tải nhanh trên điện thoại!`, "warning");
            return;
        }

        const toProcess = files.slice(0, remaining);
        let addedCount = 0;
        for (const file of toProcess) {
            try {
                const dataUrl = await compressUploadedImage(file, 640, 0.74);
                fireworkImages.push(dataUrl);
                addedCount++;
            } catch (_) {
                // Bỏ qua file lỗi
            }
        }

        if (addedCount > 0) {
            saveFwImagesDraft();
            renderFireworkImages();
            const extraNote = files.length > toProcess.length ? ` (đạt giới hạn ${MAX_FW_IMAGES} ảnh)` : "";
            showToast(`Đã tải ${addedCount} ảnh từ thiết bị! 🎆${extraNote}`, "success");
        } else {
            showToast("Không đọc được tệp ảnh nào!", "error");
        }
    }

    function addFireworkImageUrl() {
        fireworkImages.push("");
        saveFwImagesDraft();
        renderFireworkImages();
        const inputs = document.querySelectorAll('#fireworkImagesList input[type="url"]');
        if (inputs.length) inputs[inputs.length - 1].focus();
    }

    function renderFireworkVideos() {
        const list = document.getElementById("fireworkVideosList");
        const countPill = document.getElementById("fwVideoCountPill");
        if (!list) return;

        countPill.textContent = String(fireworkVideos.filter((v) => isSupportedVideoUrl(v)).length);
        list.innerHTML = "";

        if (fireworkVideos.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-list-state";
            empty.textContent = "Chưa có video nào — hỗ trợ link từ Catbox.moe hoặc link MP4/WebM trực tiếp.";
            list.appendChild(empty);
            updateFireworkLivePreview();
            return;
        }

        fireworkVideos.forEach((videoUrl, idx) => {
            const row = document.createElement("div");
            row.className = "list-item-row";

            const video = document.createElement("video");
            video.className = "media-thumb";
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            if (videoUrl) video.src = videoUrl;
            video.addEventListener("mouseenter", () => video.play().catch(() => { }));
            video.addEventListener("mouseleave", () => video.pause());

            const input = document.createElement("input");
            input.type = "url";
            input.value = videoUrl;
            input.placeholder = "https://files.catbox.moe/xxxxx.mp4";

            const statusBadge = document.createElement("span");
            const refreshBadge = (val) => {
                if (!val) {
                    statusBadge.className = "url-status-badge hidden";
                    statusBadge.innerHTML = "";
                } else if (isSupportedVideoUrl(val)) {
                    statusBadge.className = "url-status-badge url-status-ok";
                    statusBadge.innerHTML = `<i class="fas fa-check"></i> Hợp lệ`;
                } else {
                    statusBadge.className = "url-status-badge url-status-warn";
                    statusBadge.innerHTML = `<i class="fas fa-triangle-exclamation"></i> Nên dùng Catbox/MP4`;
                }
            };
            refreshBadge(videoUrl);

            input.addEventListener("input", () => {
                const val = input.value.trim();
                fireworkVideos[idx] = val;
                localStorage.setItem(KEYS.fwVideos, JSON.stringify(fireworkVideos));
                video.src = val || "";
                refreshBadge(val);
                countPill.textContent = String(fireworkVideos.filter((v) => isSupportedVideoUrl(v)).length);
                updateFireworkLivePreview();
            });

            const delBtn = createIconBtn("fa-trash", "Xóa", false, () => {
                fireworkVideos.splice(idx, 1);
                localStorage.setItem(KEYS.fwVideos, JSON.stringify(fireworkVideos));
                renderFireworkVideos();
            }, true);

            row.append(video, input, statusBadge, delBtn);
            list.appendChild(row);
        });

        updateFireworkLivePreview();
    }

    function addFireworkVideoUrl() {
        fireworkVideos.push("");
        localStorage.setItem(KEYS.fwVideos, JSON.stringify(fireworkVideos));
        renderFireworkVideos();
        const inputs = document.querySelectorAll("#fireworkVideosList input");
        if (inputs.length) inputs[inputs.length - 1].focus();
    }

    async function saveFireworkData() {
        const title = document.getElementById("fireworkTitle").value.trim();
        const filteredWishes = fireworkWishes.map((w) => w.trim()).filter(Boolean);
        const filteredImages = fireworkImages
            .filter((img) => typeof img === "string" && img.trim().length > 0)
            .map((img) => (img.startsWith("data:image") ? img : convertToDirectImageUrl(img)));
        const filteredVideos = fireworkVideos.map((v) => v.trim()).filter((v) => isSupportedVideoUrl(v));

        const portraitFireworks = Array.isArray(fwConfig.portraitFireworks) ? fwConfig.portraitFireworks.slice(0, 4) : [];

        if (
            filteredWishes.length === 0 &&
            filteredImages.length === 0 &&
            filteredVideos.length === 0 &&
            fwConfig.skyWords.length === 0 &&
            portraitFireworks.length === 0
        ) {
            showToast("Vui lòng thêm ít nhất 1 lời chúc, pháo chữ, chân dung điểm ảnh, URL ảnh hoặc URL video!", "warning");
            return;
        }

        if (fwConfig.countdownMode === "target" && !fwConfig.countdownTarget) {
            showToast("Bạn đang chọn đếm ngược theo lịch — hãy chọn ngày giờ cụ thể!", "warning");
            document.getElementById("fwCountdownTarget").focus();
            return;
        }

        const btn = document.getElementById("btnSaveFirework");
        const isUpdating = Boolean(editingLinkIds.firework);
        const shortId = editingLinkIds.firework || generateShortId();
        btn.disabled = true;
        btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i><span>${isUpdating ? "Đang cập nhật link pháo hoa cũ..." : "Đang lưu cài đặt pháo hoa..."}</span>`;
        const data = {
            title: title || null,
            wishes: filteredWishes,
            images: filteredImages,
            videos: filteredVideos,
            skyTheme: fwConfig.skyTheme || "midnight",
            defaultShell: fwConfig.defaultShell || "Random",
            countdownMode: fwConfig.countdownMode || "none",
            countdownTarget: fwConfig.countdownMode === "target" ? fwConfig.countdownTarget : null,
            openingSalvo: fwConfig.openingSalvo !== false,
            skyWords: fwConfig.skyWords.slice(0, 10),
            portraitFireworks,
            musicUrl: (fwConfig.musicUrl || "").trim() || null,
            musicStartSeconds: Number(fwConfig.musicStartSeconds) || 0,
            createdAt: Date.now()
        };

        try {
            if (!window.db) {
                throw new Error("Không thể kết nối Firebase Realtime Database");
            }
            const signedUser = window.StudioAuth?.getUser?.();
            if (signedUser) {
                data.ownerUid = signedUser.uid;
                data.ownerEmail = signedUser.email || null;
            }
            await window.db.ref("fireworks/" + shortId).set(data);
            const shareUrl = buildRelativeUrl(`HappyNewYeah/index.html?id=${shortId}`);
            lastCreatedFireworkUrl = shareUrl;

            document.getElementById("lastFireworkHint").classList.remove("hidden");

            const parts = [];
            if (filteredWishes.length) parts.push(`${filteredWishes.length} lời chúc`);
            if (data.skyWords.length) parts.push(`${data.skyWords.length} pháo chữ`);
            if (data.portraitFireworks.length) parts.push(`${data.portraitFireworks.length} chân dung điểm ảnh`);
            if (filteredImages.length) parts.push(`${filteredImages.length} ảnh`);
            if (filteredVideos.length) parts.push(`${filteredVideos.length} video`);
            const summary = `${window.getFireworkSkyTheme(data.skyTheme).name} • ${parts.join(" • ")}`;

            const lightHistoryPayload = {
                ...data,
                images: data.images.filter((u) => !u.startsWith("data:image"))
            };

            addHistoryEntry({
                id: shortId,
                type: "firework",
                label: title || `Pháo Hoa #${shortId}`,
                subtitle: summary,
                url: shareUrl,
                createdAt: data.createdAt,
                payload: lightHistoryPayload
            });

            renderShareResult("firework-result", {
                title: isUpdating ? "Đã cập nhật nội dung vào link pháo hoa cũ!" : "Trang pháo hoa đã được lưu!",
                shortId,
                summary,
                url: shareUrl,
                isFirework: true
            });

            showToast(
                isUpdating
                    ? `Đã cập nhật trực tiếp link pháo hoa (ID: ${shortId})! Link cũ giữ nguyên 🎆`
                    : "Đã tạo trang pháo hoa thành công! 🎆",
                "success",
                3800
            );
        } catch (err) {
            console.error("[Firework] Save failed:", err);
            showToast("Lỗi lưu lên Firebase! Vui lòng kiểm tra kết nối và thử lại.", "error", 4500);
        } finally {
            btn.disabled = false;
            syncEditLinkUI("firework");
        }
    }

    // ===== HISTORY =====
    function updateHistoryBadge() {
        const badge = document.getElementById("historyCountBadge");
        if (badge) badge.textContent = String(historyItems.length);
    }

    function getActiveHistoryStorageKey() {
        const u = window.StudioAuth?.getUser?.();
        return u ? `celebration_history_uid_${u.uid}` : KEYS.history;
    }

    function persistHistoryItems() {
        const storageKey = getActiveHistoryStorageKey();
        try {
            localStorage.setItem(storageKey, JSON.stringify(historyItems));
        } catch (_) {
            historyItems = historyItems.slice(0, 15).map((item) => ({ ...item, payload: null }));
            try {
                localStorage.setItem(storageKey, JSON.stringify(historyItems));
            } catch (__) { }
        }
    }

    function addHistoryEntry(entry) {
        const existingIdx = historyItems.findIndex((x) => x.id === entry.id && x.type === entry.type);
        if (existingIdx !== -1) {
            historyItems.splice(existingIdx, 1);
        }
        historyItems.unshift(entry);
        if (historyItems.length > 60) historyItems = historyItems.slice(0, 60);
        persistHistoryItems();
        updateHistoryBadge();
        // Đồng bộ ngay lên đám mây nếu đã đăng nhập tài khoản Google / Email
        if (window.StudioAuth?.getUser?.()) {
            window.StudioAuth.saveUserLink(entry);
        } else {
            pendingGuestEntryToSync = entry;
        }
    }

    async function syncHistoryWithSignedUser(user) {
        if (!user) {
            // Quay lại danh sách khách cục bộ (không lộ link tài khoản cũ)
            historyItems = safeParseJSON(localStorage.getItem(KEYS.history), []);
            renderHistory();
            return;
        }

        // Nếu user vừa tạo link xong rồi bấm đăng nhập từ thông báo nhắc nhở -> lưu ngay link vừa tạo vào tài khoản!
        if (pendingGuestEntryToSync) {
            const toSync = pendingGuestEntryToSync;
            pendingGuestEntryToSync = null;
            const savedNow = await window.StudioAuth.saveUserLink(toSync);
            if (savedNow) {
                showToast(`☁️ Đã lưu link "${toSync.label}" vào tài khoản để lần sau sửa nhanh!`, "success", 4200);
            }
        }

        // Cập nhật các banner nhắc nhở đăng nhập đang hiện trên màn hình thành trạng thái đã lưu
        document.querySelectorAll("[data-auth-nudge]").forEach((el) => {
            el.className = "share-auth-nudge is-synced";
            el.innerHTML = `<div class="share-auth-nudge-text"><strong><i class="fas fa-cloud-check"></i> Đã lưu link vào tài khoản của bạn!</strong><span>Lần sau bạn chỉ cần vào tab <strong>Đã Tạo</strong> → bấm <strong>Sửa link này</strong> để cập nhật nhanh nhé.</span></div>`;
        });

        const userKey = `celebration_history_uid_${user.uid}`;
        const localUserCache = safeParseJSON(localStorage.getItem(userKey), []);
        const cloud = await window.StudioAuth.fetchUserLinks(user.uid);
        if (cloud.permissionDenied) {
            window.StudioAuth.showRulesHintOnce();
        }

        const mergedMap = new Map();
        const addToMap = (item) => {
            if (!item || !item.id || !item.type) return;
            const k = `${item.type}_${item.id}`;
            const prev = mergedMap.get(k);
            if (!prev || (item.updatedAt || item.createdAt || 0) >= (prev.updatedAt || prev.createdAt || 0)) {
                mergedMap.set(k, {
                    ...prev,
                    ...item,
                    payload: item.payload || prev?.payload || null
                });
            }
        };

        localUserCache.forEach(addToMap);
        if (cloud.ok) {
            cloud.items.forEach(addToMap);
        }

        // Lần đầu đăng nhập: nếu tài khoản chưa có link nào trên mây mà trình duyệt đang có link khách, tự đồng bộ lên luôn
        if (cloud.ok && mergedMap.size === 0) {
            const guestItems = safeParseJSON(localStorage.getItem(KEYS.history), []);
            if (guestItems.length > 0) {
                guestItems.forEach(addToMap);
                const count = await window.StudioAuth.importGuestLinksToCloud(guestItems);
                if (count > 0) {
                    showToast(`☁️ Đã đồng bộ ${count} link trên máy vào tài khoản của bạn!`, "success", 3800);
                }
            }
        }

        historyItems = Array.from(mergedMap.values()).sort(
            (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
        );
        persistHistoryItems();
        renderHistory();
    }

    function syncEditLinkUI(type) {
        const map = {
            birthday: {
                banner: "bdayEditBanner",
                text: "bdayEditBannerText",
                btn: "btnSubmitBirthday",
                createHtml: '<i class="fas fa-sparkles"></i><span>Tạo Trang &amp; Lấy Link Chia Sẻ</span>',
                updateHtml: '<i class="fas fa-floppy-disk"></i><span>Lưu Cập Nhật Vào Link Sinh Nhật Cũ</span>'
            },
            firework: {
                banner: "fwEditBanner",
                text: "fwEditBannerText",
                btn: "btnSaveFirework",
                createHtml: '<i class="fas fa-fire-flame-curved"></i><span>Lưu &amp; Tạo Link Pháo Hoa</span>',
                updateHtml: '<i class="fas fa-floppy-disk"></i><span>Lưu Cập Nhật Vào Link Pháo Hoa Cũ</span>'
            },
            christmas: {
                banner: "xmasEditBanner",
                text: "xmasEditBannerText",
                btn: "btnSaveChristmas",
                createHtml: '<i class="fas fa-gift"></i><span>Lưu &amp; Tạo Link Thiệp Giáng Sinh</span>',
                updateHtml: '<i class="fas fa-floppy-disk"></i><span>Lưu Cập Nhật Vào Link Giáng Sinh Cũ</span>'
            }
        };
        const cfg = map[type];
        if (!cfg) return;
        const id = editingLinkIds[type];
        const bannerEl = document.getElementById(cfg.banner);
        const textEl = document.getElementById(cfg.text);
        const btnEl = document.getElementById(cfg.btn);
        if (bannerEl) bannerEl.classList.toggle("hidden", !id);
        if (textEl && id) {
            textEl.innerHTML = `Đang sửa trực tiếp link <strong>ID: ${escapeHtml(id)}</strong> — bấm lưu sẽ cập nhật nội dung mới mà <strong>không đổi URL đã gửi</strong>.`;
        }
        if (btnEl) {
            btnEl.innerHTML = id ? cfg.updateHtml : cfg.createHtml;
        }
    }

    function getCurrentActiveTab() {
        const activeBtn = document.querySelector(".studio-tab.active");
        return activeBtn?.dataset?.tab || "birthday";
    }

    function syncFloatingEditBar(tabOverride) {
        const bar = document.getElementById("floatingEditSaveBar");
        const labelEl = document.getElementById("floatingEditLabel");
        if (!bar) return;
        const tab = tabOverride || getCurrentActiveTab();
        const id = editingLinkIds[tab];
        if (!id) {
            bar.classList.add("hidden");
            return;
        }
        const typeLabel = tab === "birthday" ? "Sinh Nhật" : tab === "firework" ? "Pháo Hoa" : "Giáng Sinh";
        if (labelEl) labelEl.textContent = `${typeLabel} • ID: ${id}`;
        bar.dataset.editType = tab;
        bar.classList.remove("hidden");
    }

    function setEditLinkMode(type, id) {
        if (!Object.prototype.hasOwnProperty.call(editingLinkIds, type)) return;
        editingLinkIds[type] = id || null;
        syncEditLinkUI(type);
        syncFloatingEditBar();
    }

    async function fetchFirebaseRecord(type, shortId) {
        if (!window.db || !shortId) return null;
        const branch = type === "birthday" ? "birthdays" : type === "firework" ? "fireworks" : "christmas";
        try {
            const snap = await Promise.race([
                window.db.ref(`${branch}/${shortId}`).once("value"),
                new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 4500))
            ]);
            return snap.val();
        } catch (_) {
            return null;
        }
    }

    async function loadExistingLinkByUrlOrId(rawInput) {
        const raw = String(rawInput || "").trim();
        if (!raw) {
            showToast("Hãy dán đường link cũ hoặc mã ID cần sửa!", "warning");
            return;
        }
        let id = "";
        let detectedType = null;
        const idMatch = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        if (idMatch) {
            id = idMatch[1];
            if (/home\.html/i.test(raw)) detectedType = "birthday";
            else if (/HappyNewYeah/i.test(raw)) detectedType = "firework";
            else if (/christmas\.html/i.test(raw)) detectedType = "christmas";
        } else if (/^[a-zA-Z0-9_-]{4,24}$/.test(raw)) {
            id = raw;
        } else {
            showToast("Không nhận diện được mã ID trong link này! (Link cần có ?id=...)", "warning", 3800);
            return;
        }

        const btn = document.getElementById("btnLoadExistingLink");
        const origHtml = btn ? btn.innerHTML : "";
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Đang tải...</span>';
        }

        try {
            const order = detectedType ? [detectedType] : ["birthday", "firework", "christmas"];
            let foundType = null;
            let foundData = null;
            for (const t of order) {
                const rec = await fetchFirebaseRecord(t, id);
                if (rec) {
                    foundType = t;
                    foundData = rec;
                    break;
                }
            }
            if (!foundType || !foundData) {
                showToast(`Không tìm thấy trang nào có mã ID "${id}" trên Firebase!`, "error", 4000);
                return;
            }
            await loadHistoryIntoEditor({ id, type: foundType, payload: foundData }, true);
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = origHtml;
            }
        }
    }

    function renderHistory() {
        const list = document.getElementById("historyList");
        if (!list) return;
        updateHistoryBadge();

        const filtered =
            activeHistoryFilter === "all"
                ? historyItems
                : historyItems.filter((item) => item.type === activeHistoryFilter);

        list.innerHTML = "";
        populateQrQuickLinkSelect();
        if (filtered.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-list-state";
            empty.textContent =
                historyItems.length === 0
                    ? "Bạn chưa tạo trang nào. Hãy tạo trang Sinh Nhật hoặc Pháo Hoa đầu tiên nhé!"
                    : "Không có mục nào khớp bộ lọc này.";
            list.appendChild(empty);
            return;
        }

        filtered.forEach((item) => {
            const card = document.createElement("div");
            card.className = "history-item";

            const isBday = item.type === "birthday";
            const isXmas = item.type === "christmas";
            const isBook = item.type === "book";
            const iconClass = isBook ? "icon-purple" : isBday ? "icon-pink" : isXmas ? "icon-christmas" : "icon-orange";
            const faIcon = isBook ? "fa-book-open" : isBday ? "fa-cake-candles" : isXmas ? "fa-tree" : "fa-fire-flame-curved";

            card.innerHTML = `
                <div class="history-meta">
                    <span class="section-icon ${iconClass}"><i class="fas ${faIcon}"></i></span>
                    <div>
                        <div class="history-title">${escapeHtml(item.label)}</div>
                        <div class="history-sub">
                            <span>${escapeHtml(item.subtitle || "")}</span>
                            <span>•</span>
                            <span>ID: ${escapeHtml(item.id)}</span>
                            <span>•</span>
                            <span>${escapeHtml(formatTimestamp(item.createdAt))}</span>
                        </div>
                    </div>
                </div>
                <div class="history-actions">
                    <button type="button" class="share-btn" data-act="copy" title="Sao chép link">
                        <i class="fas fa-copy"></i> Copy
                    </button>
                    <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener" class="share-btn" title="Mở trang">
                        <i class="fas fa-external-link-alt"></i> Mở
                    </a>
                    <button type="button" class="share-btn share-btn-accent" data-act="qr" title="Tạo mã QR kèm khung lễ hội">
                        <i class="fas fa-qrcode"></i> QR Khung
                    </button>
                    <button type="button" class="share-btn" data-act="load" title="Mở để chỉnh sửa & cập nhật trực tiếp vào link này">
                        <i class="fas fa-pen-to-square"></i> Sửa link này
                    </button>
                    <button type="button" class="row-icon-btn danger" data-act="delete" title="Xóa khỏi lịch sử">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;

            card.querySelector('[data-act="copy"]').addEventListener("click", () => copyText(item.url));
            card.querySelector('[data-act="qr"]').addEventListener("click", () => openFestiveQrForLink(item.url, item.label, item.type));
            if (item.type === "book") card.querySelector('[data-act="load"]')?.remove();
            else card.querySelector('[data-act="load"]').addEventListener("click", () => loadHistoryIntoEditor(item));
            card.querySelector('[data-act="delete"]').addEventListener("click", async () => {
                const ok = await showConfirm(`Xóa "${item.label}" khỏi lịch sử trình duyệt?`, "Xóa khỏi lịch sử");
                if (!ok) return;
                historyItems = historyItems.filter((x) => !(x.id === item.id && x.type === item.type));
                persistHistoryItems();
                if (window.StudioAuth?.getUser?.()) {
                    window.StudioAuth.deleteUserLink(item.type, item.id);
                }
                renderHistory();
                showToast("Đã xóa khỏi lịch sử", "info");
            });

            list.appendChild(card);
        });
    }

    async function loadHistoryIntoEditor(item, alreadyFetched = false) {
        let d = item.payload || null;
        if (!alreadyFetched && item.id && window.db) {
            showToast(`Đang tải dữ liệu mới nhất của link (ID: ${item.id})...`, "info", 1600);
            const liveData = await fetchFirebaseRecord(item.type, item.id);
            if (liveData) d = liveData;
        }
        if (!d) {
            showToast("Không tìm thấy dữ liệu chi tiết để nạp lại chỉnh sửa.", "warning");
            return;
        }
        if (item.type === "birthday") {
            document.getElementById("name").value = d.name || "";
            document.getElementById("age").value = d.age || "";
            document.getElementById("date").value = d.date || "";
            document.getElementById("title").value = d.title || "Chúc mừng sinh nhật";
            setActiveAvatarUrl(d.avatarUrl || "");
            document.getElementById("secretLetter").value = d.secretLetter || "";
            document.getElementById("fireworkLink").value = d.fireworkLink || "";
            selectedTheme = d.theme && window.CELEBRATION_THEMES[d.theme] ? d.theme : "rose";
            selectedFinaleEffect =
                d.finaleEffect && window.BIRTHDAY_FINALE_EFFECTS?.[d.finaleEffect]
                    ? d.finaleEffect
                    : "heart";
            selectedCoverStyle =
                d.coverStyle && window.BIRTHDAY_COVER_STYLES?.[d.coverStyle]
                    ? d.coverStyle
                    : "luxury";
            uploadedCoverBgDataUrl = d.coverBgImage || "";
            if (document.getElementById("coverBadge")) document.getElementById("coverBadge").value = d.coverBadge || "";
            if (document.getElementById("coverKicker")) document.getElementById("coverKicker").value = d.coverKicker || "";
            if (document.getElementById("coverSubtitle")) document.getElementById("coverSubtitle").value = d.coverSubtitle || "";
            if (document.getElementById("coverButtonText")) document.getElementById("coverButtonText").value = d.coverButtonText || "";
            updateCoverBgUploadUI();
            if (d.music && d.music.enabled === false) {
                musicMode = "none";
            } else if (d.music && d.music.data) {
                musicMode = "custom";
                document.getElementById("customMusicUrl").value = d.music.data;
                document.getElementById("customMusicName").value = d.music.name || "";
                document.getElementById("customMusicStart").value =
                    d.music.startSeconds > 0 ? String(d.music.startSeconds) : "";
            } else {
                musicMode = "default";
            }
            wishes = Array.isArray(d.wishes) ? [...d.wishes] : [];
            setEditLinkMode("birthday", item.id || null);
            saveBirthdayDraft();
            renderThemeSelector();
            renderFinaleEffectSelector();
            renderCoverStyleSelector();
            updateMusicUI();
            renderWishes();
            switchTab("birthday");
            window.scrollTo({ top: 0, behavior: "smooth" });
            showToast(`Đang sửa trực tiếp link "${d.name || item.id}" — bấm Lưu để cập nhật! ✏️`, "success", 3600);
        } else if (item.type === "firework") {
            document.getElementById("fireworkTitle").value = d.title || "";
            localStorage.setItem(KEYS.fwTitle, d.title || "");
            fireworkWishes = Array.isArray(d.wishes) ? [...d.wishes] : [];
            fireworkImages = Array.isArray(d.images) ? [...d.images] : [];
            fireworkVideos = Array.isArray(d.videos) ? [...d.videos] : [];
            fwConfig = {
                skyTheme: d.skyTheme || "midnight",
                defaultShell: d.defaultShell || "Random",
                countdownMode: d.countdownMode || "none",
                countdownTarget: d.countdownTarget || "",
                openingSalvo: d.openingSalvo !== false,
                skyWords: Array.isArray(d.skyWords) ? [...d.skyWords] : [],
                portraitFireworks: Array.isArray(d.portraitFireworks) ? [...d.portraitFireworks] : [],
                musicUrl: d.musicUrl || "",
                musicStartSeconds: Number(d.musicStartSeconds) || 0
            };
            setEditLinkMode("firework", item.id || null);
            saveFwConfig();
            localStorage.setItem(KEYS.fwWishes, JSON.stringify(fireworkWishes));
            saveFwImagesDraft();
            localStorage.setItem(KEYS.fwVideos, JSON.stringify(fireworkVideos));
            syncFwConfigInputs();
            renderFwSkyThemeSelector();
            renderFwSkyWords();
            renderFwPortraitsList();
            renderFireworkWishes();
            renderFireworkImages();
            renderFireworkVideos();
            switchTab("firework");
            window.scrollTo({ top: 0, behavior: "smooth" });
            showToast(`Đang sửa trực tiếp link pháo hoa (ID: ${item.id}) — bấm Lưu để cập nhật! ✏️`, "success", 3600);
        } else if (item.type === "christmas") {
            const base = JSON.parse(JSON.stringify(DEFAULT_XMAS_DATA));
            if (d.cover) Object.assign(base.cover, d.cover);
            if (d.greeting) Object.assign(base.greeting, d.greeting);
            if (d.music) Object.assign(base.music, d.music);
            if (Array.isArray(d.gifts)) {
                base.gifts = base.gifts.map((def, i) => Object.assign({}, def, d.gifts[i] || {}));
            }
            xmasData = base;
            setEditLinkMode("christmas", item.id || null);
            saveXmasDraft();
            syncXmasInputs();
            renderXmasGiftsEditor();
            updateChristmasLivePreview();
            switchTab("christmas");
            window.scrollTo({ top: 0, behavior: "smooth" });
            showToast(`Đang sửa trực tiếp link Giáng Sinh (ID: ${item.id}) — bấm Lưu để cập nhật! ✏️`, "success", 3600);
        }
    }

    // ===== CHRISTMAS 3D CARD STUDIO LOGIC =====
    function saveXmasDraft() {
        try {
            localStorage.setItem(KEYS.xmasDraft, JSON.stringify(xmasData));
        } catch (_) {
            showToast("Bộ nhớ nháp trình duyệt đã đầy — hãy bấm Lưu & Tạo Link để lưu lên Firebase!", "warning", 3500);
        }
    }

    function compressUploadedImage(file, maxDim = 640, quality = 0.74) {
        return new Promise((resolve, reject) => {
            if (!file || !file.type.startsWith("image/")) {
                reject(new Error("Tệp không phải hình ảnh"));
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    let tw = img.width;
                    let th = img.height;
                    if (tw > maxDim || th > maxDim) {
                        const s = maxDim / Math.max(tw, th);
                        tw = Math.round(tw * s);
                        th = Math.round(th * s);
                    }
                    const c = document.createElement("canvas");
                    c.width = tw;
                    c.height = th;
                    c.getContext("2d").drawImage(img, 0, 0, tw, th);
                    resolve(c.toDataURL("image/jpeg", quality));
                };
                img.onerror = () => reject(new Error("Không đọc được ảnh"));
                img.src = reader.result;
            };
            reader.onerror = () => reject(new Error("Lỗi đọc file"));
            reader.readAsDataURL(file);
        });
    }

    function compressStudioGiftImage(file) {
        return compressUploadedImage(file, 640, 0.74);
    }

    function syncXmasInputs() {
        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val || "";
        };
        setVal("xmasCoverTitle", xmasData.cover.title);
        setVal("xmasCoverBadge", xmasData.cover.badge);
        setVal("xmasRecipient", xmasData.greeting.recipient);
        setVal("xmasSignature", xmasData.greeting.signature);
        setVal("xmasHeadline", xmasData.greeting.headline);
        setVal("xmasMessage", (xmasData.greeting.paragraphs || []).join("\n\n"));
        setVal("xmasCustomMusicUrl", xmasData.music.customUrl);
        setVal("xmasCustomMusicStart", xmasData.music.startSeconds > 0 ? String(xmasData.music.startSeconds) : "");

        document.querySelectorAll("#xmasMusicModePills .pill-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.xmasMusic === (xmasData.music.mode || "builtin"));
        });
        document.getElementById("xmasCustomMusicBox")?.classList.toggle("hidden", xmasData.music.mode !== "custom");
    }

    function renderXmasGiftsEditor() {
        const list = document.getElementById("xmasGiftsEditorList");
        if (!list) return;
        list.innerHTML = "";

        xmasData.gifts.forEach((gift, idx) => {
            const def = DEFAULT_XMAS_DATA.gifts[idx];
            const card = document.createElement("div");
            card.className = "xmas-gift-item";

            const thumbWrap = document.createElement("div");
            const thumb = document.createElement("img");
            thumb.className = "xmas-gift-item-thumb";
            thumb.alt = `Ảnh hộp quà ${idx + 1}`;
            const currentUrl = convertToDirectImageUrl(gift.image || def.image);
            thumb.src = currentUrl || FALLBACK_IMG_SVG;
            thumb.onerror = () => {
                thumb.src = def.image || FALLBACK_IMG_SVG;
            };
            const badge = document.createElement("span");
            badge.className = "xmas-gift-item-badge";
            badge.textContent = `Hộp Quà #${idx + 1}`;

            const uploadLabel = document.createElement("label");
            uploadLabel.className = "xmas-upload-btn";
            uploadLabel.title = "Tải ảnh kỷ niệm từ máy tính hoặc điện thoại";
            uploadLabel.innerHTML = `<i class="fas fa-upload"></i> Tải ảnh`;
            const fileInput = document.createElement("input");
            fileInput.type = "file";
            fileInput.accept = "image/*";
            fileInput.className = "hidden";
            uploadLabel.appendChild(fileInput);

            thumbWrap.append(thumb, badge, uploadLabel);

            const fields = document.createElement("div");
            fields.className = "xmas-gift-fields";

            const topRow = document.createElement("div");
            topRow.className = "form-grid";

            const nameInput = document.createElement("input");
            nameInput.type = "text";
            nameInput.maxLength = 40;
            nameInput.value = gift.name || "";
            nameInput.placeholder = `Tên hộp quà #${idx + 1}`;
            nameInput.addEventListener("input", () => {
                xmasData.gifts[idx].name = nameInput.value;
                saveXmasDraft();
            });

            const imgInput = document.createElement("input");
            imgInput.type = "url";
            const isLocalOrData =
                (gift.image || "").startsWith("christmas/assets/") || (gift.image || "").startsWith("data:image");
            imgInput.value = isLocalOrData ? "" : gift.image || "";
            imgInput.placeholder = (gift.image || "").startsWith("data:image")
                ? "✓ Đã tải ảnh từ máy (dán link mới nếu muốn đổi)"
                : "Link ảnh kỷ niệm (hoặc bấm Tải ảnh bên trái)";
            imgInput.addEventListener("input", () => {
                const val = imgInput.value.trim();
                xmasData.gifts[idx].image = val ? convertToDirectImageUrl(val) : def.image;
                thumb.src = xmasData.gifts[idx].image;
                saveXmasDraft();
                updateChristmasLivePreview();
            });

            fileInput.addEventListener("change", async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                    const dataUrl = await compressStudioGiftImage(file);
                    xmasData.gifts[idx].image = dataUrl;
                    thumb.src = dataUrl;
                    imgInput.value = "";
                    imgInput.placeholder = "✓ Đã tải ảnh từ máy (dán link mới nếu muốn đổi)";
                    saveXmasDraft();
                    updateChristmasLivePreview();
                    showToast(`Đã tải ảnh lên cho Hộp Quà #${idx + 1}! 🎁`, "success");
                } catch (_) {
                    showToast("Không đọc được tệp ảnh này, hãy chọn ảnh JPG/PNG khác!", "error");
                } finally {
                    fileInput.value = "";
                }
            });

            topRow.append(nameInput, imgInput);

            const wishArea = document.createElement("textarea");
            wishArea.rows = 2;
            wishArea.maxLength = 420;
            wishArea.value = gift.wish || "";
            wishArea.placeholder = `Lời chúc riêng khi mở Hộp quà #${idx + 1}...`;
            wishArea.addEventListener("input", () => {
                xmasData.gifts[idx].wish = wishArea.value;
                saveXmasDraft();
            });

            fields.append(topRow, wishArea);
            card.append(thumbWrap, fields);
            list.appendChild(card);
        });
    }

    function updateChristmasLivePreview() {
        const badge = document.getElementById("xmasPvBadge");
        const title = document.getElementById("xmasPvTitle");
        const recip = document.getElementById("xmasPvRecipient");
        const head = document.getElementById("xmasPvHeadline");
        const musicBadge = document.getElementById("xmasPvMusicBadge");
        const photoCount = document.getElementById("xmasPvPhotoCount");
        if (!title) return;

        badge.textContent = `❄️ ${xmasData.cover.badge || "Mùa Lễ Hội"}`;
        title.textContent = xmasData.cover.title || "Giáng Sinh An Lành";
        recip.textContent = xmasData.greeting.recipient || "Gửi Người Thương Quý,";
        head.textContent = xmasData.greeting.headline || "Chúc Mừng Giáng Sinh Ấm Áp!";

        if (xmasData.music.mode === "none") {
            musicBadge.textContent = "🔇 Tắt nhạc";
        } else if (xmasData.music.mode === "custom" && xmasData.music.customUrl) {
            musicBadge.textContent = window.parseYouTubeUrl?.(xmasData.music.customUrl) ? "🎵 YouTube" : "🎵 MP3 riêng";
        } else {
            musicBadge.textContent = "🔔 Nhạc Hộp Noel";
        }

        const totalGifts = xmasData.gifts.length;
        const customImgCount = xmasData.gifts.filter((g) => g.image && !g.image.startsWith("christmas/assets/")).length;
        photoCount.textContent = customImgCount > 0 ? `${customImgCount} ảnh riêng + ${totalGifts - customImgCount} ảnh 3D` : `${totalGifts} ảnh 3D Blender`;
    }

    async function saveChristmasCard() {
        const btn = document.getElementById("btnSaveChristmas");
        const isUpdating = Boolean(editingLinkIds.christmas);
        const shortId = editingLinkIds.christmas || generateShortId();
        btn.disabled = true;
        btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i><span>${isUpdating ? "Đang cập nhật link Giáng Sinh cũ..." : "Đang lưu thiệp Giáng Sinh..."}</span>`;
        const payload = {
            cover: {
                badge: (xmasData.cover.badge || "").trim() || DEFAULT_XMAS_DATA.cover.badge,
                title: (xmasData.cover.title || "").trim() || DEFAULT_XMAS_DATA.cover.title,
                subtitle: xmasData.cover.subtitle || DEFAULT_XMAS_DATA.cover.subtitle,
                buttonText: "Mở Thiệp"
            },
            greeting: {
                kicker: DEFAULT_XMAS_DATA.greeting.kicker,
                dateLabel: DEFAULT_XMAS_DATA.greeting.dateLabel,
                headline: (xmasData.greeting.headline || "").trim() || DEFAULT_XMAS_DATA.greeting.headline,
                recipient: (xmasData.greeting.recipient || "").trim() || DEFAULT_XMAS_DATA.greeting.recipient,
                paragraphs:
                    Array.isArray(xmasData.greeting.paragraphs) && xmasData.greeting.paragraphs.length
                        ? xmasData.greeting.paragraphs
                        : DEFAULT_XMAS_DATA.greeting.paragraphs,
                signature: (xmasData.greeting.signature || "").trim() || DEFAULT_XMAS_DATA.greeting.signature
            },
            music: {
                mode: xmasData.music.mode || "builtin",
                customUrl: (xmasData.music.customUrl || "").trim(),
                startSeconds: Number(xmasData.music.startSeconds) || 0,
                volume: 0.55
            },
            gifts: xmasData.gifts.map((g, idx) => ({
                id: `gift-${idx + 1}`,
                tag: `Hộp Quà #${idx + 1}`,
                name: (g.name || "").trim() || DEFAULT_XMAS_DATA.gifts[idx].name,
                image: convertToDirectImageUrl(g.image) || DEFAULT_XMAS_DATA.gifts[idx].image,
                caption: g.caption || DEFAULT_XMAS_DATA.gifts[idx].caption,
                wish: (g.wish || "").trim() || DEFAULT_XMAS_DATA.gifts[idx].wish
            })),
            createdAt: Date.now()
        };

        try {
            if (!window.db) {
                throw new Error("Không thể kết nối Firebase Realtime Database");
            }
            const signedUser = window.StudioAuth?.getUser?.();
            if (signedUser) {
                payload.ownerUid = signedUser.uid;
                payload.ownerEmail = signedUser.email || null;
            }
            await window.db.ref("christmas/" + shortId).set(payload);
            const shareUrl = buildRelativeUrl(`christmas.html?id=${shortId}`);
            const summary = `${payload.greeting.recipient} • ${payload.gifts.length} hộp quà 3D xoay 360°`;

            const lightHistoryPayload = {
                ...payload,
                gifts: payload.gifts.map((g, idx) => ({
                    ...g,
                    image: (g.image || "").startsWith("data:image") ? DEFAULT_XMAS_DATA.gifts[idx].image : g.image
                }))
            };

            addHistoryEntry({
                id: shortId,
                type: "christmas",
                label: payload.cover.title,
                subtitle: summary,
                url: shareUrl,
                createdAt: payload.createdAt,
                payload: lightHistoryPayload
            });

            renderShareResult("christmas-result", {
                title: isUpdating ? "Đã cập nhật nội dung vào link Giáng Sinh cũ!" : "Thiệp Giáng Sinh 3D đã sẵn sàng!",
                shortId,
                summary,
                url: shareUrl,
                isFirework: false
            });

            showToast(
                isUpdating
                    ? `Đã cập nhật trực tiếp link Giáng Sinh (ID: ${shortId})! Link cũ giữ nguyên 🎄`
                    : "Đã tạo link thiệp Giáng Sinh 3D thành công! 🎄",
                "success",
                3800
            );
        } catch (err) {
            console.error("[Christmas] Save failed:", err);
            const errText = `${err?.code || ""} ${err?.message || ""}`;
            if (/permission_denied|permission denied/i.test(errText)) {
                showToast(
                    "Firebase đang chặn quyền ghi nhánh 'christmas' (PERMISSION_DENIED). Hãy bật quyền trong Firebase Realtime Database Rules!",
                    "error",
                    6500
                );
                const resultBox = document.getElementById("christmas-result");
                if (resultBox) {
                    resultBox.classList.remove("hidden");
                    resultBox.innerHTML = `
                        <div class="share-result-header">
                            <h3 style="color:#fbbf24;"><i class="fas fa-shield-halved"></i> Cần cấp quyền nhánh <code>christmas</code> trên Firebase</h3>
                        </div>
                        <p class="share-summary-text">
                            Firebase Realtime Database hiện mới cho phép ghi vào <code>birthdays</code> và <code>fireworks</code>, nên đang từ chối ghi vào <code>christmas</code> (<code>PERMISSION_DENIED</code>).
                            Hãy mở <strong>Firebase Console → Realtime Database → Rules</strong> và thêm mục <code>christmas</code> như sau rồi bấm <strong>Publish</strong>:
                        </p>
                        <pre style="background:rgba(0,0,0,0.45);padding:12px;border-radius:10px;font-size:0.8rem;overflow:auto;color:#fde68a;border:1px solid rgba(251,191,36,0.28);margin-top:8px;">{
  "rules": {
    "fireworks": {
      ".read": true,
      "$fireworkId": { ".write": true }
    },
    "birthdays": {
      ".read": true,
      "$birthdayId": { ".write": true }
    },
    "christmas": {
      ".read": true,
      "$christmasId": { ".write": true }
    }
  }
}</pre>
                    `;
                }
            } else {
                showToast("Lỗi lưu lên Firebase! Kiểm tra kết nối mạng và thử lại.", "error", 4500);
            }
        } finally {
            btn.disabled = false;
            syncEditLinkUI("christmas");
        }
    }

    function initChristmasEvents() {
        const bind = (id, fn) => {
            const el = document.getElementById(id);
            if (el) el.addEventListener("input", fn);
        };
        bind("xmasCoverTitle", (e) => { xmasData.cover.title = e.target.value; saveXmasDraft(); updateChristmasLivePreview(); });
        bind("xmasCoverBadge", (e) => { xmasData.cover.badge = e.target.value; saveXmasDraft(); updateChristmasLivePreview(); });
        bind("xmasRecipient", (e) => { xmasData.greeting.recipient = e.target.value; saveXmasDraft(); updateChristmasLivePreview(); });
        bind("xmasSignature", (e) => { xmasData.greeting.signature = e.target.value; saveXmasDraft(); });
        bind("xmasHeadline", (e) => { xmasData.greeting.headline = e.target.value; saveXmasDraft(); updateChristmasLivePreview(); });
        bind("xmasMessage", (e) => {
            xmasData.greeting.paragraphs = e.target.value.split(/\n\s*\n|\n/).map((s) => s.trim()).filter(Boolean);
            saveXmasDraft();
        });
        bind("xmasCustomMusicUrl", (e) => {
            xmasData.music.customUrl = e.target.value.trim();
            saveXmasDraft();
            updateChristmasLivePreview();
        });
        bind("xmasCustomMusicStart", (e) => {
            xmasData.music.startSeconds = Math.max(0, parseInt(e.target.value, 10) || 0);
            saveXmasDraft();
        });

        document.querySelectorAll("[data-xmas-tpl]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const tpl = XMAS_GREETING_TEMPLATES[btn.dataset.xmasTpl];
                if (!tpl) return;
                xmasData.greeting.headline = tpl.headline;
                xmasData.greeting.paragraphs = tpl.message.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
                saveXmasDraft();
                syncXmasInputs();
                updateChristmasLivePreview();
                showToast("Đã áp dụng mẫu lời chúc Giáng sinh! 🎄", "success");
            });
        });

        document.querySelectorAll("#xmasMusicModePills .pill-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                xmasData.music.mode = btn.dataset.xmasMusic;
                saveXmasDraft();
                syncXmasInputs();
                updateChristmasLivePreview();
            });
        });

        document.getElementById("btnPreviewChristmas")?.addEventListener("click", () => {
            saveXmasDraft();
            window.open(buildRelativeUrl("christmas.html?preview=local"), "_blank", "noopener");
        });

        document.getElementById("btnSaveChristmas")?.addEventListener("click", saveChristmasCard);

        // Groq AI generator for all 8 Christmas 3D Gift Boxes
        const xmasAiInput = document.getElementById("xmasAiGiftsNote");
        const xmasAiBtn = document.getElementById("btnAiGenerateXmasGifts");

        async function runAiGenerateXmasGifts() {
            if (!xmasAiBtn) return;
            const apiKey = (localStorage.getItem("celebration_groq_api_key") || "").trim();
            if (!apiKey) {
                showToast("Chưa có Groq API Key — hãy bấm 'Tạo lời chúc' → mở mục Cài đặt Groq AI để dán Key miễn phí nhé!", "warning", 4500);
                return;
            }

            const recipient = (document.getElementById("xmasRecipient")?.value || "").trim() || "người thương quý";
            const extraNote = (xmasAiInput?.value || "").trim();
            const origHtml = xmasAiBtn.innerHTML;
            xmasAiBtn.disabled = true;
            xmasAiBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>AI đang viết 8 hộp quà...</span>';

            const systemPrompt =
                "Bạn là nhà viết thiệp Giáng Sinh tiếng Việt tinh tế, giàu cảm xúc. " +
                "Hãy trả về DUY NHẤT một mảng JSON gồm đúng 8 phần tử tương ứng 8 hộp quà Noel khác nhau. " +
                "Mỗi phần tử có đúng 2 khóa: \"name\" (tên hộp quà 2-5 từ thật thơ mộng) và \"wish\" (lời chúc Giáng Sinh 1-2 câu ấm áp, ~20-40 từ, có 1-2 emoji tinh tế). " +
                "Không giải thích thêm, không bọc markdown.";
            const userPrompt =
                `Viết nội dung cho 8 hộp quà Giáng Sinh 3D:\n` +
                `- Người nhận: ${recipient}\n` +
                `- Phong cách / ghi chú: ${extraNote || "Ấm áp, chân thành, ngập tràn không khí Noel"}\n` +
                `- Mỗi hộp quà mang một chủ đề nhỏ riêng (hơi ấm, bình an, kỷ niệm, niềm vui, sức khỏe, ước mơ, yêu thương, năm mới).\n` +
                `Trả về đúng mảng JSON 8 phần tử [{ "name": "...", "wish": "..." }, ...].`;

            const callGroq = (modelId) =>
                fetch("https://api.groq.com/openai/v1/chat/completions", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: modelId,
                        temperature: 0.85,
                        max_tokens: 2000,
                        messages: [
                            { role: "system", content: systemPrompt },
                            { role: "user", content: userPrompt }
                        ]
                    })
                });

            try {
                let model = localStorage.getItem("celebration_groq_model") || "llama-3.1-8b-instant";
                let res = await callGroq(model);

                if (!res.ok && (res.status === 400 || res.status === 404) && window.WishGenerator?.fetchAvailableGroqModels) {
                    const live = await window.WishGenerator.fetchAvailableGroqModels(apiKey);
                    const fb = live.find((m) => m.id !== model) || live[0];
                    if (fb) {
                        model = fb.id;
                        localStorage.setItem("celebration_groq_model", model);
                        res = await callGroq(model);
                    }
                }

                if (!res.ok) {
                    let detail = "";
                    try {
                        detail = (await res.json())?.error?.message || "";
                    } catch (_) { }
                    throw new Error(detail || `Lỗi Groq API (HTTP ${res.status})`);
                }

                let data = await res.json();
                let raw = String(data?.choices?.[0]?.message?.content || "")
                    .replace(/<think>[\s\S]*?<\/think>/gi, "")
                    .replace(/```(?:json)?/gi, "")
                    .replace(/```/g, "")
                    .trim();

                if (!raw && model !== "llama-3.1-8b-instant") {
                    const retry = await callGroq("llama-3.1-8b-instant");
                    if (retry.ok) {
                        data = await retry.json();
                        raw = String(data?.choices?.[0]?.message?.content || "")
                            .replace(/<think>[\s\S]*?<\/think>/gi, "")
                            .replace(/```(?:json)?/gi, "")
                            .replace(/```/g, "")
                            .trim();
                    }
                }

                const start = raw.indexOf("[");
                const end = raw.lastIndexOf("]");
                if (start === -1 || end <= start) {
                    throw new Error("Groq AI chưa trả về đúng định dạng 8 hộp quà, hãy thử bấm lại!");
                }
                const parsed = JSON.parse(raw.slice(start, end + 1));
                if (!Array.isArray(parsed) || !parsed.length) {
                    throw new Error("Không đọc được danh sách hộp quà từ Groq AI!");
                }

                xmasData.gifts.forEach((gift, idx) => {
                    const item = parsed[idx];
                    if (!item) return;
                    if (item.name && String(item.name).trim()) {
                        gift.name = String(item.name).trim().slice(0, 40);
                    }
                    if (item.wish && String(item.wish).trim()) {
                        gift.wish = String(item.wish).trim().slice(0, 420);
                    }
                });

                saveXmasDraft();
                renderXmasGiftsEditor();
                updateChristmasLivePreview();
                showToast("🤖 Groq AI đã viết xong tên & lời chúc cho cả 8 hộp quà! 🎁✨", "success", 3600);
            } catch (err) {
                console.error("[Christmas / Groq AI Gifts]", err);
                showToast(err.message || "Không tạo được nội dung hộp quà!", "error", 4200);
            } finally {
                xmasAiBtn.disabled = false;
                xmasAiBtn.innerHTML = origHtml;
            }
        }

        xmasAiBtn?.addEventListener("click", runAiGenerateXmasGifts);
        xmasAiInput?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                runAiGenerateXmasGifts();
            }
        });
        document.querySelectorAll("[data-xmas-ai-preset]").forEach((chip) => {
            chip.addEventListener("click", () => {
                if (xmasAiInput) xmasAiInput.value = chip.dataset.xmasAiPreset || "";
                runAiGenerateXmasGifts();
            });
        });
    }

    // ===== SMART DATE PICKER + AGE AUTO-CALC =====
    function initDatePicker() {
        const picker = document.getElementById("birthDatePicker");
        const dateInput = document.getElementById("date");
        const ageInput = document.getElementById("age");

        picker.addEventListener("change", () => {
            if (!picker.value) return;
            const [yyyy, mm, dd] = picker.value.split("-");
            if (!yyyy || !mm || !dd) return;
            dateInput.value = `${dd}.${mm}.${yyyy.slice(-2)}`;

            const birthYear = parseInt(yyyy, 10);
            const now = new Date();
            const calcAge = now.getFullYear() - birthYear;
            if (calcAge >= 1 && calcAge <= 120) {
                ageInput.value = String(calcAge);
            }
            saveBirthdayDraft();
            updateLivePreview();
            showToast(`Đã điền ngày sinh ${dateInput.value} & gợi ý tuổi ${ageInput.value}`, "info", 2200);
        });
    }

    // ===== 2-STEP FESTIVE QR & CUSTOM JPG/PNG FRAME STUDIO (TAB ĐÃ TẠO) =====
    const qrStudioState = {
        url: "",
        caption: "Quét để mở thiệp chúc mừng ✨",
        userEditedCaption: false,
        category: "all", // "custom" | "all" | "christmas" | "newyear" | "birthday" | "general"
        frameId: "xmas-blender-tree",
        qrColor: "auto",
        ratio: "portrait", // "portrait" (1080x1350) | "square" (1080x1080)
        step2Open: false,
        // Custom uploaded JPG/PNG frame editor state
        customImage: null,
        customFileName: "",
        qrX: 0.5,
        qrY: 0.5,
        qrScale: 0.42,
        qrRotation: 0,
        qrRadius: 18,
        qrPadPct: 0.08,
        qrWhiteBg: false,
        qrShadow: false,
        layerMode: "above", // "above" | "behind" (dưới khung PNG trong suốt)
        showCaption: false,
        captionColor: "#ffffff",
        snapX: false,
        snapY: false
    };

    let lastCustomQrGeom = null;

    function isCustomQrMode() {
        return qrStudioState.category === "custom";
    }

    function populateQrQuickLinkSelect() {
        const sel = document.getElementById("qrQuickLinkSelect");
        if (!sel) return;
        const prev = sel.value;
        sel.innerHTML = `<option value="">— Hoặc tự nhập đường link / văn bản bất kỳ bên dưới —</option>`;
        historyItems.forEach((item, idx) => {
            const opt = document.createElement("option");
            const emoji = item.type === "birthday" ? "🎂" : item.type === "christmas" ? "🎄" : "🎆";
            opt.value = String(idx);
            opt.textContent = `${emoji} ${item.label} (ID: ${item.id})`;
            sel.appendChild(opt);
        });
        if (prev && sel.querySelector(`option[value="${prev}"]`)) {
            sel.value = prev;
        }
    }

    function syncCustomSlidersUI() {
        const setPair = (inputId, labelId, val, suffix) => {
            const inp = document.getElementById(inputId);
            const lbl = document.getElementById(labelId);
            if (inp) inp.value = String(val);
            if (lbl) lbl.textContent = `${val}${suffix}`;
        };
        setPair("qrCustomScale", "qrCustomScaleVal", Math.round(qrStudioState.qrScale * 100), "%");
        setPair("qrCustomX", "qrCustomXVal", Math.round(qrStudioState.qrX * 100), "%");
        setPair("qrCustomY", "qrCustomYVal", Math.round(qrStudioState.qrY * 100), "%");
        setPair("qrCustomRot", "qrCustomRotVal", Math.round(qrStudioState.qrRotation), "°");
        setPair("qrCustomRadius", "qrCustomRadiusVal", Math.round(qrStudioState.qrRadius), "px");
        setPair("qrCustomPad", "qrCustomPadVal", Math.round(qrStudioState.qrPadPct * 100), "%");

        const whiteBgEl = document.getElementById("qrCustomWhiteBg");
        const shadowEl = document.getElementById("qrCustomShadow");
        const showCapEl = document.getElementById("qrCustomShowCaption");
        const capColorEl = document.getElementById("qrCustomCaptionColor");
        if (whiteBgEl) whiteBgEl.checked = qrStudioState.qrWhiteBg;
        if (shadowEl) shadowEl.checked = qrStudioState.qrShadow;
        if (showCapEl) showCapEl.checked = qrStudioState.showCaption;
        if (capColorEl) capColorEl.value = qrStudioState.captionColor;
        document.getElementById("qrCustomCaptionColorRow")?.classList.toggle("hidden", !qrStudioState.showCaption);

        document.querySelectorAll("#qrLayerModePills [data-qr-layer]").forEach((b) => {
            b.classList.toggle("active", b.dataset.qrLayer === qrStudioState.layerMode);
        });
    }

    function syncQrModeVisibility() {
        const customMode = isCustomQrMode();
        const hasCustomImg = Boolean(qrStudioState.customImage);

        document.getElementById("qrFrameGrid")?.classList.toggle("hidden", customMode);
        document.getElementById("qrCustomFrameBox")?.classList.toggle("hidden", !customMode);
        document.getElementById("qrCustomControlsBody")?.classList.toggle("hidden", !hasCustomImg);
        document.getElementById("qrPresetRatioGroup")?.classList.toggle("hidden", customMode);
        document.getElementById("qrStep2CaptionGroup")?.classList.toggle("hidden", customMode && !qrStudioState.showCaption);

        const canvas = document.getElementById("qrLivePreviewCanvas");
        if (canvas) {
            canvas.classList.toggle("is-custom-interactive", customMode && hasCustomImg);
        }

        const badge = document.getElementById("qrPreviewModeBadge");
        if (badge) {
            badge.textContent = customMode && hasCustomImg ? "KÉO THẢ QR" : "LIVE";
        }
    }

    function renderQrCategoryTabs() {
        const container = document.getElementById("qrCategoryTabs");
        const cats = window.QR_FRAME_CATEGORIES || [];
        if (!container) return;
        container.innerHTML = "";

        cats.forEach((cat) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "qr-cat-tab" + (cat.id === qrStudioState.category ? " active" : "");
            btn.setAttribute("role", "tab");
            btn.setAttribute("aria-selected", String(cat.id === qrStudioState.category));
            btn.innerHTML = `<span>${cat.icon}</span><span>${escapeHtml(cat.label)}</span>`;
            btn.addEventListener("click", () => {
                qrStudioState.category = cat.id;
                if (cat.id === "custom" || cat.id === "all") {
                    renderQrCategoryTabs();
                    syncQrModeVisibility();
                    if (cat.id === "all") renderQrFrameGrid();
                    updateQrLivePreview();
                    return;
                }
                const firstInCat = (window.FRAMES_CONFIG || []).find((f) => f.category === cat.id);
                if (firstInCat) {
                    selectQrFrame(firstInCat.id, false);
                } else {
                    renderQrCategoryTabs();
                    syncQrModeVisibility();
                    renderQrFrameGrid();
                }
            });
            container.appendChild(btn);
        });
    }

    function renderQrFrameGrid() {
        const grid = document.getElementById("qrFrameGrid");
        const allFrames = window.FRAMES_CONFIG || [];
        const frames =
            qrStudioState.category === "all"
                ? allFrames
                : allFrames.filter((f) => f.category === qrStudioState.category);
        if (!grid) return;
        grid.innerHTML = "";

        frames.forEach((frame) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "qr-frame-card" + (!isCustomQrMode() && frame.id === qrStudioState.frameId ? " active" : "");

            const thumb = document.createElement("canvas");
            thumb.width = 220;
            thumb.height = 220;

            const drawThumb = () => {
                window.renderFestiveQrToCanvas?.(thumb, {
                    frameId: frame.id,
                    text: qrStudioState.url || "https://happy-bithday-olive.vercel.app",
                    qrColor: qrStudioState.qrColor,
                    caption: "",
                    isThumbnail: true,
                    onAssetLoaded: drawThumb
                });
            };
            drawThumb();

            const nameEl = document.createElement("span");
            nameEl.className = "qr-frame-card-name";
            nameEl.textContent = frame.name;

            card.append(thumb, nameEl);
            card.addEventListener("click", () => selectQrFrame(frame.id, true));
            grid.appendChild(card);
        });
    }

    function renderQrColorSwatches() {
        const wrap = document.getElementById("qrColorSwatches");
        const presets = window.QR_COLOR_PRESETS || [];
        if (!wrap) return;
        wrap.innerHTML = "";

        presets.forEach((p) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "qr-color-btn" + (p.color === qrStudioState.qrColor ? " active" : "");
            const dotStyle =
                p.color === "auto"
                    ? "background: conic-gradient(#dc2626, #f59e0b, #10b981, #3b82f6, #ec4899, #dc2626);"
                    : `background:${p.color};`;
            btn.innerHTML = `<span class="qr-color-dot" style="${dotStyle}"></span><span>${escapeHtml(p.label)}</span>`;
            btn.addEventListener("click", () => {
                qrStudioState.qrColor = p.color;
                renderQrColorSwatches();
                if (!isCustomQrMode()) renderQrFrameGrid();
                updateQrLivePreview();
            });
            wrap.appendChild(btn);
        });
    }

    function selectQrFrame(frameId, keepAllCategory = false) {
        const frame = (window.FRAMES_CONFIG || []).find((f) => f.id === frameId);
        if (!frame) return;
        qrStudioState.frameId = frame.id;
        if (!keepAllCategory || qrStudioState.category !== "all") {
            qrStudioState.category = frame.category;
        }

        if (!qrStudioState.userEditedCaption) {
            qrStudioState.caption = frame.defaultCaption || "Quét để mở thiệp";
            const c1 = document.getElementById("qrStudioCaption");
            const c2 = document.getElementById("qrStep2Caption");
            if (c1) c1.value = qrStudioState.caption;
            if (c2) c2.value = qrStudioState.caption;
        }

        syncQrModeVisibility();
        renderQrCategoryTabs();
        renderQrFrameGrid();
        updateQrLivePreview();
    }

    function updateQrLivePreview() {
        const canvas = document.getElementById("qrLivePreviewCanvas");
        if (!canvas) return;
        const labelEl = document.getElementById("qrActiveFrameLabel");
        const dlLabel = document.getElementById("qrDownloadBtnLabel");

        if (isCustomQrMode()) {
            if (qrStudioState.customImage && typeof window.renderCustomFrameQrToCanvas === "function") {
                const img = qrStudioState.customImage;
                const nw = img.naturalWidth || img.width || 1080;
                const nh = img.naturalHeight || img.height || 1080;
                const previewMax = 620;
                const scale = previewMax / Math.max(nw, nh);
                const pw = Math.max(200, Math.round(nw * scale));
                const ph = Math.max(200, Math.round(nh * scale));
                if (canvas.width !== pw || canvas.height !== ph) {
                    canvas.width = pw;
                    canvas.height = ph;
                }

                if (labelEl) {
                    labelEl.innerHTML = `<i class="fas fa-image"></i> ${escapeHtml(qrStudioState.customFileName || "Khung ảnh tự tải")} (${nw}×${nh})`;
                }
                if (dlLabel) {
                    dlLabel.textContent = "Tải ảnh khung tự tải + QR (PNG)";
                }

                lastCustomQrGeom = window.renderCustomFrameQrToCanvas(canvas, {
                    bgImage: img,
                    text: qrStudioState.url || window.location.href,
                    qrColor: qrStudioState.qrColor,
                    qrX: qrStudioState.qrX,
                    qrY: qrStudioState.qrY,
                    qrScale: qrStudioState.qrScale,
                    qrRotation: qrStudioState.qrRotation,
                    qrRadius: qrStudioState.qrRadius,
                    qrPadPct: qrStudioState.qrPadPct,
                    qrShadow: qrStudioState.qrShadow,
                    qrBgOpacity: qrStudioState.qrWhiteBg ? 1 : 0,
                    layerMode: qrStudioState.layerMode,
                    showCaption: qrStudioState.showCaption,
                    caption: qrStudioState.caption,
                    captionColor: qrStudioState.captionColor,
                    showEditorOverlay: true,
                    snapX: qrStudioState.snapX,
                    snapY: qrStudioState.snapY
                });
            } else {
                // Friendly prompt placeholder until user selects a JPG/PNG frame
                canvas.width = 540;
                canvas.height = 540;
                const ctx = canvas.getContext("2d");
                ctx.fillStyle = "#12172c";
                ctx.fillRect(0, 0, 540, 540);
                ctx.strokeStyle = "rgba(251,191,36,0.45)";
                ctx.lineWidth = 3;
                ctx.setLineDash([12, 8]);
                ctx.strokeRect(26, 26, 488, 488);
                ctx.setLineDash([]);
                ctx.fillStyle = "#fde68a";
                ctx.font = "700 22px 'Be Vietnam Pro', sans-serif";
                ctx.textAlign = "center";
                ctx.fillText("Chưa chọn khung ảnh JPG / PNG", 270, 250);
                ctx.fillStyle = "#94a3b8";
                ctx.font = "500 16px 'Be Vietnam Pro', sans-serif";
                ctx.fillText("Hãy bấm 'Chọn ảnh khung' ở bên trái để tải lên", 270, 290);
                if (labelEl) labelEl.innerHTML = `<i class="fas fa-image"></i> Tự tải khung ảnh JPG / PNG`;
                lastCustomQrGeom = null;
            }
            return;
        }

        if (typeof window.renderFestiveQrToCanvas !== "function") return;
        lastCustomQrGeom = null;
        if (dlLabel) dlLabel.textContent = "Tải ảnh khung + mã QR (PNG)";

        const isSquare = qrStudioState.ratio === "square";
        const targetW = 540;
        const targetH = isSquare ? 540 : 675;
        if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
        }

        const frame = (window.FRAMES_CONFIG || []).find((f) => f.id === qrStudioState.frameId) || (window.FRAMES_CONFIG || [])[0];
        if (labelEl && frame) {
            labelEl.innerHTML = `<i class="fas fa-sparkles"></i> ${escapeHtml(frame.name)}`;
        }

        window.renderFestiveQrToCanvas(canvas, {
            frameId: qrStudioState.frameId,
            text: qrStudioState.url || window.location.href,
            qrColor: qrStudioState.qrColor,
            caption: qrStudioState.caption,
            isThumbnail: false,
            onAssetLoaded: () => updateQrLivePreview()
        });
    }

    function loadCustomFrameFile(file) {
        if (!file || !file.type.startsWith("image/")) {
            showToast("Vui lòng chọn tệp hình ảnh định dạng JPG, PNG hoặc WebP!", "warning");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                qrStudioState.customImage = img;
                qrStudioState.customFileName = file.name;
                qrStudioState.category = "custom";
                qrStudioState.qrX = 0.5;
                qrStudioState.qrY = 0.5;
                qrStudioState.qrScale = 0.42;
                qrStudioState.qrRotation = 0;

                // Auto-detect PNG transparency hint: keep "above" default, user can flip to "behind" in 1 click
                const nameEl = document.getElementById("qrCustomFileName");
                if (nameEl) {
                    nameEl.textContent = `✓ Đã tải: ${file.name} (${img.naturalWidth}×${img.naturalHeight})`;
                }

                // Ensure we have a URL so Step 2 opens cleanly right away
                const urlInput = document.getElementById("qrStudioUrl");
                if (urlInput && !urlInput.value.trim()) {
                    const fallbackUrl = historyItems[0]?.url || window.location.href;
                    urlInput.value = fallbackUrl;
                    qrStudioState.url = fallbackUrl;
                } else if (urlInput) {
                    qrStudioState.url = urlInput.value.trim();
                }

                qrStudioState.step2Open = true;
                document.getElementById("qrStep2Panel")?.classList.remove("hidden");
                syncCustomSlidersUI();
                renderQrCategoryTabs();
                renderQrColorSwatches();
                syncQrModeVisibility();
                updateQrLivePreview();

                setTimeout(() => {
                    document.getElementById("qrStep2Panel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }, 80);
                showToast("Đã tải khung ảnh lên! Hãy kéo thả mã QR trực tiếp trên ảnh để căn chỉnh nhé 🖼️", "success", 3800);
            };
            img.onerror = () => showToast("Không đọc được tệp ảnh này, hãy thử ảnh khác!", "error");
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    }

    function initCustomCanvasPointerControls() {
        const canvas = document.getElementById("qrLivePreviewCanvas");
        if (!canvas) return;

        let dragAction = null; // "move" | "resize" | null
        let dragOffsetX = 0;
        let dragOffsetY = 0;

        function getCanvasPoint(e) {
            const rect = canvas.getBoundingClientRect();
            return {
                x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
                y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height
            };
        }

        function hitTestCustomQr(px, py) {
            if (!isCustomQrMode() || !qrStudioState.customImage || !lastCustomQrGeom) return null;
            const g = lastCustomQrGeom;
            const dx = px - g.cx;
            const dy = py - g.cy;
            const cos = Math.cos(-g.rotRad);
            const sin = Math.sin(-g.rotRad);
            const lx = dx * cos - dy * sin;
            const ly = dx * sin + dy * cos;

            const distHandle = Math.hypot(lx - g.qrSize / 2, ly - g.qrSize / 2);
            if (distHandle <= g.handleR * 1.55) return "resize";
            if (Math.abs(lx) <= g.qrSize / 2 + 12 && Math.abs(ly) <= g.qrSize / 2 + 12) return "move";
            return null;
        }

        canvas.addEventListener("pointerdown", (e) => {
            if (!isCustomQrMode() || !qrStudioState.customImage) return;
            const pt = getCanvasPoint(e);
            const hit = hitTestCustomQr(pt.x, pt.y);
            if (!hit) return;

            dragAction = hit;
            if (hit === "move" && lastCustomQrGeom) {
                dragOffsetX = pt.x - lastCustomQrGeom.cx;
                dragOffsetY = pt.y - lastCustomQrGeom.cy;
            }
            canvas.classList.add("is-dragging");
            try {
                canvas.setPointerCapture(e.pointerId);
            } catch (_) { }
            e.preventDefault();
        });

        canvas.addEventListener("pointermove", (e) => {
            if (!isCustomQrMode() || !qrStudioState.customImage) return;
            const pt = getCanvasPoint(e);

            if (!dragAction) {
                const hit = hitTestCustomQr(pt.x, pt.y);
                canvas.classList.toggle("is-resize-hover", hit === "resize");
                return;
            }

            if (dragAction === "move") {
                let nx = (pt.x - dragOffsetX) / canvas.width;
                let ny = (pt.y - dragOffsetY) / canvas.height;
                nx = Math.max(0.05, Math.min(0.95, nx));
                ny = Math.max(0.05, Math.min(0.95, ny));

                // Magnetic center snap (±1.6% deadzone)
                if (Math.abs(nx - 0.5) < 0.016) {
                    nx = 0.5;
                    qrStudioState.snapX = true;
                } else {
                    qrStudioState.snapX = false;
                }
                if (Math.abs(ny - 0.5) < 0.016) {
                    ny = 0.5;
                    qrStudioState.snapY = true;
                } else {
                    qrStudioState.snapY = false;
                }

                qrStudioState.qrX = nx;
                qrStudioState.qrY = ny;
                syncCustomSlidersUI();
                updateQrLivePreview();
            } else if (dragAction === "resize" && lastCustomQrGeom) {
                const dist = Math.hypot(pt.x - lastCustomQrGeom.cx, pt.y - lastCustomQrGeom.cy);
                const newSize = dist * Math.SQRT2;
                const minDim = Math.min(canvas.width, canvas.height);
                qrStudioState.qrScale = Math.max(0.14, Math.min(0.82, newSize / Math.max(1, minDim)));
                syncCustomSlidersUI();
                updateQrLivePreview();
            }
        });

        function finishDrag(e) {
            if (!dragAction) return;
            dragAction = null;
            qrStudioState.snapX = false;
            qrStudioState.snapY = false;
            canvas.classList.remove("is-dragging");
            try {
                if (e.pointerId != null) canvas.releasePointerCapture(e.pointerId);
            } catch (_) { }
            updateQrLivePreview();
        }

        canvas.addEventListener("pointerup", finishDrag);
        canvas.addEventListener("pointercancel", finishDrag);
    }

    function revealQrStep2(shouldScroll = true) {
        const urlInput = document.getElementById("qrStudioUrl");
        const val = (urlInput?.value || "").trim();
        if (!val) {
            showToast("Vui lòng nhập đường link hoặc chọn 1 link đã tạo trước khi tạo mã QR!", "warning");
            urlInput?.focus();
            return;
        }

        qrStudioState.url = val;
        qrStudioState.caption = (document.getElementById("qrStudioCaption")?.value || "").trim();
        const c2 = document.getElementById("qrStep2Caption");
        if (c2) c2.value = qrStudioState.caption;

        qrStudioState.step2Open = true;
        const step2 = document.getElementById("qrStep2Panel");
        step2?.classList.remove("hidden");

        syncCustomSlidersUI();
        renderQrCategoryTabs();
        syncQrModeVisibility();
        if (!isCustomQrMode()) renderQrFrameGrid();
        renderQrColorSwatches();
        updateQrLivePreview();

        if (shouldScroll) {
            setTimeout(() => {
                step2?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }, 60);
        }
    }

    function openFestiveQrForLink(url, label = "", itemType = "general") {
        switchTab("history");
        const urlInput = document.getElementById("qrStudioUrl");
        const cap1 = document.getElementById("qrStudioCaption");
        const cap2 = document.getElementById("qrStep2Caption");

        const catMap = {
            christmas: "christmas",
            birthday: "birthday",
            firework: "newyear"
        };
        const targetCat = isCustomQrMode() && qrStudioState.customImage ? "custom" : catMap[itemType] || "general";
        const firstFrame =
            (window.FRAMES_CONFIG || []).find((f) => f.category === (catMap[itemType] || "general")) ||
            (window.FRAMES_CONFIG || [])[0];

        qrStudioState.url = url || "";
        qrStudioState.category = targetCat;
        if (firstFrame) qrStudioState.frameId = firstFrame.id;
        qrStudioState.userEditedCaption = false;
        qrStudioState.caption =
            itemType === "birthday"
                ? "Quét để mở thiệp sinh nhật 🎂"
                : itemType === "christmas"
                    ? "Quét để mở thiệp Giáng sinh 3D 🎄"
                    : itemType === "firework"
                        ? "Quét để ngắm pháo hoa & lời chúc 🎆"
                        : firstFrame?.defaultCaption || "Quét để mở thiệp";

        if (urlInput) urlInput.value = qrStudioState.url;
        if (cap1) cap1.value = qrStudioState.caption;
        if (cap2) cap2.value = qrStudioState.caption;

        revealQrStep2(false);

        const studioCard = document.getElementById("qrFrameStudioCard");
        setTimeout(() => {
            studioCard?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
        showToast(label ? `Đã nạp mã QR cho "${label}" — chọn khung có sẵn hoặc tự tải ảnh JPG/PNG!` : "Đã tạo mã QR!", "success");
    }

    function initQrFrameStudio() {
        populateQrQuickLinkSelect();
        initCustomCanvasPointerControls();

        const urlInput = document.getElementById("qrStudioUrl");
        const cap1 = document.getElementById("qrStudioCaption");
        const cap2 = document.getElementById("qrStep2Caption");
        const quickSelect = document.getElementById("qrQuickLinkSelect");
        const customFileInput = document.getElementById("qrCustomFrameInput");
        const dropzone = document.getElementById("qrCustomDropzone");

        quickSelect?.addEventListener("change", () => {
            if (quickSelect.value === "") return;
            const item = historyItems[parseInt(quickSelect.value, 10)];
            if (!item) return;
            openFestiveQrForLink(item.url, item.label, item.type);
        });

        document.getElementById("btnGenerateFestiveQr")?.addEventListener("click", () => {
            revealQrStep2(true);
            showToast("Đã tạo mã QR! Bạn có thể chọn mẫu có sẵn hoặc bấm 'Tự tải khung (JPG/PNG)' ✨", "success");
        });

        // File upload triggers (Step 1 pill + Step 2 dropzone + button + drag & drop file!)
        customFileInput?.addEventListener("change", (e) => {
            const f = e.target.files?.[0];
            if (f) loadCustomFrameFile(f);
            e.target.value = "";
        });

        document.getElementById("btnTriggerCustomFrameFile")?.addEventListener("click", (e) => {
            e.stopPropagation();
            customFileInput?.click();
        });

        dropzone?.addEventListener("click", () => customFileInput?.click());
        dropzone?.addEventListener("dragover", (e) => {
            e.preventDefault();
            dropzone.classList.add("is-dragover");
        });
        dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
        dropzone?.addEventListener("drop", (e) => {
            e.preventDefault();
            dropzone.classList.remove("is-dragover");
            const f = e.dataTransfer?.files?.[0];
            if (f) loadCustomFrameFile(f);
        });

        // Quick Center-Align & Reset buttons
        document.getElementById("btnQrCenterBoth")?.addEventListener("click", () => {
            qrStudioState.qrX = 0.5;
            qrStudioState.qrY = 0.5;
            syncCustomSlidersUI();
            updateQrLivePreview();
        });
        document.getElementById("btnQrCenterX")?.addEventListener("click", () => {
            qrStudioState.qrX = 0.5;
            syncCustomSlidersUI();
            updateQrLivePreview();
        });
        document.getElementById("btnQrCenterY")?.addEventListener("click", () => {
            qrStudioState.qrY = 0.5;
            syncCustomSlidersUI();
            updateQrLivePreview();
        });
        document.getElementById("btnQrResetPos")?.addEventListener("click", () => {
            qrStudioState.qrX = 0.5;
            qrStudioState.qrY = 0.5;
            qrStudioState.qrScale = 0.42;
            qrStudioState.qrRotation = 0;
            qrStudioState.qrRadius = 18;
            qrStudioState.qrPadPct = 0.08;
            qrStudioState.qrWhiteBg = false;
            qrStudioState.qrShadow = false;
            syncCustomSlidersUI();
            updateQrLivePreview();
        });

        // Layer Mode (Above JPG/PNG vs Behind Transparent PNG)
        document.querySelectorAll("#qrLayerModePills [data-qr-layer]").forEach((btn) => {
            btn.addEventListener("click", () => {
                qrStudioState.layerMode = btn.dataset.qrLayer;
                syncCustomSlidersUI();
                updateQrLivePreview();
            });
        });

        // Precision Sliders & Checkboxes
        document.getElementById("qrCustomScale")?.addEventListener("input", (e) => {
            qrStudioState.qrScale = Number(e.target.value) / 100;
            document.getElementById("qrCustomScaleVal").textContent = `${e.target.value}%`;
            updateQrLivePreview();
        });
        document.getElementById("qrCustomX")?.addEventListener("input", (e) => {
            qrStudioState.qrX = Number(e.target.value) / 100;
            document.getElementById("qrCustomXVal").textContent = `${e.target.value}%`;
            updateQrLivePreview();
        });
        document.getElementById("qrCustomY")?.addEventListener("input", (e) => {
            qrStudioState.qrY = Number(e.target.value) / 100;
            document.getElementById("qrCustomYVal").textContent = `${e.target.value}%`;
            updateQrLivePreview();
        });
        document.getElementById("qrCustomRot")?.addEventListener("input", (e) => {
            qrStudioState.qrRotation = Number(e.target.value);
            document.getElementById("qrCustomRotVal").textContent = `${e.target.value}°`;
            updateQrLivePreview();
        });
        document.getElementById("qrCustomRadius")?.addEventListener("input", (e) => {
            qrStudioState.qrRadius = Number(e.target.value);
            document.getElementById("qrCustomRadiusVal").textContent = `${e.target.value}px`;
            updateQrLivePreview();
        });
        document.getElementById("qrCustomPad")?.addEventListener("input", (e) => {
            qrStudioState.qrPadPct = Number(e.target.value) / 100;
            document.getElementById("qrCustomPadVal").textContent = `${e.target.value}%`;
            updateQrLivePreview();
        });

        document.getElementById("qrCustomWhiteBg")?.addEventListener("change", (e) => {
            qrStudioState.qrWhiteBg = e.target.checked;
            updateQrLivePreview();
        });
        document.getElementById("qrCustomShadow")?.addEventListener("change", (e) => {
            qrStudioState.qrShadow = e.target.checked;
            updateQrLivePreview();
        });
        document.getElementById("qrCustomShowCaption")?.addEventListener("change", (e) => {
            qrStudioState.showCaption = e.target.checked;
            syncQrModeVisibility();
            syncCustomSlidersUI();
            updateQrLivePreview();
        });
        document.getElementById("qrCustomCaptionColor")?.addEventListener("input", (e) => {
            qrStudioState.captionColor = e.target.value;
            updateQrLivePreview();
        });

        urlInput?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                revealQrStep2(true);
            }
        });

        urlInput?.addEventListener("input", () => {
            qrStudioState.url = urlInput.value.trim();
            if (qrStudioState.step2Open && qrStudioState.url) {
                updateQrLivePreview();
            }
        });

        const syncCaption = (val, otherEl) => {
            qrStudioState.caption = val;
            qrStudioState.userEditedCaption = val.trim().length > 0;
            if (otherEl && otherEl.value !== val) otherEl.value = val;
            if (qrStudioState.step2Open) updateQrLivePreview();
        };

        cap1?.addEventListener("input", () => syncCaption(cap1.value, cap2));
        cap2?.addEventListener("input", () => syncCaption(cap2.value, cap1));

        document.querySelectorAll("#qrRatioPills [data-qr-ratio]").forEach((btn) => {
            btn.addEventListener("click", () => {
                qrStudioState.ratio = btn.dataset.qrRatio;
                document
                    .querySelectorAll("#qrRatioPills [data-qr-ratio]")
                    .forEach((b) => b.classList.toggle("active", b === btn));
                updateQrLivePreview();
            });
        });

        // High-Res PNG Export (handles BOTH Custom Uploaded JPG/PNG AND Built-in Presets!)
        document.getElementById("btnDownloadFramedQr")?.addEventListener("click", async () => {
            if (!qrStudioState.url) {
                showToast("Chưa có nội dung mã QR để tải về!", "warning");
                return;
            }
            try {
                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }
            } catch (_) { }

            const exportCanvas = document.createElement("canvas");
            let fileName = `qr-khung-${qrStudioState.frameId}.png`;

            if (isCustomQrMode()) {
                if (!qrStudioState.customImage) {
                    showToast("Hãy tải lên một ảnh khung JPG / PNG trước khi xuất ảnh!", "warning");
                    return;
                }
                const img = qrStudioState.customImage;
                let ew = img.naturalWidth || img.width || 1080;
                let eh = img.naturalHeight || img.height || 1080;
                const maxSide = 2048;
                const minSide = 1080;
                if (Math.max(ew, eh) > maxSide) {
                    const k = maxSide / Math.max(ew, eh);
                    ew = Math.round(ew * k);
                    eh = Math.round(eh * k);
                } else if (Math.max(ew, eh) < minSide) {
                    const k = minSide / Math.max(ew, eh);
                    ew = Math.round(ew * k);
                    eh = Math.round(eh * k);
                }
                exportCanvas.width = ew;
                exportCanvas.height = eh;

                window.renderCustomFrameQrToCanvas?.(exportCanvas, {
                    bgImage: img,
                    text: qrStudioState.url,
                    qrColor: qrStudioState.qrColor,
                    qrX: qrStudioState.qrX,
                    qrY: qrStudioState.qrY,
                    qrScale: qrStudioState.qrScale,
                    qrRotation: qrStudioState.qrRotation,
                    qrRadius: qrStudioState.qrRadius,
                    qrPadPct: qrStudioState.qrPadPct,
                    qrShadow: qrStudioState.qrShadow,
                    qrBgOpacity: qrStudioState.qrWhiteBg ? 1 : 0,
                    layerMode: qrStudioState.layerMode,
                    showCaption: qrStudioState.showCaption,
                    caption: qrStudioState.caption,
                    captionColor: qrStudioState.captionColor,
                    showEditorOverlay: false
                });
                fileName = "qr-khung-tu-tai.png";
            } else {
                exportCanvas.width = 1080;
                exportCanvas.height = qrStudioState.ratio === "square" ? 1080 : 1350;

                window.renderFestiveQrToCanvas?.(exportCanvas, {
                    frameId: qrStudioState.frameId,
                    text: qrStudioState.url,
                    qrColor: qrStudioState.qrColor,
                    caption: qrStudioState.caption,
                    isThumbnail: false
                });
            }

            const link = document.createElement("a");
            link.download = fileName;
            link.href = exportCanvas.toDataURL("image/png");
            link.click();
            showToast(`Đã tải ảnh khung + mã QR sắc nét (${exportCanvas.width}×${exportCanvas.height} PNG)! 🎉`, "success");
        });

        document.getElementById("btnDownloadRawQr")?.addEventListener("click", () => {
            if (!qrStudioState.url) {
                showToast("Chưa có nội dung mã QR để tải về!", "warning");
                return;
            }
            const activeFrame = (window.FRAMES_CONFIG || []).find((f) => f.id === qrStudioState.frameId);
            const rawColor =
                !qrStudioState.qrColor || qrStudioState.qrColor === "auto"
                    ? isCustomQrMode()
                        ? "#111827"
                        : activeFrame?.qrColor || "#111827"
                    : qrStudioState.qrColor;
            const dataUrl = window.exportRawQrDataUrl?.(qrStudioState.url, rawColor, 1000, true);
            if (!dataUrl) return;
            const link = document.createElement("a");
            link.download = "qr-trong-suot.png";
            link.href = dataUrl;
            link.click();
            showToast("Đã tải riêng mã QR PNG phông nền trong suốt (1000×1000)!", "success");
        });

        document.getElementById("btnCopyStudioQrUrl")?.addEventListener("click", () => {
            if (qrStudioState.url) copyText(qrStudioState.url);
        });
    }

    // ===== CROSS-MODULE BRIDGE (wish-generator.js, memory-book.js) =====
    function initCelebrationBridge() {
        window.CelebrationBridge = {
            showToast,
            copyText,
            escapeHtml,
            generateShortId,
            buildRelativeUrl,
            renderShareResult,
            openFestiveQrForLink,
            getHistory: () => historyItems,
            addHistoryEntry,
            renderHistory,
            addBirthdayWish: (text) => addWish(text),
            addFireworkWish: (text) => addFireworkWish(text),
            addChristmasParagraph: (text) => {
                const cur = Array.isArray(xmasData.greeting.paragraphs) ? xmasData.greeting.paragraphs.filter(Boolean) : [];
                xmasData.greeting.paragraphs = [...cur, text];
                saveXmasDraft();
                syncXmasInputs();
                updateChristmasLivePreview();
            }
        };
        document.dispatchEvent(new CustomEvent("celebration-bridge-ready"));
    }

    // ===== WIRE EVENTS & INIT =====
    function initEvents() {
        ["name", "age", "date", "title", "avatarUrl", "coverBadge", "coverKicker", "coverSubtitle", "coverButtonText", "secretLetter", "fireworkLink", "customMusicUrl", "customMusicName", "customMusicStart"].forEach(
            (id) => {
                const el = document.getElementById(id);
                if (!el) return;
                el.addEventListener("input", () => {
                    if (id === "avatarUrl") {
                        uploadedAvatarDataUrl = "";
                        updateAvatarUploadUI();
                    }
                    saveBirthdayDraft();
                    if (id === "customMusicUrl" || id === "customMusicName" || id === "customMusicStart") {
                        updateMusicUI();
                    } else {
                        updateLivePreview();
                    }
                });
            }
        );

        document.getElementById("avatarFileInput")?.addEventListener("change", async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
                const dataUrl = await compressUploadedImage(file, 560, 0.78);
                setActiveAvatarUrl(dataUrl);
                saveBirthdayDraft();
                updateLivePreview();
                showToast("Đã tải ảnh đại diện từ thiết bị! 📸", "success");
            } catch (_) {
                showToast("Không đọc được tệp ảnh này!", "error");
            }
            e.target.value = "";
        });

        document.getElementById("btnClearAvatar")?.addEventListener("click", () => {
            setActiveAvatarUrl("");
            saveBirthdayDraft();
            updateLivePreview();
            showToast("Đã xóa ảnh đại diện", "info");
        });

        document.getElementById("coverBgFileInput")?.addEventListener("change", async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
                const dataUrl = await compressUploadedImage(file, 720, 0.76);
                uploadedCoverBgDataUrl = dataUrl;
                updateCoverBgUploadUI();
                saveBirthdayDraft();
                showToast("Đã tải ảnh nền bìa từ thiết bị! 🖼️", "success");
            } catch (_) {
                showToast("Không đọc được tệp ảnh này!", "error");
            }
            e.target.value = "";
        });

        document.getElementById("btnClearCoverBg")?.addEventListener("click", () => {
            uploadedCoverBgDataUrl = "";
            updateCoverBgUploadUI();
            saveBirthdayDraft();
            showToast("Đã xóa ảnh nền bìa", "info");
        });

        document.getElementById("birthdayForm").addEventListener("submit", handleBirthdaySubmit);
        document.getElementById("btnAddWish").addEventListener("click", () => addWish());

        document.getElementById("btnClearBirthdayWishes").addEventListener("click", async () => {
            if (!wishes.length) return;
            const ok = await showConfirm("Xóa tất cả lời chúc sinh nhật hiện tại?", "Xóa lời chúc");
            if (!ok) return;
            wishes = [];
            saveBirthdayDraft();
            renderWishes();
            showToast("Đã xóa hết lời chúc sinh nhật", "info");
        });

        document.getElementById("btnResetBirthdayForm").addEventListener("click", async () => {
            const ok = await showConfirm(
                "Đặt lại toàn bộ biểu mẫu sinh nhật và xóa các lời chúc nháp?",
                "Xóa bản nháp"
            );
            if (!ok) return;
            localStorage.removeItem(KEYS.bdayDraft);
            localStorage.removeItem(KEYS.bdayWishes);
            document.getElementById("birthdayForm").reset();
            setActiveAvatarUrl("");
            document.getElementById("title").value = "Chúc mừng sinh nhật";
            selectedTheme = "rose";
            selectedFinaleEffect = "heart";
            selectedCoverStyle = "luxury";
            uploadedCoverBgDataUrl = "";
            setEditLinkMode("birthday", null);
            updateCoverBgUploadUI();
            musicMode = "default";
            wishes = [];
            document.getElementById("result").classList.add("hidden");
            renderThemeSelector();
            renderFinaleEffectSelector();
            renderCoverStyleSelector();
            updateMusicUI();
            renderWishes();
            showToast("Đã đặt lại biểu mẫu sinh nhật", "info");
        });

        document.getElementById("btnPreviewBirthday").addEventListener("click", () => {
            const data = collectBirthdayData(false);
            localStorage.setItem("birthday_test", JSON.stringify(data));
            window.open(buildRelativeUrl("home.html?preview=local"), "_blank", "noopener");
        });

        function triggerSaveForType(type) {
            if (type === "birthday") {
                document.getElementById("btnSubmitBirthday")?.click();
            } else if (type === "firework") {
                saveFireworkData();
            } else if (type === "christmas") {
                saveChristmasCard();
            }
        }

        // Quick Save & Cancel Edit Mode buttons + Floating Save Bar + Load Existing Link by URL/ID
        document.querySelectorAll("[data-save-edit]").forEach((btn) => {
            btn.addEventListener("click", () => triggerSaveForType(btn.dataset.saveEdit));
        });

        document.getElementById("btnFloatingSaveEdit")?.addEventListener("click", () => {
            const type = document.getElementById("floatingEditSaveBar")?.dataset.editType || getCurrentActiveTab();
            triggerSaveForType(type);
        });

        document.getElementById("btnFloatingCancelEdit")?.addEventListener("click", () => {
            const type = document.getElementById("floatingEditSaveBar")?.dataset.editType || getCurrentActiveTab();
            setEditLinkMode(type, null);
            showToast("Đã chuyển về chế độ tạo link mới!", "info");
        });

        document.querySelectorAll("[data-cancel-edit]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const type = btn.dataset.cancelEdit;
                setEditLinkMode(type, null);
                showToast("Đã chuyển về chế độ tạo link mới!", "info");
            });
        });

        const existingLinkInput = document.getElementById("editExistingLinkInput");
        document.getElementById("btnLoadExistingLink")?.addEventListener("click", () => {
            loadExistingLinkByUrlOrId(existingLinkInput?.value || "");
        });
        existingLinkInput?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                loadExistingLinkByUrlOrId(existingLinkInput.value);
            }
        });

        document.getElementById("btnAttachLastFirework").addEventListener("click", () => {
            if (lastCreatedFireworkUrl) attachFireworkToBirthday(lastCreatedFireworkUrl);
        });

        // Quick 1-click Birthday template chips (adds 4 fresh wishes from matching category)
        document.querySelectorAll("[data-bday-tpl]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const cat = (window.BIRTHDAY_WISH_CATEGORIES || []).find((c) => c.id === btn.dataset.bdayTpl);
                if (!cat) return;
                const existing = new Set(wishes.map((w) => w.trim()));
                const toAdd = cat.wishes.filter((line) => !existing.has(line)).slice(0, 4);
                wishes.push(...toAdd);
                saveBirthdayDraft();
                renderWishes();
                showToast(
                    toAdd.length > 0
                        ? `Đã thêm ${toAdd.length} lời chúc mẫu "${cat.label}"!`
                        : `Các câu tiêu biểu của "${cat.label}" đã có sẵn — mở Thư Viện để chọn thêm!`,
                    toAdd.length > 0 ? "success" : "info"
                );
            });
        });

        // Firework extended config events
        const fwTitleInput = document.getElementById("fireworkTitle");
        fwTitleInput.value = localStorage.getItem(KEYS.fwTitle) || "";
        fwTitleInput.addEventListener("input", () => {
            localStorage.setItem(KEYS.fwTitle, fwTitleInput.value);
            updateFireworkLivePreview();
        });

        document.getElementById("fwDefaultShell").addEventListener("change", (e) => {
            fwConfig.defaultShell = e.target.value;
            saveFwConfig();
            updateFireworkLivePreview();
        });

        document.getElementById("fwCountdownMode").addEventListener("change", (e) => {
            fwConfig.countdownMode = e.target.value;
            document
                .getElementById("fwCountdownDateGroup")
                .classList.toggle("hidden", fwConfig.countdownMode !== "target");
            saveFwConfig();
            updateFireworkLivePreview();
        });

        document.getElementById("fwCountdownTarget").addEventListener("input", (e) => {
            fwConfig.countdownTarget = e.target.value;
            saveFwConfig();
            updateFireworkLivePreview();
        });

        document.getElementById("fwOpeningSalvo").addEventListener("change", (e) => {
            fwConfig.openingSalvo = e.target.checked;
            saveFwConfig();
        });

        document.getElementById("fwMusicUrl").addEventListener("input", (e) => {
            fwConfig.musicUrl = e.target.value.trim();
            const yt = window.parseYouTubeUrl?.(fwConfig.musicUrl);
            const startInput = document.getElementById("fwMusicStart");
            if (yt && yt.startSeconds > 0 && !startInput.value) {
                fwConfig.musicStartSeconds = yt.startSeconds;
                startInput.value = String(yt.startSeconds);
            }
            saveFwConfig();
            updateFwMusicUI();
        });

        document.getElementById("fwMusicStart").addEventListener("input", (e) => {
            fwConfig.musicStartSeconds = Math.max(0, parseInt(e.target.value, 10) || 0);
            saveFwConfig();
            updateFwMusicUI();
        });

        // Sky words input + quick chips
        const wordInput = document.getElementById("fwSkyWordInput");
        document.getElementById("btnAddFwWord").addEventListener("click", () => {
            addFwSkyWord(wordInput.value);
            wordInput.value = "";
            wordInput.focus();
        });
        wordInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                addFwSkyWord(wordInput.value);
                wordInput.value = "";
            }
        });
        document.querySelectorAll("[data-fw-word]").forEach((btn) => {
            btn.addEventListener("click", () => addFwSkyWord(btn.dataset.fwWord));
        });

        // Quick 1-click Firework template chips
        document.querySelectorAll("[data-fw-tpl]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const cat = (window.FIREWORK_WISH_CATEGORIES || []).find((c) => c.id === btn.dataset.fwTpl);
                if (!cat) return;
                const existing = new Set(fireworkWishes.map((w) => w.trim()));
                const toAdd = cat.wishes.filter((line) => !existing.has(line)).slice(0, 4);
                fireworkWishes.push(...toAdd);
                localStorage.setItem(KEYS.fwWishes, JSON.stringify(fireworkWishes));
                renderFireworkWishes();
                showToast(
                    toAdd.length > 0
                        ? `Đã thêm ${toAdd.length} lời chúc pháo hoa "${cat.label}"!`
                        : "Mở Thư Viện Mẫu để chọn thêm nhiều lời chúc khác!",
                    toAdd.length > 0 ? "success" : "info"
                );
            });
        });

        document.getElementById("btnAddFwWish").addEventListener("click", () => addFireworkWish());
        document.getElementById("btnClearFwWishes").addEventListener("click", async () => {
            if (!fireworkWishes.length) return;
            const ok = await showConfirm("Xóa tất cả lời chúc pháo hoa?", "Xóa lời chúc");
            if (!ok) return;
            fireworkWishes = [];
            localStorage.setItem(KEYS.fwWishes, JSON.stringify(fireworkWishes));
            renderFireworkWishes();
            showToast("Đã xóa lời chúc pháo hoa", "info");
        });

        document.getElementById("fwImagesFileInput")?.addEventListener("change", async (e) => {
            await handleFireworkImageFiles(e.target.files);
            e.target.value = "";
        });
        document.getElementById("btnAddFwImage").addEventListener("click", addFireworkImageUrl);
        document.getElementById("btnClearFwImages").addEventListener("click", async () => {
            if (!fireworkImages.length) return;
            const ok = await showConfirm("Xóa tất cả hình ảnh pháo hoa?", "Xóa hình ảnh");
            if (!ok) return;
            fireworkImages = [];
            saveFwImagesDraft();
            renderFireworkImages();
            showToast("Đã xóa danh sách hình ảnh", "info");
        });

        document.getElementById("btnAddFwVideo").addEventListener("click", addFireworkVideoUrl);
        document.getElementById("btnClearFwVideos").addEventListener("click", async () => {
            if (!fireworkVideos.length) return;
            const ok = await showConfirm("Xóa tất cả URL video pháo hoa?", "Xóa video");
            if (!ok) return;
            fireworkVideos = [];
            localStorage.setItem(KEYS.fwVideos, JSON.stringify(fireworkVideos));
            renderFireworkVideos();
            showToast("Đã xóa danh sách video", "info");
        });

        document.getElementById("btnSaveFirework").addEventListener("click", saveFireworkData);

        document.querySelectorAll("#historyFilters .pill-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                activeHistoryFilter = btn.dataset.filter;
                document
                    .querySelectorAll("#historyFilters .pill-btn")
                    .forEach((b) => b.classList.toggle("active", b === btn));
                renderHistory();
            });
        });

        document.getElementById("btnClearHistory").addEventListener("click", async () => {
            if (!historyItems.length) return;
            const signedUser = window.StudioAuth?.getUser?.();
            const ok = await showConfirm(
                signedUser
                    ? "Xóa toàn bộ danh sách link đã lưu trong tài khoản của bạn?"
                    : "Xóa toàn bộ lịch sử link đã lưu trên trình duyệt này?",
                "Xóa lịch sử"
            );
            if (!ok) return;
            historyItems = [];
            persistHistoryItems();
            if (signedUser) {
                await window.StudioAuth.clearAllUserLinks();
            }
            renderHistory();
            showToast("Đã xóa lịch sử", "info");
        });

        window.StudioAuth?.onChange?.((user) => {
            syncHistoryWithSignedUser(user);
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        loadBirthdayDraft();
        initTabs();
        initModals();
        initWishLibraryModal();
        initMusicControls();
        initDatePicker();
        renderThemeSelector();
        renderFinaleEffectSelector();
        renderCoverStyleSelector();
        renderLetterTemplates();
        renderFwSkyThemeSelector();
        syncFwConfigInputs();
        renderFwSkyWords();
        renderFwPortraitsList();
        initPortraitFireworkStudio();
        updateMusicUI();
        renderWishes();
        renderFireworkWishes();
        renderFireworkImages();
        renderFireworkVideos();
        updateHistoryBadge();
        initEvents();
        initQrFrameStudio();
        initCelebrationBridge();
        syncXmasInputs();
        renderXmasGiftsEditor();
        initChristmasEvents();
        updateLivePreview();
        updateFireworkLivePreview();
        updateChristmasLivePreview();
    });
})();
