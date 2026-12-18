// Shared Firebase configuration & safe initialization
(function () {
    const firebaseConfig = {
        apiKey: "AIzaSyAIR8Yor7nuBf1KB7fV3gJEnSO25L0p9Y0",
        authDomain: "happy-birthday-9cff4.firebaseapp.com",
        databaseURL: "https://happy-birthday-9cff4-default-rtdb.asia-southeast1.firebasedatabase.app",
        projectId: "happy-birthday-9cff4",
        storageBucket: "happy-birthday-9cff4.firebasestorage.app",
        messagingSenderId: "110574701082",
        appId: "1:110574701082:web:ca30d7244c8c8010bf5fa3"
    };

    try {
        if (typeof firebase !== "undefined") {
            if (!firebase.apps || !firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
            }
            window.db = firebase.database();
            window.auth = typeof firebase.auth === "function" ? firebase.auth() : null;
        } else {
            console.warn("[Firebase] SDK chưa được tải, chuyển sang chế độ local.");
            window.db = null;
            window.auth = null;
        }
    } catch (err) {
        console.error("[Firebase] Lỗi khởi tạo:", err);
        window.db = null;
        window.auth = null;
    }
})();
