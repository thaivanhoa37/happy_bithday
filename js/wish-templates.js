// ============================================================
// Curated Wish Library, Secret Letter Templates & Firework Sky Themes
// Shared across Creator Studio (index.html) & Fireworks Stage (HappyNewYeah/)
// ============================================================

(function () {
    "use strict";

    const YEAR = new Date().getFullYear();

    // ===== 1. BIRTHDAY WISH LIBRARY (10 Categories, 84 Curated Wishes) =====
    window.BIRTHDAY_WISH_CATEGORIES = [
        {
            id: "lover",
            label: "Người yêu",
            icon: "❤️",
            wishes: [
                "Chúc mừng sinh nhật người thương của anh/em ❤️",
                "Cảm ơn vì đã đến và làm thế giới này trở nên rực rỡ hơn ✨",
                "Mong mỗi năm sinh nhật sau này chúng ta vẫn luôn nắm tay nhau 💑",
                "Tuổi mới thật xinh đẹp, bình yên và luôn được yêu thương trọn vẹn 💖",
                "Chúc em/anh nụ cười luôn rạng rỡ như ánh nắng mai mỗi ngày ☀️",
                "Dù ngoài kia có giông bão, vẫn luôn có một bờ vai chờ ở đây 🤍",
                "Điều tuyệt vời nhất trong năm nay chính là được đồng hành cùng em/anh 🌹",
                "Chúc tuổi mới dịu dàng, mọi ước mơ nhỏ bé đều sớm nở hoa 🌸",
                "Yêu em/anh hơn hôm qua và ít hơn ngày mai rất nhiều 💞",
                "Sinh nhật thật ngọt ngào nhé, kho báu quý giá nhất của đời mình 🎁"
            ]
        },
        {
            id: "crush",
            label: "Crush / Thầm thương",
            icon: "💘",
            wishes: [
                "Chúc mừng sinh nhật người luôn làm mình bất giác mỉm cười 😊",
                "Tuổi mới thật rực rỡ nhé, mong mọi điều dịu dàng nhất sẽ tìm đến cậu ✨",
                "Chúc cậu một ngày sinh nhật thật ấm áp và đáng nhớ 🎂",
                "Mong tuổi mới mang đến cho cậu nhiều niềm vui bất ngờ (và có cả mình nữa nha) 💫",
                "Cảm ơn vì sự xuất hiện của cậu khiến những ngày bình thường trở nên đặc biệt 🌷",
                "Chúc cậu luôn tự tin, tỏa sáng theo cách riêng đẹp nhất của mình 🌟",
                "Hy vọng sinh nhật năm sau mình vẫn được gửi lời chúc đầu tiên đến cậu 💌",
                "Tuổi mới vạn sự như ý, chuyện tình cảm thì... bật đèn xanh cho mình nha 😉"
            ]
        },
        {
            id: "bestie",
            label: "Bạn thân",
            icon: "👯",
            wishes: [
                "Sinh nhật vui vẻ nha cạ cứng ơi! Quẩy hết mình hôm nay nào 🎉",
                "Tuổi mới giàu ú ụ, đẹp xuất sắc, vạn sự như ý nha bạn tôi! 💸",
                "Cảm ơn vì đã luôn chịu đựng và lắng nghe mọi câu chuyện trên trời dưới biển 🥂",
                "Mãi keo sơn, già rồi vẫn đi du lịch và ăn ngon cùng nhau nhé 🌍",
                "Chúc mày tuổi mới bớt deadline, thêm lương thưởng, tình duyên nở rộ ✨",
                "Chúc mừng sinh nhật đứa bạn không chung huyết thống nhưng chung tần số 💫",
                "Tuổi mới bớt thức khuya, bớt nghĩ nhiều, luôn vui vẻ hết nấc nha! 🌈",
                "Có một đứa bạn thân như mày đúng là trúng số độc đắc của cuộc đời ❤️",
                "Chúc mọi dự định ấp ủ trong tuổi mới của mày đều thành công rực rỡ 🚀",
                "Happy Birthday tri kỷ! Lúc nào mệt cứ ới một tiếng là có mặt ngay 🤝"
            ]
        },
        {
            id: "parents",
            label: "Bố / Mẹ",
            icon: "🌸",
            wishes: [
                "Chúc mừng sinh nhật Bố/Mẹ — điểm tựa ấm áp nhất cuộc đời con ❤️",
                "Con chúc Bố/Mẹ tuổi mới thật nhiều sức khỏe, sống vui và bình an mỗi ngày 🌿",
                "Cảm ơn Bố/Mẹ đã luôn hy sinh và dành tất cả tình yêu thương cho gia đình 💐",
                "Mong nụ cười hiền hậu của Bố/Mẹ sẽ mãi rạng rỡ theo năm tháng ☀️",
                "Chúc Bố/Mẹ luôn trẻ trung, lạc quan, mọi muộn phiền đều tan biến ✨",
                "Tuổi mới thật nhiều niềm vui, đi du lịch nhiều hơn và luôn khỏe mạnh nhé ạ 🏡",
                "Con luôn tự hào và biết ơn khi được là con của Bố/Mẹ 💖",
                "Kính chúc Bố/Mẹ một ngày sinh nhật trọn vẹn ấm áp bên con cháu 🎂"
            ]
        },
        {
            id: "sibling",
            label: "Anh / Chị / Em",
            icon: "🏡",
            wishes: [
                "Chúc mừng sinh nhật người anh/chị/em tuyệt vời nhất nhà! 🎉",
                "Tuổi mới thật thành công, vững vàng và lúc nào cũng rạng rỡ nhé ✨",
                "Dù hay trêu nhau nhưng lúc nào cũng thương và ủng hộ hết mình ❤️",
                "Chúc tuổi mới kiếm thật nhiều tiền để dẫn cả nhà đi ăn ngon nha 😄",
                "Mong mọi cánh cửa cơ hội đẹp nhất sẽ mở ra trong năm tuổi mới này 🌟",
                "Chúc anh/chị/em luôn giữ được ngọn lửa đam mê và sức khỏe dồi dào 💪",
                "Cảm ơn vì luôn là hậu phương vững chắc trong gia đình mình 🌷",
                "Sinh nhật vui vẻ! Chúc mọi điều ước đêm nay đều hóa thành hiện thực 🎂"
            ]
        },
        {
            id: "colleague",
            label: "Đồng nghiệp / Sếp",
            icon: "💼",
            wishes: [
                "Chúc mừng sinh nhật! Kính chúc anh/chị tuổi mới sức khỏe, hạnh phúc và thăng tiến 🚀",
                "Chúc anh/chị một năm mới tràn đầy năng lượng, mọi dự án đều bứt phá thành công ⭐",
                "Cảm ơn sự đồng hành và hỗ trợ nhiệt tình của anh/chị trong suốt thời gian qua 🤝",
                "Chúc mừng sinh nhật! Chúc sự nghiệp ngày càng rực rỡ và gia đình luôn viên mãn ✨",
                "Mong tuổi mới mang đến thật nhiều cơ hội mới, thành tựu lớn và niềm vui trọn vẹn 🏆",
                "Chúc anh/chị luôn giữ vững phong độ, bản lĩnh và truyền cảm hứng cho cả team 💡",
                "Kính chúc sinh nhật an khang, công việc hanh thông, vạn sự cát tường 🌟",
                "Happy Birthday! Chúc một ngày thật nhiều hoa, quà và tiếng cười 🎉"
            ]
        },
        {
            id: "funny",
            label: "Hài hước / Bá đạo",
            icon: "😄",
            wishes: [
                "Chúc mừng bạn chính thức nâng cấp lên phiên bản mới xịn sò hơn! 🚀",
                "Tuổi mới tiền vào như nước sông Đà, tiền ra nhỏ giọt như cà phê phin ☕💸",
                "Chúc ăn hoài không mập, thức khuya không có quầng thâm, ví lúc nào cũng dày 😄",
                "Chúc mừng sinh nhật! Đừng lo già đi, bạn chỉ đang tăng level kinh nghiệm thôi 🎮",
                "Tuổi mới nhan sắc thăng hạng, KPI tự chạy, deadline tự biến mất ✨",
                "Chúc bạn sớm thoát ế, còn nếu có người yêu rồi thì chúc mãi không cãi nhau 💘",
                "Sinh nhật vui vẻ! Hôm nay bạn là nhân vật chính, cứ mạnh dạn khao cả nhóm nhé 🍕",
                "Chúc tuổi mới may mắn tới mức mua trà sữa lúc nào cũng được tặng thêm topping 🧋"
            ]
        },
        {
            id: "healing",
            label: "Sâu sắc / Chữa lành",
            icon: "✨",
            wishes: [
                "Mong thế giới này sẽ luôn dịu dàng với bạn trong tuổi mới 🌙",
                "Chúc bạn đủ dũng cảm để theo đuổi ước mơ và đủ bình yên để tận hưởng hiện tại 🌿",
                "Tuổi mới không cần vội vã — hãy bước đi thật vững vàng theo nhịp tim của riêng mình 💫",
                "Mong những ngày nắng sẽ rực rỡ và những ngày mưa vẫn luôn ấm áp lòng người ☂️",
                "Cảm ơn bạn đã luôn cố gắng suốt một năm qua — bạn xứng đáng với mọi điều tốt đẹp nhất 🤍",
                "Chúc trái tim bạn luôn nhẹ nhàng, đôi mắt luôn ánh lên niềm hy vọng ✨",
                "Hãy yêu thương bản thân nhiều hơn một chút trong hành trình tuổi mới nhé 🌸",
                "Mỗi tuổi mới là một chương sách trắng tinh — chúc bạn viết nên những trang thật đẹp 📖"
            ]
        },
        {
            id: "short",
            label: "Ngắn gọn (đẹp cho chữ hạt)",
            icon: "⚡",
            wishes: [
                "SINH NHẬT VUI VẺ!",
                "TUỔI MỚI RỰC RỠ ✨",
                "LUÔN HẠNH PHÚC NHÉ ❤️",
                "MÃI XINH ĐẸP & BÌNH AN",
                "VẠN SỰ NHƯ Ý 🌟",
                "MỌI ĐIỀU ƯỚC THÀNH THẬT",
                "TỎA SÁNG HẾT MÌNH 🚀",
                "YÊU THƯƠNG TRỌN VẸN 💖"
            ]
        },
        {
            id: "english",
            label: "Tiếng Anh (English)",
            icon: "🌍",
            wishes: [
                "Happy Birthday! Wishing you endless joy and unforgettable moments ✨",
                "May your new chapter shine brighter than ever before 🌟",
                "Cheers to another amazing year of growth, love, and laughter 🥂",
                "Wishing you health, happiness, and every dream come true 🎂",
                "You deserve all the magic and warmth in the world today 💖",
                "Keep sparkling, keep dreaming, and keep being wonderfully you ✨",
                "Sending you the biggest smile and warmest hugs on your special day 🎈",
                "Here’s to new adventures and memories you’ll treasure forever 🚀"
            ]
        }
    ];

    // ===== 2. SECRET BIRTHDAY LETTER TEMPLATES =====
    window.BIRTHDAY_LETTER_TEMPLATES = [
        {
            id: "lover",
            label: "❤️ Gửi người yêu",
            content:
                "Gửi người đặc biệt nhất của mình,\n\nChúc mừng sinh nhật nhé! Cảm ơn vì suốt thời gian qua đã luôn ở bên, sẻ chia từ những niềm vui nhỏ bé đến những lúc mệt mỏi nhất.\n\nBước sang tuổi mới, chúc cho mọi dự định của bạn đều suôn sẻ, mỗi sáng thức dậy đều có lý do để mỉm cười, và trái tim luôn tràn đầy bình yên. Dù có chuyện gì xảy ra, hãy nhớ vẫn luôn có một người ở đây ủng hộ và thương bạn thật nhiều.\n\nSinh nhật thật ngọt ngào và đáng nhớ nhé! ❤️"
        },
        {
            id: "bestie",
            label: "👯 Gửi bạn thân",
            content:
                "Ê bạn thân ơi,\n\nChúc mừng sinh nhật nha! Ngoảnh đi ngoảnh lại tụi mình đã đồng hành cùng nhau qua biết bao nhiêu kỷ niệm vui buồn rồi.\n\nTuổi mới chúc mày luôn khỏe mạnh, công việc thuận buồm xuôi gió, tiền bạc rủng rỉnh, tinh thần lúc nào cũng phơi phới và sớm đạt được hết những mục tiêu đã đặt ra. Có mệt quá thì cứ alo, tụi mình lại đi ăn một bữa thật ngon nhé!\n\nMãi là cạ cứng của nhau! 🎉"
        },
        {
            id: "parents",
            label: "🌸 Gửi Bố / Mẹ",
            content:
                "Kính gửi Bố/Mẹ yêu quý,\n\nNhân ngày sinh nhật của Bố/Mẹ, con chỉ mong Bố/Mẹ luôn dồi dào sức khỏe, tâm luôn an nhiên và mỗi ngày trôi qua đều tràn ngập tiếng cười.\n\nCảm ơn Bố/Mẹ vì đã luôn là mái nhà bình yên, là điểm tựa vững chắc nhất cho con trong cuộc đời này. Con sẽ luôn cố gắng để Bố/Mẹ tự hào và yên tâm.\n\nChúc mừng sinh nhật Bố/Mẹ thật nhiều niềm vui! ❤️"
        },
        {
            id: "healing",
            label: "✨ Sâu sắc / Chữa lành",
            content:
                "Gửi bạn của tuổi mới,\n\nMột năm nữa lại trôi qua với thật nhiều nỗ lực thầm lặng. Hôm nay là ngày của riêng bạn — hãy cho phép bản thân chậm lại một chút, mỉm cười thật tươi và tự hào về tất cả những gì bạn đã đi qua.\n\nChúc bạn tuổi mới thật dịu dàng, gặp được những người chân thành, làm những điều khiến trái tim rung động và luôn giữ được ánh sáng rực rỡ bên trong mình.\n\nChúc mừng sinh nhật thật bình an! ✨"
        },
        {
            id: "crush",
            label: "💘 Gửi Crush",
            content:
                "Chào cậu,\n\nHôm nay là một ngày thật đặc biệt nên mình muốn gửi tới cậu món quà nhỏ này. Chúc mừng sinh nhật cậu nhé!\n\nMong tuổi mới sẽ đối xử thật dịu dàng với cậu, mang đến những cơ hội tuyệt vời và giữ mãi nụ cười rạng rỡ ấy trên môi. Cảm ơn cậu vì đã vô tình làm cho những ngày bình thường của mình trở nên thú vị hơn rất nhiều.\n\nChúc cậu một ngày sinh nhật thật vui và đáng nhớ! 🌷"
        }
    ];

    // ===== 3. FIREWORK WISH LIBRARY (7 Categories, 56 Curated Wishes) =====
    window.FIREWORK_WISH_CATEGORIES = [
        {
            id: "newyear",
            label: `Năm mới ${YEAR}`,
            icon: "🎆",
            wishes: [
                `Chúc mừng năm mới ${YEAR}! 🎆`,
                "An khang thịnh vượng — Vạn sự như ý ✨",
                "Xuân sang rực rỡ, phúc lộc đầy nhà 🌸",
                "Năm mới khởi đầu mới, rực rỡ như pháo hoa đêm giao thừa 🎇",
                "Chúc cả gia đình một năm mới sum vầy, bình an và ấm áp ❤️",
                "Tống cựu nghinh tân — Mọi muộn phiền lùi lại phía sau 🌟",
                "Chúc năm mới sức khỏe dồi dào, niềm vui nối tiếp niềm vui 🎉",
                "Cung chúc tân xuân — Tấn tài tấn lộc — Vạn sự hanh thông 🏮",
                "Đêm pháo hoa tỏa sáng, mở ra một năm tràn đầy kỳ tích ✨",
                "Chúc bạn 365 ngày sắp tới đều rạng ngời hạnh phúc 🥳"
            ]
        },
        {
            id: "birthday",
            label: "Sinh nhật rực rỡ",
            icon: "🎂",
            wishes: [
                "Chúc mừng sinh nhật thật rực rỡ như bầu trời pháo hoa! 🎂🎆",
                "Mọi điều ước dưới bầu trời đêm nay đều hóa thành hiện thực ✨",
                "Tuổi mới tỏa sáng rạng ngời và thật nhiều kỷ niệm đẹp 💖",
                "Pháo hoa này dành riêng để chúc mừng ngày đặc biệt của bạn 🎇",
                "Chúc tuổi mới bùng nổ niềm vui, thành công và hạnh phúc 🎉",
                "Happy Birthday! Luôn tỏa sáng theo cách tuyệt vời nhất 🌟",
                "Một bầu trời ánh sáng gửi tặng nhân vật chính hôm nay 🎁",
                "Chúc ngày sinh nhật ấm áp, ngọt ngào và đáng nhớ mãi mãi 💫"
            ]
        },
        {
            id: "love",
            label: "Tình yêu / Kỷ niệm",
            icon: "💖",
            wishes: [
                "Dưới bầu trời pháo hoa, chỉ muốn nói lời yêu thương 💖",
                "Pháo hoa tuy rực rỡ nhưng vẫn không đẹp bằng nụ cười của em/anh ✨",
                "Cảm ơn vì đã luôn đồng hành và tỏa sáng bên nhau 🌙",
                "Mong mùa pháo hoa năm nào chúng ta cũng ngắm cùng nhau 💑",
                "Gửi lên bầu trời đêm một lời hứa bình yên bên nhau mãi mãi 🌹",
                "Khoảnh khắc đẹp nhất là khi bầu trời nở hoa và có em/anh bên cạnh 🎆",
                "Yêu thương ngập tràn, hạnh phúc vẹn nguyên qua từng năm tháng 💞",
                "Em/Anh chính là ánh sáng đẹp nhất giữa màn đêm của mình ⭐"
            ]
        },
        {
            id: "fortune",
            label: "Tài lộc / Thành công",
            icon: "💰",
            wishes: [
                "Sự nghiệp thăng hoa, bứt phá mọi giới hạn 🚀",
                "Tiền vào như nước, lộc đến đầy tay 💰",
                "Mọi dự định lớn nhỏ đều thuận buồm xuôi gió ⛵",
                "Công thành danh toại, gặt hái thật nhiều thành tựu rực rỡ 🏆",
                "Kinh doanh phát đạt, khách hàng tấp nập, vạn sự hanh thông 📈",
                "Đón vận may mới, cơ hội vàng gõ cửa mỗi ngày ✨",
                "Chúc một năm bội thu thành công và rạng danh 🌟",
                "Mục tiêu nào cũng cán đích, ước mơ nào cũng nở hoa 💎"
            ]
        },
        {
            id: "peace",
            label: "Bình an / Sức khỏe",
            icon: "🌙",
            wishes: [
                "Bình an trong tâm, khỏe mạnh trong thân, hạnh phúc mỗi ngày 🌿",
                "Cầu mong những người thương yêu luôn mạnh khỏe và bình an ❤️",
                "Mỗi sáng thức dậy đều thấy nhẹ nhõm và tràn đầy năng lượng ☀️",
                "Gió xuân dịu dàng, cuộc đời bình yên, nụ cười luôn nở trên môi 🌸",
                "Sức khỏe dồi dào, tinh thần lạc quan, an nhiên tự tại 🕊️",
                "Đi đến đâu cũng gặp người tử tế và những điều lành ✨",
                "Mong những đêm dài luôn êm đềm và ngày mai luôn tươi sáng 🌙",
                "Hạnh phúc đôi khi chỉ giản đơn là gia đình luôn bình an bên nhau 🏡"
            ]
        },
        {
            id: "friends",
            label: "Bạn bè / Thanh xuân",
            icon: "🥂",
            wishes: [
                "Chúc hội bạn thân mãi giữ lửa thanh xuân và luôn hết mình 🥂",
                "Dù mỗi người một phương, tình bạn của chúng ta mãi rực rỡ như pháo hoa 🎆",
                "Thêm một năm nữa đồng hành cùng nhau, càng trưởng thành càng vui vẻ 🌟",
                "Chúc tất cả anh chị em đều giàu sang, khỏe mạnh và sớm có người yêu 😄",
                "Cảm ơn vì đã biến thanh xuân của nhau trở nên đáng nhớ vô cùng ✨",
                "Hẹn nhau năm mới nhiều chuyến đi mới và thật nhiều tiếng cười 🎒",
                "Nâng ly chúc mừng những khoảnh khắc tuyệt vời nhất phía trước! 🍻"
            ]
        },
        {
            id: "english",
            label: "English Wishes",
            icon: "✨",
            wishes: [
                `Happy New Year ${YEAR}! May your sky always sparkle ✨`,
                "Light up the night and chase your brightest dreams 🎆",
                "Wishing you peace, love, and endless magic ahead 🌟",
                "May every spark bring joy, warmth, and wonder to your life 💖",
                "Here’s to dazzling moments and unforgettable memories 🥂",
                "Shine bright tonight and every single day of the year 🎇",
                "Best wishes for a radiant, joyful, and prosperous journey ahead 🚀"
            ]
        }
    ];

    // ===== 4. FIREWORK SKY BACKDROP THEMES (Shared with HappyNewYeah/) =====
    window.FIREWORK_SKY_THEMES = {
        midnight: {
            id: "midnight",
            name: "Đêm Sao Cổ Điển",
            icon: "🌌",
            swatch: "linear-gradient(135deg, #050816, #111b3b, #1e1b4b)",
            gradient: "radial-gradient(ellipse at 50% 100%, #101936 0%, #050814 55%, #010208 100%)"
        },
        cityline: {
            id: "cityline",
            name: "Đêm Phố Thị",
            icon: "🌃",
            swatch: "linear-gradient(135deg, #0c1445, #1e293b, #f59e0b)",
            gradient: "linear-gradient(180deg, #030712 0%, #0d1536 58%, #1d2147 85%, #2b1d3d 100%)"
        },
        aurora: {
            id: "aurora",
            name: "Bắc Cực Quang",
            icon: "🌿",
            swatch: "linear-gradient(135deg, #042f2e, #0d9488, #6366f1)",
            gradient: "linear-gradient(180deg, #020b14 0%, #062830 48%, #0c1e38 82%, #040812 100%)"
        },
        romance: {
            id: "romance",
            name: "Đêm Hoa Anh Đào",
            icon: "🌸",
            swatch: "linear-gradient(135deg, #2d0b24, #831843, #ec4899)",
            gradient: "linear-gradient(180deg, #090412 0%, #240b29 56%, #451238 88%, #1c0819 100%)"
        },
        golden: {
            id: "golden",
            name: "Dạ Tiệc Hoàng Kim",
            icon: "✨",
            swatch: "linear-gradient(135deg, #1c1917, #78350f, #f59e0b)",
            gradient: "linear-gradient(180deg, #07050a 0%, #1b1224 52%, #361d14 86%, #140c0a 100%)"
        }
    };

    window.getFireworkSkyTheme = function (id) {
        return window.FIREWORK_SKY_THEMES[id] || window.FIREWORK_SKY_THEMES.midnight;
    };
})();
