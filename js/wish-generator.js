/* ============================================================================
   Trình Tạo Lời Chúc (offline) — nhập tên, mối quan hệ, tông giọng → nhận gợi ý
   ----------------------------------------------------------------------------
   Không gọi AI/online: ghép từ kho mẫu câu bên dưới nên chạy tức thì, miễn phí.
   Muốn thêm mẫu: bổ sung câu vào TEMPLATES (dùng {name}, {rel}, {you}).
   ============================================================================ */
(function () {
    "use strict";

    // ---- Dữ liệu cấu hình (dễ sửa) -----------------------------------------
    const OCCASIONS = [
        { id: "birthday", label: "🎂 Sinh nhật" },
        { id: "christmas", label: "🎄 Giáng sinh" },
        { id: "newyear", label: "🎆 Năm mới" }
    ];

    const RELATIONS = [
        { id: "lover", label: "❤️ Người yêu", rel: "người thương", you: "em" },
        { id: "bestie", label: "👯 Bạn thân", rel: "bạn thân", you: "cậu" },
        { id: "parents", label: "🌸 Bố / Mẹ", rel: "bố mẹ", you: "bố mẹ" },
        { id: "sibling", label: "🤝 Anh chị em", rel: "anh chị em", you: "anh chị" },
        { id: "colleague", label: "💼 Đồng nghiệp", rel: "đồng nghiệp", you: "bạn" },
        { id: "teacher", label: "📚 Thầy cô", rel: "thầy cô", you: "thầy cô" }
    ];

    const TONES = [
        { id: "sweet", label: "🌷 Ngọt ngào" },
        { id: "deep", label: "🌙 Sâu lắng" },
        { id: "funny", label: "😄 Hài hước" },
        { id: "formal", label: "🎩 Trang trọng" }
    ];

    // {name} = tên người nhận, {rel} = mối quan hệ, {you} = cách xưng hô
    const TEMPLATES = {
        birthday: {
            sweet: [
                "Chúc mừng sinh nhật {name}! Mong mỗi ngày của {you} đều ngọt như chiếc bánh kem hôm nay 🎂",
                "Sinh nhật vui vẻ {name} nhé! Cảm ơn vì đã là {rel} tuyệt vời, mong {you} luôn tươi cười ✨",
                "Thêm một tuổi mới, thêm thật nhiều niềm vui, bình yên và những điều dịu dàng dành cho {name} 💖",
                "Chúc {name} tuổi mới rực rỡ như ánh nến: ấm áp, lung linh và luôn có người thương bên cạnh 🕯️"
            ],
            deep: [
                "Một năm nữa trôi qua, {name} lại trưởng thành thêm. Mong {you} luôn giữ được trái tim ấm và bước đi vững vàng.",
                "Sinh nhật là ngày để nhìn lại hành trình đã qua. Chúc {name} mọi điều {you} gieo đều nở hoa 🌱",
                "Cảm ơn {name} vì đã xuất hiện trong cuộc đời này. Chúc {you} một tuổi mới an yên và đủ đầy.",
                "Dù thời gian có đi nhanh đến đâu, mong {name} vẫn giữ được ánh sáng trong mắt như hôm nay."
            ],
            funny: [
                "Chúc mừng {name} lại già thêm một tuổi nhưng vẫn… chưa chịu lớn! 😆🎉",
                "Sinh nhật {name}: ăn bánh trước, giảm cân sau, tuổi tác tính… ngày mai! 🍰",
                "Thêm một tuổi nữa rồi {name} ơi, nếp nhăn chưa thấy nhưng độ “lầy” thì tăng đều đều 😜",
                "Chúc {name} tuổi mới: lương tăng, deadline giảm, tiền đầy ví, crush trả lời tin nhắn liền! 💸"
            ],
            formal: [
                "Nhân dịp sinh nhật, kính chúc {name} sức khỏe dồi dào, hạnh phúc viên mãn và thành công trong mọi dự định.",
                "Xin gửi đến {name} lời chúc sinh nhật chân thành nhất: mạnh khỏe, bình an và vạn sự như ý.",
                "Chúc {name} một tuổi mới thật nhiều niềm vui, gặt hái thêm nhiều thành tựu đáng tự hào."
            ]
        },
        christmas: {
            sweet: [
                "Giáng sinh an lành {name} nhé! Mong đêm nay có thật nhiều ánh đèn, quà nhỏ và nụ cười ấm áp 🎄",
                "Chúc {name} một mùa Noel thật ấm: tay nắm tay, tim gần tim và hộp quà nào cũng đầy yêu thương 🎁",
                "Noel này {rel} chỉ ước {name} luôn bình yên và hạnh phúc như những bông tuyết dịu dàng ❄️"
            ],
            deep: [
                "Đêm Giáng sinh là lúc ta nhớ rằng điều quý giá nhất là những người mình thương. Cảm ơn {name} đã ở đây ✨",
                "Mong ánh sao trên đỉnh cây thông sẽ soi sáng mọi ước mơ của {name} trong năm tới 🌟",
                "Chúc {name} một mùa đông đủ ấm để chữa lành những điều mệt mỏi và thắp lại hy vọng."
            ],
            funny: [
                "Noel rồi {name} ơi! Ông già Noel hứa tặng {you} một năm không deadline (chắc… ông đang bận) 🎅",
                "Chúc {name} Giáng sinh vui: ăn nhiều, ngủ đủ, quà thì phải… nhiều hơn tuổi! 🎁😂",
                "Cây thông đã có, đèn nhấp nháy đã có, giờ chỉ thiếu mỗi {name} qua ăn tiệc thôi! 🎄"
            ],
            formal: [
                "Nhân dịp Giáng sinh, kính chúc {name} và gia đình một mùa lễ an lành, hạnh phúc và đầy ắp niềm vui.",
                "Merry Christmas! Chúc {name} luôn mạnh khỏe, bình an và thành công trong năm mới sắp tới."
            ]
        },
        newyear: {
            sweet: [
                "Năm mới vui vẻ {name} nhé! Chúc {you} luôn rạng rỡ và mọi điều dịu dàng đều tìm đến 🎆",
                "Chúc {name} năm mới tràn đầy tiếng cười, người thương bên cạnh và những chuyến đi thật đẹp 💫",
                "Mong năm mới sẽ nhẹ nhàng với {name}, mỗi ngày đều có một lý do để mỉm cười 🌸"
            ],
            deep: [
                "Một năm cũ khép lại với bao điều đã học được. Chúc {name} bước vào năm mới bằng trái tim nhẹ nhõm.",
                "Mong {name} dũng cảm theo đuổi điều mình tin và đủ dịu dàng để tha thứ cho chính mình.",
                "Giao thừa là cánh cửa mới. Chúc {name} mở ra những điều tốt đẹp nhất, bình an nhất."
            ],
            funny: [
                "Năm mới chúc {name}: tiền vào như nước, việc làm như mơ, còn mỡ bụng thì… đi như gió! 🧧😆",
                "Chúc {name} năm mới ăn Tết không tăng cân, lì xì nhận đầy túi, nợ nần bay hết! 🧨",
                "Năm mới đã tới! Chúc {name} luôn “on top”: sức khỏe top, tài lộc top, nhan sắc… cũng top! 😎"
            ],
            formal: [
                "Kính chúc {name} năm mới an khang, thịnh vượng, vạn sự như ý, gia đình êm ấm hạnh phúc.",
                "Chúc mừng năm mới! Kính chúc {name} sức khỏe dồi dào, công việc hanh thông và tài lộc đầy nhà."
            ]
        }
    };

    // Câu kết riêng theo mối quan hệ (thêm tùy chọn ở cuối)
    const RELATION_TAILS = {
        lover: ["Yêu {name} nhiều lắm 💕", "Có {name} bên cạnh là món quà lớn nhất của mình.", "Mãi mãi nắm tay nhau nhé ❤️"],
        bestie: ["Thân nhau tới già nhé, đừng bỏ rơi nhau 👯", "Mãi là hội bạn quậy nhất quả đất!", "Nhớ rủ nhau đi ăn mừng nha!"],
        parents: ["Con luôn yêu và biết ơn {rel} rất nhiều 🌸", "Mong {rel} luôn mạnh khỏe để con còn được báo hiếu thật lâu.", "Cảm ơn {rel} vì tất cả."],
        sibling: ["Có {rel} thật may mắn quá!", "Dù có cãi nhau, em/anh vẫn luôn đứng về phía {name}.", "Gia đình mình mãi bên nhau nhé 🏡"],
        colleague: ["Cảm ơn vì luôn là người đồng hành đáng tin cậy.", "Mong chúng ta tiếp tục hợp tác thật ăn ý 🤝", "Chúc {name} luôn giữ lửa nhiệt huyết!"],
        teacher: ["Em luôn biết ơn công lao dạy dỗ của {rel} 📚", "Cảm ơn {rel} đã gieo cho chúng em những hạt giống tri thức.", "Kính chúc {rel} mãi trẻ trung và hạnh phúc."]
    };

    // ---- Logic sinh lời chúc ------------------------------------------------
    function shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = (Math.random() * (i + 1)) | 0;
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function fill(tpl, ctx) {
        return tpl
            .replace(/\{name\}/g, ctx.name)
            .replace(/\{rel\}/g, ctx.rel)
            .replace(/\{you\}/g, ctx.you);
    }

    function generate({ name, relation, tone, occasion, count = 5, withTail = true }) {
        const rel = RELATIONS.find((r) => r.id === relation) || RELATIONS[1];
        const cleanName = (name || "").trim() || "bạn";
        const ctx = { name: cleanName, rel: rel.rel, you: rel.you };

        const pool = (TEMPLATES[occasion] && TEMPLATES[occasion][tone]) || TEMPLATES.birthday.sweet;
        // Nếu kho mẫu của tông này ít hơn số cần, bổ sung từ các tông khác cùng dịp
        let merged = shuffle(pool);
        if (merged.length < count) {
            const others = Object.keys(TEMPLATES[occasion] || {})
                .filter((t) => t !== tone)
                .flatMap((t) => TEMPLATES[occasion][t]);
            merged = merged.concat(shuffle(others));
        }

        const tails = RELATION_TAILS[rel.id] || [];
        return merged.slice(0, count).map((tpl, i) => {
            let text = fill(tpl, ctx);
            if (withTail && tails.length && i % 2 === 0) {
                text += " " + fill(tails[(Math.random() * tails.length) | 0], ctx);
            }
            return text;
        });
    }

    window.WishGenerator = { generate, OCCASIONS, RELATIONS, TONES };

    // ---- Giao diện (tự chèn modal + nút mở) --------------------------------
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const bridge = () => window.CelebrationBridge;

    function buildModal() {
        if (document.getElementById("wishGenModal")) return;
        const opt = (arr) => arr.map((o) => `<option value="${o.id}">${esc(o.label)}</option>`).join("");
        const modal = document.createElement("div");
        modal.id = "wishGenModal";
        modal.className = "studio-modal hidden";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.innerHTML = `
            <div class="modal-backdrop" data-wg-close></div>
            <div class="modal-dialog modal-dialog-lg">
                <button type="button" class="modal-close" data-wg-close aria-label="Đóng"><i class="fas fa-xmark"></i></button>
                <div class="lib-header">
                    <h3><i class="fas fa-wand-magic-sparkles"></i> Trình Tạo Lời Chúc</h3>
                    <p class="modal-subtitle">Nhập tên, chọn mối quan hệ &amp; tông giọng — nhận ngay vài lời chúc gợi ý (tạo ngay trên máy, không cần mạng).</p>
                </div>
                <div class="form-grid" style="margin-top:12px">
                    <div class="form-group"><label for="wgName">Tên người nhận</label><input type="text" id="wgName" maxlength="30" placeholder="VD: Minh Anh"></div>
                    <div class="form-group"><label for="wgRelation">Mối quan hệ</label><select id="wgRelation" class="studio-select">${opt(RELATIONS)}</select></div>
                </div>
                <div class="form-grid">
                    <div class="form-group"><label for="wgTone">Tông giọng</label><select id="wgTone" class="studio-select">${opt(TONES)}</select></div>
                    <div class="form-group"><label for="wgOccasion">Dịp</label><select id="wgOccasion" class="studio-select">${opt(OCCASIONS)}</select></div>
                </div>
                <div class="form-group">
                    <label for="wgTarget">Thêm lời chúc đã chọn vào</label>
                    <select id="wgTarget" class="studio-select">
                        <option value="birthday">Trang Sinh Nhật</option>
                        <option value="firework">Pháo Hoa &amp; Kỷ Niệm</option>
                        <option value="christmas">Thiệp Giáng Sinh 3D</option>
                    </select>
                </div>
                <button type="button" class="primary-cta-btn compact-btn" id="wgGenerate"><i class="fas fa-wand-magic-sparkles"></i><span>Tạo gợi ý lời chúc</span></button>
                <div id="wgResults" style="display:grid;gap:10px;margin-top:14px;max-height:42vh;overflow:auto"></div>
            </div>`;
        document.body.appendChild(modal);

        modal.querySelectorAll("[data-wg-close]").forEach((el) => el.addEventListener("click", closeModal));
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeModal();
        });
        document.getElementById("wgGenerate").addEventListener("click", runGenerate);
        document.getElementById("wgName").addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                runGenerate();
            }
        });
    }

    function closeModal() {
        document.getElementById("wishGenModal")?.classList.add("hidden");
    }

    function openModal(target) {
        buildModal();
        const targetSel = document.getElementById("wgTarget");
        if (target) targetSel.value = target;
        // Gợi ý dịp theo nơi mở
        const occ = { birthday: "birthday", firework: "newyear", christmas: "christmas" }[targetSel.value];
        if (occ) document.getElementById("wgOccasion").value = occ;
        document.getElementById("wishGenModal").classList.remove("hidden");
        setTimeout(() => document.getElementById("wgName")?.focus(), 80);
    }

    function addToTarget(text) {
        const b = bridge();
        if (!b) return;
        const target = document.getElementById("wgTarget").value;
        if (target === "birthday") b.addBirthdayWish(text);
        else if (target === "firework") b.addFireworkWish(text);
        else b.addChristmasParagraph(text);
        b.showToast("Đã thêm lời chúc vào danh sách ✨", "success");
    }

    function runGenerate() {
        const results = generate({
            name: document.getElementById("wgName").value,
            relation: document.getElementById("wgRelation").value,
            tone: document.getElementById("wgTone").value,
            occasion: document.getElementById("wgOccasion").value,
            count: 5
        });
        const box = document.getElementById("wgResults");
        box.innerHTML = "";
        results.forEach((text) => {
            const row = document.createElement("div");
            row.style.cssText =
                "padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);display:grid;gap:8px";
            row.innerHTML = `<div style="line-height:1.55">${esc(text)}</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                    <button type="button" class="share-btn share-btn-primary" data-wg="add"><i class="fas fa-plus"></i> Thêm vào danh sách</button>
                    <button type="button" class="share-btn" data-wg="copy"><i class="fas fa-copy"></i> Copy</button>
                </div>`;
            row.querySelector('[data-wg="add"]').addEventListener("click", () => addToTarget(text));
            row.querySelector('[data-wg="copy"]').addEventListener("click", () => bridge()?.copyText(text, "Đã sao chép lời chúc!"));
            box.appendChild(row);
        });
    }

    // Chèn nút "Tạo lời chúc" vào các thanh mẫu nhanh của 3 trang
    function injectOpenButtons() {
        const spots = [
            { sel: "#btnOpenBirthdayLibrary", target: "birthday" },
            { sel: "#btnOpenFireworkLibrary", target: "firework" },
            { sel: "[data-xmas-tpl]", target: "christmas" }
        ];
        spots.forEach(({ sel, target }) => {
            const anchor = document.querySelector(sel);
            const bar = anchor && anchor.parentElement;
            if (!bar || bar.querySelector("[data-wishgen-open]")) return;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "open-library-btn";
            btn.dataset.wishgenOpen = target;
            btn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Tạo lời chúc';
            btn.addEventListener("click", () => openModal(target));
            bar.insertBefore(btn, bar.firstChild);
        });
    }

    document.addEventListener("DOMContentLoaded", injectOpenButtons);
})();
