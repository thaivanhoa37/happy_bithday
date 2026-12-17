/* ============================================================================
   Cuốn Sổ Kỷ Niệm — gom nhiều thiệp vào 1 link (Firebase: books/<id>)
   Dữ liệu lưu: { title, recipient, message, items:[{type,label,url}], createdAt }
   Người nhận chỉ xem tại book.html?id=<id> (không có chỉnh sửa).
   ============================================================================ */
(function () {
    "use strict";

    const MAX_ITEMS = 12;
    const TYPE_LABEL = { birthday: "🎂 Sinh nhật", firework: "🎆 Pháo hoa", christmas: "🎄 Giáng sinh", link: "🔗 Liên kết" };

    const picked = new Set(); // khóa dạng "id|createdAt"
    let extraLinks = []; // [{label,url}]

    const $ = (id) => document.getElementById(id);
    const bridge = () => window.CelebrationBridge;
    const keyOf = (it) => `${it.id}|${it.createdAt}`;

    function isSafeUrl(u) {
        try {
            const p = new URL(u, window.location.href);
            return p.protocol === "https:" || p.protocol === "http:";
        } catch (_) {
            return false;
        }
    }

    function renderPickList() {
        const list = $("bookPickList");
        const b = bridge();
        if (!list || !b) return;
        const items = b.getHistory().filter((x) => x.type !== "book" && x.url);
        list.innerHTML = "";

        if (!items.length && !extraLinks.length) {
            const empty = document.createElement("div");
            empty.className = "empty-list-state";
            empty.textContent = "Chưa có thiệp nào trong lịch sử — hãy tạo thiệp trước hoặc thêm link bên dưới.";
            list.appendChild(empty);
            return;
        }

        items.forEach((it) => {
            const row = document.createElement("label");
            row.className = "toggle-switch-row";
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = picked.has(keyOf(it));
            cb.addEventListener("change", () => {
                if (cb.checked) {
                    if (picked.size + extraLinks.length >= MAX_ITEMS) {
                        cb.checked = false;
                        b.showToast(`Mỗi cuốn sổ tối đa ${MAX_ITEMS} mục`, "warning");
                        return;
                    }
                    picked.add(keyOf(it));
                } else picked.delete(keyOf(it));
            });
            const span = document.createElement("span");
            span.textContent = `${TYPE_LABEL[it.type] || "Thiệp"} — ${it.label || it.id}`;
            row.append(cb, span);
            list.appendChild(row);
        });

        extraLinks.forEach((x, i) => {
            const row = document.createElement("div");
            row.className = "toggle-switch-row";
            row.innerHTML = `<span>🔗 ${b.escapeHtml(x.label)} <small style="color:var(--text-muted)">${b.escapeHtml(x.url)}</small></span>`;
            const del = document.createElement("button");
            del.type = "button";
            del.className = "row-icon-btn danger";
            del.innerHTML = '<i class="fas fa-trash"></i>';
            del.addEventListener("click", () => {
                extraLinks.splice(i, 1);
                renderPickList();
            });
            row.appendChild(del);
            list.appendChild(row);
        });
    }

    function addExtra() {
        const b = bridge();
        const label = $("bookExtraLabel").value.trim();
        const url = $("bookExtraUrl").value.trim();
        if (!url || !isSafeUrl(url)) {
            b?.showToast("Hãy nhập link bắt đầu bằng https://", "warning");
            return;
        }
        if (picked.size + extraLinks.length >= MAX_ITEMS) {
            b?.showToast(`Mỗi cuốn sổ tối đa ${MAX_ITEMS} mục`, "warning");
            return;
        }
        extraLinks.push({ label: label || "Liên kết kỷ niệm", url });
        $("bookExtraLabel").value = "";
        $("bookExtraUrl").value = "";
        renderPickList();
    }

    async function saveBook() {
        const b = bridge();
        if (!b) return;

        const history = b.getHistory();
        const items = [];
        history.forEach((it) => {
            if (picked.has(keyOf(it)) && isSafeUrl(it.url)) {
                items.push({ type: it.type, label: (it.label || "Thiệp kỷ niệm").slice(0, 60), url: it.url });
            }
        });
        extraLinks.forEach((x) => items.push({ type: "link", label: x.label.slice(0, 60), url: x.url }));

        if (!items.length) {
            b.showToast("Hãy chọn ít nhất 1 thiệp hoặc thêm 1 link vào cuốn sổ!", "warning");
            return;
        }
        if (!window.db) {
            b.showToast("Không thể kết nối Firebase Realtime Database", "error");
            return;
        }

        const btn = $("btnSaveBook");
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Đang lưu cuốn sổ...</span>';

        const recipient = $("bookRecipient").value.trim();
        const payload = {
            title: $("bookTitle").value.trim() || (recipient ? `Sổ kỷ niệm của ${recipient}` : "Cuốn Sổ Kỷ Niệm"),
            recipient,
            message: $("bookMessage").value.trim(),
            items,
            createdAt: Date.now()
        };
        const shortId = b.generateShortId();

        try {
            await window.db.ref("books/" + shortId).set(payload);
            const url = b.buildRelativeUrl(`book.html?id=${shortId}`);
            const summary = `${payload.title} • ${items.length} thiệp`;
            b.addHistoryEntry({
                id: shortId,
                type: "book",
                label: payload.title,
                subtitle: `${items.length} thiệp trong sổ`,
                url,
                createdAt: payload.createdAt,
                payload: null
            });
            b.renderHistory();
            b.renderShareResult("book-result", { title: "Cuốn sổ kỷ niệm đã sẵn sàng!", shortId, summary, url, isFirework: false });
            b.showToast("Đã tạo link Cuốn Sổ Kỷ Niệm! 📖", "success");
            picked.clear();
            extraLinks = [];
            renderPickList();
        } catch (err) {
            console.error("[Book] Save failed:", err);
            const txt = `${err?.code || ""} ${err?.message || ""}`;
            if (/permission_denied|permission denied/i.test(txt)) {
                b.showToast("Firebase đang chặn quyền ghi nhánh 'books' (PERMISSION_DENIED). Hãy thêm rule cho 'books' trong Realtime Database Rules!", "error", 6500);
            } else {
                b.showToast("Lỗi lưu lên Firebase! Vui lòng kiểm tra kết nối và thử lại.", "error", 4500);
            }
        } finally {
            btn.disabled = false;
            btn.innerHTML = orig;
        }
    }

    function init() {
        if (!$("memoryBookCard")) return;
        $("btnBookAddExtra").addEventListener("click", addExtra);
        $("btnSaveBook").addEventListener("click", saveBook);

        // Làm mới danh sách chọn mỗi khi lịch sử được vẽ lại
        const hl = $("historyList");
        if (hl) new MutationObserver(renderPickList).observe(hl, { childList: true });
        renderPickList();
    }

    document.addEventListener("celebration-bridge-ready", init, { once: true });
    // Phòng trường hợp bridge đã sẵn sàng trước khi file này được nạp
    document.addEventListener("DOMContentLoaded", () => {
        if (window.CelebrationBridge) init();
    });
})();
