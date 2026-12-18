/* ============================================================================
   Celebration Studio — Firebase Google & Email Auth + Per-User Cloud Links Sync
   ----------------------------------------------------------------------------
   - Đăng nhập / Đăng ký bằng tài khoản Google (1 chạm) hoặc Email + Mật khẩu
   - Lưu thông tin người dùng tại: users/{uid}/profile
   - Đồng bộ toàn bộ link người dùng đã tạo tại: users/{uid}/links/{type}_{id}
   - Cô lập dữ liệu riêng cho từng tài khoản, chuyển máy/trình duyệt vẫn còn đủ link
   ============================================================================ */

(function () {
    "use strict";

    let currentUser = null;
    let authReadyResolved = false;
    let resolveAuthReady;
    const authReadyPromise = new Promise((r) => {
        resolveAuthReady = r;
    });

    const listeners = new Set();

    function notify(msg, type = "info", duration = 3400) {
        if (window.CelebrationBridge?.showToast) {
            window.CelebrationBridge.showToast(msg, type, duration);
        } else {
            console.log(`[Auth:${type}]`, msg);
        }
    }

    function escapeHtml(str) {
        return String(str || "").replace(/[&<>"']/g, (c) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c]));
    }

    function sanitizeLinkKey(type, id) {
        return `${String(type || "item").replace(/[^a-zA-Z0-9_-]/g, "")}_${String(id || "").replace(/[^a-zA-Z0-9_-]/g, "")}`;
    }

    function friendlyAuthError(err) {
        const code = err?.code || "";
        if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
            return "Bạn đã đóng cửa sổ đăng nhập Google.";
        }
        if (code === "auth/popup-blocked") {
            return "Trình duyệt chặn cửa sổ bật lên — đang chuyển sang đăng nhập toàn trang...";
        }
        if (code === "auth/unauthorized-domain") {
            return `Tên miền "${window.location.hostname}" chưa được thêm vào Authorized Domains trong Firebase Console (Authentication → Settings → Authorized domains).`;
        }
        if (code === "auth/operation-not-allowed") {
            return "Chưa bật phương thức đăng nhập này trong Firebase Console (Authentication → Sign-in method → bật Google / Email).";
        }
        if (code === "auth/email-already-in-use") {
            return "Email này đã được đăng ký — hãy chuyển sang tab Đăng nhập hoặc dùng Google!";
        }
        if (code === "auth/invalid-email") {
            return "Địa chỉ email không hợp lệ.";
        }
        if (code === "auth/weak-password") {
            return "Mật khẩu cần tối thiểu 6 ký tự.";
        }
        if (code === "auth/wrong-password" || code === "auth/invalid-credential" || code === "auth/user-not-found") {
            return "Email hoặc mật khẩu chưa đúng.";
        }
        if (code === "auth/network-request-failed") {
            return "Lỗi kết nối mạng — hãy kiểm tra Internet và thử lại.";
        }
        return err?.message || "Đăng nhập thất bại, vui lòng thử lại!";
    }

    // ===== CLOUD DATABASE HELPERS (users/{uid}/profile & users/{uid}/links) =====
    async function saveUserProfile(user) {
        if (!user || !window.db) return;
        try {
            await window.db.ref(`users/${user.uid}/profile`).update({
                uid: user.uid,
                displayName: user.displayName || (user.email ? user.email.split("@")[0] : "Người dùng"),
                email: user.email || "",
                photoURL: user.photoURL || "",
                provider: user.providerData?.[0]?.providerId || "google.com",
                lastLoginAt: Date.now()
            });
        } catch (err) {
            console.warn("[Auth] Không lưu được profile lên Firebase:", err?.code || err?.message);
        }
    }

    async function fetchUserLinks(uid) {
        const targetUid = uid || currentUser?.uid;
        if (!targetUid || !window.db) return { ok: false, items: [], permissionDenied: false };
        try {
            const snap = await Promise.race([
                window.db.ref(`users/${targetUid}/links`).once("value"),
                new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000))
            ]);
            const raw = snap.val() || {};
            const items = Object.values(raw)
                .filter((x) => x && x.id && x.type)
                .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
            return { ok: true, items, permissionDenied: false };
        } catch (err) {
            const isDenied = String(err?.code || err?.message || "").includes("PERMISSION_DENIED");
            if (isDenied) {
                console.warn("[Auth] Firebase chặn quyền đọc/ghi nhánh users/ (PERMISSION_DENIED)");
            }
            return { ok: false, items: [], permissionDenied: isDenied };
        }
    }

    async function saveUserLink(entry) {
        if (!currentUser || !window.db || !entry || !entry.id || !entry.type) return false;
        const key = sanitizeLinkKey(entry.type, entry.id);
        const record = {
            id: entry.id,
            type: entry.type,
            label: entry.label || `${entry.type} #${entry.id}`,
            subtitle: entry.subtitle || "",
            url: entry.url || "",
            createdAt: entry.createdAt || Date.now(),
            updatedAt: Date.now()
        };
        try {
            await window.db.ref(`users/${currentUser.uid}/links/${key}`).set(record);
            return true;
        } catch (err) {
            if (String(err?.code || err?.message || "").includes("PERMISSION_DENIED")) {
                showRulesHintOnce();
            }
            return false;
        }
    }

    async function deleteUserLink(type, id) {
        if (!currentUser || !window.db || !type || !id) return false;
        const key = sanitizeLinkKey(type, id);
        try {
            await window.db.ref(`users/${currentUser.uid}/links/${key}`).remove();
            return true;
        } catch (_) {
            return false;
        }
    }

    async function clearAllUserLinks() {
        if (!currentUser || !window.db) return false;
        try {
            await window.db.ref(`users/${currentUser.uid}/links`).remove();
            return true;
        } catch (_) {
            return false;
        }
    }

    const GROQ_KEY_STORAGE = "celebration_groq_api_key";
    const GROQ_MODEL_STORAGE = "celebration_groq_model";

    async function saveUserGroqSettings(apiKey, model) {
        if (!currentUser || !window.db) return false;
        const cleanKey = String(apiKey || "").trim();
        const cleanModel = String(model || "").trim();
        try {
            const payload = { updatedAt: Date.now() };
            if (cleanKey !== undefined) payload.groqApiKey = cleanKey;
            if (cleanModel) payload.groqModel = cleanModel;
            await window.db.ref(`users/${currentUser.uid}/settings`).update(payload);
            return true;
        } catch (err) {
            if (String(err?.code || err?.message || "").includes("PERMISSION_DENIED")) {
                showRulesHintOnce();
            }
            return false;
        }
    }

    function applyGroqSettingsToUI(apiKey, model, isCloud = false) {
        const keyInput = document.getElementById("wgGroqKey");
        const modelSel = document.getElementById("wgGroqModel");
        const summaryBadge = document.querySelector("#wgGroqSettings summary span:last-child");
        if (keyInput && typeof apiKey === "string") {
            keyInput.value = apiKey;
        }
        if (modelSel && model && Array.from(modelSel.options).some((o) => o.value === model)) {
            modelSel.value = model;
        }
        if (summaryBadge) {
            if (apiKey) {
                summaryBadge.style.color = "#4ade80";
                summaryBadge.textContent = isCloud ? "✓ Đã đồng bộ theo tài khoản" : "✓ Đã lưu Key";
            } else {
                summaryBadge.style.color = "#fbbf24";
                summaryBadge.textContent = "Chưa nhập Key";
            }
        }
    }

    async function syncUserGroqSettings(user) {
        if (!user || !window.db) return;
        try {
            const snap = await Promise.race([
                window.db.ref(`users/${user.uid}/settings`).once("value"),
                new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 4500))
            ]);
            const settings = snap.val() || {};
            const cloudKey = String(settings.groqApiKey || "").trim();
            const cloudModel = String(settings.groqModel || "").trim();
            const localKey = String(localStorage.getItem(GROQ_KEY_STORAGE) || "").trim();
            const localModel = String(localStorage.getItem(GROQ_MODEL_STORAGE) || "").trim();

            if (cloudKey) {
                localStorage.setItem(GROQ_KEY_STORAGE, cloudKey);
                if (cloudModel) localStorage.setItem(GROQ_MODEL_STORAGE, cloudModel);
                applyGroqSettingsToUI(cloudKey, cloudModel || localModel, true);
                if (window.WishGenerator?.fetchAvailableGroqModels) {
                    window.WishGenerator.fetchAvailableGroqModels(cloudKey).catch(() => {});
                }
            } else if (localKey) {
                // Đẩy Key đang có trên trình duyệt lên tài khoản Google của người dùng
                await saveUserGroqSettings(localKey, localModel);
                applyGroqSettingsToUI(localKey, localModel, true);
            }
        } catch (err) {
            if (String(err?.code || err?.message || "").includes("PERMISSION_DENIED")) {
                showRulesHintOnce();
            }
        }
    }

    async function importGuestLinksToCloud(localItems) {
        if (!currentUser || !window.db || !Array.isArray(localItems) || !localItems.length) return 0;
        let synced = 0;
        for (const item of localItems) {
            if (item && item.id && item.type) {
                const ok = await saveUserLink(item);
                if (ok) synced++;
            }
        }
        return synced;
    }

    let rulesHintShown = false;
    function showRulesHintOnce() {
        if (rulesHintShown) return;
        rulesHintShown = true;
        const box = document.getElementById("authRulesAlert");
        if (box) box.classList.remove("hidden");
        notify(
            "Firebase chưa bật quyền đọc/ghi nhánh 'users' — xem hướng dẫn Rules trong tab Lịch sử!",
            "warning",
            5200
        );
    }

    // ===== AUTH ACTIONS =====
    async function signInWithGoogle() {
        if (window.location.protocol === "file:") {
            const msg = "Đăng nhập Google không chạy được khi mở trực tiếp file:// — hãy chạy qua Live Server (http://localhost) hoặc mở link GitHub Pages (https://)!";
            showAuthError(msg);
            notify(msg, "warning", 5000);
            return;
        }
        if (!window.auth) {
            notify("Firebase Auth chưa sẵn sàng! Kiểm tra kết nối mạng.", "error");
            return;
        }
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        setAuthButtonsLoading(true, "Đang kết nối Google...");
        try {
            const cred = await window.auth.signInWithPopup(provider);
            closeAuthModal();
            const name = cred?.user?.displayName || cred?.user?.email || "bạn";
            notify(`Chào mừng ${name}! Đang đồng bộ danh sách link của bạn ☁️✨`, "success", 3600);
        } catch (err) {
            if (err?.code === "auth/popup-blocked") {
                notify("Đang chuyển hướng đăng nhập Google...", "info");
                try {
                    await window.auth.signInWithRedirect(provider);
                } catch (redirErr) {
                    showAuthError(friendlyAuthError(redirErr));
                }
            } else {
                showAuthError(friendlyAuthError(err));
            }
        } finally {
            setAuthButtonsLoading(false);
        }
    }

    async function handleEmailAuthSubmit(mode) {
        if (!window.auth) {
            showAuthError("Firebase Auth chưa sẵn sàng!");
            return;
        }
        const email = (document.getElementById("authEmailInput")?.value || "").trim();
        const password = document.getElementById("authPasswordInput")?.value || "";
        const displayName = (document.getElementById("authNameInput")?.value || "").trim();

        if (!email || !password) {
            showAuthError("Vui lòng nhập đầy đủ email và mật khẩu!");
            return;
        }
        if (mode === "signup" && password.length < 6) {
            showAuthError("Mật khẩu đăng ký cần ít nhất 6 ký tự.");
            return;
        }

        clearAuthError();
        setAuthButtonsLoading(true, mode === "signup" ? "Đang tạo tài khoản..." : "Đang đăng nhập...");
        try {
            let cred;
            if (mode === "signup") {
                cred = await window.auth.createUserWithEmailAndPassword(email, password);
                if (displayName && cred.user) {
                    await cred.user.updateProfile({ displayName });
                }
                notify(`Đăng ký thành công! Chào mừng ${displayName || email} 🎉`, "success", 3600);
            } else {
                cred = await window.auth.signInWithEmailAndPassword(email, password);
                notify(`Đăng nhập thành công! Chào mừng trở lại ✨`, "success", 3200);
            }
            closeAuthModal();
        } catch (err) {
            showAuthError(friendlyAuthError(err));
        } finally {
            setAuthButtonsLoading(false);
        }
    }

    async function signOutUser() {
        if (!window.auth) return;
        try {
            await window.auth.signOut();
            localStorage.removeItem(GROQ_KEY_STORAGE);
            applyGroqSettingsToUI("", "", false);
            notify("Đã đăng xuất khỏi tài khoản.", "info");
        } catch (err) {
            notify("Lỗi khi đăng xuất: " + (err?.message || ""), "error");
        }
    }

    // ===== UI RENDERING & MODAL =====
    let activeAuthTab = "login";

    function setAuthTab(mode) {
        activeAuthTab = mode === "signup" ? "signup" : "login";
        document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
            const active = btn.dataset.authTab === activeAuthTab;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-selected", String(active));
        });
        document.getElementById("authNameGroup")?.classList.toggle("hidden", activeAuthTab !== "signup");
        const submitBtn = document.getElementById("btnAuthEmailSubmit");
        if (submitBtn) {
            submitBtn.innerHTML =
                activeAuthTab === "signup"
                    ? '<i class="fas fa-user-plus"></i><span>Đăng ký bằng Email</span>'
                    : '<i class="fas fa-right-to-bracket"></i><span>Đăng nhập bằng Email</span>';
        }
        const googleLabel = document.getElementById("authGoogleBtnLabel");
        if (googleLabel) {
            googleLabel.textContent =
                activeAuthTab === "signup" ? "Đăng ký nhanh với Google" : "Đăng nhập với Google";
        }
        clearAuthError();
    }

    function openAuthModal(mode = "login") {
        setAuthTab(mode);
        const modal = document.getElementById("authModal");
        if (modal) modal.classList.remove("hidden");
    }

    function closeAuthModal() {
        document.getElementById("authModal")?.classList.add("hidden");
        clearAuthError();
    }

    function showAuthError(msg) {
        const el = document.getElementById("authErrorBox");
        if (!el) return;
        el.textContent = msg;
        el.classList.remove("hidden");
    }

    function clearAuthError() {
        const el = document.getElementById("authErrorBox");
        if (!el) return;
        el.textContent = "";
        el.classList.add("hidden");
    }

    function setAuthButtonsLoading(loading, label = "") {
        const gBtn = document.getElementById("btnAuthGoogle");
        const eBtn = document.getElementById("btnAuthEmailSubmit");
        if (gBtn) {
            gBtn.disabled = loading;
            const span = document.getElementById("authGoogleBtnLabel");
            if (span && loading) span.textContent = label || "Đang xử lý...";
            else if (span) {
                span.textContent =
                    activeAuthTab === "signup" ? "Đăng ký nhanh với Google" : "Đăng nhập với Google";
            }
        }
        if (eBtn) eBtn.disabled = loading;
    }

    function renderAccountBar(user) {
        const guestBox = document.getElementById("authGuestActions");
        const userBox = document.getElementById("authUserChip");
        const avatarImg = document.getElementById("authUserAvatar");
        const avatarFallback = document.getElementById("authUserAvatarFallback");
        const nameEl = document.getElementById("authUserName");
        const emailEl = document.getElementById("authUserEmail");

        if (user) {
            guestBox?.classList.add("hidden");
            userBox?.classList.remove("hidden");
            const display = user.displayName || (user.email ? user.email.split("@")[0] : "Người dùng");
            if (nameEl) nameEl.textContent = display;
            if (emailEl) emailEl.textContent = user.email || "Tài khoản Google";
            if (user.photoURL && avatarImg) {
                avatarImg.src = user.photoURL;
                avatarImg.classList.remove("hidden");
                avatarFallback?.classList.add("hidden");
                avatarImg.onerror = () => {
                    avatarImg.classList.add("hidden");
                    avatarFallback?.classList.remove("hidden");
                };
            } else {
                avatarImg?.classList.add("hidden");
                if (avatarFallback) {
                    avatarFallback.textContent = display.charAt(0).toUpperCase();
                    avatarFallback.classList.remove("hidden");
                }
            }
        } else {
            guestBox?.classList.remove("hidden");
            userBox?.classList.add("hidden");
        }

        // Cập nhật thanh trạng thái đồng bộ tài khoản trong tab Lịch sử
        const syncBanner = document.getElementById("historyAccountBanner");
        if (syncBanner) {
            if (user) {
                const display = escapeHtml(user.displayName || user.email || "Tài khoản của bạn");
                syncBanner.className = "history-account-banner is-signed-in";
                syncBanner.innerHTML = `
                    <div class="hab-left">
                        <i class="fas fa-cloud-check"></i>
                        <span>Đang đồng bộ đám mây cho tài khoản <strong>${display}</strong> (${escapeHtml(user.email || "")})</span>
                    </div>
                    <div class="hab-actions">
                        <button type="button" class="share-btn" id="btnSyncCloudHistory"><i class="fas fa-rotate"></i> Đồng bộ lại</button>
                    </div>
                `;
                syncBanner.querySelector("#btnSyncCloudHistory")?.addEventListener("click", () => {
                    listeners.forEach((fn) => fn(currentUser, { forceCloudRefresh: true }));
                    notify("Đang làm mới danh sách link từ đám mây...", "info", 1800);
                });
            } else {
                syncBanner.className = "history-account-banner is-guest";
                syncBanner.innerHTML = `
                    <div class="hab-left">
                        <i class="fas fa-laptop"></i>
                        <span>Chế độ khách (chỉ lưu tạm trên trình duyệt này). <strong>Đăng nhập Google</strong> để lưu riêng toàn bộ link đã tạo trên mọi thiết bị!</span>
                    </div>
                    <div class="hab-actions">
                        <button type="button" class="share-btn share-btn-primary" id="btnBannerGoogleLogin">
                            <i class="fab fa-google"></i> Đăng nhập Google
                        </button>
                    </div>
                `;
                syncBanner.querySelector("#btnBannerGoogleLogin")?.addEventListener("click", signInWithGoogle);
            }
        }
    }

    function wireAuthUI() {
        document.getElementById("btnHeaderLogin")?.addEventListener("click", () => openAuthModal("login"));
        document.getElementById("btnHeaderSignup")?.addEventListener("click", () => openAuthModal("signup"));
        document.getElementById("btnHeaderGoogleQuick")?.addEventListener("click", signInWithGoogle);
        document.getElementById("btnHeaderLogout")?.addEventListener("click", signOutUser);

        document.getElementById("btnAuthGoogle")?.addEventListener("click", signInWithGoogle);
        document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
            btn.addEventListener("click", () => setAuthTab(btn.dataset.authTab));
        });
        document.querySelectorAll("[data-close-modal='authModal']").forEach((el) => {
            el.addEventListener("click", closeAuthModal);
        });
        document.getElementById("authEmailForm")?.addEventListener("submit", (e) => {
            e.preventDefault();
            handleEmailAuthSubmit(activeAuthTab);
        });

        renderAccountBar(currentUser);
    }

    // ===== INIT AUTH OBSERVER =====
    function initFirebaseAuth() {
        if (!window.auth) {
            if (!authReadyResolved) {
                authReadyResolved = true;
                resolveAuthReady(null);
            }
            return;
        }

        // Xử lý kết quả nếu quay lại từ signInWithRedirect trên mobile
        window.auth.getRedirectResult().catch((err) => {
            if (err && err.code) {
                notify(friendlyAuthError(err), "error", 4500);
            }
        });

        window.auth.onAuthStateChanged(async (user) => {
            currentUser = user || null;
            if (!authReadyResolved) {
                authReadyResolved = true;
                resolveAuthReady(currentUser);
            }
            renderAccountBar(currentUser);
            if (currentUser) {
                saveUserProfile(currentUser);
                syncUserGroqSettings(currentUser);
            } else {
                document.getElementById("authRulesAlert")?.classList.add("hidden");
            }
            listeners.forEach((fn) => fn(currentUser, { forceCloudRefresh: false }));
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        wireAuthUI();
        initFirebaseAuth();
    });

    window.StudioAuth = {
        getUser: () => currentUser,
        ready: () => authReadyPromise,
        onChange: (fn) => {
            if (typeof fn === "function") listeners.add(fn);
        },
        openAuthModal,
        signInWithGoogle,
        signOut: signOutUser,
        fetchUserLinks,
        saveUserLink,
        deleteUserLink,
        clearAllUserLinks,
        importGuestLinksToCloud,
        saveUserGroqSettings,
        showRulesHintOnce
    };
})();
