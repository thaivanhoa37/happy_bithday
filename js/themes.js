// Shared Celebration Themes used by both Creator Studio (index.html) and Birthday Page (home.html)
window.CELEBRATION_THEMES = {
    rose: {
        id: "rose",
        name: "Hồng Mộng Mơ",
        swatch: "linear-gradient(135deg, #ff5ca4, #ec4899, #8b5cf6)",
        bgGradient: "linear-gradient(-45deg, #2d0b24, #4c1138, #1f1035, #3a1030)",
        accent: "#ff5ca4",
        accentSecondary: "#f472b6",
        rainColor: "#f584b7",
        rainTrail: "rgba(18, 6, 20, 0.09)",
        heartColor: "#ff5ca4",
        heartTextColor: "#ffd1e8",
        snowflakeColor: "rgba(255, 130, 195, 0.85)",
        glow: "rgba(255, 92, 164, 0.55)",
        dotColor: [255, 232, 245]
    },
    cosmic: {
        id: "cosmic",
        name: "Dải Ngân Hà",
        swatch: "linear-gradient(135deg, #6366f1, #8b5cf6, #c084fc)",
        bgGradient: "linear-gradient(-45deg, #0b0e29, #1d1548, #121d42, #25114a)",
        accent: "#a78bfa",
        accentSecondary: "#818cf8",
        rainColor: "#a78bfa",
        rainTrail: "rgba(9, 10, 30, 0.09)",
        heartColor: "#c084fc",
        heartTextColor: "#ede9fe",
        snowflakeColor: "rgba(196, 181, 253, 0.85)",
        glow: "rgba(167, 139, 250, 0.55)",
        dotColor: [236, 233, 255]
    },
    sunset: {
        id: "sunset",
        name: "Hoàng Hôn Vàng",
        swatch: "linear-gradient(135deg, #f97316, #fb7185, #fbbf24)",
        bgGradient: "linear-gradient(-45deg, #2c1012, #4a1919, #31170a, #3e1123)",
        accent: "#fb923c",
        accentSecondary: "#fbbf24",
        rainColor: "#fdba74",
        rainTrail: "rgba(24, 10, 8, 0.09)",
        heartColor: "#fb7185",
        heartTextColor: "#ffedd5",
        snowflakeColor: "rgba(253, 186, 116, 0.85)",
        glow: "rgba(251, 146, 60, 0.55)",
        dotColor: [255, 244, 224]
    },
    aurora: {
        id: "aurora",
        name: "Cực Quang",
        swatch: "linear-gradient(135deg, #06b6d4, #10b981, #38bdf8)",
        bgGradient: "linear-gradient(-45deg, #041d29, #08333a, #0a1f3c, #072d2f)",
        accent: "#2dd4bf",
        accentSecondary: "#38bdf8",
        rainColor: "#5eead4",
        rainTrail: "rgba(4, 18, 26, 0.09)",
        heartColor: "#2dd4bf",
        heartTextColor: "#ccfbf1",
        snowflakeColor: "rgba(94, 234, 212, 0.85)",
        glow: "rgba(45, 212, 191, 0.55)",
        dotColor: [224, 252, 250]
    },
    crimson: {
        id: "crimson",
        name: "Đêm Đỏ Lãng Mạn",
        swatch: "linear-gradient(135deg, #e11d48, #be123c, #fda4af)",
        bgGradient: "linear-gradient(-45deg, #26060f, #470a1c, #1f0812, #380918)",
        accent: "#fb7185",
        accentSecondary: "#f43f5e",
        rainColor: "#fda4af",
        rainTrail: "rgba(22, 4, 10, 0.09)",
        heartColor: "#f43f5e",
        heartTextColor: "#ffe4e6",
        snowflakeColor: "rgba(253, 164, 175, 0.85)",
        glow: "rgba(244, 63, 94, 0.55)",
        dotColor: [255, 232, 236]
    }
};

window.getCelebrationTheme = function (themeId) {
    return window.CELEBRATION_THEMES[themeId] || window.CELEBRATION_THEMES.rose;
};

// Shared Birthday Finale Effects (selectable in Creator Studio & live-switchable on Birthday Page)
window.BIRTHDAY_FINALE_EFFECTS = {
    heart: {
        id: "heart",
        name: "Trái Tim 3D",
        emoji: "❤️",
        icon: "fa-heart",
        desc: "Trái tim hạt đập nhịp lãng mạn"
    },
    star: {
        id: "star",
        name: "Ngôi Sao",
        emoji: "⭐",
        icon: "fa-star",
        desc: "Ngôi sao 5 cánh tỏa sáng lấp lánh"
    },
    flower: {
        id: "flower",
        name: "Hoa Nở 8 Cánh",
        emoji: "🌸",
        icon: "fa-spa",
        desc: "Đóa hoa ánh sáng bung nở mềm mại"
    },
    galaxy: {
        id: "galaxy",
        name: "Thiên Hà Xoắn",
        emoji: "🌌",
        icon: "fa-hurricane",
        desc: "Dải ngân hà xoáy tròn huyền ảo"
    },
    butterfly: {
        id: "butterfly",
        name: "Cánh Bướm",
        emoji: "🦋",
        icon: "fa-feather-pointed",
        desc: "Đôi cánh bướm bụi tiên mộng mơ"
    },
    fireworks: {
        id: "fireworks",
        name: "Pháo Hoa Vòng",
        emoji: "🎆",
        icon: "fa-burst",
        desc: "Chùm pháo hoa lấp lánh nở liên tiếp"
    },
    cosmos: {
        id: "cosmos",
        name: "Vũ Trụ Sao Hỏa",
        emoji: "🪐",
        icon: "fa-earth-asia",
        desc: "Sao Hỏa 3D có vòng quang sao & bầu trời tinh hà"
    }
};

window.getBirthdayFinaleEffect = function (effectId) {
    return window.BIRTHDAY_FINALE_EFFECTS[effectId] || window.BIRTHDAY_FINALE_EFFECTS.heart;
};

// Shared Birthday Cover Styles (selectable in Creator Studio & rendered on home.html)
window.BIRTHDAY_COVER_STYLES = {
    luxury: {
        id: "luxury",
        name: "Ép Kim Hoàng Gia",
        emoji: "✨",
        desc: "Nhung tối sang trọng, viền vàng ánh kim lấp lánh"
    },
    photo: {
        id: "photo",
        name: "Ảnh Nền Tràn Viền",
        emoji: "🖼️",
        desc: "Ảnh bìa / đại diện phủ toàn thiệp kiểu tạp chí"
    },
    pastel: {
        id: "pastel",
        name: "Pastel Mộng Mơ",
        emoji: "🌸",
        desc: "Hồng tím dịu ngọt, hiệu ứng kính mờ lung linh"
    },
    cosmos: {
        id: "cosmos",
        name: "Bầu Trời Tinh Hà",
        emoji: "🪐",
        desc: "Dải ngân hà huyền ảo với ánh sao lấp lánh"
    },
    minimal: {
        id: "minimal",
        name: "Tối Giản Cao Cấp",
        emoji: "🤍",
        desc: "Thiệp giấy kem thanh lịch, chữ mực sang trọng"
    }
};

window.getBirthdayCoverStyle = function (styleId) {
    return window.BIRTHDAY_COVER_STYLES[styleId] || window.BIRTHDAY_COVER_STYLES.luxury;
};
