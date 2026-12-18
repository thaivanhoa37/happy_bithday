/* ============================================================================
   Firework Extras — nạp SAU script.js (dùng chung biến toàn cục của script.js)
   ----------------------------------------------------------------------------
   10) Pháo hoa chữ tự gõ: người xem nhập tên/lời rồi bắn lên trời.
   11) Pháo hoa nhiều chân dung: bắn nối tiếp cả nhóm ảnh.
   12) Đếm ngược giao thừa có giọng đọc 10-9-8… + tiếng bíp, rồi bắn salvo lớn.
   ============================================================================ */
(function () {
	"use strict";

	const $ = (sel) => document.querySelector(sel);

	// ---------------------------------------------------------------- 12) ÂM THANH ĐẾM NGƯỢC
	const VI_NUMBERS = { 1: "Một", 2: "Hai", 3: "Ba", 4: "Bốn", 5: "Năm", 6: "Sáu", 7: "Bảy", 8: "Tám", 9: "Chín", 10: "Mười" };

	function soundOn() {
		return !store.state || store.state.soundEnabled !== false;
	}

	function speak(text) {
		if (!soundOn() || !("speechSynthesis" in window)) return;
		try {
			const u = new SpeechSynthesisUtterance(text);
			u.lang = "vi-VN";
			u.rate = 1.05;
			u.pitch = 1.1;
			window.speechSynthesis.cancel();
			window.speechSynthesis.speak(u);
		} catch (_) {}
	}

	function beep(freq, durMs, gain) {
		const ctx = soundManager.ctx;
		if (!ctx || !soundOn()) return;
		try {
			if (ctx.state === "suspended") ctx.resume();
			const osc = ctx.createOscillator();
			const g = ctx.createGain();
			osc.type = "sine";
			osc.frequency.value = freq;
			g.gain.setValueAtTime(0.0001, ctx.currentTime);
			g.gain.exponentialRampToValueAtTime(gain || 0.18, ctx.currentTime + 0.015);
			g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durMs / 1000);
			osc.connect(g);
			g.connect(ctx.destination);
			osc.start();
			osc.stop(ctx.currentTime + durMs / 1000 + 0.03);
		} catch (_) {}
	}

	function popDisplay() {
		const el = appNodes.fwCountdownDisplay;
		if (!el || !el.animate) return;
		el.animate(
			[
				{ transform: "scale(1.45)", opacity: 0.35 },
				{ transform: "scale(1)", opacity: 1 },
			],
			{ duration: 420, easing: "cubic-bezier(.2,.9,.3,1.2)" }
		);
	}

	// Gọi mỗi khi số giây hiển thị đổi (chỉ 10 → 1)
	function countdownSecondEffect(n) {
		popDisplay();
		beep(n <= 3 ? 1040 : 720, n <= 3 ? 220 : 120, n <= 3 ? 0.24 : 0.16);
		if (VI_NUMBERS[n]) speak(VI_NUMBERS[n]);
	}

	// ---------------------------------------------------------------- 11) NHIỀU CHÂN DUNG
	function launchPortraitSequence(gapMs) {
		const total = portraitFireworks.length;
		if (!total) return;
		const gap = gapMs || 4300;
		const wide = stageW > stageH * 1.1;
		for (let i = 0; i < total; i++) {
			setTimeout(() => {
				launchPortraitFirework(i, wide && total > 1 ? (i % 2 === 0 ? 0.36 : 0.64) : 0.5);
			}, i * gap);
		}
		showFwToast(`📸 Pháo hoa ${total} chân dung nối tiếp!`, 3000);
	}

	// Ghi đè để cho phép chỉ định vị trí ngang (xFrac 0..1)
	launchPortraitFirework = function (forcedIdx, xFrac) {
		if (!portraitFireworks.length) return;
		if (soundManager.ctx && soundManager.ctx.state === "suspended") soundManager.ctx.resume();
		if (store.state.paused) togglePause(false);

		const idx =
			typeof forcedIdx === "number"
				? forcedIdx % portraitFireworks.length
				: portraitFireworkIndex++ % portraitFireworks.length;
		const item = portraitFireworks[idx];
		if (!item || !item.d) return;

		const hasX = typeof xFrac === "number";
		const startX = stageW * (hasX ? xFrac : 0.38 + Math.random() * 0.24);
		const startY = stageH + 8;
		const targetX = stageW * (hasX ? xFrac : 0.42 + Math.random() * 0.16);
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
			item,
		});
	};

	// ---------------------------------------------------------------- SALVO
	// Loạt lớn: giữ nguyên hiệu ứng cũ + bắn nối tiếp cả nhóm chân dung
	launchGrandFinale = function () {
		if (soundManager.ctx && soundManager.ctx.state === "suspended") soundManager.ctx.resume();
		if (store.state.paused) togglePause(false);
		seqPyramid();
		setTimeout(() => seqSmallBarrage(), 850);
		setTimeout(() => launchWordFirework(), 1450);
		if (portraitFireworks.length > 0) setTimeout(() => launchPortraitSequence(), 2250);
		showFwToast("🎆 ĐẠI TIỆC PHÁO HOA BÙNG NỔ!", 3200);
	};

	// Salvo giao thừa: ~9 giây, nhiều đợt liên tiếp
	function launchCountdownSalvo() {
		if (soundManager.ctx && soundManager.ctx.state === "suspended") soundManager.ctx.resume();
		if (store.state.paused) togglePause(false);
		const finaleText = (typeof customFireworkTitle === "string" && customFireworkTitle) || "Chúc mừng năm mới!";
		speak(finaleText);
		showFwToast("🎆 " + finaleText, 4200);

		const waves = [
			[0, () => seqPyramid()],
			[700, () => seqSmallBarrage()],
			[1500, () => seqTriple()],
			[2200, () => launchWordFirework()],
			[3200, () => seqMixedGroup()],
			[4200, () => seqSmallBarrage()],
			[5200, () => seqPyramid()],
			[6200, () => launchWordFirework()],
			[7000, () => seqTriple()],
			[8000, () => seqSmallBarrage()],
		];
		waves.forEach(([t, fn]) => setTimeout(() => isRunning() && fn(), t));
		if (portraitFireworks.length > 0) setTimeout(() => launchPortraitSequence(), 3000);
	}

	// ---------------------------------------------------------------- ĐẾM NGƯỢC
	stopCountdown = function (triggerFinale) {
		if (countdownTimerId) {
			clearInterval(countdownTimerId);
			countdownTimerId = null;
		}
		appNodes.fwCountdownOverlay?.classList.add("remove");
		if (triggerFinale) launchCountdownSalvo();
	};

	startCountdownDemo = function (seconds) {
		stopCountdown(false);
		if (!appNodes.fwCountdownOverlay) return;
		let remaining = Math.max(3, Math.min(60, seconds || 10));

		appNodes.fwCountdownKicker.textContent = "✨ ĐẾM NGƯỢC KHOẢNH KHẮC BÙNG NỔ ✨";
		appNodes.fwCountdownSub.textContent = "Bật âm thanh để nghe đếm ngược 10-9-8… 🔊";
		appNodes.fwCountdownDisplay.textContent = String(remaining);
		appNodes.fwCountdownOverlay.classList.remove("remove");
		if (remaining <= 10) countdownSecondEffect(remaining);

		countdownTimerId = setInterval(() => {
			remaining--;
			if (remaining <= 0) {
				stopCountdown(true);
				return;
			}
			appNodes.fwCountdownDisplay.textContent = String(remaining);
			if (remaining <= 10) countdownSecondEffect(remaining);
		}, 1000);
	};

	startCountdownToTarget = function (targetIso) {
		const targetMs = new Date(targetIso).getTime();
		if (!targetMs || isNaN(targetMs) || targetMs <= Date.now()) {
			if (fireworkExtraConfig.openingSalvo) setTimeout(launchGrandFinale, 900);
			return;
		}
		stopCountdown(false);
		appNodes.fwCountdownKicker.textContent = customFireworkTitle
			? `✨ ${customFireworkTitle.toUpperCase()} ✨`
			: "✨ ĐẾM NGƯỢC ĐẾN THỜI KHẮC ĐẶC BIỆT ✨";
		appNodes.fwCountdownSub.textContent = "Pháo hoa sẽ tự bùng nổ khi đồng hồ về 00:00:00 — 10 giây cuối có giọng đếm ngược 🔊";
		appNodes.fwCountdownOverlay?.classList.remove("remove");

		let lastSec = -1;
		function tick() {
			const diff = Math.max(0, targetMs - Date.now());
			if (diff <= 0) {
				stopCountdown(true);
				return;
			}
			if (diff <= 10999) {
				const n = Math.ceil(diff / 1000);
				appNodes.fwCountdownDisplay.textContent = String(n);
				if (n !== lastSec) {
					lastSec = n;
					countdownSecondEffect(n);
				}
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
		countdownTimerId = setInterval(tick, 250);
	};

	// ---------------------------------------------------------------- 10) PHÁO CHỮ TỰ GÕ + UI
	const nameBar = $("#fwNameBar");
	const nameForm = $("#fwNameForm");
	const nameInput = $("#fwNameInput");
	const nameBtn = $(".name-burst-btn");
	const groupBtn = $(".group-portrait-btn");

	function toggleNameBar(open) {
		if (!nameBar) return;
		const willOpen = typeof open === "boolean" ? open : nameBar.classList.contains("remove");
		nameBar.classList.toggle("remove", !willOpen);
		nameBtn?.classList.toggle("active", willOpen);
		if (willOpen) {
			// Không để 2 thanh nhập chồng lên nhau
			$("#fwComposerBar")?.classList.add("remove");
			$(".composer-toggle-btn")?.classList.remove("active");
			setTimeout(() => nameInput?.focus(), 60);
		}
	}

	nameBtn?.addEventListener("click", () => toggleNameBar());
	$("#fwNameClose")?.addEventListener("click", () => toggleNameBar(false));

	nameForm?.addEventListener("submit", (e) => {
		e.preventDefault();
		const text = (nameInput?.value || "").trim().slice(0, 14);
		if (!text) {
			showFwToast("Hãy gõ tên hoặc một từ ngắn (tối đa 14 ký tự) rồi bắn lên trời nhé! ✨");
			return;
		}
		launchWordFirework(text.toUpperCase());
		setTimeout(() => isRunning() && seqTwoRandom(), 500);
		nameInput.value = "";
	});

	$(".composer-toggle-btn")?.addEventListener("click", () => nameBar?.classList.add("remove"));

	// ---------------------------------------------------------------- 11) NÚT "PHÁO CẢ NHÓM"
	groupBtn?.addEventListener("click", () => launchPortraitSequence());

	// Hiện nút khi đã tải xong dữ liệu và có từ 2 chân dung trở lên
	let tries = 0;
	const reveal = setInterval(() => {
		tries++;
		if (portraitFireworks.length >= 2) {
			groupBtn?.classList.remove("remove");
			clearInterval(reveal);
		} else if (tries > 40) {
			clearInterval(reveal);
		}
	}, 500);

	// Phím tắt: N = pháo tên, G = cả nhóm chân dung
	window.addEventListener("keydown", (e) => {
		if (/^(input|textarea)$/i.test((e.target && e.target.tagName) || "")) return;
		if (e.key === "n" || e.key === "N") {
			e.preventDefault();
			toggleNameBar();
		} else if ((e.key === "g" || e.key === "G") && portraitFireworks.length >= 2) {
			launchPortraitSequence();
		}
	});
})();

/* ============================================================================
   TỐI ƯU HIỆU NĂNG (chống giật lag khi bắn pháo chân dung / pháo nhiều)
   - Giới hạn & vẽ gộp hạt chân dung (không tạo chuỗi màu mỗi khung hình)
   - Giảm tia lửa đuôi tên lửa
   - Bộ tự điều chỉnh: nếu FPS thấp tự giảm chất lượng
   ============================================================================ */
(function () {
	"use strict";

	// Số điểm sáng tối đa mỗi chân dung (máy yếu / điện thoại ít hơn)
	let portraitDotCap = IS_MOBILE ? 650 : IS_HIGH_END_DEVICE ? 1500 : 1000;
	let simultaneousCap = IS_MOBILE ? 1400 : 3000; // tổng hạt chân dung cùng lúc
	let haloEnabled = !IS_MOBILE;

	function sampleCapped(points, cap) {
		if (points.length <= cap) return points;
		const out = [];
		const step = points.length / cap;
		for (let i = 0; i < cap; i++) out.push(points[Math.floor(i * step)]);
		return out;
	}

	// ---- Nổ chân dung nhẹ hơn: giảm số hạt + tính sẵn màu 1 lần -------------
	explodePortraitAt = function (cx, cy, item) {
		const all = decodePortraitDots(item);
		if (!all || all.length === 0) return;
		const points = sampleCapped(all, portraitDotCap);
		const density = all.length / points.length; // bù bán kính khi bớt hạt

		if (portraitParticles.length > simultaneousCap) {
			portraitParticles.splice(0, portraitParticles.length - Math.floor(simultaneousCap / 2));
		}

		BurstFlash.add(cx, cy, 340);
		soundManager.playSound("burst", 1.25);
		setTimeout(() => soundManager.playSound("crackle", 0.6), 180);

		const size = Math.max(210, Math.min(stageW * 0.66, stageH * 0.54, 430));
		const dotRadius = Math.max(1.35, Math.min(2.35, size / 170)) * Math.min(1.45, Math.sqrt(density));

		for (let i = 0; i < points.length; i++) {
			const pt = points[i];
			const a = Math.random() * PI_2;
			const jr = Math.random() * 6;
			const sx = cx + Math.cos(a) * jr;
			const sy = cy + Math.sin(a) * jr;
			portraitParticles.push({
				x: sx,
				y: sy,
				prevX: cx,
				prevY: cy,
				startX: sx,
				startY: sy,
				targetX: cx + pt.nx * size,
				targetY: cy + pt.ny * size,
				rgb: pt.rgb,
				color: `rgb(${pt.rgb})`, // dựng 1 lần, dùng lại với globalAlpha
				radius: dotRadius * (0.86 + Math.random() * 0.34),
				age: 0,
				expandDur: 720 + Math.random() * 260,
				holdDur: 3100 + Math.random() * 650,
				dissolveDur: 1550 + Math.random() * 650,
				vx: (Math.random() - 0.5) * 0.55,
				vy: 0.12 + Math.random() * 0.35,
				twinklePhase: Math.random() * PI_2,
				twinkleSpeed: 0.007 + Math.random() * 0.008,
				alpha: 1,
			});
		}

		for (let k = 0; k < 20; k++) {
			const a = (k / 20) * PI_2 + Math.random() * 0.15;
			Spark.add(cx, cy, COLOR.Gold, a, 2.2 + Math.random() * 2.4, 900 + Math.random() * 500);
		}
		showFwToast(`✨ Pháo hoa chân dung: ${item.name || "Kỷ niệm đặc biệt"}`, 3000);
	};

	// ---- Vẽ gộp: fillRect nhỏ + globalAlpha, bỏ chuỗi rgba mỗi hạt -------------
	renderPortraitFireworks = function (trailsCtx, mainCtx) {
		if (portraitRockets.length > 0) {
			trailsCtx.lineCap = "round";
			trailsCtx.strokeStyle = "#ffe596";
			trailsCtx.lineWidth = 3.2;
			mainCtx.fillStyle = "#ffffff";
			for (let i = 0; i < portraitRockets.length; i++) {
				const rk = portraitRockets[i];
				trailsCtx.beginPath();
				trailsCtx.moveTo(rk.prevX, rk.prevY);
				trailsCtx.lineTo(rk.x, rk.y);
				trailsCtx.stroke();
				mainCtx.beginPath();
				mainCtx.arc(rk.x, rk.y, 2.8, 0, PI_2);
				mainCtx.fill();
			}
		}

		const n = portraitParticles.length;
		if (n === 0) return;
		const heavy = n > 1800;
		const prevMainAlpha = mainCtx.globalAlpha;
		const prevTrailAlpha = trailsCtx.globalAlpha;

		for (let i = 0; i < n; i++) {
			const p = portraitParticles[i];
			if (p.alpha <= 0.03) continue;
			const col = p.color || (p.color = `rgb(${p.rgb})`);
			const r = p.radius;

			if (p.age < p.expandDur) {
				trailsCtx.globalAlpha = p.alpha * 0.72;
				trailsCtx.strokeStyle = col;
				trailsCtx.lineWidth = r * 1.15;
				trailsCtx.beginPath();
				trailsCtx.moveTo(p.prevX, p.prevY);
				trailsCtx.lineTo(p.x, p.y);
				trailsCtx.stroke();
			} else if (haloEnabled && !heavy) {
				// Quầng sáng mềm — hình vuông nhỏ rẻ hơn nhiều so với arc
				trailsCtx.globalAlpha = p.alpha * 0.24;
				trailsCtx.fillStyle = col;
				const h = r * 1.45;
				trailsCtx.fillRect(p.x - h, p.y - h, h * 2, h * 2);
			}

			mainCtx.globalAlpha = p.alpha;
			mainCtx.fillStyle = col;
			const d = r * 1.8;
			mainCtx.fillRect(p.x - r * 0.9, p.y - r * 0.9, d, d);
		}
		mainCtx.globalAlpha = prevMainAlpha;
		trailsCtx.globalAlpha = prevTrailAlpha;
	};

	// ---- Bộ tự điều chỉnh theo FPS ------------------------------------------
	let frames = 0;
	let windowStart = performance.now();
	let lowStreak = 0;
	let degraded = 0;

	function perfTick(now) {
		frames++;
		if (now - windowStart >= 1500) {
			const fps = (frames * 1000) / (now - windowStart);
			frames = 0;
			windowStart = now;
			if (!document.hidden && fps < 38) {
				lowStreak++;
			} else {
				lowStreak = 0;
			}
			if (lowStreak >= 2 && degraded < 3) {
				lowStreak = 0;
				degraded++;
				portraitDotCap = Math.max(350, Math.floor(portraitDotCap * 0.65));
				simultaneousCap = Math.max(700, Math.floor(simultaneousCap * 0.65));
				haloEnabled = false;
				if (degraded === 2 && typeof updateConfig === "function" && +store.state.config.quality > QUALITY_LOW) {
					updateConfig({ quality: String(QUALITY_LOW) });
				}
				if (degraded >= 2) document.documentElement.classList.add("fw-perf-lite");
			}
		}
		requestAnimationFrame(perfTick);
	}
	requestAnimationFrame(perfTick);

	// ---- Mobile Auto-Rotate & True Fullscreen Controller --------------------
	function triggerFwReflow() {
		window.scrollTo(0, 1);
		if (typeof handleResize === "function") handleResize();
		window.dispatchEvent(new Event("resize"));
		setTimeout(() => {
			if (typeof handleResize === "function") handleResize();
			window.dispatchEvent(new Event("resize"));
		}, 180);
		setTimeout(() => {
			if (typeof handleResize === "function") handleResize();
			window.dispatchEvent(new Event("resize"));
		}, 480);
	}

	async function enterFwFullscreenLandscape(lockLandscape = true) {
		const elem = document.documentElement;
		let entered = !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
		if (!entered) {
			const req = elem.requestFullscreen || elem.webkitRequestFullscreen || elem.msRequestFullscreen;
			if (req) {
				try {
					await req.call(elem, { navigationUI: "hide" });
					entered = true;
				} catch (_) {
					try {
						await req.call(elem);
						entered = true;
					} catch (__) {}
				}
			}
		}
		if (lockLandscape && screen.orientation && typeof screen.orientation.lock === "function") {
			try {
				await screen.orientation.lock("landscape");
			} catch (_) {}
		}
		triggerFwReflow();
		return entered;
	}

	const fwRotateOverlay = document.getElementById("fwRotateOverlay");
	const fwAutoRotateFsBtn = document.getElementById("fwAutoRotateFsBtn");
	const fwDismissRotateBtn = document.getElementById("fwDismissRotateBtn");

	fwAutoRotateFsBtn?.addEventListener("click", async () => {
		fwRotateOverlay?.classList.add("dismissed");
		const ok = await enterFwFullscreenLandscape(true);
		if (!ok && typeof showFwToast === "function") {
			showFwToast(
				"Nếu dùng iPhone Safari, hãy xoay ngang máy hoặc chọn Chia sẻ → Thêm vào MH chính để ẩn thanh địa chỉ nhé!",
				4200
			);
		}
	});

	fwDismissRotateBtn?.addEventListener("click", () => {
		fwRotateOverlay?.classList.add("dismissed");
		triggerFwReflow();
	});

	window.addEventListener("orientationchange", triggerFwReflow);
	window.visualViewport?.addEventListener("resize", () => {
		if (typeof handleResize === "function") handleResize();
	});
})();
