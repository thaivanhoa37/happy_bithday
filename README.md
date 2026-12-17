# 🎉 Celebration Studio — Happy Birthday & Fireworks 3D 🎆

Tạo trang chúc mừng sinh nhật cá nhân hóa và màn pháo hoa 3D rực rỡ với hiệu ứng hạt phát sáng, thiệp bí mật, nhạc nền và chia sẻ dễ dàng qua link hoặc mã QR!

![Demo](https://img.shields.io/badge/Demo-Live-brightgreen)
![Firebase](https://img.shields.io/badge/Firebase-Realtime%20Database-orange)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black)

## ✨ Tính năng nổi bật

### 🎨 Celebration Studio (`index.html`)
- **Giao diện Midnight Glassmorphism hiện đại** với 3 tab trực quan: **Trang Sinh Nhật**, **Pháo Hoa & Kỷ Niệm**, và **Lịch Sử Đã Tạo**.
- **Xem trước trực tiếp (Live Preview)** theo thời gian thực khi nhập tên, tuổi, ngày sinh, chủ đề màu sắc và lời chúc.
- **5 bảng màu chủ đề (Themes)**: *Hồng Mộng Mơ, Dải Ngân Hà, Hoàng Hôn Vàng, Cực Quang, Đêm Đỏ Lãng Mạn*.
- **Thư viện 140+ mẫu lời chúc & 5 mẫu thư bí mật**: hộp thoại chọn mẫu có tìm kiếm không dấu, lọc theo 17 chủ đề (*Người yêu, Crush, Bạn thân, Bố/Mẹ, Anh/Chị/Em, Đồng nghiệp/Sếp, Hài hước, Sâu sắc/Chữa lành, Ngắn gọn cho chữ hạt, Tiếng Anh, Năm mới, Tài lộc, Bình an...*), chọn từng câu lẻ, chọn ngẫu nhiên 4 câu hoặc chọn cả mục.
- **Studio Pháo Hoa 2 cột kèm Live Preview**: tùy chọn 5 khung cảnh bầu trời, kiểu pháo mặc định, **pháo hoa chữ**, **chế độ đếm ngược** (10s mở màn hoặc theo ngày giờ cụ thể), loạt pháo chào mừng và nhạc nền MP3 riêng.
- **Chọn ngày sinh từ lịch** tự động định dạng `DD.MM.YY` và gợi ý tuổi.
- **Tùy chỉnh nhạc nền bằng link YouTube hoặc MP3**: hỗ trợ trực tiếp link **YouTube** (`youtube.com/watch`, `youtu.be`, `music.youtube.com`, `youtube.com/shorts` kèm mốc thời gian bắt đầu `?t=...`), link `.mp3` trực tiếp, hoặc nhạc *Happy Birthday* mặc định — xem thumbnail và **nghe thử ngay trong Studio** (cho cả Sinh Nhật & Pháo Hoa).
- **Lá thư sinh nhật bí mật & ảnh đại diện**: tự động chuyển đổi link Google Drive / Dropbox thành link ảnh trực tiếp.
- **Chia sẻ thông minh**: sao chép link, tạo & tải **mã QR PNG**, gắn nhanh link pháo hoa vừa tạo vào trang sinh nhật chỉ bằng 1 nút nhấn.
- **Studio Tạo Mã QR & Ghép Khung Lễ Hội 2 Bước** ngay trong tab **Đã Tạo**: chọn khung thiết kế sẵn (ảnh 3D Blender thật, thiệp ép kim Tết, Rose-Gold, Polaroid, thẻ đen SCAN ME) **hoặc tự tải khung ảnh JPG / PNG trong suốt của riêng bạn** lên rồi kéo thả vị trí (có nam châm căn giữa), phóng to/thu nhỏ, xoay nhẹ, chọn lớp QR nằm trên ảnh hoặc luồn dưới khung PNG trong suốt, xuất PNG giữ nguyên độ phân giải sắc nét!
- **Lịch sử trang đã tạo** lưu cục bộ trên trình duyệt — có thể mở lại, copy, tạo QR khung lễ hội hoặc nạp lại vào trình chỉnh sửa bất kỳ lúc nào.

### 🎂 Trang Sinh Nhật (`home.html`)
- **Màn hình mở quà (Gift Welcome Veil)** đảm bảo phát nhạc nền mượt mà trên mọi trình duyệt và không bỏ lỡ phần đếm ngược `3 - 2 - 1`.
- **Hiệu ứng chữ hạt đa dòng** tự động ngắt dòng thông minh giúp lời chúc tiếng Việt dài vẫn sắc nét, dễ đọc.
- **Trái tim hạt 3D** kèm carousel chuyển đổi qua lại giữa các lời chúc.
- **Thiệp sinh nhật & Thổi nến tương tác**: mở thiệp để đọc bức thư bí mật, xem toàn bộ lời chúc và **thổi nến ước nguyện** kèm pháo giấy confetti bùng nổ.
- **Thanh điều khiển nổi gọn gàng**: bật/tắt nhạc với sóng âm, bắn pháo giấy, chuyển nhanh sang trái tim, xem lại từ đầu, toàn màn hình và nút mở màn pháo hoa.

### 🎄 Trang Thiệp Giáng Sinh 3D Xoay 360° (`christmas.html`)
- **Màn hình bìa thiệp 3D đỏ nhung ánh kim**: hiệu ứng nghiêng 3D theo chuột kèm ánh sáng phản chiếu, nơ đỏ & chuông vàng 3D, bông tuyết vàng đung đưa và hiệu ứng mở bìa thiệp mượt mà bước vào không gian 3D bên trong.
- **Model cây thông Noel 3D thực (Three.js PBR + PMREM Studio Lighting) xoay 360°**: hơn 540 tán lá kim 3D nhiều lớp, 66 quả châu thủy tinh & vàng bóng phản xạ môi trường, chuỗi hạt vàng xoắn ốc, ngôi sao vát cạnh 3D phát sáng trên đỉnh, 120 bóng đèn nhấp nháy đa sắc có hiệu ứng bloom và tuyết rơi 3D xoay theo mọi góc nhìn.
- **8 hộp quà 3D xoay quanh gốc cây thông**: hộp vuông, chữ nhật và hộp tròn cao cấp với hoa văn giấy gói, ruy băng satin và nơ 3D; kéo xoay 360° và thu phóng để tìm quà ở cả mặt trước, hai bên và mặt sau; di chuột hộp hé nắp, chạm/click nắp hộp bật mở hoàn toàn kèm pháo sáng 3D mở ra khung ảnh kỷ niệm & lời chúc riêng.
- **Chế độ chỉ xem cho link chia sẻ (`?id=...`)**: khi tạo link từ Celebration Studio (Sinh nhật, Pháo hoa, Thiệp Giáng sinh), người nhận chỉ có thể xem và tương tác mở quà/pháo hoa — toàn bộ nút chỉnh sửa, tải ảnh và nút quay về Studio đều được ẩn & vô hiệu hóa.
- **Nhạc hộp Giáng sinh tích hợp sẵn**: tự phát giai điệu *We Wish You a Merry Christmas, Silent Night, Jingle Bells* nhẹ nhàng (chạy hoàn toàn không cần file MP3 ngoài) hoặc hỗ trợ link YouTube/MP3 tùy chọn.

### 🎆 Trang Pháo Hoa 3D (`HappyNewYeah/index.html`)
- **5 khung cảnh bầu trời đêm**: *Đêm Sao Cổ Điển, Đêm Phố Thị (đường chân trời ánh đèn), Bắc Cực Quang, Đêm Hoa Anh Đào, Dạ Tiệc Hoàng Kim* — có thể đổi trực tiếp khi đang xem.
- **Pháo hoa chữ (`Phím W`) & Pháo hoa Điểm ảnh Chân dung (`Phím I`)**: bắn các từ ngắn (`2026`, `HAPPY`, `HPBD`, tên riêng...) hoặc tải ảnh chân dung trong Studio để tách thành hàng nghìn điểm ảnh phát sáng — khi tên lửa pháo hoa bắn lên nổ tung sẽ bung ra chân dung lung linh giữa bầu trời đêm!
- **Thả lời chúc trực tiếp (Live Composer)**: người xem có thể tự gõ lời chúc của riêng mình ngay trên trang pháo hoa và thả bay lên bầu trời 3D kèm pháo chào mừng.
- **Đếm ngược bùng nổ**: hỗ trợ đếm ngược 10 giây mở màn hoặc đếm ngược đến ngày giờ cụ thể, tự động kích hoạt đại tiệc pháo hoa khi về `00:00:00`.
- **Thanh Dock điều khiển phía dưới & HUD phía trên**: Bắn loạt lớn (`Space`), Pháo chữ (`W`), Thả lời chúc, Đổi nhanh kiểu pháo, Đổi bầu trời, Đếm ngược, Nhạc nền pháo hoa, Bật/Tắt lời chúc bay, Đặt lại góc 3D, Chụp ảnh bầu trời PNG và Cài đặt tiếng Việt (`O`).

## 🚀 Demo

**Live Demo:** [https://happy-bithday-olive.vercel.app](https://happy-bithday-olive.vercel.app)

## 📁 Cấu trúc thư mục

```
happy_bithday/
├── index.html               # Celebration Studio (tạo sinh nhật, pháo hoa, thiệp Giáng sinh & lịch sử)
├── home.html                # Trang hiển thị sinh nhật tương tác
├── christmas.html           # Trang thiệp chúc mừng Giáng sinh 3D tương tác (chạy độc lập hoặc qua ?id=...)
├── christmas/
│   └── assets/              # Bộ ảnh render 3D phong cách Blender Cycles (cây thông & 4 ảnh quà mẫu)
├── css/
│   ├── index.css            # Giao diện Studio (Midnight Glass + Live Preview)
│   └── home.css             # Giao diện trang sinh nhật + thiệp & bánh sinh nhật
├── js/
│   ├── firebase-config.js   # Khởi tạo Firebase dùng chung
│   ├── themes.js            # 5 bảng màu chủ đề dùng chung cho Studio & Home
│   ├── wish-templates.js    # Thư viện 140+ lời chúc, 5 mẫu thư & 5 bầu trời pháo hoa
│   ├── media-player.js      # Bộ phát nhạc hợp nhất (YouTube IFrame API + HTML5 Audio)
│   ├── qr-frames.js         # Cấu hình FRAMES_CONFIG (12 mẫu khung lễ hội) & bộ vẽ Canvas 2D xuất PNG 1080px
│   ├── index.js             # Logic Studio, Thư viện mẫu, Live Preview, QR khung lễ hội & Lịch sử
│   ├── home.js              # Tải Firebase an toàn, theme, thiệp & thổi nến
│   ├── home-effects.js      # Mưa chữ, tuyết lấp lánh, pháo giấy confetti & âm thanh
│   └── home-animation.js    # Engine chữ hạt đa dòng & trái tim 3D
├── music/
│   └── hpbd.mp3             # Nhạc nền sinh nhật mặc định
├── HappyNewYeah/            # Trang pháo hoa 3D & lời chúc bay
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── Stage.js
│       ├── MyMath.js
│       ├── fscreen.js
│       └── script.js
└── README.md
```

## ⚙️ Chạy dự án cục bộ

```bash
# Clone repo
git clone https://github.com/thaivanhoa37/happy_bithday.git
cd happy_bithday

# Chạy bằng Live Server (VS Code) hoặc bất kỳ static server nào, ví dụ:
npx serve .
```

## 🔥 Cấu hình Firebase

Project sử dụng Firebase Realtime Database (cấu hình tập trung tại `js/firebase-config.js`):
1. Tạo project tại [Firebase Console](https://console.firebase.google.com/)
2. Bật **Realtime Database**
3. Thay `firebaseConfig` duy nhất trong file `js/firebase-config.js`
4. Trong tab **Realtime Database → Rules**, cấp quyền cho cả 3 nhánh (`birthdays`, `fireworks`, `christmas`):

```json
{
  "rules": {
    "fireworks": {
      ".read": true,
      "$fireworkId": {
        ".write": true
      }
    },
    "birthdays": {
      ".read": true,
      "$birthdayId": {
        ".write": true
      }
    },
    "christmas": {
      ".read": true,
      "$christmasId": {
        ".write": true
      }
    },
    "books": {
      ".read": true,
      "$bookId": {
        ".write": true
      }
    }
  }
}
```

## ✨ Tính năng mở rộng

- **Pháo tên bạn** (phím `N`): người xem tự gõ tên (≤14 ký tự) và bắn pháo chữ lên trời — `HappyNewYeah/js/fw-extras.js`.
- **Pháo cả nhóm chân dung** (phím `G`): bắn nối tiếp tất cả ảnh chân dung (tối đa 6) — hiện khi có ≥ 2 ảnh.
- **Đếm ngược giao thừa**: 10 giây cuối có giọng đọc 10-9-8… + tiếng bíp rồi bắn salvo ~9 giây (bật âm thanh để nghe).
- **Trình tạo lời chúc**: nút "Tạo lời chúc" ở các trang Sinh nhật / Pháo hoa / Giáng sinh; kho mẫu chỉnh trong `js/wish-generator.js` (chạy offline, không gọi AI online).
- **Cuốn Sổ Kỷ Niệm**: tab "Đã Tạo" → gom nhiều thiệp vào một link `book.html?id=...` (chỉ xem). Cần rule `books` ở trên.

## 📄 License

MIT License (Riêng engine mô phỏng pháo hoa trong `HappyNewYeah/` tuân theo Apache-2.0 License của NianBroken).
