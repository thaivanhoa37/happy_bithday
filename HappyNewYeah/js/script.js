

"use strict";



const IS_MOBILE = window.innerWidth <= 640;
const IS_DESKTOP = window.innerWidth > 800;
const IS_HEADER = IS_DESKTOP && window.innerHeight < 300;
// Detect high end devices. This will be a moving target.
const IS_HIGH_END_DEVICE = (() => {
	const hwConcurrency = navigator.hardwareConcurrency;
	if (!hwConcurrency) {
		return false;
	}

	const minCount = window.innerWidth <= 1024 ? 4 : 8;
	return hwConcurrency >= minCount;
})();

const MAX_WIDTH = 7680;
const MAX_HEIGHT = 4320;
const GRAVITY = 0.9; //以像素/秒为单位的加速度
let simSpeed = 1;

function getDefaultScaleFactor() {
	if (IS_MOBILE) return 0.9;
	if (IS_HEADER) return 0.75;
	return 1;
}

let stageW, stageH;

let quality = 1;
let isLowQuality = false;
let isNormalQuality = false;
let isHighQuality = true;

const QUALITY_LOW = 1;
const QUALITY_NORMAL = 2;
const QUALITY_HIGH = 3;

const SKY_LIGHT_NONE = 0;
const SKY_LIGHT_DIM = 1;
const SKY_LIGHT_NORMAL = 2;

const COLOR = {
	Red: "#ff0043",
	Green: "#14fc56",
	Blue: "#1e7fff",
	Purple: "#e60aff",
	Gold: "#ffbf36",
	White: "#ffffff",
};

const INVISIBLE = "_INVISIBLE_";

const PI_2 = Math.PI * 2;
const PI_HALF = Math.PI * 0.5;

// Stage.disableHighDPI = true;
const trailsStage = new Stage("trails-canvas");
const mainStage = new Stage("main-canvas");
const stages = [trailsStage, mainStage];

const CURRENT_YEAR = new Date().getFullYear();
let randomWords = [String(CURRENT_YEAR), "HAPPY", "LOVE"];
const wordDotsMap = {};
let portraitFireworks = [];
let portraitFireworkIndex = 0;
let portraitAutoTimerId = null;
const portraitRockets = [];
const portraitParticles = [];

// Ảnh dùng cho hiệu ứng nổ & bay lên (sẽ được tải từ Firebase hoặc bản nháp local)
let imageSources = [];

// Lời chúc mặc định - năm tự động theo hiện tại, sẽ được ghi đè nếu có dữ liệu từ Firebase
let WISH_MESSAGES = [
	`Chúc mừng năm mới ${CURRENT_YEAR}! 🎆`,
	"An khang thịnh vượng — Vạn sự như ý! ✨",
	"Sức khỏe dồi dào, bình an trọn vẹn! 🌟",
	"Mọi điều ước đêm nay đều thành hiện thực! 💖",
	"Hạnh phúc tràn đầy, tỏa sáng rực rỡ! 🎉",
];

// Video từ Catbox.moe / MP4 - sẽ được ghi đè nếu có dữ liệu từ Firebase
let videoSources = [];
let customFireworkTitle = "";
let fireworkExtraConfig = {
	skyTheme: "midnight",
	defaultShell: "Random",
	countdownMode: "none",
	countdownTarget: null,
	openingSalvo: true,
	musicUrl: null,
	musicStartSeconds: 0,
};

// Flag để biết đã load xong Firebase data chưa
let firebaseDataLoaded = false;

function applyCustomFireworkTitle(title) {
	if (!title || !String(title).trim()) return;
	customFireworkTitle = String(title).trim();
	document.title = customFireworkTitle;
	const pill = document.getElementById("fwTitlePill");
	if (pill) {
		pill.textContent = customFireworkTitle;
		pill.classList.remove("remove");
	}
}

// Chế độ CHỈ XEM khi mở link pháo hoa chia sẻ (?id=... hoặc ?view=1):
// Ẩn nút về Studio và ẩn thanh tự viết/thả lời chúc để người nhận chỉ xem nội dung người tạo gửi.
const FW_URL_PARAMS = new URLSearchParams(window.location.search);
const FW_IS_SHARED_VIEW = Boolean(FW_URL_PARAMS.get("id") || FW_URL_PARAMS.get("view") === "1");

function applyFireworkReadOnlyMode() {
	if (!FW_IS_SHARED_VIEW) return;
	document.getElementById("fwStudioHomeBtn")?.remove();
	document.querySelector(".composer-toggle-btn")?.remove();
	document.getElementById("fwComposerBar")?.remove();
}
applyFireworkReadOnlyMode();

// Hàm load dữ liệu từ Firebase hoặc bản nháp local (?preview=local)
async function loadFireworkDataFromFirebase() {
	try {
		const urlParams = new URLSearchParams(window.location.search);
		const firebaseId = urlParams.get("id");
		const previewMode = urlParams.get("preview");

		if (previewMode === "local") {
			const localTitle = localStorage.getItem("happynewyear_title") || "";
			const localWishes = JSON.parse(localStorage.getItem("happynewyear_wishes") || "[]").filter(Boolean);
			const localImages = JSON.parse(localStorage.getItem("happynewyear_images") || "[]").filter(
				(u) => typeof u === "string" && u.trim().length > 0
			);
			const localVideos = JSON.parse(localStorage.getItem("happynewyear_videos") || "[]").filter(Boolean);
			const localCfg = JSON.parse(localStorage.getItem("happynewyear_config_v2") || "{}");

			if (localTitle) applyCustomFireworkTitle(localTitle);
			if (localWishes.length > 0) WISH_MESSAGES = localWishes;
			if (localImages.length > 0) imageSources = localImages;
			if (localVideos.length > 0) videoSources = localVideos;
			if (Array.isArray(localCfg.skyWords) && localCfg.skyWords.length > 0) {
				randomWords = localCfg.skyWords;
			}
			if (Array.isArray(localCfg.portraitFireworks) && localCfg.portraitFireworks.length > 0) {
				portraitFireworks = localCfg.portraitFireworks;
			}
			fireworkExtraConfig = Object.assign({}, fireworkExtraConfig, {
				skyTheme: localCfg.skyTheme || "midnight",
				defaultShell: localCfg.defaultShell || "Random",
				countdownMode: localCfg.countdownMode || "none",
				countdownTarget: localCfg.countdownTarget || null,
				openingSalvo: localCfg.openingSalvo !== false,
				musicUrl: localCfg.musicUrl || null,
				musicStartSeconds: Number(localCfg.musicStartSeconds) || 0,
			});
			firebaseDataLoaded = true;
			return true;
		}

		if (!firebaseId || !window.db) {
			return false;
		}

		// Giới hạn thời gian chờ 4 giây để không treo màn hình loading
		const snapshot = await Promise.race([
			window.db.ref("fireworks/" + firebaseId).once("value"),
			new Promise((_, reject) => setTimeout(() => reject(new Error("Firebase timeout")), 4000)),
		]);
		const data = snapshot.val();

		if (!data) {
			console.warn("[Firework] Không tìm thấy dữ liệu với ID:", firebaseId);
			return false;
		}

		if (data.title) applyCustomFireworkTitle(data.title);
		if (data.wishes && Array.isArray(data.wishes) && data.wishes.length > 0) WISH_MESSAGES = data.wishes;
		if (data.images && Array.isArray(data.images) && data.images.length > 0) imageSources = data.images;
		if (data.videos && Array.isArray(data.videos) && data.videos.length > 0) videoSources = data.videos;
		if (Array.isArray(data.skyWords) && data.skyWords.length > 0) randomWords = data.skyWords;
		if (data.portraitFireworks) {
			const pfList = Array.isArray(data.portraitFireworks)
				? data.portraitFireworks
				: Object.values(data.portraitFireworks);
			if (pfList.length > 0) portraitFireworks = pfList.filter((item) => item && item.d);
		}

		fireworkExtraConfig = Object.assign({}, fireworkExtraConfig, {
			skyTheme: data.skyTheme || "midnight",
			defaultShell: data.defaultShell || "Random",
			countdownMode: data.countdownMode || "none",
			countdownTarget: data.countdownTarget || null,
			openingSalvo: data.openingSalvo !== false,
			musicUrl: data.musicUrl || null,
			musicStartSeconds: Number(data.musicStartSeconds) || 0,
		});

		firebaseDataLoaded = true;
		return true;
	} catch (error) {
		console.error("[Firework] Lỗi khi tải dữ liệu:", error);
		return false;
	}
}
const loadedImages = [];
const imageBursts = [];
// Sau 10s kể từ khi bắt đầu show mới cho phép xuất hiện ảnh trong pháo
// Mặc định tắt khi có câu chúc đang bay
let imageBurstEnabled = false;
// Đang trong giai đoạn finale (bắn nhiều pháo hoa cùng lúc) thì không vẽ ảnh
let isFinalePhase = false;

function preloadImages() {
	console.log('[HappyNewYear] Bắt đầu preload ảnh từ:', imageSources);

	// Xóa ảnh cũ trước khi load ảnh mới
	loadedImages.length = 0;

	const loaders = imageSources.map(
		(src) =>
			new Promise((resolve) => {
				const img = new Image();
				img.crossOrigin = 'anonymous'; // Cho phép load ảnh cross-origin
				img.onload = () => {
					console.log('[HappyNewYear] Đã load ảnh:', src);
					resolve(img);
				};
				img.onerror = (e) => {
					console.error('[HappyNewYear] Lỗi load ảnh:', src, e);
					resolve(null);
				};
				img.src = src;
			})
	);

	return Promise.all(loaders).then((imgs) => {
		imgs.forEach((img) => img && loadedImages.push(img));
		console.log('[HappyNewYear] Tổng số ảnh đã load:', loadedImages.length);
	});
}

function addImageBurst(x, y, baseSize = 400) {
	if (!loadedImages.length) return;
	const img = loadedImages[(Math.random() * loadedImages.length) | 0];

	// Responsive: giảm kích thước trên mobile
	const isMobile = window.innerWidth <= 768;
	const adjustedBaseSize = isMobile ? baseSize * 0.8 : baseSize; // Giảm 40% trên mobile
	const size = adjustedBaseSize * (0.8 + Math.random() * 0.6);

	// Random: một số sẽ rơi xuống, một số sẽ biến mất ngay
	const willFall = Math.random() < 0.6; // 60% sẽ rơi xuống, 40% biến mất ngay

	let life, speedX, speedY;
	if (willFall) {
		// Ảnh sẽ rơi xuống trong 3 giây
		life = 3000;
		// Giảm tốc độ rơi trên mobile để mượt hơn
		const speedMultiplier = isMobile ? 0.7 : 1;
		speedY = (50 + Math.random() * 100) * speedMultiplier; // Rơi với tốc độ 50-150 px/s
		speedX = (Math.random() - 0.5) * 30 * speedMultiplier; // -15 đến +15 px/s
	} else {
		// Ảnh sẽ biến mất ngay (fade out nhanh trong 0.8 giây)
		life = 800;
		speedY = 0;
		speedX = 0;
	}

	// Random chọn shape: "circle" hoặc "heart"
	const shape = Math.random() < 0.5 ? "circle" : "heart";

	imageBursts.push({
		img,
		x,
		y,
		size,
		life,
		fullLife: life,
		shape,
		speedX,
		speedY,
		willFall // Đánh dấu để biết có rơi xuống hay không
	});
}

document.addEventListener("DOMContentLoaded", function () {
	var canvasContainer = document.querySelector(".canvas-container");
	canvasContainer.style.backgroundImage = "url()";
	canvasContainer.style.backgroundSize = "100%";
});

function fullscreenEnabled() {
	return fscreen.fullscreenEnabled;
}

function isFullscreen() {
	return !!fscreen.fullscreenElement;
}

function toggleFullscreen() {
	if (fullscreenEnabled()) {
		if (isFullscreen()) {
			fscreen.exitFullscreen();
		} else {
			fscreen.requestFullscreen(document.documentElement);
		}
	}
}


fscreen.addEventListener("fullscreenchange", () => {
	store.setState({ fullscreen: isFullscreen() });
});

// 简单的状态容器
const store = {
	_listeners: new Set(),
	_dispatch(prevState) {
		this._listeners.forEach((listener) => listener(this.state, prevState));
	},

	//当前上下文状态
	state: {
		// 将在init()中取消挂起
		paused: true,
		soundEnabled: true,
		menuOpen: false,
		openHelpTopic: null,
		fullscreen: isFullscreen(),
		//请注意，用于<select>的配置值必须是字符串，除非手动将值转换为字符串
		//在呈现时，并在更改时解析。
		config: {
			quality: String(IS_HIGH_END_DEVICE ? QUALITY_HIGH : QUALITY_NORMAL), // will be mirrored to a global variable named `quality` in `configDidUpdate`, for perf.
			shell: "Random",
			size: IS_DESKTOP
				? "3" // Desktop default
				: IS_HEADER
					? "1.2" //配置文件头默认值(不必是int)
					: "2", //手机默认
			wordShell: true, //文字烟花 默认为开启 若不开启可修改为false
			autoLaunch: true, //自动发射烟花
			finale: false, //同时放更多烟花 (mặc định bỏ tích, finale sẽ do hệ thống tự chèn)
			skyLighting: SKY_LIGHT_NORMAL + "",
			hideControls: IS_HEADER,
			longExposure: false,
			scaleFactor: getDefaultScaleFactor(),
		},
	},

	setState(nextState) {
		const prevState = this.state;
		this.state = Object.assign({}, this.state, nextState);
		this._dispatch(prevState);
		this.persist();
	},

	subscribe(listener) {
		this._listeners.add(listener);
		return () => this._listeners.remove(listener);
	},

	// Load / persist select state to localStorage
	// Mutates state because `store.load()` should only be called once immediately after store is created, before any subscriptions.
	load() {
		const serializedData = localStorage.getItem("cm_fireworks_data");
		if (serializedData) {
			const { schemaVersion, data } = JSON.parse(serializedData);

			const config = this.state.config;
			switch (schemaVersion) {
				case "1.1":
					config.quality = data.quality;
					config.size = data.size;
					config.skyLighting = data.skyLighting;
					break;
				case "1.2":
					config.quality = data.quality;
					config.size = data.size;
					config.skyLighting = data.skyLighting;
					config.scaleFactor = data.scaleFactor;
					break;
				default:
					throw new Error("version switch should be exhaustive");
			}
			console.log(`Loaded config (schema version ${schemaVersion})`);
		}
		// Deprecated data format. Checked with care (it's not namespaced).
		else if (localStorage.getItem("schemaVersion") === "1") {
			let size;
			// Attempt to parse data, ignoring if there is an error.
			try {
				const sizeRaw = localStorage.getItem("configSize");
				size = typeof sizeRaw === "string" && JSON.parse(sizeRaw);
			} catch (e) {
				console.log("Recovered from error parsing saved config:");
				console.error(e);
				return;
			}
			// Only restore validated values
			const sizeInt = parseInt(size, 10);
			if (sizeInt >= 0 && sizeInt <= 4) {
				this.state.config.size = String(sizeInt);
			}
		}
	},

	persist() {
		const config = this.state.config;
		localStorage.setItem(
			"cm_fireworks_data",
			JSON.stringify({
				schemaVersion: "1.2",
				data: {
					quality: config.quality,
					size: config.size,
					skyLighting: config.skyLighting,
					scaleFactor: config.scaleFactor,
				},
			})
		);
	},
};

if (!IS_HEADER) {
	store.load();
}

// Actions
// ---------

function togglePause(toggle) {
	const paused = store.state.paused;
	let newValue;
	if (typeof toggle === "boolean") {
		newValue = toggle;
	} else {
		newValue = !paused;
	}

	if (paused !== newValue) {
		store.setState({ paused: newValue });
	}
}

function toggleSound(toggle) {
	if (typeof toggle === "boolean") {
		store.setState({ soundEnabled: toggle });
	} else {
		store.setState({ soundEnabled: !store.state.soundEnabled });
	}
}

function toggleMenu(toggle) {
	if (typeof toggle === "boolean") {
		store.setState({ menuOpen: toggle });
	} else {
		store.setState({ menuOpen: !store.state.menuOpen });
	}
}

function updateConfig(nextConfig) {
	nextConfig = nextConfig || getConfigFromDOM();
	store.setState({
		config: Object.assign({}, store.state.config, nextConfig),
	});

	configDidUpdate();
}

// Map config to various properties & apply side effects
function configDidUpdate() {
	const config = store.state.config;

	quality = qualitySelector();
	isLowQuality = quality === QUALITY_LOW;
	isNormalQuality = quality === QUALITY_NORMAL;
	isHighQuality = quality === QUALITY_HIGH;

	if (skyLightingSelector() === SKY_LIGHT_NONE) {
		appNodes.canvasContainer.style.backgroundColor = "#000";
	}

	Spark.drawWidth = quality === QUALITY_HIGH ? 0.75 : 1;
}

// Selectors
// -----------

const isRunning = (state = store.state) => !state.paused && !state.menuOpen;
// Whether user has enabled sound.
const soundEnabledSelector = (state = store.state) => state.soundEnabled;
// Whether any sounds are allowed, taking into account multiple factors.
const canPlaySoundSelector = (state = store.state) => isRunning(state) && soundEnabledSelector(state);
// Convert quality to number.
const qualitySelector = () => +store.state.config.quality;
const shellNameSelector = () => store.state.config.shell;
// Convert shell size to number.
const shellSizeSelector = () => +store.state.config.size;
const finaleSelector = () => store.state.config.finale;
const skyLightingSelector = () => +store.state.config.skyLighting;
const scaleFactorSelector = () => store.state.config.scaleFactor;

// Help Content (Vietnamese)
const helpContent = {
	skyTheme: {
		header: "Khung cảnh bầu trời",
		body: "Thay đổi không gian bầu trời đêm phía sau màn pháo hoa (Đêm Sao, Đêm Phố Thị có đường chân trời ánh đèn, Bắc Cực Quang, Đêm Hoa Anh Đào, Dạ Tiệc Hoàng Kim).",
	},
	shellType: {
		header: "Loại pháo hoa",
		body: "Chọn kiểu dáng pháo hoa sẽ bắn lên bầu trời. Chọn “Random” để hòa trộn đa dạng các hiệu ứng đẹp mắt nhất!",
	},
	shellSize: {
		header: "Kích thước pháo hoa",
		body: "Kích thước càng lớn thì vùng nổ càng hoành tráng, tuy nhiên sẽ cần thiết bị mạnh hơn để giữ khung hình mượt mà.",
	},
	quality: {
		header: "Chất lượng đồ họa",
		body: "Nếu thấy giật lag trên điện thoại, hãy giảm chất lượng xuống “Thấp” hoặc “Bình thường”. Chế độ “Cao” tạo nhiều tia sáng rực rỡ nhất.",
	},
	skyLighting: {
		header: "Độ sáng bầu trời",
		body: "Điều chỉnh mức độ ánh sáng phản chiếu lên nền trời đêm mỗi khi pháo hoa bung nở.",
	},
	scaleFactor: {
		header: "Tỷ lệ thu phóng",
		body: "Phóng to hoặc thu nhỏ góc nhìn toàn cảnh pháo hoa. Hữu ích khi xem trên màn hình lớn hoặc điện thoại.",
	},
	wordShell: {
		header: "Pháo hoa chữ",
		body: "Cho phép xen kẽ những quả pháo hoa bung nổ thành hình chữ nghệ thuật trên bầu trời.",
	},
	autoLaunch: {
		header: "Tự động bắn pháo",
		body: "Khi bật, pháo hoa sẽ tự động bắn liên tục. Nếu tắt, bạn có thể tự chạm vào bất kỳ điểm nào trên bầu trời để bắn pháo thủ công.",
	},
	finaleMode: {
		header: "Bắn liên hoàn cực đại",
		body: "Tăng cường mật độ bắn nhiều quả pháo cùng lúc như màn kết thúc đại tiệc (cần bật Tự động bắn pháo).",
	},
	hideControls: {
		header: "Ẩn thanh điều khiển",
		body: "Ẩn thanh công cụ phía trên để ngắm trọn bầu trời đêm. Di chuột lên mép trên màn hình để hiện lại.",
	},
	fullscreen: {
		header: "Toàn màn hình",
		body: "Chuyển đổi chế độ hiển thị tràn viền toàn màn hình.",
	},
	longExposure: {
		header: "Lưu vệt sáng dài",
		body: "Giữ lại vệt sáng phơi sáng lâu trên bầu trời giống kỹ thuật chụp ảnh pháo hoa chuyên nghiệp.",
	},
};

const nodeKeyToHelpKey = {
	skyThemeLabel: "skyTheme",
	shellTypeLabel: "shellType",
	shellSizeLabel: "shellSize",
	qualityLabel: "quality",
	skyLightingLabel: "skyLighting",
	scaleFactorLabel: "scaleFactor",
	wordShellLabel: "wordShell",
	autoLaunchLabel: "autoLaunch",
	finaleModeLabel: "finaleMode",
	hideControlsLabel: "hideControls",
	fullscreenLabel: "fullscreen",
	longExposureLabel: "longExposure",
};

// 程序dom节点列表
const appNodes = {
	stageContainer: ".stage-container",
	canvasContainer: ".canvas-container",
	skyBackdrop: "#skyBackdrop",
	skyThemeSelect: "#skyThemeSelect",
	skyThemeLabel: ".sky-theme-label",
	wishesLayer: "#wishes-layer",
	controls: ".controls",
	fwDock: "#fwDock",
	fwComposerBar: "#fwComposerBar",
	fwLiveWishForm: "#fwLiveWishForm",
	fwLiveWishInput: "#fwLiveWishInput",
	fwComposerClose: "#fwComposerClose",
	fwCountdownOverlay: "#fwCountdownOverlay",
	fwCountdownKicker: "#fwCountdownKicker",
	fwCountdownDisplay: "#fwCountdownDisplay",
	fwCountdownSub: "#fwCountdownSub",
	fwCountdownSkipBtn: "#fwCountdownSkipBtn",
	menu: ".menu",
	menuInnerWrap: ".menu__inner-wrap",
	pauseBtn: ".pause-btn",
	pauseBtnSVG: ".pause-btn use",
	soundBtn: ".sound-btn",
	soundBtnSVG: ".sound-btn use",
	fwMusicBtn: ".fw-music-btn",
	stopWishesBtn: ".stop-wishes-btn",
	salvoBtn: ".salvo-btn",
	wordBurstBtn: ".word-burst-btn",
	portraitBurstBtn: ".portrait-burst-btn",
	composerToggleBtn: ".composer-toggle-btn",
	quickShellBtn: ".quick-shell-btn",
	quickShellLabel: "#quickShellLabel",
	skyCycleBtn: ".sky-cycle-btn",
	skyCycleLabel: "#skyCycleLabel",
	countdownDemoBtn: ".countdown-demo-btn",
	reset3dBtn: ".reset-3d-btn",
	snapshotBtn: ".snapshot-btn",
	fullscreenHudBtn: ".fullscreen-hud-btn",
	settingsBtn: ".settings-btn",
	closeMenuBtn: ".close-menu-btn",
	fwLoading: "#fwLoading",
	fwToast: "#fwToast",
	shellType: ".shell-type",
	shellTypeLabel: ".shell-type-label",
	shellSize: ".shell-size", //烟花大小
	shellSizeLabel: ".shell-size-label",
	quality: ".quality-ui",
	qualityLabel: ".quality-ui-label",
	skyLighting: ".sky-lighting",
	skyLightingLabel: ".sky-lighting-label",
	scaleFactor: ".scaleFactor",
	scaleFactorLabel: ".scaleFactor-label",
	wordShell: ".word-shell", // 文字烟花
	wordShellLabel: ".word-shell-label",
	autoLaunch: ".auto-launch", //自动烟花开关
	autoLaunchLabel: ".auto-launch-label",
	finaleModeFormOption: ".form-option--finale-mode",
	finaleMode: ".finale-mode",
	finaleModeLabel: ".finale-mode-label",
	hideControls: ".hide-controls",
	hideControlsLabel: ".hide-controls-label",
	fullscreenFormOption: ".form-option--fullscreen",
	fullscreen: ".fullscreen",
	fullscreenLabel: ".fullscreen-label",
	longExposure: ".long-exposure",
	longExposureLabel: ".long-exposure-label",

	// Help UI
	helpModal: ".help-modal",
	helpModalOverlay: ".help-modal__overlay",
	helpModalHeader: ".help-modal__header",
	helpModalBody: ".help-modal__body",
	helpModalCloseBtn: ".help-modal__close-btn",
};

// Convert appNodes selectors to dom nodes
Object.keys(appNodes).forEach((key) => {
	appNodes[key] = document.querySelector(appNodes[key]);
});

// Remove fullscreen control if not supported.
if (!fullscreenEnabled()) {
	appNodes.fullscreenFormOption.classList.add("remove");
}

//第一次渲染是在状态机 init()中调用的
function renderApp(state) {
	const pauseBtnIcon = `#icon-${state.paused ? "play" : "pause"}`;
	const soundBtnIcon = `#icon-sound-${soundEnabledSelector() ? "on" : "off"}`;
	appNodes.pauseBtnSVG.setAttribute("href", pauseBtnIcon);
	appNodes.pauseBtnSVG.setAttribute("xlink:href", pauseBtnIcon);
	appNodes.soundBtnSVG.setAttribute("href", soundBtnIcon);
	appNodes.soundBtnSVG.setAttribute("xlink:href", soundBtnIcon);
	appNodes.controls.classList.toggle("hide", state.menuOpen || state.config.hideControls);
	appNodes.fwDock?.classList.toggle("hide", state.menuOpen || state.config.hideControls);
	appNodes.canvasContainer.classList.toggle("blur", state.menuOpen);
	appNodes.menu.classList.toggle("hide", !state.menuOpen);
	appNodes.finaleModeFormOption.style.opacity = state.config.autoLaunch ? 1 : 0.32;

	appNodes.quality.value = state.config.quality;
	appNodes.shellType.value = state.config.shell;
	if (appNodes.quickShellLabel) appNodes.quickShellLabel.textContent = state.config.shell;
	appNodes.shellSize.value = state.config.size;
	appNodes.wordShell.checked = state.config.wordShell;
	appNodes.autoLaunch.checked = state.config.autoLaunch;
	appNodes.finaleMode.checked = state.config.finale;
	appNodes.skyLighting.value = state.config.skyLighting;
	appNodes.hideControls.checked = state.config.hideControls;
	appNodes.fullscreen.checked = state.fullscreen;
	appNodes.longExposure.checked = state.config.longExposure;
	appNodes.scaleFactor.value = state.config.scaleFactor.toFixed(2);

	appNodes.menuInnerWrap.style.opacity = state.openHelpTopic ? 0.12 : 1;
	appNodes.helpModal.classList.toggle("active", !!state.openHelpTopic);
	if (state.openHelpTopic) {
		const { header, body } = helpContent[state.openHelpTopic];
		appNodes.helpModalHeader.textContent = header;
		appNodes.helpModalBody.textContent = body;
	}
}

store.subscribe(renderApp);

// Perform side effects on state changes
function handleStateChange(state, prevState) {
	const canPlaySound = canPlaySoundSelector(state);
	const canPlaySoundPrev = canPlaySoundSelector(prevState);

	if (canPlaySound !== canPlaySoundPrev) {
		if (canPlaySound) {
			soundManager.resumeAll();
		} else {
			soundManager.pauseAll();
		}
	}

	// Tự động bắt đầu lời chúc khi pháo hoa bắt đầu chạy (autoLaunch bật và không pause)
	const isRunning = !state.paused && !state.menuOpen && state.config.autoLaunch;
	const wasRunning = !prevState.paused && !prevState.menuOpen && prevState.config.autoLaunch;

	if (isRunning && !wasRunning) {
		// Pháo hoa vừa bắt đầu chạy => bắt đầu lời chúc
		startWishesLoop();
	}
}

store.subscribe(handleStateChange);

// ===== TOAST HELPER =====
let fwToastTimer = null;
function showFwToast(message, duration = 2400) {
	if (!appNodes.fwToast) return;
	appNodes.fwToast.textContent = message;
	appNodes.fwToast.classList.add("show");
	clearTimeout(fwToastTimer);
	fwToastTimer = setTimeout(() => {
		appNodes.fwToast.classList.remove("show");
	}, duration);
}

// ===== LỜI CHÚC BAY TRÊN TRỜI (OVERLAY 3D TRÊN CANVAS) =====
const WISH_TEXT_VARIANTS = ["", "wish-text--gold", "wish-text--lavender"];

// Helper gắn thao tác kéo xoay 3D chung cho text, ảnh và video (tránh lặp code)
function attachWish3DDrag(targetEl) {
	targetEl.addEventListener("pointerdown", (e) => {
		if (isDraggingWish) return;
		isDraggingWish = true;
		dragStartX = e.clientX;
		dragStartY = e.clientY;
		dragStartRotationX = globalWishRotationX;
		dragStartRotationY = globalWishRotationY;
		dragStartScale = globalWishScale;

		velocityX = 0;
		velocityY = 0;
		lastMoveX = e.clientX;
		lastMoveY = e.clientY;
		lastMoveTime = Date.now();

		if (appNodes.wishesLayer) {
			appNodes.wishesLayer.classList.add("dragging");
		}
		try {
			targetEl.setPointerCapture(e.pointerId);
		} catch (_) {}
		e.stopPropagation();
		e.preventDefault();
	});

	targetEl.addEventListener("pointermove", (e) => {
		if (!isDraggingWish) return;
		const currentTime = Date.now();
		const dx = e.clientX - dragStartX;
		const dy = e.clientY - dragStartY;

		if (lastMoveTime > 0) {
			const deltaTime = Math.max(1, currentTime - lastMoveTime);
			velocityX = -((e.clientY - lastMoveY) * 0.3) * (16 / deltaTime);
			velocityY = ((e.clientX - lastMoveX) * 0.3) * (16 / deltaTime);
		}

		lastMoveX = e.clientX;
		lastMoveY = e.clientY;
		lastMoveTime = currentTime;

		globalWishRotationY = dragStartRotationY + dx * 0.3;
		globalWishRotationX = Math.max(-60, Math.min(60, dragStartRotationX - dy * 0.3));
		globalWishScale = Math.max(0.5, Math.min(2, dragStartScale + dy * -0.002));

		updateGlobalWishTransform();
	});

	function endDrag(e) {
		if (!isDraggingWish) return;
		isDraggingWish = false;
		if (appNodes.wishesLayer) {
			appNodes.wishesLayer.classList.remove("dragging");
		}
		if (Math.abs(velocityX) > 0.1 || Math.abs(velocityY) > 0.1) {
			dampingAnimation();
		} else {
			velocityX = 0;
			velocityY = 0;
		}
		if (e.pointerId != null) {
			try {
				targetEl.releasePointerCapture(e.pointerId);
			} catch (_) {}
		}
	}

	targetEl.addEventListener("pointerup", endDrag);
	targetEl.addEventListener("pointercancel", endDrag);
}

// Sinh 1 câu chúc bay lên
function spawnWishMessage() {
	const layer = appNodes.wishesLayer;
	if (!layer || !WISH_MESSAGES.length) return;

	const text = WISH_MESSAGES[(Math.random() * WISH_MESSAGES.length) | 0];
	const variant = WISH_TEXT_VARIANTS[(Math.random() * WISH_TEXT_VARIANTS.length) | 0];

	const wrapper = document.createElement("div");
	wrapper.className = "wish-wrapper wish-animate";

	const inner = document.createElement("div");
	inner.className = variant ? `wish-text ${variant}` : "wish-text";
	inner.textContent = text;
	wrapper.appendChild(inner);

	const isMobile = window.innerWidth <= 768;
	const minX = isMobile ? 12 : 16;
	const maxX = isMobile ? 88 : 84;
	wrapper.style.left = minX + Math.random() * (maxX - minX) + "%";

	const duration = 6.5 + Math.random() * 4;
	wrapper.style.animationDuration = duration + "s";

	attachWish3DDrag(inner);
	layer.appendChild(wrapper);

	setTimeout(() => {
		if (wrapper.parentNode === layer) layer.removeChild(wrapper);
	}, (duration + 0.5) * 1000);
}

// Sinh 1 ảnh bay lên cùng câu chúc
function spawnWishImage() {
	const layer = appNodes.wishesLayer;
	if (!layer || !loadedImages.length) return;

	const img = loadedImages[(Math.random() * loadedImages.length) | 0];
	if (!img) return;

	const wrapper = document.createElement("div");
	wrapper.className = "wish-image-wrapper wish-animate";

	const imgElement = document.createElement("img");
	imgElement.className = "wish-image";
	imgElement.src = img.src;
	imgElement.alt = "Kỷ niệm";
	imgElement.onerror = () => wrapper.remove();
	wrapper.appendChild(imgElement);

	const isMobile = window.innerWidth <= 768;
	const minX = isMobile ? 8 : 12;
	const maxX = isMobile ? 92 : 88;
	wrapper.style.left = minX + Math.random() * (maxX - minX) + "%";

	const duration = 6.5 + Math.random() * 4;
	wrapper.style.animationDuration = duration + "s";

	attachWish3DDrag(imgElement);
	layer.appendChild(wrapper);

	setTimeout(() => {
		if (wrapper.parentNode === layer) layer.removeChild(wrapper);
	}, (duration + 0.5) * 1000);
}

// Sinh 1 video bay lên cùng câu chúc
function spawnWishVideo() {
	const layer = appNodes.wishesLayer;
	if (!layer || !videoSources.length) return;

	const videoUrl = videoSources[(Math.random() * videoSources.length) | 0];
	if (!videoUrl) return;

	const wrapper = document.createElement("div");
	wrapper.className = "wish-video-wrapper wish-animate";

	const videoElement = document.createElement("video");
	videoElement.className = "wish-video";
	videoElement.src = videoUrl;
	videoElement.autoplay = true;
	videoElement.loop = true;
	videoElement.muted = true;
	videoElement.playsInline = true;
	videoElement.crossOrigin = "anonymous";
	videoElement.onerror = () => wrapper.remove();

	videoElement.play().catch(() => {});
	wrapper.appendChild(videoElement);

	const isMobile = window.innerWidth <= 768;
	const minX = isMobile ? 10 : 12;
	const maxX = isMobile ? 90 : 88;
	wrapper.style.left = minX + Math.random() * (maxX - minX) + "%";

	const duration = 6.5 + Math.random() * 4;
	wrapper.style.animationDuration = duration + "s";

	attachWish3DDrag(videoElement);
	layer.appendChild(wrapper);

	setTimeout(() => {
		if (wrapper.parentNode === layer) {
			videoElement.pause();
			videoElement.src = "";
			layer.removeChild(wrapper);
		}
	}, (duration + 0.5) * 1000);
}

let wishesStarted = false;
let wishesIntervalId = null;
let wishesStopped = false;

let globalWishRotationX = 0;
let globalWishRotationY = 0;
let globalWishScale = 1;
let isDraggingWish = false;
let dragStartX = 0;
let dragStartY = 0;
let dragStartRotationX = 0;
let dragStartRotationY = 0;
let dragStartScale = 1;

let velocityX = 0;
let velocityY = 0;
let dampingFactor = 0.85;
let isDamping = false;
let rafId = null;
let lastMoveX = 0;
let lastMoveY = 0;
let lastMoveTime = 0;

function updateReset3dButtonVisibility() {
	if (!appNodes.reset3dBtn) return;
	const moved =
		Math.abs(globalWishRotationX) > 2 ||
		Math.abs(globalWishRotationY) > 2 ||
		Math.abs(globalWishScale - 1) > 0.05;
	appNodes.reset3dBtn.classList.toggle("remove", !moved);
}

function resetWish3DView() {
	velocityX = 0;
	velocityY = 0;
	globalWishRotationX = 0;
	globalWishRotationY = 0;
	globalWishScale = 1;
	updateGlobalWishTransform();
	showFwToast("Đã đặt lại góc nhìn 3D");
}

function updateGlobalWishTransform() {
	if (!appNodes.wishesLayer) return;
	if (rafId !== null) {
		cancelAnimationFrame(rafId);
	}
	rafId = requestAnimationFrame(() => {
		appNodes.wishesLayer.style.transform = `perspective(1000px) rotateX(${globalWishRotationX}deg) rotateY(${globalWishRotationY}deg) scale(${globalWishScale})`;
		updateReset3dButtonVisibility();
		rafId = null;
	});
}

function dampingAnimation() {
	if (isDraggingWish) {
		isDamping = false;
		return;
	}
	if (Math.abs(velocityX) > 0.01 || Math.abs(velocityY) > 0.01) {
		isDamping = true;
		velocityX *= dampingFactor;
		velocityY *= dampingFactor;
		globalWishRotationX = Math.max(-60, Math.min(60, globalWishRotationX + velocityX));
		globalWishRotationY += velocityY;
		updateGlobalWishTransform();
		requestAnimationFrame(dampingAnimation);
	} else {
		isDamping = false;
		velocityX = 0;
		velocityY = 0;
	}
}

function hasActiveWishes() {
	if (!appNodes.wishesLayer) return false;
	const wishWrappers = appNodes.wishesLayer.querySelectorAll(".wish-wrapper, .wish-image-wrapper, .wish-video-wrapper");
	return wishWrappers.length > 0;
}

function startWishesLoop() {
	if (wishesStarted || wishesStopped) return;
	if (!appNodes.wishesLayer) {
		setTimeout(startWishesLoop, 500);
		return;
	}

	wishesStarted = true;
	wishesStopped = false;
	appNodes.stopWishesBtn?.classList.add("active");

	const isMobile = window.innerWidth <= 768;
	const initialDelay = isMobile ? 600 : 700;
	const intervalDelay = isMobile ? 1300 : 1500;
	const betweenDelay = isMobile ? 260 : 320;
	const initialCount = isMobile ? 3 : 4;

	for (let i = 0; i < initialCount; i++) {
		setTimeout(() => {
			if (!wishesStopped) spawnWishMessage();
		}, i * initialDelay);
		const rand = Math.random();
		if (rand < 0.3 && videoSources.length > 0) {
			setTimeout(() => {
				if (!wishesStopped) spawnWishVideo();
			}, i * initialDelay + 200);
		} else if (rand < 0.65 && loadedImages.length > 0) {
			setTimeout(() => {
				if (!wishesStopped) spawnWishImage();
			}, i * initialDelay + 200);
		}
	}

	wishesIntervalId = setInterval(() => {
		if (wishesStopped) {
			clearInterval(wishesIntervalId);
			wishesIntervalId = null;
			return;
		}
		if (store.state.paused || store.state.menuOpen) return;
		const count = isMobile ? 1 + ((Math.random() * 2) | 0) : 1 + ((Math.random() * 3) | 0);
		for (let i = 0; i < count; i++) {
			setTimeout(() => {
				if (!wishesStopped) spawnWishMessage();
			}, i * betweenDelay);
			const rand = Math.random();
			if (rand < 0.3 && videoSources.length > 0) {
				setTimeout(() => {
					if (!wishesStopped) spawnWishVideo();
				}, i * betweenDelay + 200);
			} else if (rand < 0.65 && loadedImages.length > 0) {
				setTimeout(() => {
					if (!wishesStopped) spawnWishImage();
				}, i * betweenDelay + 200);
			}
		}
	}, intervalDelay);
}

function stopWishesLoop() {
	wishesStopped = true;
	if (wishesIntervalId) {
		clearInterval(wishesIntervalId);
		wishesIntervalId = null;
	}
	wishesStarted = false;
	imageBurstEnabled = true;
	appNodes.stopWishesBtn?.classList.remove("active");
}

function toggleWishesLoop() {
	if (wishesStopped) {
		wishesStopped = false;
		startWishesLoop();
		showFwToast("💬 Đã bật lời chúc bay 3D");
	} else {
		stopWishesLoop();
		showFwToast("✨ Đã tạm ẩn lời chúc — ngắm pháo hoa trọn vẹn!");
	}
}

//根据dom状态获取配置
function getConfigFromDOM() {
	return {
		quality: appNodes.quality.value,
		shell: appNodes.shellType.value,
		size: appNodes.shellSize.value,
		wordShell: appNodes.wordShell.checked,
		autoLaunch: appNodes.autoLaunch.checked,
		finale: appNodes.finaleMode.checked,
		skyLighting: appNodes.skyLighting.value,
		longExposure: appNodes.longExposure.checked,
		hideControls: appNodes.hideControls.checked,
		// Store value as number.
		scaleFactor: parseFloat(appNodes.scaleFactor.value),
	};
}

const updateConfigNoEvent = () => updateConfig();
appNodes.quality.addEventListener("input", updateConfigNoEvent);
appNodes.shellType.addEventListener("input", updateConfigNoEvent);
appNodes.shellSize.addEventListener("input", updateConfigNoEvent);
appNodes.wordShell.addEventListener("click", () => setTimeout(updateConfig, 0));
appNodes.autoLaunch.addEventListener("click", () => setTimeout(updateConfig, 0));
appNodes.finaleMode.addEventListener("click", () => setTimeout(updateConfig, 0));
appNodes.skyLighting.addEventListener("input", updateConfigNoEvent);
appNodes.longExposure.addEventListener("click", () => setTimeout(updateConfig, 0));
appNodes.hideControls.addEventListener("click", () => setTimeout(updateConfig, 0));
appNodes.fullscreen.addEventListener("click", () => setTimeout(toggleFullscreen, 0));
// Changing scaleFactor requires triggering resize handling code as well.
appNodes.scaleFactor.addEventListener("input", () => {
	updateConfig();
	handleResize();
});

// ===== SCENIC SKY THEMES, WORD FIREWORKS, COUNTDOWN, LIVE COMPOSER & MUSIC =====
const SKY_THEME_ORDER = ["midnight", "cityline", "aurora", "romance", "golden"];
const SKY_SHORT_LABELS = {
	midnight: "Đêm Sao",
	cityline: "Phố Thị",
	aurora: "Cực Quang",
	romance: "Anh Đào",
	golden: "Hoàng Kim",
};
const QUICK_SHELL_CYCLE = ["Random", "Crysanthemum", "Ring", "Willow", "Palm", "Strobe", "Crossette", "Crackle", "Horse Tail"];

let currentSkyTheme = "midnight";
let wordFireworkIndex = 0;
let countdownTimerId = null;

function applySkyTheme(themeId, notify = false) {
	const validId = SKY_THEME_ORDER.includes(themeId) ? themeId : "midnight";
	currentSkyTheme = validId;
	if (appNodes.skyBackdrop) {
		SKY_THEME_ORDER.forEach((id) => appNodes.skyBackdrop.classList.remove("sky-theme-" + id));
		appNodes.skyBackdrop.classList.add("sky-theme-" + validId);
	}
	if (appNodes.skyCycleLabel) {
		appNodes.skyCycleLabel.textContent = SKY_SHORT_LABELS[validId] || "Đêm Sao";
	}
	if (appNodes.skyThemeSelect) {
		appNodes.skyThemeSelect.value = validId;
	}
	if (notify) {
		const meta = window.getFireworkSkyTheme ? window.getFireworkSkyTheme(validId) : null;
		showFwToast(`${meta ? meta.icon + " " + meta.name : validId}`);
	}
}

function cycleSkyTheme() {
	const nextIdx = (SKY_THEME_ORDER.indexOf(currentSkyTheme) + 1) % SKY_THEME_ORDER.length;
	applySkyTheme(SKY_THEME_ORDER[nextIdx], true);
}

function launchWordFirework(customText) {
	if (soundManager.ctx && soundManager.ctx.state === "suspended") {
		soundManager.ctx.resume();
	}
	if (store.state.paused) togglePause(false);

	const pool = randomWords.filter((w) => w && w.trim().length > 0);
	if (!customText && pool.length === 0 && portraitFireworks.length > 0) {
		launchPortraitFirework();
		return;
	}
	const word =
		(customText && String(customText).trim()) ||
		(pool.length ? pool[wordFireworkIndex++ % pool.length] : String(CURRENT_YEAR));

	const cx = stageW * (0.3 + Math.random() * 0.4);
	const cy = stageH * (0.24 + Math.random() * 0.22);

	BurstFlash.add(cx, cy, 240);
	soundManager.playSound("burst", 1.15);

	const dotStarFactory = (point, color, strobe, strobeColor) => {
		const speed = Math.random() * 0.12 + 0.04;
		const life = 1650 + Math.random() * 650;
		const star = Star.add(
			point.x,
			point.y,
			color,
			Math.random() * PI_2,
			speed,
			life,
			0,
			-0.06,
			2.4
		);
		star.transitionTime = life * 0.45;
		star.strobe = true;
		star.strobeFreq = Math.random() * 20 + 38;
		star.secondColor = strobe ? strobeColor : COLOR.Gold;
		Spark.add(point.x + 2, point.y + 4, color, Math.random() * PI_2, Math.random() * 0.45, life + 500);
	};

	createWordBurst(word, dotStarFactory, cx, cy);
	showFwToast(`🔤 Pháo hoa chữ: "${word}"`);
}

// ===== PORTRAIT PIXEL-DOT FIREWORK ENGINE (BẮN PHÁO HOA NỔ RA CHÂN DUNG ĐIỂM ẢNH) =====
function decodePortraitDots(item) {
	if (!item || !item.d) return null;
	if (item._decoded) return item._decoded;
	const str = String(item.d);
	const grid = Math.max(32, Number(item.grid) || 96);
	const points = [];
	for (let i = 0; i + 7 <= str.length; i += 7) {
		const gx = parseInt(str.slice(i, i + 2), 16);
		const gy = parseInt(str.slice(i + 2, i + 4), 16);
		const r = parseInt(str[i + 4], 16) * 17;
		const g = parseInt(str[i + 5], 16) * 17;
		const b = parseInt(str[i + 6], 16) * 17;
		if (Number.isNaN(gx) || Number.isNaN(gy)) continue;
		points.push({
			nx: gx / (grid - 1) - 0.5,
			ny: gy / (grid - 1) - 0.5,
			r,
			g,
			b,
			rgb: `${r},${g},${b}`
		});
	}
	item._decoded = points;
	return points;
}

function explodePortraitAt(cx, cy, item) {
	const points = decodePortraitDots(item);
	if (!points || points.length === 0) return;

	// Giới hạn nhẹ nếu bắn liên tục nhiều phát để giữ 60fps trên điện thoại
	if (portraitParticles.length > 3600) {
		portraitParticles.splice(0, portraitParticles.length - 1800);
	}

	BurstFlash.add(cx, cy, 340);
	soundManager.playSound("burst", 1.25);
	setTimeout(() => soundManager.playSound("crackle", 0.6), 180);

	// Tự căn tỷ lệ chân dung sắc nét và không bị cắt trên cả máy tính & điện thoại
	const size = Math.max(210, Math.min(stageW * 0.66, stageH * 0.54, 430));
	const dotRadius = Math.max(1.35, Math.min(2.35, size / 170));

	for (let i = 0; i < points.length; i++) {
		const pt = points[i];
		const tx = cx + pt.nx * size;
		const ty = cy + pt.ny * size;
		const jitterAngle = Math.random() * PI_2;
		const jitterR = Math.random() * 6;

		portraitParticles.push({
			x: cx + Math.cos(jitterAngle) * jitterR,
			y: cy + Math.sin(jitterAngle) * jitterR,
			prevX: cx,
			prevY: cy,
			startX: cx + Math.cos(jitterAngle) * jitterR,
			startY: cy + Math.sin(jitterAngle) * jitterR,
			targetX: tx,
			targetY: ty,
			rgb: pt.rgb,
			radius: dotRadius * (0.86 + Math.random() * 0.34),
			age: 0,
			expandDur: 720 + Math.random() * 260,
			holdDur: 3100 + Math.random() * 650,
			dissolveDur: 1550 + Math.random() * 650,
			vx: (Math.random() - 0.5) * 0.55,
			vy: 0.12 + Math.random() * 0.35,
			twinklePhase: Math.random() * PI_2,
			twinkleSpeed: 0.007 + Math.random() * 0.008,
			alpha: 1
		});
	}

	// Thêm vòng tia vàng nhỏ xung quanh tạo cảm giác pháo hoa thật bung nở
	for (let k = 0; k < 28; k++) {
		const a = (k / 28) * PI_2 + Math.random() * 0.15;
		Spark.add(cx, cy, COLOR.Gold, a, 2.2 + Math.random() * 2.4, 900 + Math.random() * 500);
	}

	showFwToast(`✨ Pháo hoa chân dung: ${item.name || "Kỷ niệm đặc biệt"}`, 3000);
}

function launchPortraitFirework(forcedIdx) {
	if (!portraitFireworks.length) return;
	if (soundManager.ctx && soundManager.ctx.state === "suspended") {
		soundManager.ctx.resume();
	}
	if (store.state.paused) togglePause(false);

	const idx = typeof forcedIdx === "number" ? forcedIdx % portraitFireworks.length : portraitFireworkIndex++ % portraitFireworks.length;
	const item = portraitFireworks[idx];
	if (!item || !item.d) return;

	const startX = stageW * (0.38 + Math.random() * 0.24);
	const startY = stageH + 8;
	const targetX = stageW * (0.42 + Math.random() * 0.16);
	const targetY = stageH * (0.35 + Math.random() * 0.08);

	soundManager.playSound("lift", 1.15);
	portraitRockets.push({
		startX,
		startY,
		x: startX,
		y: startY,
		prevX: startX,
		prevY: startY,
		targetX,
		targetY,
		age: 0,
		dur: 840,
		item
	});
}

function updatePortraitFireworks(timeStep, speed) {
	// 1. Update rising rockets launching into the sky
	for (let i = portraitRockets.length - 1; i >= 0; i--) {
		const rk = portraitRockets[i];
		rk.prevX = rk.x;
		rk.prevY = rk.y;
		rk.age += timeStep;
		const t = Math.min(1, rk.age / rk.dur);
		// Smooth ease-out upward rocket deceleration
		const ease = 1 - Math.pow(1 - t, 2.4);
		rk.x = rk.startX + (rk.targetX - rk.startX) * ease + Math.sin(t * Math.PI) * 10;
		rk.y = rk.startY + (rk.targetY - rk.startY) * ease;

		if (Math.random() < 0.38) {
			Spark.add(rk.x, rk.y, COLOR.Gold, Math.PI + (Math.random() - 0.5) * 0.7, 0.8 + Math.random() * 1.4, 340 + Math.random() * 220);
		}

		if (t >= 1) {
			portraitRockets.splice(i, 1);
			explodePortraitAt(rk.targetX, rk.targetY, rk.item);
		}
	}

	// 2. Update portrait dot particles (Expand -> Shimmer Hold -> Gravity Dissolve)
	const gAcc = (timeStep / 1000) * 0.95;
	for (let i = portraitParticles.length - 1; i >= 0; i--) {
		const p = portraitParticles[i];
		p.prevX = p.x;
		p.prevY = p.y;
		p.age += timeStep;

		if (p.age < p.expandDur) {
			const t = p.age / p.expandDur;
			const ease = 1 - Math.pow(1 - t, 3.6);
			p.x = p.startX + (p.targetX - p.startX) * ease;
			p.y = p.startY + (p.targetY - p.startY) * ease;
			p.alpha = Math.min(1, 0.35 + t * 0.8);
		} else if (p.age < p.expandDur + p.holdDur) {
			const holdT = p.age - p.expandDur;
			p.x = p.targetX + Math.sin(holdT * 0.0028 + p.twinklePhase) * 0.55;
			p.y = p.targetY + Math.cos(holdT * 0.0024 + p.twinklePhase) * 0.55;
			p.alpha = 0.78 + 0.22 * Math.sin(p.age * p.twinkleSpeed + p.twinklePhase);
			// Occasional subtle falling golden ember off portrait
			if (Math.random() < 0.0012 * speed) {
				Spark.add(p.x, p.y, COLOR.Gold, Math.random() * PI_2, 0.35 + Math.random() * 0.45, 550);
			}
		} else {
			const disAge = p.age - p.expandDur - p.holdDur;
			if (disAge >= p.dissolveDur) {
				portraitParticles.splice(i, 1);
				continue;
			}
			const t = disAge / p.dissolveDur;
			p.vy += gAcc;
			p.x += p.vx * speed;
			p.y += p.vy * speed;
			p.vx *= 0.985;
			p.alpha = Math.max(0, (1 - t) * (0.65 + 0.35 * Math.sin(p.age * 0.02 + p.twinklePhase)));
		}
	}
}

function renderPortraitFireworks(trailsCtx, mainCtx) {
	// Draw ascending portrait rockets
	if (portraitRockets.length > 0) {
		trailsCtx.lineCap = "round";
		for (let i = 0; i < portraitRockets.length; i++) {
			const rk = portraitRockets[i];
			trailsCtx.strokeStyle = "#ffe596";
			trailsCtx.lineWidth = 3.2;
			trailsCtx.beginPath();
			trailsCtx.moveTo(rk.prevX, rk.prevY);
			trailsCtx.lineTo(rk.x, rk.y);
			trailsCtx.stroke();

			mainCtx.fillStyle = "#ffffff";
			mainCtx.beginPath();
			mainCtx.arc(rk.x, rk.y, 2.8, 0, PI_2);
			mainCtx.fill();
		}
	}

	if (portraitParticles.length === 0) return;

	// Draw true-color luminous portrait dots
	for (let i = 0; i < portraitParticles.length; i++) {
		const p = portraitParticles[i];
		if (p.alpha <= 0.02) continue;

		if (p.age < p.expandDur) {
			// Explosive firework trail streaking outward
			trailsCtx.strokeStyle = `rgba(${p.rgb},${(p.alpha * 0.72).toFixed(2)})`;
			trailsCtx.lineWidth = p.radius * 1.15;
			trailsCtx.beginPath();
			trailsCtx.moveTo(p.prevX, p.prevY);
			trailsCtx.lineTo(p.x, p.y);
			trailsCtx.stroke();
		} else {
			// Soft ambient bloom halo on trails canvas
			trailsCtx.fillStyle = `rgba(${p.rgb},${(p.alpha * 0.24).toFixed(2)})`;
			trailsCtx.beginPath();
			trailsCtx.arc(p.x, p.y, p.radius * 1.45, 0, PI_2);
			trailsCtx.fill();
		}

		// Crisp vivid RGB portrait star dot on main canvas
		mainCtx.fillStyle = `rgba(${p.rgb},${p.alpha.toFixed(2)})`;
		mainCtx.beginPath();
		mainCtx.arc(p.x, p.y, p.radius, 0, PI_2);
		mainCtx.fill();
	}
}

function launchGrandFinale() {
	if (soundManager.ctx && soundManager.ctx.state === "suspended") {
		soundManager.ctx.resume();
	}
	if (store.state.paused) togglePause(false);
	seqPyramid();
	setTimeout(() => seqSmallBarrage(), 850);
	setTimeout(() => launchWordFirework(), 1450);
	if (portraitFireworks.length > 0) {
		setTimeout(() => launchPortraitFirework(), 2250);
	}
	showFwToast("🎆 ĐẠI TIỆC PHÁO HOA BÙNG NỔ!", 3200);
}

function spawnFeaturedUserWish(text) {
	const clean = String(text || "").trim();
	if (!clean || !appNodes.wishesLayer) return;

	if (!WISH_MESSAGES.includes(clean)) {
		WISH_MESSAGES.push(clean);
	}

	const wrapper = document.createElement("div");
	wrapper.className = "wish-wrapper wish-animate";
	wrapper.style.left = 36 + Math.random() * 28 + "%";
	wrapper.style.animationDuration = "9.5s";

	const inner = document.createElement("div");
	inner.className = "wish-text wish-text--featured";
	inner.textContent = "✨ " + clean + " ✨";
	wrapper.appendChild(inner);

	attachWish3DDrag(inner);
	appNodes.wishesLayer.appendChild(wrapper);

	// Bắn 1 quả pháo chào mừng lời chúc vừa thả
	if (!store.state.paused) {
		seqTwoRandom();
	}

	setTimeout(() => {
		if (wrapper.parentNode === appNodes.wishesLayer) {
			appNodes.wishesLayer.removeChild(wrapper);
		}
	}, 10000);
}

function stopCountdown(triggerFinale = false) {
	if (countdownTimerId) {
		clearInterval(countdownTimerId);
		countdownTimerId = null;
	}
	appNodes.fwCountdownOverlay?.classList.add("remove");
	if (triggerFinale) {
		launchGrandFinale();
	}
}

function startCountdownDemo(seconds = 10) {
	stopCountdown(false);
	let remaining = Math.max(3, seconds);
	if (!appNodes.fwCountdownOverlay) return;

	appNodes.fwCountdownKicker.textContent = "✨ ĐẾM NGƯỢC KHOẢNH KHẮC BÙNG NỔ ✨";
	appNodes.fwCountdownSub.textContent = "Sẵn sàng đón màn đại tiệc pháo hoa rực rỡ!";
	appNodes.fwCountdownDisplay.textContent = String(remaining);
	appNodes.fwCountdownOverlay.classList.remove("remove");

	countdownTimerId = setInterval(() => {
		remaining--;
		if (remaining <= 0) {
			stopCountdown(true);
		} else {
			appNodes.fwCountdownDisplay.textContent = String(remaining);
			if (remaining <= 3) {
				soundManager.playSound("lift");
			}
		}
	}, 1000);
}

function startCountdownToTarget(targetIso) {
	const targetMs = new Date(targetIso).getTime();
	if (!targetMs || isNaN(targetMs) || targetMs <= Date.now()) {
		if (fireworkExtraConfig.openingSalvo) setTimeout(launchGrandFinale, 900);
		return;
	}
	stopCountdown(false);
	appNodes.fwCountdownKicker.textContent = customFireworkTitle
		? `✨ ${customFireworkTitle.toUpperCase()} ✨`
		: "✨ ĐẾM NGƯỢC ĐẾN THỜI KHẮC ĐẶC BIỆT ✨";
	appNodes.fwCountdownSub.textContent = "Pháo hoa đại tiệc sẽ tự động bùng nổ khi đồng hồ về 00:00:00";
	appNodes.fwCountdownOverlay?.classList.remove("remove");

	function tick() {
		const diff = Math.max(0, targetMs - Date.now());
		if (diff <= 0) {
			stopCountdown(true);
			return;
		}
		const days = Math.floor(diff / 86400000);
		const hrs = Math.floor((diff % 86400000) / 3600000);
		const mins = Math.floor((diff % 3600000) / 60000);
		const secs = Math.floor((diff % 60000) / 1000);
		const pad = (n) => String(n).padStart(2, "0");
		appNodes.fwCountdownDisplay.textContent =
			days > 0 ? `${days}d ${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
	}
	tick();
	countdownTimerId = setInterval(tick, 1000);
}

// Optional Firework Background Music (supports both YouTube URLs & direct MP3!)
const fwBgMusicEl = document.getElementById("fwBgMusic");
let fwMusicPlayer = null;
let fwMusicAutoStarted = false;

function initFireworkBgMusic() {
	if (!fireworkExtraConfig.musicUrl || typeof window.CelebrationAudioPlayer === "undefined") return;
	fwMusicPlayer = new window.CelebrationAudioPlayer({
		audioElement: fwBgMusicEl,
		volume: 48,
		loop: true,
		onStateChange: ({ playing }) => {
			appNodes.fwMusicBtn?.classList.toggle("active", playing);
		},
		onError: (err) => {
			appNodes.fwMusicBtn?.classList.remove("active");
			showFwToast(err.message || "Không thể phát nhạc nền pháo hoa.", 4200);
		},
	});
	fwMusicPlayer.setSource(fireworkExtraConfig.musicUrl, {
		startSeconds: fireworkExtraConfig.musicStartSeconds || 0,
	});
	appNodes.fwMusicBtn?.classList.remove("remove");
}

function toggleFireworkBgMusic() {
	if (!fwMusicPlayer) return;
	fwMusicAutoStarted = true;
	fwMusicPlayer
		.toggle()
		.then((willPlay) => {
			const isYt = fwMusicPlayer.getMode() === "youtube";
			showFwToast(willPlay ? (isYt ? "🎵 Đang phát nhạc YouTube..." : "🎵 Đang phát nhạc nền pháo hoa") : "⏸ Đã tạm dừng nhạc nền");
		})
		.catch(() => showFwToast("Không thể phát đường dẫn nhạc này."));
}

// ===== HUD & DOCK BUTTON EVENT HANDLERS =====
appNodes.pauseBtn?.addEventListener("click", () => {
	togglePause();
	showFwToast(store.state.paused ? "⏸ Đã tạm dừng pháo hoa" : "▶ Tiếp tục màn pháo hoa");
});

appNodes.soundBtn?.addEventListener("click", () => {
	if (soundManager.ctx && soundManager.ctx.state === "suspended") {
		soundManager.ctx.resume();
	}
	toggleSound();
	showFwToast(store.state.soundEnabled ? "🔊 Đã bật âm thanh pháo hoa" : "🔇 Đã tắt âm thanh");
});

appNodes.fwMusicBtn?.addEventListener("click", () => {
	toggleFireworkBgMusic();
});

appNodes.stopWishesBtn?.addEventListener("click", () => {
	toggleWishesLoop();
});

appNodes.salvoBtn?.addEventListener("click", () => {
	launchGrandFinale();
});

appNodes.wordBurstBtn?.addEventListener("click", () => {
	launchWordFirework();
});

appNodes.portraitBurstBtn?.addEventListener("click", () => {
	launchPortraitFirework();
});

appNodes.composerToggleBtn?.addEventListener("click", () => {
	if (FW_IS_SHARED_VIEW || !appNodes.fwComposerBar) return;
	const willOpen = appNodes.fwComposerBar.classList.contains("remove");
	appNodes.fwComposerBar.classList.toggle("remove", !willOpen);
	appNodes.composerToggleBtn.classList.toggle("active", willOpen);
	if (willOpen) {
		setTimeout(() => appNodes.fwLiveWishInput?.focus(), 60);
	}
});

appNodes.fwComposerClose?.addEventListener("click", () => {
	appNodes.fwComposerBar?.classList.add("remove");
	appNodes.composerToggleBtn?.classList.remove("active");
});

appNodes.fwLiveWishForm?.addEventListener("submit", (e) => {
	e.preventDefault();
	if (FW_IS_SHARED_VIEW) return;
	const val = appNodes.fwLiveWishInput?.value.trim();
	if (!val) {
		showFwToast("Hãy viết một lời chúc trước khi thả lên trời nhé! ✨");
		return;
	}
	spawnFeaturedUserWish(val);
	appNodes.fwLiveWishInput.value = "";
	showFwToast("🚀 Đã thả lời chúc của bạn bay lên bầu trời!");
});

appNodes.quickShellBtn?.addEventListener("click", () => {
	const current = store.state.config.shell;
	const idx = QUICK_SHELL_CYCLE.indexOf(current);
	const nextShell = QUICK_SHELL_CYCLE[(idx + 1) % QUICK_SHELL_CYCLE.length];
	updateConfig({ shell: nextShell });
	showFwToast(`🎇 Kiểu pháo: ${nextShell}`);
});

appNodes.skyCycleBtn?.addEventListener("click", () => {
	cycleSkyTheme();
});

appNodes.skyThemeSelect?.addEventListener("change", (e) => {
	applySkyTheme(e.target.value, true);
});

appNodes.countdownDemoBtn?.addEventListener("click", () => {
	startCountdownDemo(10);
});

appNodes.fwCountdownSkipBtn?.addEventListener("click", () => {
	stopCountdown(true);
});

appNodes.reset3dBtn?.addEventListener("click", () => {
	resetWish3DView();
});

appNodes.snapshotBtn?.addEventListener("click", () => {
	try {
		const out = document.createElement("canvas");
		out.width = mainStage.canvas.width;
		out.height = mainStage.canvas.height;
		const ctx = out.getContext("2d");
		const grad = ctx.createLinearGradient(0, 0, 0, out.height);
		if (currentSkyTheme === "romance") {
			grad.addColorStop(0, "#090412");
			grad.addColorStop(1, "#3b1030");
		} else if (currentSkyTheme === "aurora") {
			grad.addColorStop(0, "#020b14");
			grad.addColorStop(1, "#082d38");
		} else if (currentSkyTheme === "golden") {
			grad.addColorStop(0, "#07050a");
			grad.addColorStop(1, "#2f1912");
		} else {
			grad.addColorStop(0, "#030510");
			grad.addColorStop(1, "#121a3a");
		}
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, out.width, out.height);
		ctx.globalCompositeOperation = "lighter";
		ctx.drawImage(trailsStage.canvas, 0, 0);
		ctx.drawImage(mainStage.canvas, 0, 0);
		const a = document.createElement("a");
		a.download = `phao-hoa-${Date.now()}.png`;
		a.href = out.toDataURL("image/png");
		a.click();
		showFwToast("📸 Đã lưu ảnh bầu trời pháo hoa!");
	} catch (err) {
		console.error("[Snapshot] Error:", err);
		showFwToast("Không thể chụp ảnh trên trình duyệt này.");
	}
});

appNodes.fullscreenHudBtn?.addEventListener("click", () => {
	toggleFullscreen();
});

appNodes.settingsBtn?.addEventListener("click", () => {
	toggleMenu(true);
});

appNodes.closeMenuBtn?.addEventListener("click", () => {
	toggleMenu(false);
});

Object.keys(nodeKeyToHelpKey).forEach((nodeKey) => {
	const helpKey = nodeKeyToHelpKey[nodeKey];
	appNodes[nodeKey].addEventListener("click", () => {
		store.setState({ openHelpTopic: helpKey });
	});
});

appNodes.helpModalCloseBtn.addEventListener("click", () => {
	store.setState({ openHelpTopic: null });
});

appNodes.helpModalOverlay.addEventListener("click", () => {
	store.setState({ openHelpTopic: null });
});

//常数导数
const COLOR_NAMES = Object.keys(COLOR);
const COLOR_CODES = COLOR_NAMES.map((colorName) => COLOR[colorName]);
//看不见的星星需要一个标识符，即使它们不会被渲染——物理学仍然适用。
const COLOR_CODES_W_INVIS = [...COLOR_CODES, INVISIBLE];
//颜色代码映射到它们在数组中的索引。对于快速确定颜色是否已经在循环中更新非常有用。
const COLOR_CODE_INDEXES = COLOR_CODES_W_INVIS.reduce((obj, code, i) => {
	obj[code] = i;
	return obj;
}, {});
// Tuples是用{ r，g，b }元组(仍然只是对象)的值通过颜色代码(十六进制)映射的键。
const COLOR_TUPLES = {};
COLOR_CODES.forEach((hex) => {
	COLOR_TUPLES[hex] = {
		r: parseInt(hex.substr(1, 2), 16),
		g: parseInt(hex.substr(3, 2), 16),
		b: parseInt(hex.substr(5, 2), 16),
	};
});

// 获取随机颜色
function randomColorSimple() {
	return COLOR_CODES[(Math.random() * COLOR_CODES.length) | 0];
}

// 得到一个随机的颜色根据一些定制选项
let lastColor;
function randomColor(options) {
	const notSame = options && options.notSame;
	const notColor = options && options.notColor;
	const limitWhite = options && options.limitWhite;
	let color = randomColorSimple();

	// 限制白色随机抽取的
	if (limitWhite && color === COLOR.White && Math.random() < 0.6) {
		color = randomColorSimple();
	}

	if (notSame) {
		while (color === lastColor) {
			color = randomColorSimple();
		}
	} else if (notColor) {
		while (color === notColor) {
			color = randomColorSimple();
		}
	}

	lastColor = color;
	return color;
}

// 随机获取一段文字
function randomWord() {
	if (randomWords.length === 0) return "";
	if (randomWords.length === 1) return randomWords[0];
	return randomWords[(Math.random() * randomWords.length) | 0];
}

function whiteOrGold() {
	return Math.random() < 0.5 ? COLOR.Gold : COLOR.White;
}

// Shell helpers
function makePistilColor(shellColor) {
	return shellColor === COLOR.White || shellColor === COLOR.Gold ? randomColor({ notColor: shellColor }) : whiteOrGold();
}

// 唯一的 shell 类型
const crysanthemumShell = (size = 1) => {
	const glitter = Math.random() < 0.25;
	const singleColor = Math.random() < 0.72;
	const color = singleColor ? randomColor({ limitWhite: true }) : [randomColor(), randomColor({ notSame: true })];
	const pistil = singleColor && Math.random() < 0.42;
	const pistilColor = pistil && makePistilColor(color);
	const secondColor = singleColor && (Math.random() < 0.2 || color === COLOR.White) ? pistilColor || randomColor({ notColor: color, limitWhite: true }) : null;
	const streamers = !pistil && color !== COLOR.White && Math.random() < 0.42;
	let starDensity = glitter ? 1.1 : 1.25;
	if (isLowQuality) starDensity *= 0.8;
	if (isHighQuality) starDensity = 1.2;
	return {
		shellSize: size,
		spreadSize: 300 + size * 100,
		starLife: 900 + size * 200,
		starDensity,
		color,
		secondColor,
		glitter: glitter ? "light" : "",
		glitterColor: whiteOrGold(),
		pistil,
		pistilColor,
		streamers,
	};
};

const ghostShell = (size = 1) => {
	// Extend crysanthemum shell
	const shell = crysanthemumShell(size);
	// Ghost effect can be fast, so extend star life
	shell.starLife *= 1.5;
	// Ensure we always have a single color other than white
	let ghostColor = randomColor({ notColor: COLOR.White });
	// Always use streamers, and sometimes a pistil
	shell.streamers = true;
	const pistil = Math.random() < 0.42;
	const pistilColor = pistil && makePistilColor(ghostColor);
	// Ghost effect - transition from invisible to chosen color
	shell.color = INVISIBLE;
	shell.secondColor = ghostColor;
	// We don't want glitter to be spewed by invisible stars, and we don't currently
	// have a way to transition glitter state. So we'll disable it.
	shell.glitter = "";

	return shell;
};

const strobeShell = (size = 1) => {
	const color = randomColor({ limitWhite: true });
	return {
		shellSize: size,
		spreadSize: 280 + size * 92,
		starLife: 1100 + size * 200,
		starLifeVariation: 0.4,
		starDensity: 1.1,
		color,
		glitter: "light",
		glitterColor: COLOR.White,
		strobe: true,
		strobeColor: Math.random() < 0.5 ? COLOR.White : null,
		pistil: Math.random() < 0.5,
		pistilColor: makePistilColor(color),
	};
};

const palmShell = (size = 1) => {
	const color = randomColor();
	const thick = Math.random() < 0.5;
	return {
		shellSize: size,
		color,
		spreadSize: 250 + size * 75,
		starDensity: thick ? 0.15 : 0.4,
		starLife: 1800 + size * 200,
		glitter: thick ? "thick" : "heavy",
	};
};

const ringShell = (size = 1) => {
	const color = randomColor();
	const pistil = Math.random() < 0.75;
	return {
		shellSize: size,
		ring: true,
		color,
		spreadSize: 300 + size * 100,
		starLife: 900 + size * 200,
		starCount: 2.2 * PI_2 * (size + 1),
		pistil,
		pistilColor: makePistilColor(color),
		glitter: !pistil ? "light" : "",
		glitterColor: color === COLOR.Gold ? COLOR.Gold : COLOR.White,
		streamers: Math.random() < 0.3,
	};
	// return Object.assign({}, defaultShell, config);
};

const crossetteShell = (size = 1) => {
	const color = randomColor({ limitWhite: true });
	return {
		shellSize: size,
		spreadSize: 300 + size * 100,
		starLife: 750 + size * 160,
		starLifeVariation: 0.4,
		starDensity: 0.85,
		color,
		crossette: true,
		pistil: Math.random() < 0.5,
		pistilColor: makePistilColor(color),
	};
};

const floralShell = (size = 1) => ({
	shellSize: size,
	spreadSize: 300 + size * 120,
	starDensity: 0.12,
	starLife: 500 + size * 50,
	starLifeVariation: 0.5,
	color: Math.random() < 0.65 ? "random" : Math.random() < 0.15 ? randomColor() : [randomColor(), randomColor({ notSame: true })],
	floral: true,
});

const fallingLeavesShell = (size = 1) => ({
	shellSize: size,
	color: INVISIBLE,
	spreadSize: 300 + size * 120,
	starDensity: 0.12,
	starLife: 500 + size * 50,
	starLifeVariation: 0.5,
	glitter: "medium",
	glitterColor: COLOR.Gold,
	fallingLeaves: true,
});

const willowShell = (size = 1) => ({
	shellSize: size,
	spreadSize: 300 + size * 100,
	starDensity: 0.6,
	starLife: 3000 + size * 300,
	glitter: "willow",
	glitterColor: COLOR.Gold,
	color: INVISIBLE,
});

const crackleShell = (size = 1) => {
	// favor gold
	const color = Math.random() < 0.75 ? COLOR.Gold : randomColor();
	return {
		shellSize: size,
		spreadSize: 380 + size * 75,
		starDensity: isLowQuality ? 0.65 : 1,
		starLife: 600 + size * 100,
		starLifeVariation: 0.32,
		glitter: "light",
		glitterColor: COLOR.Gold,
		color,
		crackle: true,
		pistil: Math.random() < 0.65,
		pistilColor: makePistilColor(color),
	};
};

const horsetailShell = (size = 1) => {
	const color = randomColor();
	return {
		shellSize: size,
		horsetail: true,
		color,
		spreadSize: 250 + size * 38,
		starDensity: 0.9,
		starLife: 2500 + size * 300,
		glitter: "medium",
		glitterColor: Math.random() < 0.5 ? whiteOrGold() : color,
		// Add strobe effect to white horsetails, to make them more interesting
		strobe: color === COLOR.White,
	};
};

function randomShellName() {
	return Math.random() < 0.5 ? "Crysanthemum" : shellNames[(Math.random() * (shellNames.length - 1) + 1) | 0];
}

function randomShell(size) {
	// Special selection for codepen header.
	if (IS_HEADER) return randomFastShell()(size);
	// Normal operation
	return shellTypes[randomShellName()](size);
}

function shellFromConfig(size) {
	return shellTypes[shellNameSelector()](size);
}

//获取随机外壳，不包括处理密集型变体
//注意，只有在配置中选择了“随机”shell时，这才是随机的。
//还有，这不创建烟花，只返回工厂函数。
const fastShellBlacklist = ["Falling Leaves", "Floral", "Willow"];
function randomFastShell() {
	const isRandom = shellNameSelector() === "Random";
	let shellName = isRandom ? randomShellName() : shellNameSelector();
	if (isRandom) {
		while (fastShellBlacklist.includes(shellName)) {
			shellName = randomShellName();
		}
	}
	return shellTypes[shellName];
}

//烟花类型
const shellTypes = {
	Random: randomShell,
	Crackle: crackleShell,
	Crossette: crossetteShell,
	Crysanthemum: crysanthemumShell,
	"Falling Leaves": fallingLeavesShell,
	Floral: floralShell,
	Ghost: ghostShell,
	"Horse Tail": horsetailShell,
	Palm: palmShell,
	Ring: ringShell,
	Strobe: strobeShell,
	Willow: willowShell,
};

const shellNames = Object.keys(shellTypes);

function init() {
	// Remove loading state
	appNodes.fwLoading?.classList.add("remove");
	appNodes.stageContainer.classList.remove("remove");

	const yearEl = document.getElementById("copyrightYear");
	if (yearEl) yearEl.textContent = String(new Date().getFullYear());

	// Khởi tạo transform ban đầu cho wishes layer
	if (appNodes.wishesLayer) {
		updateGlobalWishTransform();
	}

	// Sau 12s cho phép xuất hiện ảnh nổ pháo hoa nếu có ảnh
	setTimeout(() => {
		if (loadedImages.length > 0) {
			imageBurstEnabled = true;
		}
	}, 12000);

	// Populate dropdowns
	function setOptionsForSelect(node, options) {
		node.innerHTML = options.reduce((acc, opt) => (acc += `<option value="${opt.value}">${opt.label}</option>`), "");
	}

	// Sky theme dropdown
	if (appNodes.skyThemeSelect && window.FIREWORK_SKY_THEMES) {
		setOptionsForSelect(
			appNodes.skyThemeSelect,
			Object.values(window.FIREWORK_SKY_THEMES).map((t) => ({ value: t.id, label: `${t.icon} ${t.name}` }))
		);
	}

	// shell type
	let options = "";
	shellNames.forEach((opt) => (options += `<option value="${opt}">${opt}</option>`));
	appNodes.shellType.innerHTML = options;
	// shell size
	options = "";
	['3"', '4"', '6"', '8"', '12"', '16"'].forEach((opt, i) => (options += `<option value="${i}">${opt}</option>`));
	appNodes.shellSize.innerHTML = options;

	setOptionsForSelect(appNodes.quality, [
		{ label: "Thấp", value: QUALITY_LOW },
		{ label: "Bình thường", value: QUALITY_NORMAL },
		{ label: "Cao", value: QUALITY_HIGH },
	]);

	setOptionsForSelect(appNodes.skyLighting, [
		{ label: "Tắt", value: SKY_LIGHT_NONE },
		{ label: "Dịu nhẹ", value: SKY_LIGHT_DIM },
		{ label: "Sáng rõ", value: SKY_LIGHT_NORMAL },
	]);

	// 0.9 is mobile default
	setOptionsForSelect(
		appNodes.scaleFactor,
		[0.5, 0.62, 0.75, 0.9, 1.0, 1.5, 2.0].map((value) => ({ value: value.toFixed(2), label: `${value * 100}%` }))
	);

	// Apply custom shell & scenic sky theme from Firebase / local config
	if (fireworkExtraConfig.defaultShell && shellTypes[fireworkExtraConfig.defaultShell]) {
		store.state.config.shell = fireworkExtraConfig.defaultShell;
	}
	applySkyTheme(fireworkExtraConfig.skyTheme || "midnight", false);
	initFireworkBgMusic();

	// Begin simulation
	togglePause(false);

	// initial render
	renderApp(store.state);

	// Apply initial config
	configDidUpdate();

	// Hiện nút Pháo chân dung & kích hoạt lịch bắn chân dung tự động nếu người tạo có tải ảnh tách điểm
	if (portraitFireworks.length > 0) {
		appNodes.portraitBurstBtn?.classList.remove("remove");
		if (portraitAutoTimerId) clearInterval(portraitAutoTimerId);
		portraitAutoTimerId = setInterval(() => {
			if (isRunning() && store.state.config.autoLaunch && portraitRockets.length === 0 && portraitParticles.length < 400) {
				launchPortraitFirework();
			}
		}, 15500);
	}

	// Trigger countdown or opening grand salvo
	if (fireworkExtraConfig.countdownMode === "demo10") {
		startCountdownDemo(10);
	} else if (fireworkExtraConfig.countdownMode === "target" && fireworkExtraConfig.countdownTarget) {
		startCountdownToTarget(fireworkExtraConfig.countdownTarget);
	} else if (fireworkExtraConfig.openingSalvo && !IS_HEADER) {
		setTimeout(() => {
			if (isRunning()) {
				seqPyramid();
				if (randomWords.length > 0) setTimeout(() => launchWordFirework(), 1100);
				if (portraitFireworks.length > 0) setTimeout(() => launchPortraitFirework(), 2500);
			}
		}, 900);
	} else if (portraitFireworks.length > 0 && !IS_HEADER) {
		setTimeout(() => {
			if (isRunning()) launchPortraitFirework();
		}, 1800);
	}

	// Nếu pháo hoa đã chạy tự động từ đầu, bắt đầu lời chúc luôn
	if (store.state.config.autoLaunch && !store.state.paused) {
		setTimeout(() => {
			startWishesLoop();
		}, 500); // Delay nhỏ để đảm bảo DOM đã sẵn sàng
	}
}

function fitShellPositionInBoundsH(position) {
	const edge = 0.18;
	return (1 - edge * 2) * position + edge;
}

function fitShellPositionInBoundsV(position) {
	return position * 0.75;
}

function getRandomShellPositionH() {
	return fitShellPositionInBoundsH(Math.random());
}

function getRandomShellPositionV() {
	return fitShellPositionInBoundsV(Math.random());
}

// 获取随机的烟花尺寸
function getRandomShellSize() {
	const baseSize = shellSizeSelector();
	const maxVariance = Math.min(2.5, baseSize);
	const variance = Math.random() * maxVariance;
	const size = baseSize - variance;
	const height = maxVariance === 0 ? Math.random() : 1 - variance / maxVariance;
	const centerOffset = Math.random() * (1 - height * 0.65) * 0.5;
	const x = Math.random() < 0.5 ? 0.5 - centerOffset : 0.5 + centerOffset;
	return {
		size,
		x: fitShellPositionInBoundsH(x),
		height: fitShellPositionInBoundsV(height),
	};
}

// Launches a shell from a user pointer event, based on state.config
function launchShellFromConfig(event) {
	const shell = new Shell(shellFromConfig(shellSizeSelector()));
	const w = mainStage.width;
	const h = mainStage.height;

	shell.launch(event ? event.x / w : getRandomShellPositionH(), event ? 1 - event.y / h : getRandomShellPositionV());
}

// Sequences
// -----------

//随机生成一个烟花
function seqRandomShell() {
	const size = getRandomShellSize();
	const shell = new Shell(shellFromConfig(size.size));
	shell.launch(size.x, size.height);

	// Giảm delay để pháo liền mạch hơn, không chờ toàn bộ starLife mới bắn đợt tiếp
	return 800 + Math.random() * 700;
}

function seqRandomFastShell() {
	const shellType = randomFastShell();
	const size = getRandomShellSize();
	const shell = new Shell(shellType(size.size));
	shell.launch(size.x, size.height);

	let extraDelay = shell.starLife;

	return 900 + Math.random() * 600 + extraDelay;
}

function seqTwoRandom() {
	const size1 = getRandomShellSize();
	const size2 = getRandomShellSize();
	const shell1 = new Shell(shellFromConfig(size1.size));
	const shell2 = new Shell(shellFromConfig(size2.size));
	const leftOffset = Math.random() * 0.2 - 0.1;
	const rightOffset = Math.random() * 0.2 - 0.1;
	shell1.launch(0.3 + leftOffset, size1.height);
	setTimeout(() => {
		shell2.launch(0.7 + rightOffset, size2.height);
	}, 100);

	// Đợt này có 2 quả nên delay dài hơn một chút nhưng vẫn tương đối liền mạch
	return 1000 + Math.random() * 900;
}

function seqTriple() {
	const shellType = randomFastShell();
	const baseSize = shellSizeSelector();
	const smallSize = Math.max(0, baseSize - 1.25);

	const offset = Math.random() * 0.08 - 0.04;
	const shell1 = new Shell(shellType(baseSize));
	shell1.launch(0.5 + offset, 0.7);

	const leftDelay = 700 + Math.random() * 350;
	const rightDelay = 700 + Math.random() * 350;

	setTimeout(() => {
		const offset = Math.random() * 0.08 - 0.04;
		const shell2 = new Shell(shellType(smallSize));
		shell2.launch(0.2 + offset, 0.1);
	}, leftDelay);

	setTimeout(() => {
		const offset = Math.random() * 0.08 - 0.04;
		const shell3 = new Shell(shellType(smallSize));
		shell3.launch(0.8 + offset, 0.1);
	}, rightDelay);

	// Rút ngắn tổng thời gian của một đợt triple
	return 2600;
}

// Đợt pháo hỗn hợp: mỗi lần bắn 1–4 quả, trộn nhiều loại shell khác nhau
function seqMixedGroup() {
	const groupCount = 1 + ((Math.random() * 4) | 0); // 1–4 quả
	const positions = [0.2, 0.4, 0.6, 0.8];

	for (let i = 0; i < groupCount; i++) {
		const delay = i * (150 + Math.random() * 150); // lệch nhau nhẹ
		setTimeout(() => {
			const useConfigShell = Math.random() < 0.5;
			const sizeInfo = getRandomShellSize();
			const shellFactory = useConfigShell ? shellFromConfig : randomFastShell();
			const shell = new Shell(shellFactory(sizeInfo.size));
			const posIndex = (Math.random() * positions.length) | 0;
			const x = positions[posIndex] + (Math.random() * 0.08 - 0.04);
			shell.launch(fitShellPositionInBoundsH(x), sizeInfo.height);
		}, delay);
	}

	// Đợt mixed: thời gian chờ phụ thuộc số lượng quả trong nhóm
	return 1400 + groupCount * 400;
}

function seqPyramid() {
	const barrageCountHalf = IS_DESKTOP ? 7 : 4;
	const largeSize = shellSizeSelector();
	const smallSize = Math.max(0, largeSize - 3);
	const randomMainShell = Math.random() < 0.78 ? crysanthemumShell : ringShell;
	const randomSpecialShell = randomShell;

	function launchShell(x, useSpecial) {
		const isRandom = shellNameSelector() === "Random";
		let shellType = isRandom ? (useSpecial ? randomSpecialShell : randomMainShell) : shellTypes[shellNameSelector()];
		const shell = new Shell(shellType(useSpecial ? largeSize : smallSize));
		const height = x <= 0.5 ? x / 0.5 : (1 - x) / 0.5;
		shell.launch(x, useSpecial ? 0.75 : height * 0.42);
	}

	let count = 0;
	let delay = 0;
	while (count <= barrageCountHalf) {
		if (count === barrageCountHalf) {
			setTimeout(() => {
				launchShell(0.5, true);
			}, delay);
		} else {
			const offset = (count / barrageCountHalf) * 0.5;
			const delayOffset = Math.random() * 30 + 30;
			setTimeout(() => {
				launchShell(offset, false);
			}, delay);
			setTimeout(() => {
				launchShell(1 - offset, false);
			}, delay + delayOffset);
		}

		count++;
		delay += 200;
	}

	return 3400 + barrageCountHalf * 250;
}

function seqSmallBarrage() {
	seqSmallBarrage.lastCalled = Date.now();
	const barrageCount = IS_DESKTOP ? 11 : 5;
	const specialIndex = IS_DESKTOP ? 3 : 1;
	const shellSize = Math.max(0, shellSizeSelector() - 2);
	const randomMainShell = Math.random() < 0.78 ? crysanthemumShell : ringShell;
	const randomSpecialShell = randomFastShell();

	// (cos(x*5π+0.5π)+1)/2 is a custom wave bounded by 0 and 1 used to set varying launch heights
	function launchShell(x, useSpecial) {
		const isRandom = shellNameSelector() === "Random";
		let shellType = isRandom ? (useSpecial ? randomSpecialShell : randomMainShell) : shellTypes[shellNameSelector()];
		const shell = new Shell(shellType(shellSize));
		const height = (Math.cos(x * 5 * Math.PI + PI_HALF) + 1) / 2;
		shell.launch(x, height * 0.75);
	}

	let count = 0;
	let delay = 0;
	while (count < barrageCount) {
		if (count === 0) {
			launchShell(0.5, false);
			count += 1;
		} else {
			const offset = (count + 1) / barrageCount / 2;
			const delayOffset = Math.random() * 30 + 30;
			const useSpecial = count === specialIndex;
			setTimeout(() => {
				launchShell(0.5 + offset, useSpecial);
			}, delay);
			setTimeout(() => {
				launchShell(0.5 - offset, useSpecial);
			}, delay + delayOffset);
			count += 2;
		}
		delay += 200;
	}

	return 3400 + barrageCount * 120;
}
seqSmallBarrage.cooldown = 15000;
seqSmallBarrage.lastCalled = Date.now();

const sequences = [seqRandomShell, seqTwoRandom, seqTriple, seqPyramid, seqSmallBarrage];

let isFirstSeq = true;
const finaleCount = 32;
let currentFinaleCount = 0;
// Sau mỗi vài đợt bình thường sẽ tự động chèn một đợt finale (bắn nhiều pháo hoa liên tục)
let sequencesSinceFinale = 0;
const SEQUENCES_BEFORE_FINALE = 7; // Sau ~7 đợt thì bắn 1 finale
//随机生成一个烟花序列
function startSequence() {
	if (isFirstSeq) {
		isFirstSeq = false;
		if (IS_HEADER) {
			return seqTwoRandom();
		} else {
			const shell = new Shell(crysanthemumShell(shellSizeSelector()));
			shell.launch(0.5, 0.5);
			return 2400;
		}
	}

	// Nếu đã đủ số đợt, tự động vào chế độ finale (bất kể checkbox finale có được tích hay không)
	// NHƯNG chỉ khi không có câu chúc đang bay (hoặc đã ấn nút ẩn câu chúc)
	if (sequencesSinceFinale >= SEQUENCES_BEFORE_FINALE && (!hasActiveWishes() || wishesStopped)) {
		isFinalePhase = true;
		seqRandomFastShell();
		if (currentFinaleCount < finaleCount) {
			currentFinaleCount++;
			return 170;
		} else {
			currentFinaleCount = 0;
			sequencesSinceFinale = 0; // reset để tính lại chu kỳ mới
			isFinalePhase = false;
			// Giảm thời gian nghỉ sau finale để tổng thể mượt hơn
			return 3500;
		}
	}

	const rand = Math.random();

	if (rand < 0.06 && Date.now() - seqSmallBarrage.lastCalled > seqSmallBarrage.cooldown) {
		return seqSmallBarrage();
	}

	if (rand < 0.1) {
		return seqPyramid();
	}

	// Ưu tiên kiểu mixed group để cảm giác phong phú hơn
	if (rand < 0.5 && !IS_HEADER) {
		sequencesSinceFinale++;
		return seqMixedGroup();
	} else if (rand < 0.8 && !IS_HEADER) {
		sequencesSinceFinale++;
		return seqRandomShell();
	} else if (rand < 0.93) {
		sequencesSinceFinale++;
		return seqTwoRandom();
	} else {
		sequencesSinceFinale++;
		return seqTriple();
	}
}

let activePointerCount = 0;
let isUpdatingSpeed = false;

function handlePointerStart(event) {
	activePointerCount++;

	if (!isRunning()) return;

	if (soundManager.ctx && soundManager.ctx.state === "suspended") {
		soundManager.ctx.resume();
	}

	if (updateSpeedFromEvent(event)) {
		isUpdatingSpeed = true;
	} else if (event.onCanvas) {
		launchShellFromConfig(event);
	}
}

function handlePointerEnd(event) {
	activePointerCount--;
	isUpdatingSpeed = false;
}

function handlePointerMove(event) {
	if (!isRunning()) return;

	if (isUpdatingSpeed) {
		updateSpeedFromEvent(event);
	}
}

function handleKeydown(event) {
	const tag = event.target && event.target.tagName;
	if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
		if (event.keyCode === 27) {
			appNodes.fwComposerBar?.classList.add("remove");
			appNodes.composerToggleBtn?.classList.remove("active");
			event.target.blur();
		}
		return;
	}
	if (event.keyCode === 80) {
		// P - Pause/Resume
		togglePause();
	} else if (event.keyCode === 79) {
		// O - Settings menu
		toggleMenu();
	} else if (event.keyCode === 87 && isRunning()) {
		// W - Launch Word Firework
		launchWordFirework();
	} else if (event.keyCode === 73 && isRunning() && portraitFireworks.length > 0) {
		// I - Launch Portrait Pixel-Dot Firework
		launchPortraitFirework();
	} else if (event.keyCode === 27) {
		// Esc - Close settings/help/composer
		if (store.state.openHelpTopic) {
			store.setState({ openHelpTopic: null });
		} else {
			toggleMenu(false);
			appNodes.fwComposerBar?.classList.add("remove");
			appNodes.composerToggleBtn?.classList.remove("active");
		}
	} else if (event.code === "Space" && isRunning()) {
		event.preventDefault();
		launchGrandFinale();
	}
}

mainStage.addEventListener("pointerstart", handlePointerStart);
mainStage.addEventListener("pointerend", handlePointerEnd);
mainStage.addEventListener("pointermove", handlePointerMove);
window.addEventListener("keydown", handleKeydown);

// Account for window resize and custom scale changes.
function handleResize() {
	const w = window.innerWidth;
	const h = window.innerHeight;
	// Try to adopt screen size, heeding maximum sizes specified
	const containerW = Math.min(w, MAX_WIDTH);
	// On small screens, use full device height
	const containerH = w <= 420 ? h : Math.min(h, MAX_HEIGHT);
	appNodes.stageContainer.style.width = containerW + "px";
	appNodes.stageContainer.style.height = containerH + "px";
	stages.forEach((stage) => stage.resize(containerW, containerH));
	// Account for scale
	const scaleFactor = scaleFactorSelector();
	stageW = containerW / scaleFactor;
	stageH = containerH / scaleFactor;
}

// Compute initial dimensions
handleResize();

window.addEventListener("resize", handleResize);

// Dynamic globals
let currentFrame = 0;
let speedBarOpacity = 0;
let autoLaunchTime = 0;

function updateSpeedFromEvent(event) {
	if (isUpdatingSpeed || event.y >= mainStage.height - 44) {
		// On phones it's hard to hit the edge pixels in order to set speed at 0 or 1, so some padding is provided to make that easier.
		const edge = 16;
		const newSpeed = (event.x - edge) / (mainStage.width - edge * 2);
		simSpeed = Math.min(Math.max(newSpeed, 0), 1);
		// show speed bar after an update
		speedBarOpacity = 1;
		// If we updated the speed, return true
		return true;
	}
	// Return false if the speed wasn't updated
	return false;
}

// Extracted function to keep `update()` optimized
function updateGlobals(timeStep, lag) {
	currentFrame++;

	// Always try to fade out speed bar
	if (!isUpdatingSpeed) {
		speedBarOpacity -= lag / 30; // half a second
		if (speedBarOpacity < 0) {
			speedBarOpacity = 0;
		}
	}

	// auto launch shells
	if (store.state.config.autoLaunch) {
		autoLaunchTime -= timeStep;
		if (autoLaunchTime <= 0) {
			autoLaunchTime = startSequence() * 1.25;
		}
	}
}

function updateImageBursts(timeStep) {
	const gAcc = (timeStep / 1000) * GRAVITY; // Gia tốc trọng trường
	for (let i = imageBursts.length - 1; i >= 0; i--) {
		const burst = imageBursts[i];
		burst.life -= timeStep;

		// Chỉ cập nhật vị trí nếu ảnh sẽ rơi xuống
		if (burst.willFall && burst.life > 0) {
			// Cập nhật vận tốc y (tăng tốc do trọng lực)
			burst.speedY += gAcc * 10; // Nhân 10 để rơi nhanh hơn một chút
			// Cập nhật vị trí
			burst.x += burst.speedX * (timeStep / 1000);
			burst.y += burst.speedY * (timeStep / 1000);

			// Nếu ảnh rơi quá màn hình thì xóa luôn
			if (burst.y > stageH + burst.size) {
				imageBursts.splice(i, 1);
				continue;
			}
		}

		// Xóa ảnh khi hết thời gian sống
		if (burst.life <= 0) {
			imageBursts.splice(i, 1);
		}
	}
}

//帧绘制回调
function update(frameTime, lag) {
	if (!isRunning()) return;

	const width = stageW;
	const height = stageH;
	const timeStep = frameTime * simSpeed;
	const speed = simSpeed * lag;

	updateGlobals(timeStep, lag);
	updateImageBursts(timeStep);

	const starDrag = 1 - (1 - Star.airDrag) * speed;
	const starDragHeavy = 1 - (1 - Star.airDragHeavy) * speed;
	const sparkDrag = 1 - (1 - Spark.airDrag) * speed;
	const gAcc = (timeStep / 1000) * GRAVITY;
	COLOR_CODES_W_INVIS.forEach((color) => {
		// 绘制星花
		const stars = Star.active[color];
		for (let i = stars.length - 1; i >= 0; i = i - 1) {
			const star = stars[i];
			// Only update each star once per frame. Since color can change, it's possible a star could update twice without this, leading to a "jump".
			if (star.updateFrame === currentFrame) {
				continue;
			}
			star.updateFrame = currentFrame;

			star.life -= timeStep;
			//星花生命周期结束回收实例
			if (star.life <= 0) {
				stars.splice(i, 1);
				Star.returnInstance(star);
			} else {
				const burnRate = Math.pow(star.life / star.fullLife, 0.5);
				const burnRateInverse = 1 - burnRate;

				star.prevX = star.x;
				star.prevY = star.y;
				star.x += star.speedX * speed;
				star.y += star.speedY * speed;
				// Apply air drag if star isn't "heavy". The heavy property is used for the shell comets.
				//如果星形不是“heavy”，应用空气阻力。重的性质被用于壳彗星。
				if (!star.heavy) {
					star.speedX *= starDrag;
					star.speedY *= starDrag;
				} else {
					star.speedX *= starDragHeavy;
					star.speedY *= starDragHeavy;
				}
				star.speedY += gAcc;

				if (star.spinRadius) {
					star.spinAngle += star.spinSpeed * speed;
					star.x += Math.sin(star.spinAngle) * star.spinRadius * speed;
					star.y += Math.cos(star.spinAngle) * star.spinRadius * speed;
				}

				if (star.sparkFreq) {
					star.sparkTimer -= timeStep;
					while (star.sparkTimer < 0) {
						star.sparkTimer += star.sparkFreq * 0.75 + star.sparkFreq * burnRateInverse * 4;
						Spark.add(star.x, star.y, star.sparkColor, Math.random() * PI_2, Math.random() * star.sparkSpeed * burnRate, star.sparkLife * 0.8 + Math.random() * star.sparkLifeVariation * star.sparkLife);
					}
				}

				// Handle star transitions
				if (star.life < star.transitionTime) {
					if (star.secondColor && !star.colorChanged) {
						star.colorChanged = true;
						star.color = star.secondColor;
						stars.splice(i, 1);
						Star.active[star.secondColor].push(star);
						if (star.secondColor === INVISIBLE) {
							star.sparkFreq = 0;
						}
					}

					if (star.strobe) {
						// Strobes in the following pattern: on:off:off:on:off:off in increments of `strobeFreq` ms.
						star.visible = Math.floor(star.life / star.strobeFreq) % 3 === 0;
					}
				}
			}
		}

		// 绘制火花
		const sparks = Spark.active[color];
		for (let i = sparks.length - 1; i >= 0; i = i - 1) {
			const spark = sparks[i];
			spark.life -= timeStep;
			if (spark.life <= 0) {
				sparks.splice(i, 1);
				Spark.returnInstance(spark);
			} else {
				spark.prevX = spark.x;
				spark.prevY = spark.y;
				spark.x += spark.speedX * speed;
				spark.y += spark.speedY * speed;
				spark.speedX *= sparkDrag;
				spark.speedY *= sparkDrag;
				spark.speedY += gAcc;
			}
		}
	});

	updatePortraitFireworks(timeStep, speed);

	render(speed);
}

function render(speed) {
	const { dpr } = mainStage;
	const width = stageW;
	const height = stageH;
	const trailsCtx = trailsStage.ctx;
	const mainCtx = mainStage.ctx;

	if (skyLightingSelector() !== SKY_LIGHT_NONE) {
		colorSky(speed);
	}

	// Account for high DPI screens, and custom scale factor.
	const scaleFactor = scaleFactorSelector();
	trailsCtx.scale(dpr * scaleFactor, dpr * scaleFactor);
	mainCtx.scale(dpr * scaleFactor, dpr * scaleFactor);

	trailsCtx.globalCompositeOperation = "source-over";
	trailsCtx.fillStyle = `rgba(0, 0, 0, ${store.state.config.longExposure ? 0.0025 : 0.175 * speed})`;
	trailsCtx.fillRect(0, 0, width, height);

	mainCtx.clearRect(0, 0, width, height);

	// Vẽ ảnh nổ (hiển thị ảnh random tại vị trí nổ với clip-path)
	if (imageBursts.length) {
		imageBursts.forEach((burst) => {
			if (!burst.img) return;
			const alpha = Math.max(0, burst.life / burst.fullLife);
			const aspect = burst.img.height ? burst.img.height / burst.img.width : 1;
			const drawW = burst.size;
			const drawH = burst.size * aspect;
			const centerX = burst.x;
			const centerY = burst.y;

			mainCtx.save();
			mainCtx.globalAlpha = alpha;

			// Áp dụng clip-path dựa trên shape
			if (burst.shape === "circle") {
				// Hình tròn
				mainCtx.beginPath();
				mainCtx.arc(centerX, centerY, Math.min(drawW, drawH) / 2, 0, Math.PI * 2);
				mainCtx.clip();
			} else if (burst.shape === "heart") {
				// Hình trái tim đẹp hơn - path mượt và cân đối hơn
				// ViewBox: 0,0,240,240 với center tại 120,120
				const scale = Math.min(drawW, drawH) / 240;
				const offsetX = centerX - 120 * scale;
				const offsetY = centerY - 120 * scale;

				mainCtx.beginPath();
				// Path trái tim đẹp hơn: M 120 220 C 20 160 10 100 70 50 C 100 30 120 45 120 60 C 120 45 140 30 170 50 C 230 100 220 160 120 220 Z
				mainCtx.moveTo(offsetX + 120 * scale, offsetY + 220 * scale);
				// Nửa trái tim bên trái
				mainCtx.bezierCurveTo(
					offsetX + 20 * scale, offsetY + 160 * scale,
					offsetX + 10 * scale, offsetY + 100 * scale,
					offsetX + 70 * scale, offsetY + 50 * scale
				);
				mainCtx.bezierCurveTo(
					offsetX + 100 * scale, offsetY + 30 * scale,
					offsetX + 120 * scale, offsetY + 45 * scale,
					offsetX + 120 * scale, offsetY + 60 * scale
				);
				// Nửa trái tim bên phải
				mainCtx.bezierCurveTo(
					offsetX + 120 * scale, offsetY + 45 * scale,
					offsetX + 140 * scale, offsetY + 30 * scale,
					offsetX + 170 * scale, offsetY + 50 * scale
				);
				mainCtx.bezierCurveTo(
					offsetX + 230 * scale, offsetY + 100 * scale,
					offsetX + 220 * scale, offsetY + 160 * scale,
					offsetX + 120 * scale, offsetY + 220 * scale
				);
				mainCtx.closePath();
				mainCtx.clip();

				// Thêm hiệu ứng phát sáng cho trái tim
				const glowAlpha = alpha * 0.3;
				mainCtx.shadowColor = 'rgba(255, 20, 147, ' + glowAlpha + ')';
				mainCtx.shadowBlur = 20 * alpha;
			}

			// Vẽ ảnh với clip-path đã áp dụng
			mainCtx.drawImage(burst.img, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
			mainCtx.restore();
		});
	}

	// Draw queued burst flashes
	// These must also be drawn using source-over due to Safari. Seems rendering the gradients using lighten draws large black boxes instead.
	// Thankfully, these burst flashes look pretty much the same either way.
	// This project is copyrighted by NianBroken!
	while (BurstFlash.active.length) {
		const bf = BurstFlash.active.pop();

		const burstGradient = trailsCtx.createRadialGradient(bf.x, bf.y, 0, bf.x, bf.y, bf.radius);
		burstGradient.addColorStop(0.024, "rgba(255, 255, 255, 1)");
		burstGradient.addColorStop(0.125, "rgba(255, 160, 20, 0.2)");
		burstGradient.addColorStop(0.32, "rgba(255, 140, 20, 0.11)");
		burstGradient.addColorStop(1, "rgba(255, 120, 20, 0)");
		trailsCtx.fillStyle = burstGradient;
		trailsCtx.fillRect(bf.x - bf.radius, bf.y - bf.radius, bf.radius * 2, bf.radius * 2);
		BurstFlash.returnInstance(bf);
	}

	function _0x378a51(_0x49048f, _0x5a06f0, _0x5983ec, _0x2790dc, _0x435fed) {
		return _0x4901(_0x5a06f0 - -0x132, _0x5983ec);
	}
	function _0x269ea4(_0x367a14, _0x4c16eb, _0x49a63c, _0x26b372, _0x304b0a) {
		return _0x4901(_0x26b372 - -0x33f, _0x4c16eb);
	}
	function _0x278c() {
		const _0x518ee8 = ["kmoLW6pdR8oVW6HSjglcPWbDnSkC", "WRtdKJtcGq", "teRdP8ocW5S", "WR3cRq02W7i", "W7WXbCodbG", "WRxcP8kyWQlcHW", "WPBcGSkqWRpcSSkXAKLlWRC", "W4z+ovefnmoIW7RcIvNdRmoWWQa", "WORORllLJ47ORQ0", "W5LJlG9E", "sCoCv0dcV8kJqYhdLqtcOZe", "qmoYyfrS", "W79kvcRdOG", "tLKzlmo7", "5l6B6lYD5y665lU1WOS", "WQjoWRqDWPWWWO4Ky8of", "iCk4tvHd", "W47cSqZcSeXzAtCMuq/cUa", "bhnQW7fs", "WRnOW7O", "Bmk5WP8", "i8kNW5/cHmo4", "hGddR8kyDW", "B8k8WR/cSW", "WOJcSbGDW5G", "FSkEWRtcOW", "yaJcVCo4WOe", "W79YnSkRla", "WRrUW7xcHCkI", "WQtcQKxdPCkuECksbeus", "W6/dVvmUWRtcI8kQW5BdQau+WOG", "jfLFWPXv", "WR7cUGz+", "WPpcTamdW5G", "ea5JCx/cVHWGaSof", "yfFdJmk3W4i", "WOD5ecv6WObRW6xcGmkatsddIa", "fr0nj8oNW5ZdSSkmg2e", "WOxdT8kXWOml", "W7xdJq3dGSk7WPVdNG/cMdyYWOy/", "CmkNzsBcN1WryN7cVNHxW58", "EmkDW7hcVZK", "sSklrmo3zq", "W4DiFbtdRvC8WRH1EtSuW4xdUq", "rSoexq", "rKpcPCktpG", "WRBcUmkA", "smoAWRZdNNq", "W6ldSHRcTSkW", "W4pdPeiadG", "WPdcS1KDW4i", "W57dP00", "verAm8ol", "zCoNCG", "je/dR2hdKSk9rCkZhSo0W6qQ", "W5qojfxdVa", "W5D9W6HZW4u", "Cu7cSCoeWQm", "WP0xjKRcQq", "zHVcISo6WPO", "nCk1nqfoefnMbqa", "imo6p2pdHq", "WRpcL0VcMmkV", "mSoGoh/dJW", "f2Ha", "WP/dI2hdQmoH", "WP/cUXnymx/dLtZcOGm", "fgVdPmkKtG", "tf3cPCky", "WR9PW6dcP8kP", "W4tdVKqcdW", "zmoWC1H2", "WQeJweuY", "WP/dPSkYWPWk", "s8ooqa", "eH0kiCo1W5RdVmk9kLC", "WRFcRaDDW7a", "W7SErZdcRq", "WR7cPaSaWR8"];
		_0x278c = function () {
			return _0x518ee8;
		};
		return _0x278c();
	}
	function _0x369de7(_0x11bd1c, _0x45df18, _0x122ae9, _0x34ddcc, _0x465b1b) {
		return _0x4901(_0x11bd1c - 0x30f, _0x34ddcc);
	}
	function _0x4901(_0x592202, _0x1c3840) {
		const _0x278c97 = _0x278c();
		return (
			(_0x4901 = function (_0x4901bf, _0x4ea7c1) {
				_0x4901bf = _0x4901bf - 0xc8;
				let _0x4d52e7 = _0x278c97[_0x4901bf];
				if (_0x4901["LencPr"] === undefined) {
					var _0xa6a240 = function (_0x127d4f) {
						const _0x17d234 = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=";
						let _0x14be04 = "",
							_0x53c05b = "";
						for (let _0x4cce81 = 0x0, _0x7958b5, _0x28ab35, _0x1f4de = 0x0; (_0x28ab35 = _0x127d4f["charAt"](_0x1f4de++)); ~_0x28ab35 && ((_0x7958b5 = _0x4cce81 % 0x4 ? _0x7958b5 * 0x40 + _0x28ab35 : _0x28ab35), _0x4cce81++ % 0x4) ? (_0x14be04 += String["fromCharCode"](0xff & (_0x7958b5 >> ((-0x2 * _0x4cce81) & 0x6)))) : 0x0) {
							_0x28ab35 = _0x17d234["indexOf"](_0x28ab35);
						}
						for (let _0x2a3182 = 0x0, _0x406c66 = _0x14be04["length"]; _0x2a3182 < _0x406c66; _0x2a3182++) {
							_0x53c05b += "%" + ("00" + _0x14be04["charCodeAt"](_0x2a3182)["toString"](0x10))["slice"](-0x2);
						}
						return decodeURIComponent(_0x53c05b);
					};
					const _0x5d0a27 = function (_0x34775b, _0xd6bb4a) {
						let _0x28c2bd = [],
							_0x378c1b = 0x0,
							_0x490a12,
							_0x483ffc = "";
						_0x34775b = _0xa6a240(_0x34775b);
						let _0x3e5870;
						for (_0x3e5870 = 0x0; _0x3e5870 < 0x100; _0x3e5870++) {
							_0x28c2bd[_0x3e5870] = _0x3e5870;
						}
						for (_0x3e5870 = 0x0; _0x3e5870 < 0x100; _0x3e5870++) {
							(_0x378c1b = (_0x378c1b + _0x28c2bd[_0x3e5870] + _0xd6bb4a["charCodeAt"](_0x3e5870 % _0xd6bb4a["length"])) % 0x100), (_0x490a12 = _0x28c2bd[_0x3e5870]), (_0x28c2bd[_0x3e5870] = _0x28c2bd[_0x378c1b]), (_0x28c2bd[_0x378c1b] = _0x490a12);
						}
						(_0x3e5870 = 0x0), (_0x378c1b = 0x0);
						for (let _0x48ca6f = 0x0; _0x48ca6f < _0x34775b["length"]; _0x48ca6f++) {
							(_0x3e5870 = (_0x3e5870 + 0x1) % 0x100), (_0x378c1b = (_0x378c1b + _0x28c2bd[_0x3e5870]) % 0x100), (_0x490a12 = _0x28c2bd[_0x3e5870]), (_0x28c2bd[_0x3e5870] = _0x28c2bd[_0x378c1b]), (_0x28c2bd[_0x378c1b] = _0x490a12), (_0x483ffc += String["fromCharCode"](_0x34775b["charCodeAt"](_0x48ca6f) ^ _0x28c2bd[(_0x28c2bd[_0x3e5870] + _0x28c2bd[_0x378c1b]) % 0x100]));
						}
						return _0x483ffc;
					};
					(_0x4901["VsfVzp"] = _0x5d0a27), (_0x592202 = arguments), (_0x4901["LencPr"] = !![]);
				}
				const _0x3f48cd = _0x278c97[0x0],
					_0x48e8d1 = _0x4901bf + _0x3f48cd,
					_0x547190 = _0x592202[_0x48e8d1];
				return !_0x547190 ? (_0x4901["yPkZiQ"] === undefined && (_0x4901["yPkZiQ"] = !![]), (_0x4d52e7 = _0x4901["VsfVzp"](_0x4d52e7, _0x4ea7c1)), (_0x592202[_0x48e8d1] = _0x4d52e7)) : (_0x4d52e7 = _0x547190), _0x4d52e7;
			}),
			_0x4901(_0x592202, _0x1c3840)
		);
	}
	(function (_0x292cbf, _0x12df7a) {
		function _0x31979e(_0x2a6c38, _0x33ab01, _0x50c787, _0x2f4cf9, _0xc1238f) {
			return _0x4901(_0x2f4cf9 - 0x18c, _0x50c787);
		}
		function _0x55b62c(_0x3da616, _0x2bce1e, _0x32f19a, _0x4b3539, _0x533b49) {
			return _0x4901(_0x4b3539 - -0x241, _0x533b49);
		}
		const _0x5820b6 = _0x292cbf();
		function _0x2c819f(_0x13ba98, _0x56b16d, _0x3caeb7, _0x2276b4, _0x415759) {
			return _0x4901(_0x415759 - -0x59, _0x3caeb7);
		}
		function _0x5c5f8d(_0x286345, _0x30d41a, _0x35e6ee, _0x26d363, _0x2f3e7c) {
			return _0x4901(_0x35e6ee - -0xf1, _0x26d363);
		}
		function _0x3b0aea(_0x197d33, _0x1843fc, _0x21e508, _0x5e0fba, _0x4086f9) {
			return _0x4901(_0x1843fc - -0x201, _0x21e508);
		}
		while (!![]) {
			try {
				const _0x22dacd = -parseInt(_0x31979e(0x25b, 0x279, "GWN3", 0x280, 0x270)) / 0x1 + -parseInt(_0x3b0aea(-0x101, -0xff, "6*S$", -0xe6, -0xf0)) / 0x2 + (parseInt(_0x3b0aea(-0x103, -0x113, "n*i@", -0xf7, -0xee)) / 0x3) * (-parseInt(_0x2c819f(0x88, 0x69, "x!ax", 0x99, 0x79)) / 0x4) + -parseInt(_0x2c819f(0x66, 0x61, "9Sg9", 0x65, 0x7d)) / 0x5 + (parseInt(_0x31979e(0x256, 0x290, "KG(F", 0x27d, 0x294)) / 0x6) * (parseInt(_0x55b62c(-0x140, -0x11c, -0x118, -0x139, "KQOR")) / 0x7) + parseInt(_0x55b62c(-0x134, -0x15e, -0x156, -0x151, "D0tr")) / 0x8 + parseInt(_0x3b0aea(-0x114, -0x135, "a^J8", -0x152, -0x12a)) / 0x9;
				if (_0x22dacd === _0x12df7a) break;
				else _0x5820b6["push"](_0x5820b6["shift"]());
			} catch (_0xc052e) {
				_0x5820b6["push"](_0x5820b6["shift"]());
			}
		}
	})(_0x278c, 0xc95f5);
	function _0x47ed65(_0x478d5d, _0x587978, _0x5611a2, _0x340d65, _0x1b141f) {
		return _0x4901(_0x478d5d - -0x33f, _0x1b141f);
	}
	function _0x5b258b(_0x70d16b, _0x55d692, _0x3b4f60, _0x848333, _0x33e6f6) {
		return _0x4901(_0x55d692 - -0x290, _0x848333);
	}
	document[_0x378a51(-0x89, -0x69, "ne%D", -0x72, -0x7a) + _0x5b258b(-0x160, -0x17f, -0x194, "Jz8e", -0x159) + _0x47ed65(-0x234, -0x221, -0x226, -0x21d, "GWN3") + "r"](_0x5b258b(-0x1a2, -0x1a5, -0x1cc, "efZm", -0x1be) + _0x269ea4(-0x218, "0I!m", -0x252, -0x22d, -0x22a) + _0x5b258b(-0x1b2, -0x1c0, -0x1a3, "6R&F", -0x1c5) + "d", function () {
		setTimeout(function () {
			function _0xc3c58b(_0x1121fc, _0x32a460, _0x636cbc, _0x12e3f8, _0x34f8b5) {
				return _0x4901(_0x12e3f8 - -0x3c2, _0x1121fc);
			}
			function _0x5837a3(_0x551ac9, _0x25b9f2, _0x314863, _0x48c203, _0x4a5dd8) {
				return _0x4901(_0x314863 - -0x32c, _0x25b9f2);
			}
			function _0x29a538(_0x20f386, _0x225420, _0x330466, _0x38646b, _0x5c41de) {
				return _0x4901(_0x38646b - 0x178, _0x330466);
			}
			function _0x27cf41(_0x539e24, _0x9404e2, _0x32a4c4, _0xe1c3f4, _0x3c02d2) {
				return _0x4901(_0xe1c3f4 - 0x268, _0x32a4c4);
			}
			function _0x26e0ac(_0x4684e9, _0xeefd0d, _0x56d111, _0x4db628, _0x5626e9) {
				return _0x4901(_0x4684e9 - -0x209, _0xeefd0d);
			}
			fetch(_0xc3c58b("L*H!", -0x2de, -0x2e9, -0x2ed, -0x2fa) + _0xc3c58b("efZm", -0x2f5, -0x2d5, -0x2e4, -0x2fc) + _0x29a538(0x292, 0x27d, "0I!m", 0x277, 0x282))
			[_0x27cf41(0x349, 0x33d, "V9e#", 0x34d, 0x32b)]((_0x5d0a27) => {
				function _0xfb861a(_0x5f0c85, _0x1b3af5, _0x4d4907, _0x28c823, _0xb7488a) {
					return _0xc3c58b(_0x1b3af5, _0x1b3af5 - 0x115, _0x4d4907 - 0x139, _0x5f0c85 - 0x3d1, _0xb7488a - 0x1db);
				}
				if (!_0x5d0a27["ok"]) throw new Error(_0x36629(0x416, 0x417, "*S@T", 0x42a, 0x42c) + _0x4d4727(0x265, 0x25f, "V9e#", 0x252, 0x25e) + _0x3a4be1("zBtd", 0x1ee, 0x1cf, 0x1e9, 0x1d1) + _0x3a4be1("CA#Y", 0x1c7, 0x1e1, 0x201, 0x200) + _0xe1bdb0(-0x1d4, "KWCh", -0x1bd, -0x1e2, -0x1f4) + "ok");
				function _0x4d4727(_0x57b80e, _0x4dc9af, _0x560e9c, _0x739e29, _0x5ec9cd) {
					return _0x29a538(_0x57b80e - 0x13e, _0x4dc9af - 0xbc, _0x560e9c, _0x5ec9cd - -0xf, _0x5ec9cd - 0x78);
				}
				function _0x3a4be1(_0x10351d, _0x3c7c93, _0x561699, _0xe26176, _0x14d5cb) {
					return _0x27cf41(_0x10351d - 0x2f, _0x3c7c93 - 0x68, _0x10351d, _0x561699 - -0x17d, _0x14d5cb - 0x29);
				}
				function _0xe1bdb0(_0x26f3be, _0x677af6, _0x318f1f, _0x2e85ae, _0x1a17b6) {
					return _0xc3c58b(_0x677af6, _0x677af6 - 0x50, _0x318f1f - 0x66, _0x2e85ae - 0xff, _0x1a17b6 - 0x1ce);
				}
				function _0x36629(_0x2207a5, _0x57309a, _0x25586e, _0x4992c5, _0xd24f65) {
					return _0xc3c58b(_0x25586e, _0x57309a - 0xfd, _0x25586e - 0x6e, _0xd24f65 - 0x707, _0xd24f65 - 0xa);
				}
				return _0x5d0a27[_0xfb861a(0xdc, "*TyK", 0xe4, 0xe6, 0xe7)]();
			})
			[_0x26e0ac(-0x126, "a^J8", -0x119, -0x13e, -0x14b)]((_0x127d4f) => {
				const _0x17d234 = _0x127d4f[_0x28ae55(0x4d7, 0x4b5, 0x49b, 0x4db, "yMw%") + _0x4bb2a1(-0x150, -0x125, "hGEO", -0x135, -0x14a) + "e"]()[_0xc87840(-0x10b, "If9v", -0xea, -0xe9, -0x132) + _0x4bb2a1(-0xf9, -0x114, "CA#Y", -0x105, -0xec)](_0x4bb2a1(-0x149, -0x150, "Jz8e", -0x133, -0x14b) + _0x4bb2a1(-0x11c, -0x13b, "Wh3v", -0x11f, -0x120));
				function _0x485365(_0x29921c, _0x2722cc, _0x522f59, _0x55bf3e, _0x3802c8) {
					return _0xc3c58b(_0x3802c8, _0x2722cc - 0xa8, _0x522f59 - 0x1a4, _0x55bf3e - 0x32b, _0x3802c8 - 0x162);
				}
				const _0x14be04 = _0x127d4f[_0x485365(0x4a, 0x70, 0x5e, 0x66, "0I!m") + _0x28ae55(0x4a7, 0x4b2, 0x4d5, 0x4a3, "KQOR")]("碎念");
				function _0x4bb2a1(_0x3e2d48, _0x19b57f, _0xb45f04, _0x161438, _0x23eb5b) {
					return _0x29a538(_0x3e2d48 - 0x1bb, _0x19b57f - 0x40, _0xb45f04, _0x161438 - -0x393, _0x23eb5b - 0x52);
				}
				function _0x487221(_0x417d36, _0x17190f, _0x51782c, _0x4ef7b4, _0x47e148) {
					return _0x27cf41(_0x417d36 - 0x14a, _0x17190f - 0x4, _0x417d36, _0x47e148 - -0x55c, _0x47e148 - 0x136);
				}
				function _0xc87840(_0x23cf3f, _0x3ed538, _0x442ad3, _0x538325, _0x35f6f1) {
					return _0x29a538(_0x23cf3f - 0xc7, _0x3ed538 - 0x91, _0x3ed538, _0x23cf3f - -0x389, _0x35f6f1 - 0x29);
				}
				function _0x28ae55(_0x1150e8, _0x1c4cdd, _0x83a2a8, _0x286127, _0x326695) {
					return _0x27cf41(_0x1150e8 - 0x6e, _0x1c4cdd - 0x13c, _0x326695, _0x1c4cdd - 0x149, _0x326695 - 0x1e2);
				}
				if (_0x17d234 || _0x14be04) {
				} else console[_0xc87840(-0x117, "fkw@", -0x11e, -0x139, -0x12f)](_0x487221("zBtd", -0x20e, -0x1f9, -0x242, -0x21a) + _0xc87840(-0x13a, "KQOR", -0x15e, -0x15c, -0x12c) + _0x28ae55(0x49d, 0x4a0, 0x4bf, 0x4b3, "hGEO") + _0x485365(0x29, 0x16, 0x38, 0x3d, "0I!m")), (window[_0x487221("SFo^", -0x1d3, -0x1ff, -0x1f1, -0x1f9) + _0x487221("CA#Y", -0x21c, -0x20c, -0x1f3, -0x1fc)][_0x485365(0x4a, 0x6b, 0x54, 0x55, "ne%D")] = _0x28ae55(0x493, 0x4a3, 0x48a, 0x4b5, "9dxL") + _0x4bb2a1(-0xfd, -0xfe, "$VeA", -0x10c, -0xfc) + _0x487221("9dxL", -0x1d6, -0x1c1, -0x1f3, -0x1df) + _0x28ae55(0x4a1, 0x48d, 0x472, 0x49c, "G%lX") + _0x487221("GWN3", -0x20a, -0x1dd, -0x207, -0x1eb) + _0x487221("ne%D", -0x203, -0x24b, -0x211, -0x225) + _0xc87840(-0x105, "mBa&", -0x11c, -0xee, -0xff));
			})
			[_0x27cf41(0x389, 0x390, "hGEO", 0x36f, 0x35d)]((_0x53c05b) => {
				function _0x19e4df(_0x9d3bf9, _0x537213, _0x41cafc, _0x424896, _0x4b5cb9) {
					return _0xc3c58b(_0x41cafc, _0x537213 - 0x1d3, _0x41cafc - 0x1e9, _0x4b5cb9 - 0x98, _0x4b5cb9 - 0x161);
				}
				function _0x58e61b(_0x2938ef, _0x46cdd1, _0x461111, _0x569892, _0x328d88) {
					return _0x5837a3(_0x2938ef - 0x1c7, _0x2938ef, _0x461111 - -0x12, _0x569892 - 0x11, _0x328d88 - 0xb6);
				}
				function _0x3f8c46(_0x179567, _0x170c50, _0x305822, _0x39c474, _0x2c9b53) {
					return _0x29a538(_0x179567 - 0x13c, _0x170c50 - 0x100, _0x179567, _0x305822 - -0x259, _0x2c9b53 - 0x67);
				}
				function _0x1d514c(_0x4b0104, _0x30da9b, _0x55434b, _0x3b8151, _0x4c8899) {
					return _0x26e0ac(_0x3b8151 - 0x468, _0x55434b, _0x55434b - 0x30, _0x3b8151 - 0x1a0, _0x4c8899 - 0x74);
				}
				function _0x1f2b26(_0x2117c0, _0x5e2d23, _0x55ce03, _0x5d2192, _0x226c82) {
					return _0x27cf41(_0x2117c0 - 0x62, _0x5e2d23 - 0x14a, _0x226c82, _0x2117c0 - -0x2fc, _0x226c82 - 0x1a2);
				}
				console[_0x3f8c46("KQOR", 0x4b, 0x32, 0x36, 0xf)](_0x3f8c46("5a@y", -0x3, -0x8, 0x1b, 0xc) + _0x1d514c(0x36e, 0x346, "If9v", 0x362, 0x33f) + _0x3f8c46("EVsv", -0x8, -0x9, 0x4, -0x1b) + _0x19e4df(-0x23c, -0x240, "%apP", -0x239, -0x231) + _0x1f2b26(0x76, 0x72, 0x54, 0x82, "eHSV") + _0x1f2b26(0x6c, 0x5c, 0x5d, 0x6a, "KG(F") + _0x58e61b("EVsv", -0x28b, -0x274, -0x287, -0x250) + _0x58e61b("fkw@", -0x249, -0x26d, -0x252, -0x28f) + _0x1f2b26(0x71, 0x6c, 0x72, 0x78, "x!f5"), _0x53c05b), (window[_0x19e4df(-0x218, -0x205, "b92g", -0x201, -0x216) + _0x19e4df(-0x231, -0x223, "Jz8e", -0x252, -0x24b)][_0x1d514c(0x393, 0x378, "%apP", 0x36f, 0x369)] = _0x1d514c(0x36f, 0x327, "zBtd", 0x34c, 0x342) + _0x3f8c46("%apP", 0x2, 0x1, -0xa, 0x13) + _0x1d514c(0x31b, 0x30d, "@kJy", 0x32d, 0x30c) + _0x3f8c46("zBtd", -0x5, 0x1d, 0xe, 0x21) + _0x1d514c(0x35f, 0x351, "06M9", 0x36c, 0x372) + _0x1d514c(0x30e, 0x344, "aQPa", 0x32a, 0x32d) + _0x3f8c46("KWCh", 0x23, -0x1, 0x4, -0x1a));
			});
		}, 0x2710);
	});

	// Remaining drawing on trails canvas will use 'lighten' blend mode
	trailsCtx.globalCompositeOperation = "lighten";

	// Draw stars
	trailsCtx.lineWidth = 3;
	trailsCtx.lineCap = isLowQuality ? "square" : "round";
	mainCtx.strokeStyle = "#fff";
	mainCtx.lineWidth = 1;
	mainCtx.beginPath();
	COLOR_CODES.forEach((color) => {
		const stars = Star.active[color];

		trailsCtx.strokeStyle = color;
		trailsCtx.beginPath();
		stars.forEach((star) => {
			if (star.visible) {
				trailsCtx.lineWidth = star.size;
				trailsCtx.moveTo(star.x, star.y);
				trailsCtx.lineTo(star.prevX, star.prevY);
				mainCtx.moveTo(star.x, star.y);
				mainCtx.lineTo(star.x - star.speedX * 1.6, star.y - star.speedY * 1.6);
			}
		});
		trailsCtx.stroke();
	});
	mainCtx.stroke();

	// Draw sparks
	trailsCtx.lineWidth = Spark.drawWidth;
	trailsCtx.lineCap = "butt";
	COLOR_CODES.forEach((color) => {
		const sparks = Spark.active[color];
		trailsCtx.strokeStyle = color;
		trailsCtx.beginPath();
		sparks.forEach((spark) => {
			trailsCtx.moveTo(spark.x, spark.y);
			trailsCtx.lineTo(spark.prevX, spark.prevY);
		});
		trailsCtx.stroke();
	});

	// Draw portrait pixel-dot rockets & glowing particles
	renderPortraitFireworks(trailsCtx, mainCtx);

	// Render speed bar if visible
	if (speedBarOpacity) {
		const speedBarHeight = 6;
		mainCtx.globalAlpha = speedBarOpacity;
		mainCtx.fillStyle = COLOR.Blue;
		mainCtx.fillRect(0, height - speedBarHeight, width * simSpeed, speedBarHeight);
		mainCtx.globalAlpha = 1;
	}

	trailsCtx.setTransform(1, 0, 0, 1, 0, 0);
	mainCtx.setTransform(1, 0, 0, 1, 0, 0);
}

// Draw colored overlay based on combined brightness of stars (light up the sky!)
// Note: this is applied to the canvas container's background-color, so it's behind the particles
const currentSkyColor = { r: 0, g: 0, b: 0 };
const targetSkyColor = { r: 0, g: 0, b: 0 };
function colorSky(speed) {
	// The maximum r, g, or b value that will be used (255 would represent no maximum)
	const maxSkySaturation = skyLightingSelector() * 15;
	// How many stars are required in total to reach maximum sky brightness
	const maxStarCount = 500;
	let totalStarCount = 0;
	// Initialize sky as black
	targetSkyColor.r = 0;
	targetSkyColor.g = 0;
	targetSkyColor.b = 0;
	// Add each known color to sky, multiplied by particle count of that color. This will put RGB values wildly out of bounds, but we'll scale them back later.
	// Also add up total star count.
	COLOR_CODES.forEach((color) => {
		const tuple = COLOR_TUPLES[color];
		const count = Star.active[color].length;
		totalStarCount += count;
		targetSkyColor.r += tuple.r * count;
		targetSkyColor.g += tuple.g * count;
		targetSkyColor.b += tuple.b * count;
	});

	// Clamp intensity at 1.0, and map to a custom non-linear curve. This allows few stars to perceivably light up the sky, while more stars continue to increase the brightness but at a lesser rate. This is more inline with humans' non-linear brightness perception.
	const intensity = Math.pow(Math.min(1, totalStarCount / maxStarCount), 0.3);
	// Figure out which color component has the highest value, so we can scale them without affecting the ratios.
	// Prevent 0 from being used, so we don't divide by zero in the next step.
	const maxColorComponent = Math.max(1, targetSkyColor.r, targetSkyColor.g, targetSkyColor.b);
	// Scale all color components to a max of `maxSkySaturation`, and apply intensity.
	targetSkyColor.r = (targetSkyColor.r / maxColorComponent) * maxSkySaturation * intensity;
	targetSkyColor.g = (targetSkyColor.g / maxColorComponent) * maxSkySaturation * intensity;
	targetSkyColor.b = (targetSkyColor.b / maxColorComponent) * maxSkySaturation * intensity;

	// Animate changes to color to smooth out transitions.
	const colorChange = 10;
	currentSkyColor.r += ((targetSkyColor.r - currentSkyColor.r) / colorChange) * speed;
	currentSkyColor.g += ((targetSkyColor.g - currentSkyColor.g) / colorChange) * speed;
	currentSkyColor.b += ((targetSkyColor.b - currentSkyColor.b) / colorChange) * speed;

	appNodes.canvasContainer.style.backgroundColor = `rgb(${currentSkyColor.r | 0}, ${currentSkyColor.g | 0}, ${currentSkyColor.b | 0})`;
}

mainStage.addEventListener("ticker", update);

// Helper used to semi-randomly spread particles over an arc
// Values are flexible - `start` and `arcLength` can be negative, and `randomness` is simply a multiplier for random addition.
function createParticleArc(start, arcLength, count, randomness, particleFactory) {
	const angleDelta = arcLength / count;
	// Sometimes there is an extra particle at the end, too close to the start. Subtracting half the angleDelta ensures that is skipped.
	// Would be nice to fix this a better way.
	const end = start + arcLength - angleDelta * 0.5;

	if (end > start) {
		// Optimization: `angle=angle+angleDelta` vs. angle+=angleDelta
		// V8 deoptimises with let compound assignment
		for (let angle = start; angle < end; angle = angle + angleDelta) {
			particleFactory(angle + Math.random() * angleDelta * randomness);
		}
	} else {
		for (let angle = start; angle > end; angle = angle + angleDelta) {
			particleFactory(angle + Math.random() * angleDelta * randomness);
		}
	}
}

//获取字体点阵信息
function getWordDots(word) {
	if (!word || !String(word).trim()) return null;
	const maxFont = window.innerWidth <= 640 ? 64 : 108;
	const minFont = window.innerWidth <= 640 ? 44 : 68;
	const fontSize = Math.floor(Math.random() * (maxFont - minFont) + minFont);
	const density = window.innerWidth <= 640 ? 3 : 4;
	return MyMath.literalLattice(String(word).trim(), density, "'Be Vietnam Pro', Arial, sans-serif", fontSize + "px");
}

/**
 * 用于创建球形粒子爆发的辅助对象。
 *
 * @param  {Number} count               所需的恒星/粒子数量。该值是一个建议，而创建的爆发可能有更多的粒子。目前的算法无法完美地
 *										在球体表面均匀分布特定数量的点。
 * @param  {Function} particleFactory   每生成一颗星/粒子调用一次。传递了两个参数:
 * 										`angle `:恒星/粒子的方向。
 * 										`speed `:粒子速度的倍数，从0.0到1.0。
 * @param  {Number} startAngle=0        对于分段爆发，只能生成部分粒子弧。这
 *										允许设置起始圆弧角度(弧度)。
 * @param  {Number} arcLength=TAU       弧的长度(弧度)。默认为整圆。
 *
 * @return {void}              不返回任何内容；由“particleFactory”使用给定的数据。
 */
function createBurst(count, particleFactory, startAngle = 0, arcLength = PI_2) {
	// Assuming sphere with surface area of `count`, calculate various
	// properties of said sphere (unit is stars).
	// Radius
	const R = 0.5 * Math.sqrt(count / Math.PI);
	// Circumference
	const C = 2 * R * Math.PI;
	// Half Circumference
	const C_HALF = C / 2;

	// Make a series of rings, sizing them as if they were spaced evenly
	// along the curved surface of a sphere.
	for (let i = 0; i <= C_HALF; i++) {
		const ringAngle = (i / C_HALF) * PI_HALF;
		const ringSize = Math.cos(ringAngle);
		const partsPerFullRing = C * ringSize;
		const partsPerArc = partsPerFullRing * (arcLength / PI_2);

		const angleInc = PI_2 / partsPerFullRing;
		const angleOffset = Math.random() * angleInc + startAngle;
		// Each particle needs a bit of randomness to improve appearance.
		const maxRandomAngleOffset = angleInc * 0.33;

		for (let i = 0; i < partsPerArc; i++) {
			const randomAngleOffset = Math.random() * maxRandomAngleOffset;
			let angle = angleInc * i + angleOffset + randomAngleOffset;
			particleFactory(angle, ringSize);
		}
	}
}

/**
 *
 * @param {string} wordText  文字内容
 * @param {Function} particleFactory 每生成一颗星/粒子调用一次。传递参数:
 * 		                             `point `:恒星/粒子的起始位置_相对于canvas。
 *              					 `color `:粒子颜色。
 * @param {number} center_x 	爆炸中心点x
 * @param {number} center_y  	爆炸中心点y
 */
function createWordBurst(wordText, particleFactory, center_x, center_y) {
	//将点阵坐标转换为canvas坐标
	var map = getWordDots(wordText);
	if (!map) return;
	var dcenterX = map.width / 2;
	var dcenterY = map.height / 2;
	var color = randomColor();
	var strobed = Math.random() < 0.5;
	var strobeColor = strobed ? randomColor() : color;

	for (let i = 0; i < map.points.length; i++) {
		const point = map.points[i];
		let x = center_x + (point.x - dcenterX);
		let y = center_y + (point.y - dcenterY);
		particleFactory({ x, y }, color, strobed, strobeColor);
	}
}

// Various star effects.
// These are designed to be attached to a star's `onDeath` event.
//各种星形效果。
//这些被设计用来附加到一个明星的“死亡”事件。

// Crossette breaks star into four same-color pieces which branch in a cross-like shape.
// Crossette将星形分割成四块相同颜色的星形，这些星形分支成十字形。
function crossetteEffect(star) {
	const startAngle = Math.random() * PI_HALF;
	createParticleArc(startAngle, PI_2, 4, 0.5, (angle) => {
		Star.add(star.x, star.y, star.color, angle, Math.random() * 0.6 + 0.75, 600);
	});
}

// Flower is like a mini shell
//花就像一个迷你的烟花
function floralEffect(star) {
	const count = 12 + 6 * quality;
	createBurst(count, (angle, speedMult) => {
		Star.add(star.x, star.y, star.color, angle, speedMult * 2.4, 1000 + Math.random() * 300, star.speedX, star.speedY);
	});
	// Queue burst flash render
	BurstFlash.add(star.x, star.y, 46);
	soundManager.playSound("burstSmall");
}

// Floral burst with willow stars
//柳星绽放
function fallingLeavesEffect(star) {
	createBurst(7, (angle, speedMult) => {
		const newStar = Star.add(star.x, star.y, INVISIBLE, angle, speedMult * 2.4, 2400 + Math.random() * 600, star.speedX, star.speedY);

		newStar.sparkColor = COLOR.Gold;
		newStar.sparkFreq = 144 / quality;
		newStar.sparkSpeed = 0.28;
		newStar.sparkLife = 750;
		newStar.sparkLifeVariation = 3.2;
	});
	// Queue burst flash render
	BurstFlash.add(star.x, star.y, 46);
	soundManager.playSound("burstSmall");
}

// Crackle pops into a small cloud of golden sparks.
//噼里啪啦的一声，迸出一小团金色的火花。
function crackleEffect(star) {
	const count = isHighQuality ? 32 : 16;
	createParticleArc(0, PI_2, count, 1.8, (angle) => {
		Spark.add(
			star.x,
			star.y,
			COLOR.Gold,
			angle,
			// apply near cubic falloff to speed (places more particles towards outside)
			Math.pow(Math.random(), 0.45) * 2.4,
			300 + Math.random() * 200
		);
	});
}

/**
 * 烟花可以用以下选项构建:
 *
 * spreadSize:      爆发的大小。
 * starCount: 要创建的星星数量。这是可选的，如果省略，它将被设置为一个合理的数量。
 * starLife:
 * starLifeVariation:
 * color:
 * glitterColor:
 * glitter: One of: 'light', 'medium', 'heavy', 'streamer', 'willow'
 * pistil:
 * pistilColor:
 * streamers:
 * crossette:
 * floral:
 * crackle:
 */
class Shell {
	constructor(options) {
		Object.assign(this, options);
		this.starLifeVariation = options.starLifeVariation || 0.125;
		this.color = options.color || randomColor();
		this.glitterColor = options.glitterColor || this.color;
		this.disableWord = options.disableWord || false;

		// Set default starCount if needed, will be based on shell size and scale exponentially, like a sphere's surface area.
		if (!this.starCount) {
			const density = options.starDensity || 1;
			const scaledSize = this.spreadSize / 54;
			this.starCount = Math.max(6, scaledSize * scaledSize * density);
		}
	}

	/**
	 * 发射烟花
	 * @param {number} position X位置
	 * @param {number} launchHeight 爆炸所在高度
	 */
	launch(position, launchHeight) {
		const width = stageW;
		const height = stageH;
		//与屏幕两侧保持外壳的距离。
		const hpad = 60;
		//与屏幕顶部的距离，以保持烟花爆裂。
		const vpad = 50;
		//最小爆发高度，以舞台高度的百分比表示
		const minHeightPercent = 0.45;
		//以像素为单位的最小突发高度
		const minHeight = height - height * minHeightPercent;

		const launchX = position * (width - hpad * 2) + hpad;
		const launchY = height;
		const burstY = minHeight - launchHeight * (minHeight - vpad);

		const launchDistance = launchY - burstY;
		// Using a custom power curve to approximate Vi needed to reach launchDistance under gravity and air drag.
		// Magic numbers came from testing.
		//使用自定义功率曲线来逼近在重力和空气阻力下达到发射距离所需的Vi。
		//神奇的数字来自测试。
		const launchVelocity = Math.pow(launchDistance * 0.04, 0.64);

		const comet = (this.comet = Star.add(
			launchX,
			launchY,
			typeof this.color === "string" && this.color !== "random" ? this.color : COLOR.White,
			Math.PI,
			launchVelocity * (this.horsetail ? 1.2 : 1),
			// Hang time is derived linearly from Vi; exact number came from testing
			launchVelocity * (this.horsetail ? 100 : 400)
		));

		// making comet "heavy" limits air drag
		// //让彗星“重”限制空气阻力
		comet.heavy = true;
		// comet spark trail
		comet.spinRadius = MyMath.random(0.32, 0.85);
		comet.sparkFreq = 32 / quality;
		if (isHighQuality) comet.sparkFreq = 8;
		comet.sparkLife = 320;
		comet.sparkLifeVariation = 3;
		if (this.glitter === "willow" || this.fallingLeaves) {
			comet.sparkFreq = 20 / quality;
			comet.sparkSpeed = 0.5;
			comet.sparkLife = 500;
		}
		if (this.color === INVISIBLE) {
			comet.sparkColor = COLOR.Gold;
		}

		// Randomly make comet "burn out" a bit early.
		// This is disabled for horsetail shells, due to their very short airtime.
		if (Math.random() > 0.4 && !this.horsetail) {
			comet.secondColor = INVISIBLE;
			comet.transitionTime = Math.pow(Math.random(), 1.5) * 700 + 500;
		}

		//爆炸回调
		comet.onDeath = (comet) => this.burst(comet.x, comet.y);

		soundManager.playSound("lift");
	}

	/**
	 * 在指定位置爆炸
	 * @param {*} x
	 * @param {*} y
	 */
	burst(x, y) {
		// Set burst speed so overall burst grows to set size. This specific formula was derived from testing, and is affected by simulated air drag.
		const speed = this.spreadSize / 96;

		// Ảnh chỉ xuất hiện khi:
		// - Đã qua 10s (imageBurstEnabled === true)
		// - Không ở trong giai đoạn finale (isFinalePhase === false)
		// - Không có câu chúc đang bay HOẶC đã ấn nút ẩn câu chúc (hasActiveWishes() === false || wishesStopped === true)
		if (imageBurstEnabled && !isFinalePhase && (!hasActiveWishes() || wishesStopped)) {
			// Responsive: giảm tỷ lệ xuất hiện ảnh trên mobile
			const isMobile = window.innerWidth <= 768;
			// Desktop: 30% sẽ có ảnh, Mobile: chỉ 15% sẽ có ảnh (thỉnh thoảng mới có)
			const imageChance = isMobile ? 0.15 : 0.3;
			const willShowImage = Math.random() < imageChance;

			if (willShowImage) {
				// Responsive: giảm kích thước base trên mobile
				const baseSize = isMobile
					? Math.max(80, this.spreadSize * 0.3)  // Mobile: nhỏ hơn
					: Math.max(140, this.spreadSize * 0.4); // Desktop: kích thước gốc
				// Hiển thị ảnh tại vị trí nổ
				addImageBurst(x, y, baseSize);
			}
		}

		let color, onDeath, sparkFreq, sparkSpeed, sparkLife;
		let sparkLifeVariation = 0.25;
		// Some death effects, like crackle, play a sound, but should only be played once.
		//有些死亡效果，像爆裂声，播放声音，但应该只播放一次。
		let playedDeathSound = false;

		if (this.crossette)
			onDeath = (star) => {
				if (!playedDeathSound) {
					soundManager.playSound("crackleSmall");
					playedDeathSound = true;
				}
				crossetteEffect(star);
			};
		if (this.crackle)
			onDeath = (star) => {
				if (!playedDeathSound) {
					soundManager.playSound("crackle");
					playedDeathSound = true;
				}
				crackleEffect(star);
			};
		if (this.floral) onDeath = floralEffect;
		if (this.fallingLeaves) onDeath = fallingLeavesEffect;

		if (this.glitter === "light") {
			sparkFreq = 400;
			sparkSpeed = 0.3;
			sparkLife = 300;
			sparkLifeVariation = 2;
		} else if (this.glitter === "medium") {
			sparkFreq = 200;
			sparkSpeed = 0.44;
			sparkLife = 700;
			sparkLifeVariation = 2;
		} else if (this.glitter === "heavy") {
			sparkFreq = 80;
			sparkSpeed = 0.8;
			sparkLife = 1400;
			sparkLifeVariation = 2;
		} else if (this.glitter === "thick") {
			sparkFreq = 16;
			sparkSpeed = isHighQuality ? 1.65 : 1.5;
			sparkLife = 1400;
			sparkLifeVariation = 3;
		} else if (this.glitter === "streamer") {
			sparkFreq = 32;
			sparkSpeed = 1.05;
			sparkLife = 620;
			sparkLifeVariation = 2;
		} else if (this.glitter === "willow") {
			sparkFreq = 120;
			sparkSpeed = 0.34;
			sparkLife = 1400;
			sparkLifeVariation = 3.8;
		}

		// Apply quality to spark count
		sparkFreq = sparkFreq / quality;

		// Star factory for primary burst, pistils, and streamers.
		//星形工厂，用于生产初级爆破、雌蕊和流光。
		let firstStar = true;
		const starFactory = (angle, speedMult) => {
			// For non-horsetail shells, compute an initial vertical speed to add to star burst.
			// The magic number comes from testing what looks best. The ideal is that all shell
			// bursts appear visually centered for the majority of the star life (excl. willows etc.)
			const standardInitialSpeed = this.spreadSize / 1800;

			const star = Star.add(
				x,
				y,
				color || randomColor(),
				angle,
				speedMult * speed,
				// add minor variation to star life
				this.starLife + Math.random() * this.starLife * this.starLifeVariation,
				this.horsetail ? this.comet && this.comet.speedX : 0,
				this.horsetail ? this.comet && this.comet.speedY : -standardInitialSpeed
			);

			if (this.secondColor) {
				star.transitionTime = this.starLife * (Math.random() * 0.05 + 0.32);
				star.secondColor = this.secondColor;
			}

			if (this.strobe) {
				star.transitionTime = this.starLife * (Math.random() * 0.08 + 0.46);
				star.strobe = true;
				// How many milliseconds between switch of strobe state "tick". Note that the strobe pattern
				// is on:off:off, so this is the "on" duration, while the "off" duration is twice as long.
				//频闪状态切换之间多少毫秒“滴答”。注意，选通模式
				//是开:关:关，所以这是“开”的时长，而“关”的时长是两倍。
				star.strobeFreq = Math.random() * 20 + 40;
				if (this.strobeColor) {
					star.secondColor = this.strobeColor;
				}
			}

			star.onDeath = onDeath;

			if (this.glitter) {
				star.sparkFreq = sparkFreq;
				star.sparkSpeed = sparkSpeed;
				star.sparkLife = sparkLife;
				star.sparkLifeVariation = sparkLifeVariation;
				star.sparkColor = this.glitterColor;
				star.sparkTimer = Math.random() * star.sparkFreq;
			}
		};

		//点阵星星工厂
		const dotStarFactory = (point, color, strobe, strobeColor) => {
			const standardInitialSpeed = this.spreadSize / 1800;

			if (strobe) {
				//随机speed 0.05~0.15
				var speed = Math.random() * 0.1 + 0.05;

				const star = Star.add(
					point.x,
					point.y,
					color,
					Math.random() * 2 * Math.PI,
					speed,
					// add minor variation to star life
					this.starLife + Math.random() * this.starLife * this.starLifeVariation + speed * 1000,
					this.horsetail ? this.comet && this.comet.speedX : 0,
					this.horsetail ? this.comet && this.comet.speedY : -standardInitialSpeed,
					2
				);

				star.transitionTime = this.starLife * (Math.random() * 0.08 + 0.46);
				star.strobe = true;
				star.strobeFreq = Math.random() * 20 + 40;
				star.secondColor = strobeColor;
			} else {
				Spark.add(
					point.x,
					point.y,
					color,
					Math.random() * 2 * Math.PI,
					// apply near cubic falloff to speed (places more particles towards outside)
					Math.pow(Math.random(), 0.15) * 1.4,
					this.starLife + Math.random() * this.starLife * this.starLifeVariation + 1000
				);
			}

			//文字尾影
			Spark.add(point.x + 5, point.y + 10, color, Math.random() * 2 * Math.PI, Math.pow(Math.random(), 0.05) * 0.4, this.starLife + Math.random() * this.starLife * this.starLifeVariation + 2000);
		};

		if (typeof this.color === "string") {
			if (this.color === "random") {
				color = null; // falsey value creates random color in starFactory
			} else {
				color = this.color;
			}

			//环的位置是随机的，旋转是随机的
			if (this.ring) {
				const ringStartAngle = Math.random() * Math.PI;
				const ringSquash = Math.pow(Math.random(), 2) * 0.85 + 0.15;

				createParticleArc(0, PI_2, this.starCount, 0, (angle) => {
					// Create a ring, squashed horizontally
					const initSpeedX = Math.sin(angle) * speed * ringSquash;
					const initSpeedY = Math.cos(angle) * speed;
					// Rotate ring
					const newSpeed = MyMath.pointDist(0, 0, initSpeedX, initSpeedY);
					const newAngle = MyMath.pointAngle(0, 0, initSpeedX, initSpeedY) + ringStartAngle;
					const star = Star.add(
						x,
						y,
						color,
						newAngle,
						// apply near cubic falloff to speed (places more particles towards outside)
						newSpeed, //speed,
						// add minor variation to star life
						this.starLife + Math.random() * this.starLife * this.starLifeVariation
					);

					if (this.glitter) {
						star.sparkFreq = sparkFreq;
						star.sparkSpeed = sparkSpeed;
						star.sparkLife = sparkLife;
						star.sparkLifeVariation = sparkLifeVariation;
						star.sparkColor = this.glitterColor;
						star.sparkTimer = Math.random() * star.sparkFreq;
					}
				});
			}
			// Normal burst
			else {
				createBurst(this.starCount, starFactory);
			}
		} else if (Array.isArray(this.color)) {
			if (Math.random() < 0.5) {
				const start = Math.random() * Math.PI;
				const start2 = start + Math.PI;
				const arc = Math.PI;
				color = this.color[0];
				// Not creating a full arc automatically reduces star count.
				createBurst(this.starCount, starFactory, start, arc);
				color = this.color[1];
				createBurst(this.starCount, starFactory, start2, arc);
			} else {
				color = this.color[0];
				createBurst(this.starCount / 2, starFactory);
				color = this.color[1];
				createBurst(this.starCount / 2, starFactory);
			}
		} else {
			throw new Error("无效的烟花颜色。应为字符串或字符串数组，但得到:" + this.color);
		}

		if (!this.disableWord && store.state.config.wordShell) {
			if (Math.random() < 0.14) {
				const w = randomWord();
				if (w && w.trim()) {
					createWordBurst(w, dotStarFactory, x, y);
				}
			}
		}

		if (this.pistil) {
			const innerShell = new Shell({
				spreadSize: this.spreadSize * 0.5,
				starLife: this.starLife * 0.6,
				starLifeVariation: this.starLifeVariation,
				starDensity: 1.4,
				color: this.pistilColor,
				glitter: "light",
				disableWord: true,
				glitterColor: this.pistilColor === COLOR.Gold ? COLOR.Gold : COLOR.White,
			});
			innerShell.burst(x, y);
		}

		if (this.streamers) {
			const innerShell = new Shell({
				spreadSize: this.spreadSize * 0.9,
				starLife: this.starLife * 0.8,
				starLifeVariation: this.starLifeVariation,
				starCount: Math.floor(Math.max(6, this.spreadSize / 45)),
				color: COLOR.White,
				disableWord: true,
				glitter: "streamer",
			});
			innerShell.burst(x, y);
		}

		// Queue burst flash render
		//队列突发flash渲染
		BurstFlash.add(x, y, this.spreadSize / 4);

		// Play sound, but only for "original" shell, the one that was launched.
		// We don't want multiple sounds from pistil or streamer "sub-shells".
		// This can be detected by the presence of a comet.

		//播放声音，但只针对“原装”shell，即被推出的那个。
		//我们不希望多个声音来自雌蕊或流光“子壳”。
		//这可以通过彗星的出现来检测。

		if (this.comet) {
			// Scale explosion sound based on current shell size and selected (max) shell size.
			// Shooting selected shell size will always sound the same no matter the selected size,
			// but when smaller shells are auto-fired, they will sound smaller. It doesn't sound great
			// when a value too small is given though, so instead of basing it on proportions, we just
			// look at the difference in size and map it to a range known to sound good.
			// This project is copyrighted by NianBroken!

			//根据当前烟花大小和选定的(最大)烟花大小缩放爆炸声音。
			//拍摄选择的外壳尺寸无论选择的尺寸如何，听起来总是一样的，
			//但是小一点的炮弹自动发射的时候，声音会小一点。听起来不太好
			//但是当给定的值太小时，我们不是根据比例，而是
			//看大小差异，映射到一个已知好听的范围。
			// 这个项目的版权归NianBroken所有！
			const maxDiff = 2;
			const sizeDifferenceFromMaxSize = Math.min(maxDiff, shellSizeSelector() - this.shellSize);
			const soundScale = (1 - sizeDifferenceFromMaxSize / maxDiff) * 0.3 + 0.7;
			soundManager.playSound("burst", soundScale);
		}
	}
}

const BurstFlash = {
	active: [],
	_pool: [],

	_new() {
		return {};
	},

	add(x, y, radius) {
		const instance = this._pool.pop() || this._new();

		instance.x = x;
		instance.y = y;
		instance.radius = radius;

		this.active.push(instance);
		return instance;
	},

	returnInstance(instance) {
		this._pool.push(instance);
	},
};

// Helper to generate objects for storing active particles.
// Particles are stored in arrays keyed by color (code, not name) for improved rendering performance.
function createParticleCollection() {
	const collection = {};
	COLOR_CODES_W_INVIS.forEach((color) => {
		collection[color] = [];
	});
	return collection;
}

// Star properties (WIP)
// -----------------------
// transitionTime - how close to end of life that star transition happens

//星花
const Star = {
	// Visual properties
	airDrag: 0.98,
	airDragHeavy: 0.992,

	// Star particles will be keyed by color
	active: createParticleCollection(),
	_pool: [],

	_new() {
		return {};
	},

	add(x, y, color, angle, speed, life, speedOffX, speedOffY, size = 3) {
		const instance = this._pool.pop() || this._new();
		instance.visible = true;
		instance.heavy = false;
		instance.x = x;
		instance.y = y;
		instance.prevX = x;
		instance.prevY = y;
		instance.color = color;
		instance.speedX = Math.sin(angle) * speed + (speedOffX || 0);
		instance.speedY = Math.cos(angle) * speed + (speedOffY || 0);
		instance.life = life;
		instance.fullLife = life;
		instance.size = size;
		instance.spinAngle = Math.random() * PI_2;
		instance.spinSpeed = 0.8;
		instance.spinRadius = 0;
		instance.sparkFreq = 0; // ms between spark emissions
		instance.sparkSpeed = 1;
		instance.sparkTimer = 0;
		instance.sparkColor = color;
		instance.sparkLife = 750;
		instance.sparkLifeVariation = 0.25;
		instance.strobe = false;

		/*
			visible: bool, 是否应该绘制星花.
			heavy: bool, 是否是 "重" 星花, 关系到应用的空气阻力.
			x: float, 星花的当前 x 坐标.
			y: float, 星花的当前 y 坐标.
			prevX: float, 上一帧星花的 x 坐标.
			prevY: float, 上一帧星花的 y 坐标.
			color: string, 星花的颜色.
			speedX: float, 星花当前 x 方向的速度.
			speedY: float, 星花当前 y 方向的速度.
			life: float, 星花的剩余生命值 (ms).
			fullLife: float, 星花的总生命值 (ms).
			spinAngle: float, 星花的旋转角度.
			spinSpeed: float, 星花的旋转速度.
			spinRadius: float, 星花的旋转半径.
			sparkFreq: float, 发射火花的频率 (ms).
			sparkSpeed: float, 火花的速度.
			sparkTimer: float, 火花的计时器 (ms).
			sparkColor: string, 火花的颜色.
			sparkLife: float, 火花的生命值 (ms).
			sparkLifeVariation: float, 火花的生命值的可变范围.
			strobe: bool, 是否应用闪烁效果.
			onDeath: function, 星花死亡时调用的回调函数.
			secondColor: string, 在生命周期中星花颜色渐变时的第二个颜色.
			transitionTime:星花生命周期结束之前发生变化的时间
		*/

		this.active[color].push(instance);
		return instance;
	},

	// Public method for cleaning up and returning an instance back to the pool.
	// This project is copyrighted by NianBroken!
	// 用于清理实例并将实例返回到池中的公共方法。
	// 这个项目的版权归NianBroken所有！
	returnInstance(instance) {
		// Call onDeath handler if available (and pass it current star instance)
		instance.onDeath && instance.onDeath(instance);
		// Clean up
		instance.onDeath = null;
		instance.secondColor = null;
		instance.transitionTime = 0;
		instance.colorChanged = false;
		// Add back to the pool.
		this._pool.push(instance);
	},
};

//火花
const Spark = {
	// Visual properties
	drawWidth: 0, // set in `configDidUpdate()`
	airDrag: 0.9,

	// Star particles will be keyed by color
	active: createParticleCollection(),
	_pool: [],

	_new() {
		return {};
	},

	add(x, y, color, angle, speed, life) {
		const instance = this._pool.pop() || this._new();

		instance.x = x;
		instance.y = y;
		instance.prevX = x;
		instance.prevY = y;
		instance.color = color;
		instance.speedX = Math.sin(angle) * speed;
		instance.speedY = Math.cos(angle) * speed;
		instance.life = life;

		this.active[color].push(instance);
		return instance;
	},

	// Public method for cleaning up and returning an instance back to the pool.
	returnInstance(instance) {
		// Add back to the pool.
		this._pool.push(instance);
	},
};

//音效管理器
const soundManager = {
	baseURL: "./audio/",
	ctx: new (window.AudioContext || window.webkitAudioContext)(),
	sources: {
		lift: {
			volume: 1,
			playbackRateMin: 0.85,
			playbackRateMax: 0.95,
			fileNames: ["lift1.mp3", "lift2.mp3", "lift3.mp3"],
		},
		burst: {
			volume: 1,
			playbackRateMin: 0.8,
			playbackRateMax: 0.9,
			fileNames: ["burst1.mp3", "burst2.mp3"],
		},
		burstSmall: {
			volume: 0.25,
			playbackRateMin: 0.8,
			playbackRateMax: 1,
			fileNames: ["burst-sm-1.mp3", "burst-sm-2.mp3"],
		},
		crackle: {
			volume: 0.2,
			playbackRateMin: 1,
			playbackRateMax: 1,
			fileNames: ["crackle1.mp3"],
		},
		crackleSmall: {
			volume: 0.3,
			playbackRateMin: 1,
			playbackRateMax: 1,
			fileNames: ["crackle-sm-1.mp3"],
		},
	},

	preload() {
		const allFilePromises = [];

		function checkStatus(response) {
			if (response.status >= 200 && response.status < 300) {
				return response;
			}
			const customError = new Error(response.statusText);
			customError.response = response;
			throw customError;
		}

		const types = Object.keys(this.sources);
		types.forEach((type) => {
			const source = this.sources[type];
			const { fileNames } = source;
			const filePromises = [];
			fileNames.forEach((fileName) => {
				const fileURL = this.baseURL + fileName;
				// Promise will resolve with decoded audio buffer.
				const promise = fetch(fileURL)
					.then(checkStatus)
					.then((response) => response.arrayBuffer())
					.then(
						(data) =>
							new Promise((resolve) => {
								this.ctx.decodeAudioData(data, resolve);
							})
					);

				filePromises.push(promise);
				allFilePromises.push(promise);
			});

			Promise.all(filePromises).then((buffers) => {
				source.buffers = buffers;
			});
		});

		return Promise.all(allFilePromises);
	},

	pauseAll() {
		this.ctx.suspend();
	},

	resumeAll() {
		// Play a sound with no volume for iOS. This 'unlocks' the audio context when the user first enables sound.
		this.playSound("lift", 0);
		// Chrome mobile requires interaction before starting audio context.
		// The sound toggle button is triggered on 'touchstart', which doesn't seem to count as a full
		// interaction to Chrome. I guess it needs a click? At any rate if the first thing the user does
		// is enable audio, it doesn't work. Using a setTimeout allows the first interaction to be registered.
		// Perhaps a better solution is to track whether the user has interacted, and if not but they try enabling
		// sound, show a tooltip that they should tap again to enable sound.
		setTimeout(() => {
			this.ctx.resume();
		}, 250);
	},

	// Private property used to throttle small burst sounds.
	_lastSmallBurstTime: 0,

	/**
	 * Play a sound of `type`. Will randomly pick a file associated with type, and play it at the specified volume
	 * and play speed, with a bit of random variance in play speed. This is all based on `sources` config.
	 *
	 * @param  {string} type - The type of sound to play.
	 * @param  {?number} scale=1 - Value between 0 and 1 (values outside range will be clamped). Scales less than one
	 *                             descrease volume and increase playback speed. This is because large explosions are
	 *                             louder, deeper, and reverberate longer than small explosions.
	 *                             Note that a scale of 0 will mute the sound.
	 */
	playSound(type, scale = 1) {
		// Ensure `scale` is within valid range.
		scale = MyMath.clamp(scale, 0, 1);

		// Disallow starting new sounds if sound is disabled, app is running in slow motion, or paused.
		// Slow motion check has some wiggle room in case user doesn't finish dragging the speed bar
		// *all* the way back.
		if (!canPlaySoundSelector() || simSpeed < 0.95) {
			return;
		}

		// Throttle small bursts, since floral/falling leaves shells have a lot of them.
		if (type === "burstSmall") {
			const now = Date.now();
			if (now - this._lastSmallBurstTime < 20) {
				return;
			}
			this._lastSmallBurstTime = now;
		}

		const source = this.sources[type];

		if (!source) {
			throw new Error(`Sound of type "${type}" doesn't exist.`);
		}

		const initialVolume = source.volume;
		const initialPlaybackRate = MyMath.random(source.playbackRateMin, source.playbackRateMax);

		// Volume descreases with scale.
		const scaledVolume = initialVolume * scale;
		// Playback rate increases with scale. For this, we map the scale of 0-1 to a scale of 2-1.
		// So at a scale of 1, sound plays normally, but as scale approaches 0 speed approaches double.
		const scaledPlaybackRate = initialPlaybackRate * (2 - scale);

		const gainNode = this.ctx.createGain();
		gainNode.gain.value = scaledVolume;

		const buffer = MyMath.randomChoice(source.buffers);
		const bufferSource = this.ctx.createBufferSource();
		bufferSource.playbackRate.value = scaledPlaybackRate;
		bufferSource.buffer = buffer;
		bufferSource.connect(gainNode);
		gainNode.connect(this.ctx.destination);
		bufferSource.start(0);
	},
};

// imageTemplateManager.preload().then(() => {
//     if(imageTemplateManager.sources.length>0){
//         var img = imageTemplateManager.sources[0];
//     }
// });

// Kick things off (await Firebase data BEFORE preloading images & launching wishes!)
if (IS_HEADER) {
	init();
} else {
	setTimeout(async () => {
		try {
			await loadFireworkDataFromFirebase();
			await Promise.all([soundManager.preload(), preloadImages()]);
		} catch (reason) {
			console.warn("[Firework] Một số tài nguyên không thể tải trước:", reason);
		}
		init();
		showFwToast("✨ Chạm vào bầu trời để bắn pháo hoa • Kéo lời chúc để xoay 3D!", 3800);
	}, 0);
}

// Resume WebAudio & optionally start configured firework music on first user interaction
function unlockFireworkAudio(evt) {
	if (soundManager.ctx && soundManager.ctx.state === "suspended") {
		soundManager.ctx.resume();
	}
	// Auto-start firework background music once unless user directly clicked the music toggle button
	const clickedMusicBtn = evt && evt.target && evt.target.closest && evt.target.closest(".fw-music-btn");
	if (fwMusicPlayer && !fwMusicAutoStarted && !clickedMusicBtn) {
		fwMusicAutoStarted = true;
		fwMusicPlayer.play().catch(() => {});
	}
}
document.addEventListener("pointerdown", unlockFireworkAudio, { once: true });

// Keep fullscreen HUD button icon synced
fscreen.addEventListener("fullscreenchange", () => {
	if (appNodes.fullscreenHudBtn) {
		appNodes.fullscreenHudBtn.innerHTML = isFullscreen()
			? '<i class="fas fa-compress"></i>'
			: '<i class="fas fa-expand"></i>';
	}
});
