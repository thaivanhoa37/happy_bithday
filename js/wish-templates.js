// ============================================================
// Curated Wish Library, Secret Letter Templates & Firework Sky Themes
// Shared across Creator Studio (index.html) & Fireworks Stage (HappyNewYeah/)
// ============================================================

(function () {
    "use strict";

    const YEAR = new Date().getFullYear();

    // ===== 1. BIRTHDAY WISH LIBRARY (20 Categories, 200 Curated Wishes) =====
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
                "Tuổi mới vạn sự như ý, chuyện tình cảm thì... bật đèn xanh cho mình nha 😉",
                "Nếu có điều ước trong ngày sinh nhật cậu, mình ước cậu lúc nào cũng hạnh phúc và nhớ đến mình 🌙",
                "Chúc cậu tuổi mới rực rỡ như ánh sao, còn mình xin phép đứng gần để ngắm nhé ⭐"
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
                "Kính chúc Bố/Mẹ một ngày sinh nhật trọn vẹn ấm áp bên con cháu 🎂",
                "Mong năm nào cả nhà mình cũng quây quần thổi nến mừng sinh nhật Bố/Mẹ thật đông đủ 🕯️",
                "Con chúc Bố/Mẹ ăn ngon ngủ yên, sống thật vui khỏe và mãi là ánh sáng của gia đình mình 🌟"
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
                "Sinh nhật vui vẻ! Chúc mọi điều ước đêm nay đều hóa thành hiện thực 🎂",
                "Tuổi mới thật nhiều năng lượng tích cực, đi đâu cũng gặp quý nhân phù trợ ✨",
                "Chúc anh/chị/em luôn hạnh phúc, thành đạt và giữ mãi nụ cười rạng rỡ nhé 💖"
            ]
        },
        {
            id: "younger_brother",
            label: "Em trai",
            icon: "👦",
            wishes: [
                "Chúc mừng sinh nhật cậu em trai cưng của nhà mình! Tuổi mới thật bản lĩnh và trưởng thành nhé 🎂",
                "Chúc em trai tuổi mới học hành tấn tới, sự nghiệp hanh thông, làm gì cũng thắng lớn 🚀",
                "Dù hay trêu chọc nhau suốt ngày nhưng anh/chị lúc nào cũng thương và tự hào về em ❤️",
                "Sinh nhật vui vẻ nha nhóc! Tuổi mới đẹp trai hơn, cao lớn hơn và bớt lười lại nhé 😄",
                "Chúc em trai luôn giữ vững đam mê, tự tin chinh phục mọi mục tiêu đã đặt ra 💪",
                "Tuổi mới thật nhiều sức khỏe, gặp nhiều bạn tốt và luôn bình an trên mọi nẻo đường 🌟",
                "Chúc em trai sớm đạt được mọi ước mơ, cần giúp gì cứ gọi anh/chị nhé 🤝",
                "Happy Birthday em trai! Hôm nay là ngày của em, cứ tận hưởng thật trọn vẹn nha 🎉",
                "Tuổi mới bớt cày game, thêm nhiều kỷ niệm đẹp và luôn giữ nụ cười thật tươi nhé 😄",
                "Chúc cậu em trai của nhà mình ngày càng chững chạc, tự lập và gặt hái nhiều thành công ⭐"
            ]
        },
        {
            id: "younger_sister",
            label: "Em gái",
            icon: "👧",
            wishes: [
                "Chúc mừng sinh nhật cô em gái đáng yêu nhất quả đất! Tuổi mới mãi xinh tươi và rạng rỡ nhé 🌸",
                "Chúc em gái tuổi mới học giỏi, công việc suôn sẻ, lúc nào cũng được mọi người yêu quý 💖",
                "Mong thế giới này sẽ luôn thật dịu dàng và mang đến những điều tốt đẹp nhất cho em gái ✨",
                "Sinh nhật vui vẻ nha công chúa nhỏ của gia đình! Luôn cười thật tươi mỗi ngày nhé 👑",
                "Chúc em gái tuổi mới ăn ngon không lo béo, tiền tiêu rủng rỉnh, đi chơi thỏa thích 🧋",
                "Dù em có lớn thêm bao nhiêu tuổi thì trong mắt anh/chị vẫn luôn là em gái bé bỏng ❤️",
                "Chúc mọi điều ước đêm sinh nhật của em gái đều sớm trở thành hiện thực 🎂",
                "Happy Birthday em gái! Chúc em một năm mới thật nhiều hoa, quà và những chuyến đi đáng nhớ 🌷",
                "Tuổi mới luôn tự tin, tỏa sáng và làm những điều khiến trái tim em vui nhất nhé 💫",
                "Chúc em gái nhỏ của nhà mình luôn gặp may mắn, bình an và lúc nào cũng ngập tràn tiếng cười 🎈"
            ]
        },
        {
            id: "older_brother",
            label: "Anh trai",
            icon: "🧑",
            wishes: [
                "Chúc mừng sinh nhật người anh trai tuyệt vời nhất! Cảm ơn anh luôn là chỗ dựa vững chắc cho em ❤️",
                "Chúc anh trai tuổi mới sức khỏe dồi dào, công việc thăng tiến vượt bậc và luôn thành công 🚀",
                "Tuổi mới thật nhiều niềm vui, tài lộc dồi dào và sớm đạt được mọi dự định lớn nhé anh 🌟",
                "Cảm ơn anh trai vì những lần âm thầm lo lắng, bảo vệ và chỉ dẫn cho em trong cuộc sống 💪",
                "Chúc anh trai luôn giữ phong độ đỉnh cao, gặp nhiều may mắn và luôn hạnh phúc trọn vẹn 🥂",
                "Sinh nhật vui vẻ nha ông anh! Năm nay kiếm thật nhiều tiền rồi dẫn em đi ăn ngon nhé 😄",
                "Mong mọi áp lực đều nhẹ nhàng qua đi, chỉ còn lại bình an và tiếng cười bên anh mỗi ngày ✨",
                "Happy Birthday anh trai! Em luôn tự hào khi được làm em của anh 🎂",
                "Chúc anh trai tuổi mới tình duyên viên mãn, công danh rạng rỡ, vạn sự như ý 🍀",
                "Cảm ơn anh vì lúc nào cũng rộng lượng và sẵn sàng che chở cho em, chúc anh sinh nhật thật vui ❤️"
            ]
        },
        {
            id: "older_sister",
            label: "Chị gái",
            icon: "👩",
            wishes: [
                "Chúc mừng sinh nhật chị gái xinh đẹp của em! Tuổi mới mãi trẻ trung, rạng ngời và hạnh phúc 💖",
                "Cảm ơn chị đã luôn yêu thương, lắng nghe và chăm sóc em như người bạn thân nhất 🌸",
                "Chúc chị gái tuổi mới công việc thuận lợi, sự nghiệp thăng hoa, tiền vào như nước ✨",
                "Mong mỗi ngày của chị đều ngập tràn hoa tươi, niềm vui và những điều ngọt ngào nhất 🌹",
                "Sinh nhật vui vẻ nha chị yêu! Chúc chị luôn giữ mãi nụ cười ấm áp và trái tim an yên ☀️",
                "Tuổi mới thật nhiều sức khỏe, đi du lịch thật nhiều nơi và luôn được yêu thương hết mực ✈️",
                "Cảm ơn chị gái vì lúc nào cũng bao dung và đứng về phía em trong mọi chuyện ❤️",
                "Happy Birthday chị gái! Chúc chị một năm tuổi mới viên mãn mọi bề 🎂",
                "Chúc chị yêu tuổi mới luôn xinh đẹp không tuổi, ví lúc nào cũng rủng rỉnh và lòng luôn an vui 💐",
                "Mong mọi điều dịu dàng, ngọt ngào nhất trên đời đều tìm đến với chị gái của em 🌷"
            ]
        },
        {
            id: "friends",
            label: "Bạn bè / Bạn học",
            icon: "🥳",
            wishes: [
                "Chúc mừng sinh nhật cậu! Tuổi mới thật nhiều niềm vui, sức khỏe và thành công nhé 🎉",
                "Chúc bạn một ngày sinh nhật thật ấm áp, nhiều tiếng cười và những kỷ niệm khó quên 🎂",
                "Tuổi mới chúc cậu mọi dự định đều suôn sẻ, học tập và công việc đều bứt phá 🌟",
                "Cảm ơn cậu vì đã là một người bạn tuyệt vời trong thanh xuân của tụi mình ✨",
                "Chúc bạn luôn giữ được năng lượng tích cực, lạc quan và gặp thật nhiều may mắn 🍀",
                "Sinh nhật vui vẻ nhé! Mong tình bạn của chúng ta sẽ luôn bền chặt theo năm tháng 🤝",
                "Chúc cậu tuổi mới vạn sự như ý, mỗi ngày đều là một ngày đáng nhớ và rực rỡ 🌈",
                "Happy Birthday! Chúc bạn có thật nhiều trải nghiệm mới mẻ và thú vị trong năm nay 🚀",
                "Tuổi mới thật nhiều sức khỏe, luôn giữ nụ cười tươi và sớm hoàn thành mọi mục tiêu nhé ⭐",
                "Chúc bạn có một bữa tiệc sinh nhật thật vui bên gia đình và những người thương yêu 🎈"
            ]
        },
        {
            id: "spouse",
            label: "Vợ / Chồng",
            icon: "💍",
            wishes: [
                "Chúc mừng sinh nhật bạn đời yêu dấu của anh/em! Cảm ơn vì đã cùng nhau xây nên mái ấm này ❤️",
                "Chúc vợ/chồng tuổi mới luôn khỏe mạnh, bình an và mãi giữ nụ cười rạng rỡ mỗi ngày 💍",
                "Cảm ơn anh/em đã luôn bao dung, sẻ chia và đồng hành qua mọi vui buồn trong cuộc sống 🏡",
                "Dù bao nhiêu năm trôi qua, anh/em vẫn luôn là lựa chọn tuyệt vời nhất của đời mình 💖",
                "Chúc tuổi mới công việc thuận lợi, gia đình mình luôn ngập tràn tiếng cười và yêu thương ✨",
                "Sinh nhật thật ngọt ngào nhé người thương! Mong chúng ta sẽ cùng nhau đón thêm thật nhiều mùa sinh nhật nữa 🎂",
                "Chúc vợ/chồng luôn trẻ trung, hạnh phúc và mọi điều ước nhỏ bé đều thành hiện thực 🌹",
                "Yêu anh/em nhiều hơn từng ngày — chúc mừng sinh nhật nửa kia hoàn hảo nhất của mình 💞",
                "Cảm ơn bạn đời đã biến những ngày bình thường thành những kỷ niệm ấm áp nhất ☀️",
                "Chúc tuổi mới của anh/em thật nhiều sức khỏe, bình an và mãi là bến đỗ ngọt ngào của nhau 💑"
            ]
        },
        {
            id: "child",
            label: "Con trai / Con gái",
            icon: "🧸",
            wishes: [
                "Chúc mừng sinh nhật thiên thần nhỏ của Ba Mẹ! Chúc con luôn khỏe mạnh, hay ăn chóng lớn 🧸",
                "Tuổi mới chúc con yêu luôn ngoan ngoãn, học giỏi và mỗi ngày đều cười thật tươi nhé 🎂",
                "Con chính là món quà tuyệt vời và quý giá nhất mà cuộc đời ban tặng cho Ba Mẹ ❤️",
                "Chúc con có một tuổi thơ thật rực rỡ, hồn nhiên và tràn đầy những ước mơ đẹp 🌈",
                "Mong con luôn mạnh dạn khám phá thế giới, tự tin và tử tế trên mọi bước đường khôn lớn 🌟",
                "Chúc mừng sinh nhật bé yêu! Ba Mẹ sẽ luôn ở bên yêu thương và đồng hành cùng con 💖",
                "Tuổi mới thêm nhiều niềm vui mới, nhiều bạn tốt và thật nhiều điểm 10 nha con yêu ✨",
                "Happy Birthday con yêu! Chúc ngày hôm nay của con ngập tràn bánh kem, bóng bay và tiếng cười 🎈",
                "Chúc con luôn giữ trái tim nhân hậu, mạnh khỏe và lớn lên thật hạnh phúc từng ngày 🌻",
                "Mỗi bước chân trưởng thành của con đều là niềm tự hào lớn nhất của Ba Mẹ, sinh nhật vui vẻ nhé 🎁"
            ]
        },
        {
            id: "grandparents",
            label: "Ông / Bà",
            icon: "🌼",
            wishes: [
                "Kính chúc Ông/Bà sinh nhật thật vui vẻ, luôn mạnh khỏe và sống lâu trăm tuổi bên con cháu 🌼",
                "Cháu chúc Ông/Bà tuổi mới thật nhiều sức khỏe, tinh thần minh mẫn và lúc nào cũng an vui ❤️",
                "Cảm ơn Ông/Bà đã luôn yêu thương, che chở và dạy bảo cháu từ thuở bé thơ 💐",
                "Mong nụ cười hiền hậu của Ông/Bà sẽ mãi rạng rỡ và ấm áp trong ngôi nhà mình ☀️",
                "Chúc Ông/Bà ăn ngon, ngủ yên, mỗi ngày đều tràn đầy niềm vui và tiếng cười sum vầy 🏡",
                "Nhân ngày sinh nhật Ông/Bà, cháu kính chúc Ông/Bà phúc như Đông Hải, thọ tỷ Nam Sơn ✨",
                "Cháu luôn biết ơn và trân trọng từng khoảnh khắc được quây quần bên Ông/Bà 💖",
                "Chúc mừng sinh nhật Ông/Bà kính yêu! Chúc Ông/Bà một ngày thật ấm áp bên đại gia đình 🎂",
                "Kính chúc Ông/Bà tuổi mới thật dồi dào sức khỏe, bách niên giai lão và mãi an khang 🌿",
                "Mong Ông/Bà luôn vui khỏe mỗi ngày để nghe cháu kể thật nhiều chuyện vui nữa ạ 🌸"
            ]
        },
        {
            id: "teacher",
            label: "Thầy / Cô giáo",
            icon: "📚",
            wishes: [
                "Nhân ngày sinh nhật Thầy/Cô, em kính chúc Thầy/Cô thật nhiều sức khỏe, hạnh phúc và bình an 📚",
                "Cảm ơn Thầy/Cô đã luôn tận tâm dìu dắt và truyền cảm hứng cho bao thế hệ học trò 💐",
                "Kính chúc Thầy/Cô tuổi mới luôn trẻ trung, tràn đầy nhiệt huyết với sự nghiệp trồng người ✨",
                "Chúc Thầy/Cô một ngày sinh nhật thật ấm áp, ngập tràn hoa tươi và lời chúc yêu thương 🌸",
                "Mong mọi điều tốt đẹp, may mắn và thành công nhất sẽ luôn đồng hành cùng Thầy/Cô 🌟",
                "Em luôn biết ơn những bài học quý giá và sự kiên nhẫn mà Thầy/Cô đã dành cho chúng em ❤️",
                "Kính chúc Thầy/Cô luôn giữ vững ngọn lửa đam mê và gặt hái thêm nhiều niềm vui trong cuộc sống 🎂",
                "Happy Birthday Thầy/Cô! Chúc Thầy/Cô mãi vui khỏe và thật nhiều học trò thành đạt 🎓",
                "Chúc Thầy/Cô tuổi mới công tác thật thuận lợi, gia đình hạnh phúc và lúc nào cũng rạng rỡ 🌷",
                "Kính chúc Thầy/Cô có một ngày sinh nhật thật nhiều tiếng cười và những kỷ niệm đẹp bên học trò ✨"
            ]
        },
        {
            id: "self",
            label: "Tự chúc bản thân",
            icon: "👑",
            wishes: [
                "Chúc mừng sinh nhật chính mình! Cảm ơn bản thân vì đã luôn kiên cường suốt một năm qua 👑",
                "Tuổi mới chúc mình thật nhiều sức khỏe, bình an trong tâm hồn và rực rỡ theo cách riêng ✨",
                "Hãy yêu thương, lắng nghe và đối xử thật dịu dàng với bản thân mình nhiều hơn nhé 💖",
                "Chúc mình tuổi mới đủ bản lĩnh vượt mọi thử thách và đủ may mắn để chạm tới ước mơ 🚀",
                "Một chương mới lại mở ra — chúc mình luôn tự tin, tỏa sáng và hạnh phúc trọn vẹn 🌟",
                "Cảm ơn tất cả những trải nghiệm đã qua giúp mình trưởng thành và mạnh mẽ hơn hôm nay 🌿",
                "Happy Birthday to me! Hôm nay hãy tự thưởng cho bản thân một ngày thật trọn vẹn nhé 🎂",
                "Tuổi mới rực rỡ, ví dày thêm chút, niềm vui nhân đôi và bình yên luôn ở lại 🥂",
                "Chúc mình đủ dịu dàng với những vết xước cũ và đủ hào hứng đón chào những chân trời mới 🌅",
                "Cảm ơn mình đã không bỏ cuộc — tuổi mới nhất định sẽ là phiên bản rực rỡ nhất! ✨"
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
                "Happy Birthday! Chúc một ngày thật nhiều hoa, quà và tiếng cười 🎉",
                "Chúc anh/chị tuổi mới luôn tràn đầy cảm hứng sáng tạo và đạt được mọi cột mốc rực rỡ 💼",
                "Mong năm mới sẽ mang đến cho anh/chị thật nhiều dự án thành công và những chuyến đi đáng nhớ ✈️"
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
                "Chúc tuổi mới may mắn tới mức mua trà sữa lúc nào cũng được tặng thêm topping 🧋",
                "Tuổi mới chúc ngủ đủ 8 tiếng, tiền về đủ 8 số, đi đâu cũng gặp toàn chuyện vui 😆",
                "Chúc mừng sinh nhật! Chúc bạn ngày càng trẻ ra, còn mọi phiền muộn thì tự động bay màu 🎈"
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
                "Mỗi tuổi mới là một chương sách trắng tinh — chúc bạn viết nên những trang thật đẹp 📖",
                "Chúc bạn luôn tìm thấy ánh sáng ấm áp ngay cả trong những ngày bình dị nhất 🕯️",
                "Mong tuổi mới mang đến cho bạn những cuộc gặp gỡ chân thành và giấc ngủ thật an yên 🌌"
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
                "YÊU THƯƠNG TRỌN VẸN 💖",
                "BÌNH AN & THÀNH CÔNG 🍀",
                "MÃI TƯƠI CƯỜI NHÉ ☀️"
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
                "Here’s to new adventures and memories you’ll treasure forever 🚀",
                "May your year ahead be filled with peace, love, and bright surprises 🌸",
                "Happy Birthday! Stay radiant, stay kind, and enjoy every single moment 🥳"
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
        },
        {
            id: "younger_brother",
            label: "👦 Gửi Em trai",
            content:
                "Gửi cậu em trai của anh/chị,\n\nChúc mừng sinh nhật nhé! Mới ngày nào còn bé xíu mà giờ đã trưởng thành hơn rất nhiều rồi.\n\nBước sang tuổi mới, chúc em luôn mạnh khỏe, học tập và công việc ngày càng tiến bộ, giữ vững bản lĩnh và tự tin theo đuổi ước mơ của mình. Dù có lúc anh/chị hay cằn nhằn hay trêu chọc, nhưng lúc nào cũng thương và sẵn sàng đứng sau ủng hộ em.\n\nSinh nhật thật vui và đáng nhớ nha! 🎂"
        },
        {
            id: "younger_sister",
            label: "👧 Gửi Em gái",
            content:
                "Gửi cô em gái nhỏ đáng yêu,\n\nChúc mừng sinh nhật em! Cảm ơn em vì luôn mang lại thật nhiều tiếng cười và năng lượng tích cực cho gia đình mình.\n\nTuổi mới chúc em gái mãi xinh đẹp, dịu dàng, gặp toàn những người tử tế và mọi dự định ấp ủ đều nở hoa thật rực rỡ. Hãy luôn giữ nụ cười tươi ấy nhé, vì lúc nào cũng có gia đình yêu thương và che chở cho em.\n\nHappy Birthday công chúa nhỏ! 🌸"
        },
        {
            id: "friends",
            label: "🥳 Gửi Bạn bè",
            content:
                "Gửi người bạn tuyệt vời của mình,\n\nChúc mừng sinh nhật cậu nhé! Cảm ơn cậu vì những khoảnh khắc vui vẻ, chân thành mà chúng ta đã chia sẻ cùng nhau.\n\nChúc cậu bước sang tuổi mới luôn dồi dào sức khỏe, gặp nhiều may mắn, mọi kế hoạch trong học tập và công việc đều thuận lợi vượt mong đợi. Mong rằng dù bận rộn đến đâu, tụi mình vẫn luôn giữ liên lạc và cùng nhau tạo thêm thật nhiều kỷ niệm đẹp.\n\nChúc cậu một ngày sinh nhật thật rực rỡ! 🎉"
        },
        {
            id: "spouse",
            label: "💍 Gửi Vợ / Chồng",
            content:
                "Gửi người bạn đời yêu thương nhất,\n\nChúc mừng sinh nhật anh/em! Cảm ơn anh/em vì đã luôn ở bên, sẻ chia từng gánh nặng và cùng nhau vun đắp cho mái ấm nhỏ của chúng ta.\n\nTuổi mới chúc anh/em luôn khỏe mạnh, bình yên, mọi công việc đều hanh thông và trái tim lúc nào cũng đầy ắp niềm vui. Mong chúng ta sẽ luôn nắm chặt tay nhau, cùng đi qua thật nhiều mùa sinh nhật hạnh phúc nữa.\n\nYêu anh/em rất nhiều! ❤️"
        },
        {
            id: "sibling_older",
            label: "🧑 Gửi Anh / Chị",
            content:
                "Gửi Anh/Chị yêu quý,\n\nChúc mừng sinh nhật Anh/Chị! Em luôn biết ơn vì Anh/Chị đã luôn là chỗ dựa vững chắc, che chở và chỉ bảo cho em rất nhiều điều trong cuộc sống.\n\nTuổi mới kính chúc Anh/Chị thật nhiều sức khỏe, sự nghiệp ngày càng thăng hoa, luôn trẻ trung, hạnh phúc và gặp thật nhiều may mắn. Mong mọi điều tốt đẹp nhất sẽ luôn mỉm cười với Anh/Chị.\n\nSinh nhật thật ấm áp và trọn vẹn nhé ạ! 🎂"
        }
    ];

    // ===== 3. FIREWORK WISH LIBRARY (14 Categories, 140 Curated Wishes) =====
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
                "Chúc ngày sinh nhật ấm áp, ngọt ngào và đáng nhớ mãi mãi 💫",
                "Chúc tuổi mới rực rỡ như pháo hoa bung nở giữa trời đêm 🌃",
                "Mỗi bông pháo hoa bay lên là một lời chúc bình an gửi đến bạn 🕯️"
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
                "Em/Anh chính là ánh sáng đẹp nhất giữa màn đêm của mình ⭐",
                "Dù bầu trời có ngàn vì sao, ánh mắt em/anh vẫn là điều rực rỡ nhất 💫",
                "Cảm ơn vì đã xuất hiện và biến mọi ngày bình thường thành lễ hội ❤️"
            ]
        },
        {
            id: "crush",
            label: "Crush / Thầm thương",
            icon: "💘",
            wishes: [
                "Bầu trời pháo hoa đêm nay đẹp lắm, nhưng vẫn thua nụ cười của cậu ✨",
                "Gửi lên trời đêm một điều ước nhỏ: mong cậu luôn vui và nhớ đến mình 🌙",
                "Chúc cậu một mùa lễ hội thật rực rỡ, ấm áp và ngập tràn niềm vui 🎆",
                "Nếu cậu đang ngước nhìn pháo hoa, hãy biết có một người đang nghĩ về cậu 💘",
                "Mong mọi điều dịu dàng và tốt đẹp nhất sẽ luôn tìm đến bên cậu 🌸",
                "Cảm ơn cậu vì đã khiến những ngày qua trở nên thật đặc biệt 🌷",
                "Chúc cậu luôn tỏa sáng rạng ngời theo cách riêng tuyệt vời nhất ⭐",
                "Hy vọng lần ngắm pháo hoa tiếp theo mình được đứng ngay cạnh cậu 🎇",
                "Tuổi mới — năm mới vạn sự như ý, còn trái tim thì bật đèn xanh cho mình nha 😉",
                "Một bầu trời ánh sáng gửi tới người luôn làm mình bất giác mỉm cười 💌"
            ]
        },
        {
            id: "family",
            label: "Gia đình / Bố Mẹ",
            icon: "🏡",
            wishes: [
                "Chúc Bố Mẹ và cả gia đình luôn dồi dào sức khỏe, bình an và sum vầy ❤️",
                "Hạnh phúc lớn nhất là được cùng gia đình ngắm pháo hoa và quây quần bên nhau 🏡",
                "Kính chúc Ông Bà, Bố Mẹ luôn mạnh khỏe, an vui và sống lâu trăm tuổi 🌼",
                "Cảm ơn gia đình đã luôn là mái ấm bình yên và điểm tựa vững chắc nhất 💐",
                "Mong năm mới mang thật nhiều tiếng cười, tài lộc và may mắn đến ngôi nhà mình 🎆",
                "Chúc cả nhà mình luôn yêu thương, gắn kết và tràn ngập niềm vui mỗi ngày ✨",
                "Dù đi đâu về đâu, gia đình vẫn mãi là ánh sáng ấm áp nhất trong tim con 🕯️",
                "Kính chúc Bố Mẹ mọi muộn phiền đều tan biến, mỗi ngày đều rạng rỡ nụ cười ☀️",
                "Chúc đại gia đình một năm mới an khang thịnh vượng, vạn sự cát tường 🏮",
                "Con luôn tự hào và biết ơn khi được sinh ra trong gia đình mình 💖"
            ]
        },
        {
            id: "siblings",
            label: "Anh / Chị / Em",
            icon: "👦",
            wishes: [
                "Chúc anh/chị/em năm mới bùng nổ thành công, rực rỡ như pháo hoa đêm nay 🎆",
                "Chúc em trai/em gái học giỏi, trưởng thành, luôn tự tin và gặp thật nhiều may mắn 🚀",
                "Chúc anh trai/chị gái công việc thăng hoa, tiền vào rủng rỉnh và mãi trẻ trung ✨",
                "Dù hay trêu nhau suốt ngày nhưng lúc nào cũng thương và ủng hộ hết mình ❤️",
                "Chúc anh/chị/em sớm đạt được mọi mục tiêu ấp ủ và luôn giữ nụ cười tươi 🌟",
                "Năm mới kiếm thật nhiều tiền để dẫn cả nhà đi ăn ngon và du lịch nhé 😄",
                "Cảm ơn vì đã luôn đồng hành, chia sẻ và là hậu phương vững chắc trong nhà 🏡",
                "Chúc em nhỏ của nhà mình luôn bình an, khỏe mạnh và ngập tràn niềm vui 🎈",
                "Mong những cánh cửa cơ hội đẹp nhất sẽ mở ra trước mắt anh/chị/em 💫",
                "Cùng ngắm pháo hoa và chào đón một năm thật rực rỡ nào! 🎇"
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
                "Nâng ly chúc mừng những khoảnh khắc tuyệt vời nhất phía trước! 🍻",
                "Chúc bạn bè bốn phương luôn bình an, rực rỡ và sớm hoàn thành mọi ước mơ 🚀",
                "Có một hội cạ cứng như tụi mình đúng là điều tuyệt vời nhất cuộc đời ❤️",
                "Mãi keo sơn, già rồi vẫn rủ nhau đi ngắm pháo hoa cùng nhau nhé 🎇"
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
                "Mục tiêu nào cũng cán đích, ước mơ nào cũng nở hoa 💎",
                "Đắc tài đắc lộc — Mã đáo thành công — Rực rỡ cả năm 🏮",
                "Tài khoản nhảy số liên tục, dự án nào cũng thắng lớn 🎯"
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
                "Hạnh phúc đôi khi chỉ giản đơn là gia đình luôn bình an bên nhau 🏡",
                "Bỏ lại mọi lo toan phía sau, đón lấy sự nhẹ nhàng và an yên 🌌",
                "Chúc trái tim luôn ấm áp, giấc ngủ luôn sâu và đời luôn dịu dàng 🕯️"
            ]
        },
        {
            id: "funny",
            label: "Hài hước / Bắt trend",
            icon: "😄",
            wishes: [
                "Chúc bạn tiền vào như pháo hoa nổ, tiền ra nhỏ giọt như cà phê phin ☕💸",
                "Năm mới ăn hoài không mập, thức khuya không quầng thâm, ví lúc nào cũng dày 😄",
                "KPI tự chạy, deadline tự biến mất, sếp tự tăng lương thưởng 🚀",
                "Chúc sớm thoát ế, còn có người yêu rồi thì mãi không giận dỗi nha 💘",
                "May mắn tới mức bốc thăm trúng thưởng lần nào cũng giật giải nhất 🎁",
                "Đẹp xuất sắc, giàu bất thình lình, đi đâu cũng gặp toàn chuyện vui ✨",
                "Chúc bạn ngủ đủ 8 tiếng, tiền về đủ 8 số, trà sữa luôn full topping 🧋",
                "Mọi xui xẻo của năm cũ xin phép bắn lên trời cho nổ tan tành cùng pháo hoa 🎆",
                "Chúc hội mình năm nay bớt than mệt, thêm nhiều kèo đi ăn và đi chơi 🍕",
                "Pháo hoa nổ đùng đoàng — chúc bạn năm nay giàu sang ngỡ ngàng! 🎉"
            ]
        },
        {
            id: "colleague",
            label: "Đồng nghiệp / Sếp",
            icon: "💼",
            wishes: [
                "Kính chúc anh/chị một năm mới sức khỏe dồi dào, sự nghiệp thăng tiến vượt bậc 🚀",
                "Chúc cả team luôn đoàn kết, bùng nổ sáng tạo và chinh phục mọi mục tiêu lớn 🏆",
                "Cảm ơn sự đồng hành và hỗ trợ nhiệt tình của anh/chị trong suốt thời gian qua 🤝",
                "Chúc dự án nào cũng về đích rực rỡ, khách hàng hài lòng và doanh số bứt phá 📈",
                "Kính chúc Sếp luôn bản lĩnh, tràn đầy năng lượng và dẫn dắt công ty ngày càng phát triển ⭐",
                "Chúc đồng nghiệp thân yêu luôn vui vẻ, bớt áp lực và gặt hái nhiều thành công 💼",
                "Kính chúc an khang thịnh vượng, công việc hanh thông, gia đình viên mãn ✨",
                "Mong năm mới mở ra thật nhiều cơ hội hợp tác và những cột mốc đáng tự hào 🌟",
                "Chúc một mùa lễ hội thật rực rỡ, ấm áp và nạp đầy năng lượng cho chặng đường mới 🎆",
                "Chúc mọi nỗ lực của cả tập thể đều được đền đáp xứng đáng bằng những trái ngọt 🎉"
            ]
        },
        {
            id: "graduation",
            label: "Thi cử / Tốt nghiệp",
            icon: "🎓",
            wishes: [
                "Chúc bạn vượt vũ môn thành công, đỗ đúng nguyện vọng mơ ước! 🎓✨",
                "Tương lai rộng mở rực rỡ như bầu trời pháo hoa đêm nay — tự tin tiến bước nhé 🚀",
                "Mọi đêm thức khuya ôn bài đều sẽ được đền đáp bằng kết quả rực rỡ nhất 🌟",
                "Chúc mừng cột mốc trưởng thành đáng tự hào — hãy luôn giữ vững ngọn lửa đam mê 🔥",
                "Thi đâu đậu đó, điểm cao chót vót, mở ra chương mới thật huy hoàng 🏆",
                "Chúc tân cử nhân chân cứng đá mềm, sớm chạm tới công việc mơ ước 💼",
                "Đừng sợ thử thách phía trước, bạn đủ giỏi và đủ bản lĩnh để tỏa sáng 💫",
                "Cảm ơn những năm tháng học trò tuyệt đẹp — chúc mọi người đều thành công rực rỡ 🌸",
                "Pháo hoa này mừng cho sự cố gắng không ngừng nghỉ của bạn suốt thời gian qua 🎆",
                "Chúc hành trình mới thật nhiều trải nghiệm quý giá và niềm vui trọn vẹn 🎈"
            ]
        },
        {
            id: "short",
            label: "Ngắn gọn (đẹp trên trời)",
            icon: "⚡",
            wishes: [
                "RỰC RỠ NHƯ PHÁO HOA! 🎆",
                "VẠN SỰ NHƯ Ý ✨",
                "AN KHANG THỊNH VƯỢNG 🏮",
                "MÃI HẠNH PHÚC NHÉ ❤️",
                "TỎA SÁNG HẾT MÌNH 🌟",
                "BÌNH AN & MAY MẮN 🍀",
                "THÀNH CÔNG RỰC RỠ 🚀",
                "ƯỚC MƠ THÀNH HIỆN THẬT 💫",
                "TẤN TÀI TẤN LỘC 💰",
                "YÊU THƯƠNG TRỌN VẸN 💖"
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
                "Best wishes for a radiant, joyful, and prosperous journey ahead 🚀",
                "May your heart stay light and your future glow like fireworks 💫",
                "Cheers to new beginnings, big wins, and happy days together 🥳",
                "Sending you skies full of light, laughter, and love tonight 🌌"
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
