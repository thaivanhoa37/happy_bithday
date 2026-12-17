/* Trang xem Cuốn Sổ Kỷ Niệm — CHỈ ĐỌC (books/<id>), không có chức năng chỉnh sửa */
(function () {
    "use strict";

    const TYPE = {
        birthday: { icon: "🎂", label: "Sinh nhật" },
        firework: { icon: "🎆", label: "Pháo hoa" },
        christmas: { icon: "🎄", label: "Giáng sinh" },
        link: { icon: "🔗", label: "Liên kết" }
    };

    const app = document.getElementById("app");
    const stateEl = document.getElementById("state");
    const viewer = document.getElementById("viewer");
    const frame = document.getElementById("vFrame");
    let items = [];
    let current = -1;

    function safeUrl(u) {
        try {
            const p = new URL(u, window.location.href);
            return p.protocol === "https:" || p.protocol === "http:" ? p.href : null;
        } catch (_) {
            return null;
        }
    }

    function showState(msg) {
        app.innerHTML = "";
        const d = document.createElement("div");
        d.className = "state";
        d.textContent = msg;
        app.appendChild(d);
    }

    function openItem(i) {
        const it = items[i];
        if (!it) return;
        const href = safeUrl(it.url);
        if (!href) return;
        // Cùng domain → xem ngay trong sổ; link ngoài → mở tab mới (nhiều trang chặn iframe)
        if (new URL(href).origin !== window.location.origin) {
            window.open(href, "_blank", "noopener");
            return;
        }
        current = i;
        frame.src = href;
        document.getElementById("vTitle").textContent = `${(TYPE[it.type] || TYPE.link).icon} ${it.label}`;
        document.getElementById("vOpen").href = href;
        viewer.classList.remove("hidden");
        document.body.style.overflow = "hidden";
    }

    function closeViewer() {
        viewer.classList.add("hidden");
        frame.src = "about:blank";
        document.body.style.overflow = "";
        current = -1;
    }

    function step(delta) {
        if (current < 0 || !items.length) return;
        openItem((current + delta + items.length) % items.length);
    }

    function render(data) {
        items = (Array.isArray(data.items) ? data.items : Object.values(data.items || {})).filter((x) => x && safeUrl(x.url));
        if (data.title) document.title = data.title;

        app.innerHTML = "";
        const cover = document.createElement("section");
        cover.className = "cover";
        const badge = document.createElement("div");
        badge.className = "badge";
        badge.textContent = "📖 CUỐN SỔ KỶ NIỆM";
        const h1 = document.createElement("h1");
        h1.textContent = data.title || "Cuốn Sổ Kỷ Niệm";
        cover.append(badge, h1);
        if (data.recipient) {
            const to = document.createElement("div");
            to.className = "to";
            to.textContent = `Gửi tặng ${data.recipient} ♥`;
            cover.appendChild(to);
        }
        if (data.message) {
            const m = document.createElement("div");
            m.className = "msg";
            m.textContent = data.message;
            cover.appendChild(m);
        }
        app.appendChild(cover);

        const grid = document.createElement("div");
        grid.className = "grid";
        items.forEach((it, i) => {
            const t = TYPE[it.type] || TYPE.link;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "card";
            btn.style.animationDelay = `${i * 70}ms`;

            const ico = document.createElement("div");
            ico.className = "ico";
            ico.textContent = t.icon;
            const kind = document.createElement("div");
            kind.className = "kind";
            kind.textContent = t.label;
            const name = document.createElement("div");
            name.className = "name";
            name.textContent = it.label || "Thiệp kỷ niệm";
            const open = document.createElement("div");
            open.className = "open";
            open.textContent = "Mở xem →";

            btn.append(ico, kind, name, open);
            btn.addEventListener("click", () => openItem(i));
            grid.appendChild(btn);
        });
        app.appendChild(grid);
    }

    document.getElementById("vBack").addEventListener("click", closeViewer);
    document.getElementById("vPrev").addEventListener("click", () => step(-1));
    document.getElementById("vNext").addEventListener("click", () => step(1));
    document.addEventListener("keydown", (e) => {
        if (viewer.classList.contains("hidden")) return;
        if (e.key === "Escape") closeViewer();
        else if (e.key === "ArrowLeft") step(-1);
        else if (e.key === "ArrowRight") step(1);
    });

    async function load() {
        const id = new URLSearchParams(window.location.search).get("id");
        if (!id) {
            showState("Link cuốn sổ chưa đúng — thiếu mã ID. Hãy nhờ người gửi chia sẻ lại link nhé.");
            return;
        }
        if (!window.db) {
            showState("Không kết nối được máy chủ lúc này. Vui lòng thử lại sau.");
            return;
        }
        try {
            const snap = await window.db.ref("books/" + id).once("value");
            const data = snap.val();
            if (!data) {
                showState("Cuốn sổ này không tồn tại hoặc đã bị xóa.");
                return;
            }
            render(data);
        } catch (err) {
            console.error("[Book] load failed", err);
            const txt = `${err?.code || ""} ${err?.message || ""}`;
            showState(
                /permission/i.test(txt)
                    ? "Chưa được cấp quyền đọc cuốn sổ (cần thêm rule 'books' trong Firebase)."
                    : "Không tải được cuốn sổ. Vui lòng thử lại sau."
            );
        }
    }

    if (stateEl) stateEl.textContent = "Đang mở cuốn sổ kỷ niệm… 📖";
    load();
})();
