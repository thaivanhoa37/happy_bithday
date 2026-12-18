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
        { id: "newyear", label: "🎆 Năm mới" },
        { id: "christmas", label: "🎄 Giáng sinh" },
        { id: "custom", label: "✨ Tự do (theo ghi chú riêng)" }
    ];

    const RELATIONS = [
        { id: "none", label: "🌐 Không chọn (Chúc chung / Tự do)", rel: "mọi người", you: "mọi người" },
        { id: "lover", label: "❤️ Người yêu", rel: "người thương", you: "em" },
        { id: "spouse", label: "💍 Vợ / Chồng", rel: "bạn đời", you: "anh/em" },
        { id: "friends", label: "🥳 Bạn bè", rel: "người bạn", you: "cậu" },
        { id: "bestie", label: "👯 Bạn thân", rel: "bạn thân", you: "cậu" },
        { id: "younger_brother", label: "👦 Em trai", rel: "em trai", you: "em" },
        { id: "younger_sister", label: "👧 Em gái", rel: "em gái", you: "em" },
        { id: "older_brother", label: "🧑 Anh trai", rel: "anh trai", you: "anh" },
        { id: "older_sister", label: "👩 Chị gái", rel: "chị gái", you: "chị" },
        { id: "parents", label: "🌸 Bố / Mẹ", rel: "bố mẹ", you: "bố mẹ" },
        { id: "grandparents", label: "🌼 Ông / Bà", rel: "ông bà", you: "ông bà" },
        { id: "child", label: "🧸 Con yêu", rel: "con yêu", you: "con" },
        { id: "colleague", label: "💼 Đồng nghiệp", rel: "đồng nghiệp", you: "bạn" },
        { id: "teacher", label: "📚 Thầy cô", rel: "thầy cô", you: "thầy cô" }
    ];

    const TONES = [
        { id: "none", label: "🌐 Tự nhiên (Không ép tông)" },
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
                "Chúc {name} tuổi mới rực rỡ như ánh nến: ấm áp, lung linh và luôn có người thương bên cạnh 🕯️",
                "Mong mọi điều ước nhỏ bé của {name} trong đêm sinh nhật này đều sớm nở hoa thật đẹp 🌸",
                "Chúc {name} có một ngày sinh nhật thật ấm áp, ngập tràn hoa tươi, quà xinh và tiếng cười 🎈",
                "Cảm ơn {name} đã luôn mang lại nguồn năng lượng tích cực — chúc {you} tuổi mới thật hạnh phúc ☀️",
                "Happy Birthday {name}! Chúc {you} mãi trẻ trung, rạng rỡ và luôn được yêu thương trọn vẹn 🌷",
                "Tuổi mới chúc {name} đi đâu cũng gặp may mắn, làm gì cũng thuận lợi và lòng luôn an yên 🍀",
                "Hôm nay là ngày đặc biệt nhất của {name}, hãy cứ mỉm cười thật tươi và tận hưởng trọn vẹn nhé 🎁"
            ],
            deep: [
                "Một năm nữa trôi qua, {name} lại trưởng thành thêm. Mong {you} luôn giữ được trái tim ấm và bước đi vững vàng.",
                "Sinh nhật là ngày để nhìn lại hành trình đã qua. Chúc {name} mọi điều {you} gieo đều nở hoa 🌱",
                "Cảm ơn {name} vì đã xuất hiện trong cuộc đời này. Chúc {you} một tuổi mới an yên và đủ đầy.",
                "Dù thời gian có đi nhanh đến đâu, mong {name} vẫn giữ được ánh sáng trong mắt như hôm nay.",
                "Mong thế giới này sẽ luôn đối xử thật dịu dàng với {name} trong chương mới của cuộc đời 🌙",
                "Chúc {name} đủ dũng cảm để theo đuổi ước mơ và đủ bình yên để tận hưởng từng khoảnh khắc hiện tại 🌿",
                "Cảm ơn {name} vì tất cả những nỗ lực thầm lặng suốt một năm qua — {you} xứng đáng với mọi điều tốt đẹp nhất 🤍",
                "Tuổi mới không cần vội vã, chúc {name} cứ bước đi vững vàng theo nhịp tim của riêng mình 💫",
                "Mong những ngày nắng của {name} sẽ thật rực rỡ và những ngày mưa vẫn luôn ấm áp lòng người ☂️",
                "Mỗi tuổi mới là một trang sách trắng tinh — chúc {name} viết nên những kỷ niệm thật đáng tự hào 📖"
            ],
            funny: [
                "Chúc mừng {name} lại già thêm một tuổi nhưng vẫn… chưa chịu lớn! 😆🎉",
                "Sinh nhật {name}: ăn bánh trước, giảm cân sau, tuổi tác tính… ngày mai! 🍰",
                "Thêm một tuổi nữa rồi {name} ơi, nếp nhăn chưa thấy nhưng độ “lầy” thì tăng đều đều 😜",
                "Chúc {name} tuổi mới: lương tăng, deadline giảm, tiền đầy ví, crush trả lời tin nhắn liền! 💸",
                "Chúc mừng {name} chính thức nâng cấp lên phiên bản mới xịn sò và giàu có hơn! 🚀",
                "Tuổi mới chúc {name} ăn hoài không mập, thức khuya không có quầng thâm, ví lúc nào cũng dày 😄",
                "Đừng lo già đi {name} ơi, {you} chỉ đang tăng level kinh nghiệm cuộc đời thôi 🎮",
                "Chúc {name} tuổi mới may mắn tới mức mua trà sữa lúc nào cũng được tặng thêm topping 🧋",
                "Sinh nhật vui vẻ nha {name}! Hôm nay {you} là nhân vật chính, cứ mạnh dạn khao cả nhóm đi nhé 🍕",
                "Tuổi mới chúc {name} tiền vào như nước sông Đà, tiền ra nhỏ giọt như cà phê phin ☕💸"
            ],
            formal: [
                "Nhân dịp sinh nhật, kính chúc {name} sức khỏe dồi dào, hạnh phúc viên mãn và thành công trong mọi dự định.",
                "Xin gửi đến {name} lời chúc sinh nhật chân thành nhất: mạnh khỏe, bình an và vạn sự như ý.",
                "Chúc {name} một tuổi mới thật nhiều niềm vui, gặt hái thêm nhiều thành tựu đáng tự hào.",
                "Kính chúc {name} bước sang tuổi mới luôn tràn đầy năng lượng, công việc hanh thông và cuộc sống an khang 🌟",
                "Chúc mừng sinh nhật {name}! Kính chúc {you} luôn giữ vững phong độ, bản lĩnh và gặt hái nhiều thắng lợi mới 🚀",
                "Nhân ngày đặc biệt hôm nay, xin chúc {name} thật nhiều sức khỏe, may mắn và mọi kế hoạch đều thành công rực rỡ 🏆",
                "Kính chúc {name} một ngày sinh nhật thật ấm áp, trọn vẹn niềm vui bên gia đình và những người thân yêu 💐",
                "Chúc {name} tuổi mới thuận buồm xuôi gió, sự nghiệp thăng hoa và gia đình luôn hạnh phúc viên mãn ✨",
                "Xin gửi lời chúc mừng sinh nhật tốt đẹp nhất đến {name}, mong năm mới sẽ mở ra thật nhiều cơ hội tuyệt vời 🤝",
                "Happy Birthday {name}! Kính chúc {you} một năm mới an lành, thịnh vượng và tràn ngập tiếng cười 🎉"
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
        const cleanName = (name || "").trim();
        const isGeneral = relation === "none" && !cleanName;

        // Nếu chọn chế độ Chung / Không chọn đối tượng & để trống tên, lấy các câu chúc chung không gắn tên riêng
        if (isGeneral && (occasion === "newyear" || occasion === "custom") && Array.isArray(window.FIREWORK_WISH_CATEGORIES)) {
            const nyCat = window.FIREWORK_WISH_CATEGORIES.find((c) => c.id === "newyear");
            const peaceCat = window.FIREWORK_WISH_CATEGORIES.find((c) => c.id === "peace");
            const fortuneCat = window.FIREWORK_WISH_CATEGORIES.find((c) => c.id === "fortune");
            const generalPool = [
                ...(nyCat?.wishes || []),
                ...(peaceCat?.wishes || []),
                ...(fortuneCat?.wishes || [])
            ];
            if (generalPool.length) {
                return shuffle(generalPool).slice(0, count);
            }
        }

        const rel = RELATIONS.find((r) => r.id === relation) || RELATIONS[0];
        const ctx = { name: cleanName || (relation === "none" ? "mọi người" : "bạn"), rel: rel.rel, you: rel.you };
        const effectiveOcc = occasion === "custom" ? "newyear" : occasion;
        const effectiveTone = tone === "none" ? "sweet" : tone;

        const pool = (TEMPLATES[effectiveOcc] && TEMPLATES[effectiveOcc][effectiveTone]) || TEMPLATES.birthday.sweet;
        // Nếu kho mẫu của tông này ít hơn số cần, bổ sung từ các tông khác cùng dịp
        let merged = shuffle(pool);
        if (merged.length < count) {
            const others = Object.keys(TEMPLATES[effectiveOcc] || {})
                .filter((t) => t !== effectiveTone)
                .flatMap((t) => TEMPLATES[effectiveOcc][t]);
            merged = merged.concat(shuffle(others));
        }

        const tails = relation === "none" ? [] : RELATION_TAILS[rel.id] || [];
        return merged.slice(0, count).map((tpl, i) => {
            let text = fill(tpl, ctx);
            if (withTail && tails.length && i % 2 === 0) {
                text += " " + fill(tails[(Math.random() * tails.length) | 0], ctx);
            }
            return text;
        });
    }

    const GROQ_KEY_STORAGE = "celebration_groq_api_key";
    const GROQ_MODEL_STORAGE = "celebration_groq_model";
    const DEFAULT_GROQ_API_KEY = "";
    const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
    const GROQ_MODELS_ENDPOINT = "https://api.groq.com/openai/v1/models";
    const GROQ_MODELS = [
        { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B Instant (Siêu nhanh)" },
        { id: "openai/gpt-oss-20b", label: "GPT-OSS 20B" },
        { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B" },
        { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B Versatile" }
    ];

    const NON_CHAT_MODEL_RE = /whisper|tts|orpheus|playai|guard|distil-whisper|embedding/i;

    async function fetchAvailableGroqModels(apiKey) {
        const key = (apiKey || "").trim();
        if (!key) return [];
        const res = await fetch(GROQ_MODELS_ENDPOINT, {
            method: "GET",
            headers: { Authorization: `Bearer ${key}` }
        });
        if (!res.ok) return [];
        const json = await res.json();
        const raw = Array.isArray(json?.data) ? json.data : [];
        const chatModels = raw
            .filter((m) => m && m.id && m.active !== false && !NON_CHAT_MODEL_RE.test(m.id))
            .map((m) => m.id);

        // Ưu tiên các model chat trả lời trực tiếp, nhanh và mượt tiếng Việt (tránh model reasoning tốn token suy luận)
        const score = (id) => {
            const s = id.toLowerCase();
            if (s.includes("llama-3.3-70b")) return 1;
            if (s.includes("llama-4-maverick")) return 2;
            if (s.includes("llama-4-scout")) return 3;
            if (s.includes("llama-3.1-8b")) return 4;
            if (s.includes("gemma2")) return 5;
            if (s.includes("gpt-oss-20b")) return 6;
            if (s.includes("gpt-oss-120b")) return 7;
            if (s.includes("qwen")) return 8;
            if (s.includes("compound")) return 9;
            return 7;
        };
        chatModels.sort((a, b) => score(a) - score(b) || a.localeCompare(b));
        return chatModels.map((id) => ({ id, label: id }));
    }

    function parseGroqWishes(rawContent, maxCount = 12) {
        if (!rawContent) return [];
        // Loại bỏ thẻ suy luận <think>...</think> (nếu dùng model reasoning như Qwen3 / DeepSeek)
        const cleanedRaw = String(rawContent)
            .replace(/<think>[\s\S]*?<\/think>/gi, "")
            .replace(/```(?:json)?/gi, "")
            .replace(/```/g, "")
            .trim();

        // 1) Thử parse JSON object { "wishes": [...] } hoặc JSON array [...]
        const firstBrace = cleanedRaw.indexOf("{");
        const firstBracket = cleanedRaw.indexOf("[");
        const tryJson = (snippet) => {
            try {
                const parsed = JSON.parse(snippet);
                if (Array.isArray(parsed)) return parsed;
                if (parsed && typeof parsed === "object") {
                    const arrVal = Object.values(parsed).find((v) => Array.isArray(v));
                    if (arrVal) return arrVal;
                }
            } catch (_) {}
            return null;
        };

        let arr = null;
        if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
            const lastBracket = cleanedRaw.lastIndexOf("]");
            if (lastBracket > firstBracket) arr = tryJson(cleanedRaw.slice(firstBracket, lastBracket + 1));
        }
        if (!arr && firstBrace !== -1) {
            const lastBrace = cleanedRaw.lastIndexOf("}");
            if (lastBrace > firstBrace) arr = tryJson(cleanedRaw.slice(firstBrace, lastBrace + 1));
        }
        if (arr) {
            const items = arr
                .map((item) => (typeof item === "string" ? item : item?.text || item?.wish || item?.content || ""))
                .map((s) => String(s).trim())
                .filter((s) => s.length >= 6);
            if (items.length > 0) return items.slice(0, maxCount);
        }

        // 2) Fallback: tách theo từng dòng (đánh số / gạch đầu dòng)
        return cleanedRaw
            .split(/\r?\n/)
            .map((line) =>
                line
                    .replace(/^\s*(?:\d+[\.\)\-:]|[-*•])\s*/, "")
                    .replace(/^["“]|["”],?$/g, "")
                    .trim()
            )
            .filter((line) => line.length >= 8 && !/^[\[\]\{\},]+$/.test(line) && !/^"?wishes"?\s*:/i.test(line))
            .slice(0, maxCount);
    }

    async function generateWithGroq({ name, relation, tone, occasion, extraNote = "", count = 5, apiKey, model }) {
        const key = (apiKey || "").trim();
        if (!key) {
            throw new Error("MISSING_KEY");
        }
        const relObj = RELATIONS.find((r) => r.id === relation) || RELATIONS[0];
        const toneObj = TONES.find((t) => t.id === tone) || TONES[0];
        const occObj = OCCASIONS.find((o) => o.id === occasion) || OCCASIONS[0];
        const cleanName = (name || "").trim();
        const isNoRelation = !relation || relation === "none";
        const isFreeTopic = occasion === "custom";
        const isNoTone = !tone || tone === "none";

        const lines = [];
        if (isFreeTopic) {
            lines.push(`- Chủ đề chính: ${extraNote.trim() || "Lời chúc tốt đẹp chung"}`);
        } else {
            lines.push(`- Dịp: ${occObj.label}`);
        }
        if (cleanName) {
            lines.push(`- Tên người nhận: ${cleanName}`);
        } else {
            lines.push("- Không dùng tên riêng cụ thể nào.");
        }
        if (isNoRelation) {
            lines.push("- Đối tượng: Chúc chung cho tất cả mọi người — KHÔNG dùng xưng hô riêng tư như anh/em, cậu/tớ, bố/mẹ.");
        } else {
            lines.push(`- Mối quan hệ: ${relObj.label} (xưng hô tự nhiên phù hợp với ${relObj.rel})`);
        }
        if (!isNoTone) {
            lines.push(`- Tông giọng: ${toneObj.label}`);
        }
        if (!isFreeTopic && extraNote.trim()) {
            lines.push(`- Ghi chú / yêu cầu riêng cần bám sát: ${extraNote.trim()}`);
        }

        const systemPrompt =
            "Bạn là chuyên gia viết lời chúc tiếng Việt cực kỳ tinh tế, tự nhiên, ấm áp và đúng ngữ cảnh. " +
            "Luôn trả về DUY NHẤT một mảng JSON gồm các chuỗi lời chúc (ví dụ: [\"Câu 1\", \"Câu 2\"]), " +
            "không giải thích thêm, không bọc markdown.";

        const userPrompt =
            `Hãy viết đúng ${count} lời chúc khác nhau bằng tiếng Việt:\n` +
            lines.join("\n") +
            `\n- Độ dài mỗi câu: 1–2 câu ngắn gọn (tối đa ~25-35 từ), có 1-2 emoji tinh tế, phù hợp hiển thị trên bầu trời pháo hoa / thiệp chúc mừng.\n` +
            `Trả về mảng JSON đúng ${count} phần tử.`;

        async function callChat(chosenModel) {
            return fetch(GROQ_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${key}`
                },
                body: JSON.stringify({
                    model: chosenModel,
                    temperature: 0.85,
                    max_tokens: Math.max(1600, count * 200),
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userPrompt }
                    ]
                })
            });
        }

        let activeModel = model || GROQ_MODELS[0].id;
        let res = await callChat(activeModel);

        // Nếu model không tồn tại / tài khoản không có quyền truy cập, tự động dò model khả dụng và thử lại
        if (!res.ok && (res.status === 400 || res.status === 404)) {
            let errMsg = "";
            try {
                const errJson = await res.clone().json();
                errMsg = errJson?.error?.message || "";
            } catch (_) {}
            if (/does not exist|not found|decommissioned|access/i.test(errMsg)) {
                const liveModels = await fetchAvailableGroqModels(key);
                const fallback = liveModels.find((m) => m.id !== activeModel) || liveModels[0];
                if (fallback) {
                    activeModel = fallback.id;
                    localStorage.setItem(GROQ_MODEL_STORAGE, activeModel);
                    syncModelSelectOptions(liveModels, activeModel);
                    res = await callChat(activeModel);
                }
            }
        }

        if (!res.ok) {
            let detail = "";
            try {
                const errJson = await res.json();
                detail = errJson?.error?.message || "";
            } catch (_) {}
            if (res.status === 401) throw new Error("API Key Groq không hợp lệ hoặc đã hết hạn.");
            if (res.status === 429) throw new Error("Groq đang giới hạn tốc độ (429), vui lòng đợi vài giây rồi thử lại.");
            throw new Error(detail || `Lỗi Groq API (HTTP ${res.status})`);
        }

        let data = await res.json();
        let content = data?.choices?.[0]?.message?.content || "";
        let wishes = parseGroqWishes(content, count);

        // Nếu model reasoning trả về content rỗng (do hết token suy luận), tự thử lại nhanh với llama-3.1-8b-instant
        if (!wishes.length && activeModel !== "llama-3.1-8b-instant") {
            const retryRes = await callChat("llama-3.1-8b-instant");
            if (retryRes.ok) {
                activeModel = "llama-3.1-8b-instant";
                localStorage.setItem(GROQ_MODEL_STORAGE, activeModel);
                const sel = document.getElementById("wgGroqModel");
                if (sel && Array.from(sel.options).some((o) => o.value === activeModel)) {
                    sel.value = activeModel;
                }
                data = await retryRes.json();
                content = data?.choices?.[0]?.message?.content || "";
                wishes = parseGroqWishes(content, count);
            }
        }

        if (!wishes.length) {
            throw new Error("Groq trả về định dạng không đọc được, hãy thử đổi model khác rồi bấm lại!");
        }
        return { wishes, modelUsed: activeModel };
    }

    function syncModelSelectOptions(modelsList, selectedId) {
        const sel = document.getElementById("wgGroqModel");
        if (!sel || !Array.isArray(modelsList) || !modelsList.length) return;
        const current = selectedId || sel.value;
        sel.innerHTML = modelsList.map((m) => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join("");
        if (modelsList.some((m) => m.id === current)) {
            sel.value = current;
        } else {
            sel.value = modelsList[0].id;
            localStorage.setItem(GROQ_MODEL_STORAGE, sel.value);
        }
    }

    window.WishGenerator = { generate, generateWithGroq, fetchAvailableGroqModels, OCCASIONS, RELATIONS, TONES, GROQ_MODELS };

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
        const savedKey = localStorage.getItem(GROQ_KEY_STORAGE) || DEFAULT_GROQ_API_KEY;
        const savedModel = localStorage.getItem(GROQ_MODEL_STORAGE) || GROQ_MODELS[0].id;
        modal.innerHTML = `
            <div class="modal-backdrop" data-wg-close></div>
            <div class="modal-dialog modal-dialog-lg">
                <button type="button" class="modal-close" data-wg-close aria-label="Đóng"><i class="fas fa-xmark"></i></button>
                <div class="lib-header">
                    <h3><i class="fas fa-wand-magic-sparkles"></i> Trình Tạo Lời Chúc (Groq AI &amp; Offline)</h3>
                    <p class="modal-subtitle">Tạo lời chúc cá nhân hóa siêu nhanh bằng <strong>Groq AI</strong> hoặc dùng ngay kho mẫu offline.</p>
                </div>
                <div class="wg-scroll-body">
                    <div class="wg-grid-3">
                        <div class="form-group">
                            <label for="wgName">Tên người nhận</label>
                            <input type="text" id="wgName" maxlength="30" placeholder="VD: Minh Anh">
                        </div>
                        <div class="form-group">
                            <label for="wgRelation">Mối quan hệ</label>
                            <select id="wgRelation" class="studio-select">${opt(RELATIONS)}</select>
                        </div>
                        <div class="form-group">
                            <label for="wgCount">Số câu chúc</label>
                            <select id="wgCount" class="studio-select">
                                <option value="3">3 câu</option>
                                <option value="5" selected>5 câu</option>
                                <option value="8">8 câu</option>
                                <option value="10">10 câu</option>
                                <option value="12">12 câu</option>
                            </select>
                        </div>
                    </div>

                    <div class="wg-grid-3">
                        <div class="form-group">
                            <label for="wgTone">Tông giọng</label>
                            <select id="wgTone" class="studio-select">${opt(TONES)}</select>
                        </div>
                        <div class="form-group">
                            <label for="wgOccasion">Dịp</label>
                            <select id="wgOccasion" class="studio-select">${opt(OCCASIONS)}</select>
                        </div>
                        <div class="form-group">
                            <label for="wgTarget">Thêm vào</label>
                            <select id="wgTarget" class="studio-select">
                                <option value="birthday">Trang Sinh Nhật</option>
                                <option value="firework">Pháo Hoa &amp; Kỷ Niệm</option>
                                <option value="christmas">Thiệp Giáng Sinh 3D</option>
                            </select>
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="wgExtraNote">Ghi chú / chủ đề tự do cho Groq AI <span class="opt">(tùy chọn)</span></label>
                        <input type="text" id="wgExtraNote" maxlength="140" placeholder="VD: Lời chúc năm mới 2027 rực rỡ, bình an, tài lộc... (để trống tên nếu muốn chúc chung)">
                    </div>

                    <details class="wg-groq-details" id="wgGroqSettings">
                        <summary>
                            <i class="fas fa-key"></i>
                            <span>Cài đặt Groq AI API Key</span>
                            ${savedKey ? '<span style="color:#4ade80;margin-left:auto">✓ Đã lưu Key</span>' : '<span style="color:#fbbf24;margin-left:auto">Chưa nhập Key</span>'}
                        </summary>
                        <div class="wg-groq-inner">
                            <div class="wg-key-row">
                                <input type="password" id="wgGroqKey" class="wg-key-input" value="${esc(savedKey)}" placeholder="Dán Groq API Key (bắt đầu bằng gsk_...)" autocomplete="off">
                                <button type="button" class="wg-eye-btn" id="wgToggleKey" title="Hiện / Ẩn API Key"><i class="fas fa-eye"></i></button>
                            </div>
                            <div class="wg-groq-meta-row">
                                <select id="wgGroqModel" class="studio-select">${opt(GROQ_MODELS)}</select>
                                <div class="wg-groq-hint">
                                    Key lưu riêng trên trình duyệt. Lấy miễn phí tại <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com</a>
                                </div>
                            </div>
                        </div>
                    </details>

                    <label class="wg-auto-add-label">
                        <input type="checkbox" id="wgAutoAdd" checked>
                        <span>Tự động thêm ngay vào danh sách lời chúc sau khi tạo</span>
                    </label>

                    <div class="wg-actions-row">
                        <button type="button" class="primary-cta-btn compact-btn" id="wgGenerateAI"><i class="fas fa-robot"></i><span>Gợi ý bằng Groq AI</span></button>
                        <button type="button" class="outline-btn" id="wgGenerate"><i class="fas fa-bolt"></i><span>Tạo nhanh Offline</span></button>
                    </div>

                    <div id="wgResults" class="wg-results-list"></div>
                </div>
            </div>`;
        document.body.appendChild(modal);

        const modelSel = document.getElementById("wgGroqModel");
        if (modelSel && GROQ_MODELS.some((m) => m.id === savedModel)) {
            modelSel.value = savedModel;
        }

        // Tự động tải danh sách model thực tế tài khoản Groq đang có quyền dùng
        if (savedKey) {
            fetchAvailableGroqModels(savedKey)
                .then((list) => {
                    if (list.length) syncModelSelectOptions(list, savedModel);
                })
                .catch(() => {});
        }

        const keyInput = document.getElementById("wgGroqKey");
        let cloudSaveTimer = null;
        function syncGroqSettingsToAccount() {
            const val = keyInput.value.trim();
            const badge = document.querySelector("#wgGroqSettings summary span:last-child");
            const signedIn = Boolean(window.StudioAuth?.getUser?.());
            if (badge) {
                if (val) {
                    badge.style.color = "#4ade80";
                    badge.textContent = signedIn ? "✓ Đã đồng bộ theo tài khoản" : "✓ Đã lưu Key";
                } else {
                    badge.style.color = "#fbbf24";
                    badge.textContent = "Chưa nhập Key";
                }
            }
            if (signedIn && window.StudioAuth?.saveUserGroqSettings) {
                clearTimeout(cloudSaveTimer);
                cloudSaveTimer = setTimeout(() => {
                    window.StudioAuth.saveUserGroqSettings(val, modelSel.value);
                }, 450);
            }
        }

        keyInput.addEventListener("input", () => {
            const val = keyInput.value.trim();
            if (val) localStorage.setItem(GROQ_KEY_STORAGE, val);
            else localStorage.removeItem(GROQ_KEY_STORAGE);
            syncGroqSettingsToAccount();
        });
        modelSel.addEventListener("change", () => {
            localStorage.setItem(GROQ_MODEL_STORAGE, modelSel.value);
            syncGroqSettingsToAccount();
        });
        document.getElementById("wgToggleKey").addEventListener("click", (e) => {
            const isPw = keyInput.type === "password";
            keyInput.type = isPw ? "text" : "password";
            e.currentTarget.innerHTML = isPw ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
        });

        modal.querySelectorAll("[data-wg-close]").forEach((el) => el.addEventListener("click", closeModal));
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeModal();
        });
        document.getElementById("wgGenerate").addEventListener("click", runGenerateOffline);
        document.getElementById("wgGenerateAI").addEventListener("click", runGenerateAI);
        document.getElementById("wgName").addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                if (keyInput.value.trim()) runGenerateAI();
                else runGenerateOffline();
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
        // Gợi ý dịp & đối tượng mặc định theo nơi mở
        const occ = { birthday: "birthday", firework: "newyear", christmas: "christmas" }[targetSel.value];
        if (occ) document.getElementById("wgOccasion").value = occ;
        const relSel = document.getElementById("wgRelation");
        if (relSel && targetSel.value === "firework") {
            relSel.value = "none";
        }
        document.getElementById("wishGenModal").classList.remove("hidden");
        setTimeout(() => document.getElementById("wgName")?.focus(), 80);
    }

    function addToTarget(text, silent = false) {
        const b = bridge();
        if (!b) return false;
        const target = document.getElementById("wgTarget").value;
        if (target === "birthday") b.addBirthdayWish(text);
        else if (target === "firework") b.addFireworkWish(text);
        else b.addChristmasParagraph(text);
        if (!silent) b.showToast("Đã thêm lời chúc vào danh sách ✨", "success");
        return true;
    }

    function renderResults(results, sourceLabel, autoAdded = false) {
        const box = document.getElementById("wgResults");
        box.innerHTML = "";
        if (!results.length) return;

        const bar = document.createElement("div");
        bar.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.78rem;color:var(--text-muted)";
        bar.innerHTML = autoAdded
            ? `<span>${esc(sourceLabel)} • <strong style="color:#4ade80">✓ Đã tự động thêm vào danh sách!</strong></span>
               <button type="button" class="share-btn share-btn-primary" id="wgDoneCloseBtn" style="padding:5px 11px;font-size:0.76rem">
                   <i class="fas fa-check"></i> Xong &amp; Xem danh sách
               </button>`
            : `<span>${esc(sourceLabel)}</span>
               <button type="button" class="share-btn share-btn-primary" id="wgAddAllBtn" style="padding:5px 11px;font-size:0.76rem">
                   <i class="fas fa-layer-group"></i> Thêm tất cả (${results.length} câu)
               </button>`;

        bar.querySelector("#wgDoneCloseBtn")?.addEventListener("click", closeModal);
        bar.querySelector("#wgAddAllBtn")?.addEventListener("click", (e) => {
            results.forEach((t) => addToTarget(t, true));
            e.currentTarget.disabled = true;
            e.currentTarget.innerHTML = '<i class="fas fa-check"></i> Đã thêm tất cả';
            bridge()?.showToast(`Đã thêm cả ${results.length} lời chúc vào danh sách! ✨`, "success");
        });
        box.appendChild(bar);

        results.forEach((text) => {
            const row = document.createElement("div");
            row.style.cssText =
                "padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);display:grid;gap:8px";
            row.innerHTML = `<div style="line-height:1.55">${esc(text)}</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                    <button type="button" class="share-btn ${autoAdded ? "" : "share-btn-primary"}" data-wg="add">
                        <i class="fas ${autoAdded ? "fa-check" : "fa-plus"}"></i> ${autoAdded ? "Đã thêm (bấm để thêm lần nữa)" : "Thêm vào danh sách"}
                    </button>
                    <button type="button" class="share-btn" data-wg="copy"><i class="fas fa-copy"></i> Copy</button>
                </div>`;
            row.querySelector('[data-wg="add"]').addEventListener("click", (e) => {
                addToTarget(text);
                e.currentTarget.innerHTML = '<i class="fas fa-check"></i> Đã thêm';
            });
            row.querySelector('[data-wg="copy"]').addEventListener("click", () => bridge()?.copyText(text, "Đã sao chép lời chúc!"));
            box.appendChild(row);
        });

        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function getSelectedCount() {
        const val = parseInt(document.getElementById("wgCount")?.value || "5", 10);
        return Math.max(1, Math.min(15, isNaN(val) ? 5 : val));
    }

    function runGenerateOffline() {
        const count = getSelectedCount();
        const results = generate({
            name: document.getElementById("wgName").value,
            relation: document.getElementById("wgRelation").value,
            tone: document.getElementById("wgTone").value,
            occasion: document.getElementById("wgOccasion").value,
            count
        });
        const autoAdd = Boolean(document.getElementById("wgAutoAdd")?.checked);
        if (autoAdd) {
            results.forEach((t) => addToTarget(t, true));
            bridge()?.showToast(`Đã tạo và thêm ${results.length} lời chúc vào danh sách! ✨`, "success");
        }
        renderResults(results, `⚡ Gợi ý nhanh từ kho mẫu offline (${results.length} câu)`, autoAdd);
    }

    async function runGenerateAI() {
        const keyInput = document.getElementById("wgGroqKey");
        const apiKey = (keyInput?.value || "").trim();
        if (!apiKey) {
            const details = document.getElementById("wgGroqSettings");
            if (details) details.open = true;
            keyInput?.focus();
            bridge()?.showToast("Vui lòng dán Groq API Key (miễn phí tại console.groq.com)!", "warning", 3500);
            return;
        }

        const count = getSelectedCount();
        const btn = document.getElementById("wgGenerateAI");
        const origHtml = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i><span>Groq AI đang viết ${count} lời chúc...</span>`;

        try {
            const model = document.getElementById("wgGroqModel")?.value || GROQ_MODELS[0].id;
            const { wishes: results, modelUsed } = await generateWithGroq({
                name: document.getElementById("wgName").value,
                relation: document.getElementById("wgRelation").value,
                tone: document.getElementById("wgTone").value,
                occasion: document.getElementById("wgOccasion").value,
                extraNote: document.getElementById("wgExtraNote")?.value || "",
                count,
                apiKey,
                model
            });
            const autoAdd = Boolean(document.getElementById("wgAutoAdd")?.checked);
            if (autoAdd) {
                results.forEach((t) => addToTarget(t, true));
                bridge()?.showToast(`Groq AI đã tạo và tự động thêm ${results.length} lời chúc vào danh sách! ✨`, "success");
            } else {
                bridge()?.showToast(`Groq AI đã tạo xong ${results.length} lời chúc — bấm Thêm vào danh sách bên dưới! ✨`, "success");
            }
            renderResults(results, `🤖 Gợi ý cá nhân hóa bởi Groq AI (${modelUsed})`, autoAdd);
        } catch (err) {
            console.error("[WishGenerator/Groq]", err);
            bridge()?.showToast(err.message || "Không kết nối được Groq AI!", "error", 4200);
        } finally {
            btn.disabled = false;
            btn.innerHTML = origHtml;
        }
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
