// ============================================================
// Unified Background Music Player (YouTube IFrame API + HTML5 Audio)
// Shared across Creator Studio, Birthday Page & Fireworks Page
// ============================================================

(function () {
    "use strict";

    // ===== YOUTUBE URL PARSING =====
    function parseTimeParam(val) {
        if (!val) return 0;
        const s = String(val).trim().toLowerCase();
        if (/^\d+$/.test(s)) return parseInt(s, 10);
        let total = 0;
        const h = s.match(/(\d+)h/);
        const m = s.match(/(\d+)m/);
        const sec = s.match(/(\d+)s/);
        if (h) total += parseInt(h[1], 10) * 3600;
        if (m) total += parseInt(m[1], 10) * 60;
        if (sec) total += parseInt(sec[1], 10);
        return total;
    }

    function parseYouTubeUrl(url) {
        if (!url || typeof url !== "string") return null;
        const trimmed = url.trim();
        if (!trimmed) return null;

        // Match standard, mobile, music, shorts, embed, live, and youtu.be URLs
        const patterns = [
            /(?:youtube\.com|music\.youtube\.com)\/watch\?(?:[^#]*&)?v=([a-zA-Z0-9_-]{11})/i,
            /youtu\.be\/([a-zA-Z0-9_-]{11})/i,
            /youtube\.com\/(?:embed|shorts|live|v)\/([a-zA-Z0-9_-]{11})/i
        ];

        let videoId = null;
        for (const re of patterns) {
            const match = trimmed.match(re);
            if (match && match[1]) {
                videoId = match[1];
                break;
            }
        }
        if (!videoId) return null;

        let startSeconds = 0;
        try {
            const parsed = new URL(trimmed.startsWith("http") ? trimmed : "https://" + trimmed);
            const t = parsed.searchParams.get("t") || parsed.searchParams.get("start");
            if (t) startSeconds = parseTimeParam(t);
        } catch (_) {
            const tMatch = trimmed.match(/[?&#](?:t|start)=([0-9hms]+)/i);
            if (tMatch) startSeconds = parseTimeParam(tMatch[1]);
        }

        return {
            videoId,
            startSeconds: Math.max(0, startSeconds),
            thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
            watchUrl: `https://www.youtube.com/watch?v=${videoId}`
        };
    }

    function formatSeconds(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${m}:${String(r).padStart(2, "0")}`;
    }

    // ===== LAZY YOUTUBE IFRAME API LOADER =====
    let ytApiPromise = null;

    function loadYouTubeApi() {
        if (window.YT && window.YT.Player) {
            return Promise.resolve(window.YT);
        }
        if (ytApiPromise) return ytApiPromise;

        ytApiPromise = new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error("YouTube IFrame API load timeout"));
            }, 12000);

            const prevReady = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = function () {
                clearTimeout(timeout);
                if (typeof prevReady === "function") {
                    try {
                        prevReady();
                    } catch (_) {}
                }
                resolve(window.YT);
            };

            if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
                const tag = document.createElement("script");
                tag.src = "https://www.youtube.com/iframe_api";
                tag.async = true;
                tag.onerror = () => {
                    clearTimeout(timeout);
                    ytApiPromise = null;
                    reject(new Error("Failed to load YouTube IFrame API"));
                };
                document.head.appendChild(tag);
            }
        });

        return ytApiPromise;
    }

    // ===== UNIFIED PLAYER CLASS =====
    let playerIdSeq = 0;

    class CelebrationAudioPlayer {
        constructor(options = {}) {
            this.audioEl = options.audioElement || document.createElement("audio");
            this.audioEl.loop = options.loop !== false;
            this.audioEl.preload = "auto";
            this.volume = typeof options.volume === "number" ? options.volume : 55;
            this.loop = options.loop !== false;

            this.onStateChange = options.onStateChange || function () {};
            this.onError = options.onError || function () {};

            this.mode = "none"; // 'none' | 'audio' | 'youtube'
            this.currentUrl = "";
            this.ytInfo = null;
            this.ytPlayer = null;
            this.ytReady = false;
            this.ytPendingPlay = false;
            this.ytHost = null;
            this.playing = false;
            this.audioEl.volume = this.volume / 100;

            this._bindAudioEvents();
        }

        _bindAudioEvents() {
            this.audioEl.addEventListener("play", () => {
                if (this.mode !== "audio") return;
                this.playing = true;
                this.onStateChange({ playing: true, mode: "audio" });
            });
            this.audioEl.addEventListener("pause", () => {
                if (this.mode !== "audio") return;
                this.playing = false;
                this.onStateChange({ playing: false, mode: "audio" });
            });
            this.audioEl.addEventListener("ended", () => {
                if (this.mode !== "audio") return;
                this.playing = false;
                this.onStateChange({ playing: false, mode: "audio" });
            });
            this.audioEl.addEventListener("error", () => {
                if (this.mode !== "audio" || !this.currentUrl) return;
                this.playing = false;
                this.onError({
                    mode: "audio",
                    code: "AUDIO_ERROR",
                    message: "Không thể phát đường dẫn âm thanh này."
                });
            });
        }

        _ensureYtHost() {
            if (this.ytHost && document.body.contains(this.ytHost)) return this.ytHost;
            const host = document.createElement("div");
            host.className = "yt-bg-audio-host";
            host.style.cssText =
                "position:fixed;bottom:0;left:0;width:2px;height:2px;opacity:0.001;pointer-events:none;overflow:hidden;z-index:-1;";
            document.body.appendChild(host);
            this.ytHost = host;
            return host;
        }

        _destroyYtPlayer() {
            this.ytReady = false;
            this.ytPendingPlay = false;
            if (this.ytPlayer) {
                try {
                    this.ytPlayer.destroy();
                } catch (_) {}
                this.ytPlayer = null;
            }
            if (this.ytHost) {
                this.ytHost.innerHTML = "";
            }
        }

        setSource(url, extra = {}) {
            const cleanUrl = String(url || "").trim();
            const overrideStart =
                typeof extra.startSeconds === "number" && extra.startSeconds > 0
                    ? Math.floor(extra.startSeconds)
                    : null;

            this.pause();

            if (!cleanUrl) {
                this._destroyYtPlayer();
                this.audioEl.removeAttribute("src");
                this.mode = "none";
                this.currentUrl = "";
                this.ytInfo = null;
                this.playing = false;
                this.onStateChange({ playing: false, mode: "none" });
                return { mode: "none" };
            }

            const yt = parseYouTubeUrl(cleanUrl);
            if (yt) {
                if (overrideStart !== null) yt.startSeconds = overrideStart;
                this.audioEl.pause();
                this.mode = "youtube";
                this.currentUrl = cleanUrl;
                this.ytInfo = yt;
                this._initYouTubePlayer(yt);
                return { mode: "youtube", yt };
            }

            // Direct MP3 / audio file
            this._destroyYtPlayer();
            this.mode = "audio";
            this.currentUrl = cleanUrl;
            this.ytInfo = null;
            this.audioEl.src = cleanUrl;
            this.audioEl.volume = this.volume / 100;
            this.audioEl.loop = this.loop;
            return { mode: "audio" };
        }

        _initYouTubePlayer(yt) {
            this._destroyYtPlayer();
            const host = this._ensureYtHost();
            const mountId = `yt-audio-player-${++playerIdSeq}`;
            const mount = document.createElement("div");
            mount.id = mountId;
            host.appendChild(mount);

            const expectedUrl = this.currentUrl;

            loadYouTubeApi()
                .then((YT) => {
                    if (this.mode !== "youtube" || this.currentUrl !== expectedUrl) return;

                    const playerVars = {
                        autoplay: 0,
                        controls: 0,
                        disablekb: 1,
                        fs: 0,
                        modestbranding: 1,
                        playsinline: 1,
                        rel: 0,
                        loop: this.loop ? 1 : 0,
                        playlist: yt.videoId
                    };
                    if (yt.startSeconds > 0) {
                        playerVars.start = yt.startSeconds;
                    }
                    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
                        playerVars.origin = window.location.origin;
                    }

                    this.ytPlayer = new YT.Player(mountId, {
                        width: "200",
                        height: "200",
                        videoId: yt.videoId,
                        playerVars,
                        events: {
                            onReady: (e) => {
                                if (this.currentUrl !== expectedUrl) return;
                                this.ytReady = true;
                                try {
                                    e.target.setVolume(this.volume);
                                } catch (_) {}
                                if (this.ytPendingPlay) {
                                    this.ytPendingPlay = false;
                                    try {
                                        if (yt.startSeconds > 0) {
                                            e.target.seekTo(yt.startSeconds, true);
                                        }
                                        e.target.playVideo();
                                    } catch (_) {}
                                }
                            },
                            onStateChange: (e) => {
                                if (this.currentUrl !== expectedUrl) return;
                                const st = e.data;
                                if (st === YT.PlayerState.PLAYING) {
                                    this.playing = true;
                                    this.onStateChange({ playing: true, mode: "youtube" });
                                } else if (st === YT.PlayerState.PAUSED) {
                                    this.playing = false;
                                    this.onStateChange({ playing: false, mode: "youtube" });
                                } else if (st === YT.PlayerState.ENDED) {
                                    if (this.loop) {
                                        try {
                                            e.target.seekTo(yt.startSeconds || 0, true);
                                            e.target.playVideo();
                                        } catch (_) {}
                                    } else {
                                        this.playing = false;
                                        this.onStateChange({ playing: false, mode: "youtube" });
                                    }
                                }
                            },
                            onError: (e) => {
                                if (this.currentUrl !== expectedUrl) return;
                                this.playing = false;
                                this.ytPendingPlay = false;
                                const code = e.data;
                                let message = "Không thể phát nhạc từ link YouTube này.";
                                if (code === 101 || code === 150) {
                                    message =
                                        "Video YouTube này đã tắt quyền phát nhúng. Hãy thử link bản lyrics/cover khác hoặc link MP3!";
                                } else if (code === 100) {
                                    message = "Không tìm thấy video YouTube (đã bị xóa hoặc để riêng tư).";
                                } else if (code === 2) {
                                    message = "Link YouTube không hợp lệ.";
                                }
                                this.onError({ mode: "youtube", code, message });
                            }
                        }
                    });
                })
                .catch((err) => {
                    this.playing = false;
                    this.onError({
                        mode: "youtube",
                        code: "API_LOAD_FAILED",
                        message: "Không thể tải trình phát YouTube. Kiểm tra kết nối mạng!"
                    });
                    console.error("[CelebrationAudioPlayer]", err);
                });
        }

        play() {
            if (this.mode === "youtube") {
                if (this.ytPlayer && this.ytReady) {
                    try {
                        this.ytPlayer.setVolume(this.volume);
                        this.ytPlayer.playVideo();
                        return Promise.resolve();
                    } catch (err) {
                        return Promise.reject(err);
                    }
                }
                this.ytPendingPlay = true;
                return Promise.resolve();
            }

            if (this.mode === "audio") {
                this.audioEl.volume = this.volume / 100;
                return this.audioEl.play();
            }

            return Promise.resolve();
        }

        pause() {
            this.ytPendingPlay = false;
            if (this.mode === "youtube" && this.ytPlayer && this.ytReady) {
                try {
                    this.ytPlayer.pauseVideo();
                } catch (_) {}
            }
            if (this.audioEl && !this.audioEl.paused) {
                try {
                    this.audioEl.pause();
                } catch (_) {}
            }
            this.playing = false;
            this.onStateChange({ playing: false, mode: this.mode });
        }

        toggle() {
            if (this.playing || this.ytPendingPlay) {
                this.pause();
                return Promise.resolve(false);
            }
            return this.play().then(() => true);
        }

        setVolume(vol) {
            this.volume = Math.max(0, Math.min(100, Number(vol) || 0));
            this.audioEl.volume = this.volume / 100;
            if (this.ytPlayer && this.ytReady) {
                try {
                    this.ytPlayer.setVolume(this.volume);
                } catch (_) {}
            }
        }

        isPlaying() {
            return this.playing;
        }

        getMode() {
            return this.mode;
        }

        destroy() {
            this.pause();
            this._destroyYtPlayer();
            if (this.ytHost) {
                this.ytHost.remove();
                this.ytHost = null;
            }
        }
    }

    window.parseYouTubeUrl = parseYouTubeUrl;
    window.formatAudioSeconds = formatSeconds;
    window.CelebrationAudioPlayer = CelebrationAudioPlayer;
})();
