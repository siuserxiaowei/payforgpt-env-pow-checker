/* PayForGPT ChatGPT Env & Live PoW Monitor — Popup Script (v1.1.0) */
(function () {
  "use strict";

  const core = window.PayForGPTPowCore;
  if (!core) return;

  const STORAGE_KEYS = {
    LIVE_POW: "pfg_live_pow",
    BADGE_ENABLED: "pfg_badge_enabled",
    LANG: "pfg_lang",
  };

  const I18N = {
    "zh-hant": {
      appTitle: "AI 環境與實時 PoW 監測",
      appSub: "純本地零上傳 · PayForGPT 工具",
      tabEnv: "出口與環境自檢",
      tabPow: "PoW 難度解讀",
      liveBannerTitle: "Live ChatGPT PoW",
      inspectLive: "解讀 →",
      liveEmpty: "打開 chatgpt.com 並發送訊息後，將自動於本地被動捕獲實時 PoW 難度。",
      badgeToggleLabel: "顯示頁面懸浮燈",
      badgeToggleSub: "在 chatgpt.com 右下角顯示非侵入式狀態膠囊",
      localSignals: "本地瀏覽器與出口線索",
      runCheck: "重新檢測",
      envDisclaimer: "僅提供瀏覽器與網絡線索，不讀取任何帳號密碼、Cookie 或 Session，亦不代表 OpenAI 官方風控結論。",
      powHeading: "輸入 PoW difficulty 十六進位值",
      powDesc: "自動同步 ChatGPT 實時捕獲值，亦可手動貼上 Network 中的 proofofwork.difficulty（如 0x00ffff、000032）本地解讀。",
      parseBtn: "解讀",
      sampleLabel: "快速範例：",
      useLivePrefix: "實時：",
      exportPng: "匯出檢測卡片 (PNG)",
      exportDone: "已匯出 PNG ✓",
      exportHint: "純本地 Canvas 渲染 · 960×540",
      powDisclaimer: "強度分級源自社群經驗參考，不等於官方帳號標記結果；完整 5 道能力探針題請使用網頁版工具。",
      linkEnvWeb: "網頁版 6 維自檢",
      linkPowWeb: "完整降智探針",
      linkHkGuide: "港澳與企業開票",
      footerNote: "獨立第三方工具 · 非 OpenAI 官方",
      lblRegion: "偵測出口地區",
      lblColo: "Cloudflare 節點",
      lblWarp: "WARP 狀態",
      lblTz: "瀏覽器時區",
      lblLang: "介面語言",
      lblBrowserFlags: "自動化 / WebRTC",
      flagClean: "正常（非自動化 · WebRTC 可用）",
      flagWebrtcOff: "正常（非自動化 · WebRTC 已停用）",
      flagWebdriver: "偵測到 webdriver 自動化標記",
      checking: "檢測中...",
      traceErr: "無法連線至 Cloudflare Trace（請檢查目前網絡）",
      justNow: "剛剛",
      minsAgo: (m) => `${m} 分鐘前`,
      hoursAgo: (h) => `${h} 小時前`,
      turnstileTag: "Turnstile 驗證",
      verdictRestricted: (loc) =>
        `偵測出口為 ${loc}（不在 OpenAI 支援地區名單內）：從港澳或內地直連容易遇到登入阻擋或信用卡拒付，建議先核對支援地區環境與付款方案。`,
      verdictSupported: (loc, hints) => `偵測出口為 ${loc}（常見支援地區）。${hints}`,
      hintGood: "瀏覽器時區、語言與節點狀態正常，仍建議避免頻繁切換多國共用節點。",
      hintRiskyColo: "注意：Cloudflare 邊緣節點位於受限或高爭議區域，建議核對代理分流規則。",
      hintWarp: "注意：偵測到 Cloudflare WARP 啟用，共享出口容易觸發較嚴格的 PoW 或 Turnstile。",
      hintTzMismatch: "注意：目前時區為東八區（UTC+8）而出口在海外，屬跨境常見現象；若頻繁驗證可改用單一穩定出口。",
      hintWebdriver: "注意：瀏覽器呈現 webdriver 自動化標記，Sentinel 容易提升校驗難度。",
      powEmpty: "請輸入或點選上方範例十六進位數值（例如 0x00ffff 或 000032）。",
      powInvalid: "無法解析為有效十六進位數值，請確認不含空白或非法字元。",
      shortSentinelNote: "（偵測到 6 位短前綴高前導零值，屬 Sentinel 高強度校驗區間）",
      tiers: {
        relaxed: { label: "寬鬆（>= 0x10000）", short: "寬鬆 5/5", desc: "社群經驗中常見於乾淨、低爭議網絡出口，瀏覽器側 PoW 運算幾乎無感。", cls: "good" },
        loose: { label: "偏鬆（0x4000–0xffff）", short: "偏鬆 4/5", desc: "屬於社群日常常見區間，通常無需僅因該數值更換出口。", cls: "good" },
        moderate: { label: "中等（0x1000–0x3fff）", short: "中等 3/5", desc: "校驗強度略微收緊，建議搭配網頁版 5 道能力探針交叉觀察。", cls: "warn" },
        strict: { label: "偏嚴（0x0400–0x0fff）", short: "偏嚴 2/5", desc: "常見於高併發共享節點或頻繁切換出口環境，建議切換較乾淨節點並無痕複測。", cls: "warn" },
        severe: { label: "嚴苛（< 0x0400）", short: "嚴苛 1/5", desc: "用戶端需執行極高算力校驗，高度關聯高爭議出口或異常工作階段環境。", cls: "danger" },
      },
    },
    "zh-hans": {
      appTitle: "AI 环境与实时 PoW 监测",
      appSub: "纯本地零上传 · PayForGPT 工具",
      tabEnv: "出口与环境自检",
      tabPow: "PoW 难度解读",
      liveBannerTitle: "Live ChatGPT PoW",
      inspectLive: "解读 →",
      liveEmpty: "打开 chatgpt.com 并发送消息后，将在本地被动捕获实时 PoW 难度。",
      badgeToggleLabel: "显示页面悬浮灯",
      badgeToggleSub: "在 chatgpt.com 右下角显示轻量级状态胶囊",
      localSignals: "本地浏览器与出口线索",
      runCheck: "重新检测",
      envDisclaimer: "仅提供浏览器与网络线索，不读取任何账号密码、Cookie 或 Session，亦不代表 OpenAI 官方风控结论。",
      powHeading: "输入 PoW difficulty 十六进制值",
      powDesc: "已支持自动同步 ChatGPT 实时捕获值，也可手动粘贴 Network 中的 proofofwork.difficulty（如 0x00ffff、000032）本地解读。",
      parseBtn: "解读",
      sampleLabel: "快速示例：",
      useLivePrefix: "实时：",
      exportPng: "导出检测卡片 (PNG)",
      exportDone: "已导出 PNG ✓",
      exportHint: "纯本地 Canvas 渲染 · 960×540",
      powDisclaimer: "强度分级源自社区经验参考，不等于官方账号标记结果；完整 5 道能力探针题请使用网页版工具。",
      linkEnvWeb: "网页版 6 维自检",
      linkPowWeb: "完整降智探针",
      linkHkGuide: "企业开票与采购",
      footerNote: "独立第三方工具 · 非 OpenAI 官方",
      lblRegion: "检测出口地区",
      lblColo: "Cloudflare 节点",
      lblWarp: "WARP 状态",
      lblTz: "浏览器时区",
      lblLang: "界面语言",
      lblBrowserFlags: "自动化 / WebRTC",
      flagClean: "正常（非自动化 · WebRTC 可用）",
      flagWebrtcOff: "正常（非自动化 · WebRTC 已禁用）",
      flagWebdriver: "检测到 webdriver 自动化标记",
      checking: "检测中...",
      traceErr: "无法连接至 Cloudflare Trace（请检查当前网络）",
      justNow: "刚刚",
      minsAgo: (m) => `${m} 分钟前`,
      hoursAgo: (h) => `${h} 小时前`,
      turnstileTag: "Turnstile 校验",
      verdictRestricted: (loc) =>
        `检测出口为 ${loc}（不在 OpenAI 支持地区名单内）：从港澳或内地直连容易遇到登录拦截或信用卡拒付，建议先核对支持地区环境与付款方案。`,
      verdictSupported: (loc, hints) => `检测出口为 ${loc}（常见支持地区）。${hints}`,
      hintGood: "浏览器时区、语言与节点状态正常，仍建议避免频繁切换多国共享节点。",
      hintRiskyColo: "注意：Cloudflare 边缘节点位于受限或高争议区域，建议核对分流规则。",
      hintWarp: "注意：检测到 Cloudflare WARP 已开启，共享出口易触发更严格的 PoW 或 Turnstile。",
      hintTzMismatch: "提示：当前时区为东八区（UTC+8）而出口在海外，属跨境使用常见现象；若频繁触发验证可切换更稳定的单一出口。",
      hintWebdriver: "注意：检测到 navigator.webdriver 自动化标记，易触发更严苛校验。",
      powEmpty: "请输入或点击上方示例十六进制数值（例如 0x00ffff 或 000032）。",
      powInvalid: "无法解析为有效十六进制数值，请确认不含空白或非法字符。",
      shortSentinelNote: "（检测到 6 位短前缀高前导零值，属 Sentinel 高强度校验区间）",
      tiers: {
        relaxed: { label: "宽松（>= 0x10000）", short: "宽松 5/5", desc: "社区经验中常见于干净、低争议网络出口，浏览器侧 PoW 计算几乎无感。", cls: "good" },
        loose: { label: "偏松（0x4000–0xffff）", short: "偏松 4/5", desc: "属于社区日常常见区间，通常无需仅因该数值更换网络出口。", cls: "good" },
        moderate: { label: "中等（0x1000–0x3fff）", short: "中等 3/5", desc: "校验强度略微收紧，建议结合网页版 5 道能力探针交叉观察。", cls: "warn" },
        strict: { label: "偏严（0x0400–0x0fff）", short: "偏严 2/5", desc: "常见于高并发共享节点或频繁切换出口环境，建议核查出口并以无痕窗口复测。", cls: "warn" },
        severe: { label: "严苛（< 0x0400）", short: "严苛 1/5", desc: "客户端需执行极高算力校验，社区经验中高度关联高争议出口或异常会话环境。", cls: "danger" },
      },
    },
    en: {
      appTitle: "AI Env & Live PoW Monitor",
      appSub: "100% Local Zero-Upload · PayForGPT",
      tabEnv: "Env Check",
      tabPow: "PoW Analyzer",
      liveBannerTitle: "Live ChatGPT PoW",
      inspectLive: "Analyze →",
      liveEmpty: "Open chatgpt.com and start chatting to passively capture live PoW difficulty locally.",
      badgeToggleLabel: "Show floating badge on ChatGPT",
      badgeToggleSub: "Unobtrusive bottom-right status pill on chatgpt.com",
      localSignals: "Local Browser & Exit Signals",
      runCheck: "Re-check",
      envDisclaimer: "Local network & browser heuristics only. Never reads passwords, cookies, or Session JSON. Not an official OpenAI verdict.",
      powHeading: "PoW Difficulty Hex Analyzer",
      powDesc: "Auto-syncs live ChatGPT PoW captures, or paste proofofwork.difficulty (e.g. 0x00ffff, 000032) to classify locally.",
      parseBtn: "Analyze",
      sampleLabel: "Samples:",
      useLivePrefix: "Use Live: ",
      exportPng: "Export PNG Card",
      exportDone: "Exported PNG ✓",
      exportHint: "Local Canvas · 960×540",
      powDisclaimer: "Tiers reflect community benchmarks, not official OpenAI account flags. Try the web tool for 5 capability probes.",
      linkEnvWeb: "Web 6D Env Check",
      linkPowWeb: "Full PoW Probes",
      linkHkGuide: "Team & Billing",
      footerNote: "Independent 3rd-Party Utility · Not Affiliated with OpenAI",
      lblRegion: "Exit Region",
      lblColo: "Cloudflare PoP",
      lblWarp: "WARP Status",
      lblTz: "Browser Timezone",
      lblLang: "UI Languages",
      lblBrowserFlags: "Automation / WebRTC",
      flagClean: "Clean (No webdriver · WebRTC ready)",
      flagWebrtcOff: "Clean (No webdriver · WebRTC disabled)",
      flagWebdriver: "navigator.webdriver automation detected",
      checking: "Checking...",
      traceErr: "Could not reach Cloudflare Trace (check network)",
      justNow: "just now",
      minsAgo: (m) => `${m}m ago`,
      hoursAgo: (h) => `${h}h ago`,
      turnstileTag: "Turnstile",
      verdictRestricted: (loc) =>
        `Detected exit ${loc} is outside OpenAI supported regions: direct access may hit login blocks or card declines. Verify a supported region first.`,
      verdictSupported: (loc, hints) => `Detected exit ${loc} (supported region). ${hints}`,
      hintGood: "Timezone, language, and PoP look consistent. Avoid rapid multi-country proxy hopping.",
      hintRiskyColo: "Note: Cloudflare edge PoP is in a restricted/contested area; double-check routing rules.",
      hintWarp: "Note: Cloudflare WARP is active; shared WARP egress IPs can trigger stricter PoW/Turnstile.",
      hintTzMismatch: "Note: Browser timezone is UTC+8 while exit is overseas; stick to one clean node if challenges recur.",
      hintWebdriver: "Note: navigator.webdriver flag is set, which Sentinel frequently challenges harder.",
      powEmpty: "Enter or pick a hex difficulty value above (e.g. 0x00ffff or 000032).",
      powInvalid: "Invalid hexadecimal value. Remove spaces or non-hex characters.",
      shortSentinelNote: " (6-char Sentinel prefix with heavy leading zeros — strict challenge tier)",
      tiers: {
        relaxed: { label: "Relaxed (>= 0x10000)", short: "Relaxed 5/5", desc: "Common on clean, low-contention exits; client PoW solves nearly instantly.", cls: "good" },
        loose: { label: "Loose (0x4000–0xffff)", short: "Loose 4/5", desc: "Normal everyday range; usually no reason to switch nodes.", cls: "good" },
        moderate: { label: "Moderate (0x1000–0x3fff)", short: "Moderate 3/5", desc: "Slightly tightened verification; cross-check with web capability probes.", cls: "warn" },
        strict: { label: "Strict (0x0400–0x0fff)", short: "Strict 2/5", desc: "Often seen on busy shared exits or frequent IP switches; re-test cleanly.", cls: "warn" },
        severe: { label: "Severe (< 0x0400)", short: "Severe 1/5", desc: "Heavy client PoW required; strongly correlated with contested exits or flagged sessions.", cls: "danger" },
      },
    },
  };

  function detectInitialLang() {
    const raw = (navigator.language || "en").toLowerCase();
    if (raw.includes("tw") || raw.includes("hk") || raw.includes("mo") || raw.includes("hant")) {
      return "zh-hant";
    }
    if (raw.startsWith("zh")) {
      return "zh-hans";
    }
    return "en";
  }

  let currentLang = detectInitialLang();
  let lastTrace = null;
  let lastExitClassification = null;
  let livePowSnapshot = null;
  let lastPowRaw = "0x005200";
  let powUsingLive = false;
  let userEditedPow = false;

  function t() {
    return I18N[currentLang] || I18N.en;
  }

  function formatAge(updatedAt) {
    const dict = t();
    if (!updatedAt) return "";
    const diffSec = Math.max(0, Math.floor((Date.now() - updatedAt) / 1000));
    if (diffSec < 60) return dict.justNow;
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return dict.minsAgo(mins);
    return dict.hoursAgo(Math.floor(mins / 60));
  }

  function getUtmSource() {
    return typeof navigator !== "undefined" &&
      navigator.userAgent &&
      navigator.userAgent.includes("Edg/")
      ? "edge_addon"
      : "chrome_extension";
  }

  function appendUtm(url, medium = "extension_popup") {
    const sep = url.includes("?") ? "&" : "?";
    return `${url}${sep}utm_source=${getUtmSource()}&utm_medium=${medium}&utm_campaign=env_pow_checker`;
  }

  function updateLinks() {
    const qs = `?lang=${currentLang}`;
    document.getElementById("link-env-web").href = appendUtm(
      `https://payforgpt.com/tools/env-check${qs}`
    );
    document.getElementById("link-pow-web").href = appendUtm(
      `https://payforgpt.com/tools/jiangzhi-check${qs}`
    );
    const thirdLink = document.getElementById("link-hk-guide");
    const thirdBase =
      currentLang === "zh-hant"
        ? "https://payforgpt.com/zh-hant/region/hong-kong-macau-company-chatgpt-procurement-guide"
        : currentLang === "en"
          ? "https://payforgpt.com/qiye-caigou?lang=en"
          : "https://payforgpt.com/qiye-caigou";
    thirdLink.href = appendUtm(thirdBase);
  }

  function applyLang() {
    document.documentElement.lang =
      currentLang === "zh-hant" ? "zh-Hant" : currentLang === "zh-hans" ? "zh-CN" : "en";
    document.getElementById("btn-zh-hant").classList.toggle("active", currentLang === "zh-hant");
    document.getElementById("btn-zh-hans").classList.toggle("active", currentLang === "zh-hans");
    document.getElementById("btn-en").classList.toggle("active", currentLang === "en");

    const dict = t();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (typeof dict[key] === "string") {
        el.textContent = dict[key];
      }
    });

    updateLinks();
    renderLiveBanner();
    renderEnv(lastTrace);
    renderPow(lastPowRaw);
  }

  function renderLiveBanner() {
    const dict = t();
    const banner = document.getElementById("live-banner");
    const ageEl = document.getElementById("live-age");
    const bodyEl = document.getElementById("live-body");
    const inspectBtn = document.getElementById("btn-inspect-live");
    const liveChip = document.getElementById("chip-use-live");

    bodyEl.textContent = "";

    if (!livePowSnapshot || !livePowSnapshot.difficulty) {
      banner.className = "live-banner idle";
      ageEl.textContent = "";
      bodyEl.textContent = dict.liveEmpty;
      inspectBtn.classList.add("hidden");
      liveChip.classList.add("hidden");
      return;
    }

    const pow = core.classifyPow(livePowSnapshot.difficulty);
    const tierMeta = pow ? dict.tiers[pow.tier] : null;
    const loc = livePowSnapshot.loc || null;
    const isRestricted = Boolean(loc && core.RESTRICTED_REGIONS.has(loc));
    const bannerLevel = isRestricted ? "danger" : pow ? pow.level : "good";

    banner.className = `live-banner ${bannerLevel}`;
    ageEl.textContent = formatAge(livePowSnapshot.updatedAt);
    inspectBtn.classList.remove("hidden");

    const addPill = (text, extraCls) => {
      const span = document.createElement("span");
      span.className = `live-pill${extraCls ? " " + extraCls : ""}`;
      span.textContent = text;
      bodyEl.appendChild(span);
    };

    addPill(pow ? pow.hex : livePowSnapshot.difficulty, "mono");
    if (tierMeta) addPill(tierMeta.short);
    if (loc) addPill(livePowSnapshot.colo ? `${loc} / ${livePowSnapshot.colo}` : loc);
    if (livePowSnapshot.turnstileRequired) addPill(dict.turnstileTag);
    if (livePowSnapshot.persona) addPill(livePowSnapshot.persona);

    liveChip.textContent = `${dict.useLivePrefix}${pow ? pow.hex : livePowSnapshot.difficulty}`;
    liveChip.setAttribute("data-sample", pow ? pow.hex : livePowSnapshot.difficulty);
    liveChip.classList.remove("hidden");
  }

  function renderEnv(trace) {
    const dict = t();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";
    const offsetMin = -new Date().getTimezoneOffset();
    const offsetStr = `UTC${offsetMin >= 0 ? "+" : ""}${offsetMin / 60}`;
    const langs = (navigator.languages || [navigator.language]).slice(0, 3).join(", ");
    const webdriver = Boolean(navigator.webdriver);
    const webrtcAvailable = typeof window.RTCPeerConnection === "function";

    const browserFlagText = webdriver
      ? dict.flagWebdriver
      : webrtcAvailable
        ? dict.flagClean
        : dict.flagWebrtcOff;

    const rows = [
      [dict.lblRegion, trace ? (trace.error ? dict.traceErr : trace.loc || "Unknown") : dict.checking],
      [dict.lblColo, trace && !trace.error ? trace.colo || "-" : "-"],
      [dict.lblWarp, trace && !trace.error ? trace.warp || "off" : "-"],
      [dict.lblTz, `${tz} (${offsetStr})`],
      [dict.lblLang, langs],
      [dict.lblBrowserFlags, browserFlagText],
    ];

    const dl = document.getElementById("env-kv");
    dl.textContent = "";
    for (const [k, v] of rows) {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      dl.appendChild(dt);
      dl.appendChild(dd);
    }

    const verdict = document.getElementById("env-verdict");
    if (!trace) {
      lastExitClassification = null;
      verdict.className = "verdict neutral";
      verdict.textContent = dict.checking;
      return;
    }
    if (trace.error) {
      lastExitClassification = core.classifyExit("", "", "off", `${tz} (${offsetStr})`, langs, {
        tzOffsetMin: offsetMin,
        webdriver,
      });
      verdict.className = "verdict warn";
      verdict.textContent = dict.traceErr;
      return;
    }

    const exitResult = core.classifyExit(trace.loc, trace.colo, trace.warp, `${tz} (${offsetStr})`, langs, {
      tzOffsetMin: offsetMin,
      webdriver,
    });
    lastExitClassification = exitResult;

    if (exitResult.flags.restrictedRegion) {
      verdict.className = "verdict danger";
      verdict.textContent = dict.verdictRestricted(exitResult.loc);
      return;
    }

    const hints = [];
    if (exitResult.flags.riskyColo) hints.push(dict.hintRiskyColo);
    if (exitResult.flags.warpActive) hints.push(dict.hintWarp);
    if (exitResult.flags.tzMismatch) hints.push(dict.hintTzMismatch);
    if (exitResult.flags.webdriver) hints.push(dict.hintWebdriver);
    if (hints.length === 0) hints.push(dict.hintGood);

    verdict.className = `verdict ${exitResult.status}`;
    verdict.textContent = dict.verdictSupported(exitResult.loc, hints.join(" "));
  }

  async function runEnvCheck() {
    lastTrace = null;
    renderEnv(null);
    try {
      const res = await fetch("https://www.cloudflare.com/cdn-cgi/trace", {
        cache: "no-store",
        credentials: "omit",
      });
      const text = await res.text();
      lastTrace = core.parseCloudflareTrace(text);
    } catch {
      lastTrace = { error: true };
    }
    renderEnv(lastTrace);
  }

  function renderPow(raw) {
    const dict = t();
    const box = document.getElementById("pow-result");
    const segs = document.querySelectorAll(".seg");
    segs.forEach((s) => {
      s.className = "seg";
    });

    const trimmed = (raw || "").trim();
    if (!trimmed) {
      box.className = "verdict neutral";
      box.textContent = dict.powEmpty;
      return;
    }

    const parsed = core.classifyPow(trimmed);
    if (!parsed) {
      box.className = "verdict warn";
      box.textContent = dict.powInvalid;
      return;
    }

    const meta = dict.tiers[parsed.tier];
    const shortNote = parsed.isShortSentinel ? dict.shortSentinelNote : "";
    box.className = `verdict ${meta.cls}`;
    box.textContent = `${meta.label} (${parsed.hex} / dec ${parsed.value})${shortNote} — ${meta.desc}`;
    segs.forEach((s) => {
      const idx = Number(s.getAttribute("data-seg"));
      if (idx <= parsed.segs) s.classList.add(parsed.segCls);
    });
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const chars = Array.from(text || "");
    let line = "";
    let currentY = y;
    let linesDrawn = 0;

    for (let i = 0; i < chars.length; i++) {
      const testLine = line + chars[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, currentY);
        linesDrawn++;
        if (linesDrawn >= maxLines) return;
        line = chars[i];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line && linesDrawn < maxLines) {
      ctx.fillText(line, x, currentY);
    }
  }

  function exportPngCard() {
    const powParsed = core.classifyPow(lastPowRaw) || core.classifyPow("0x005200");
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";
    const offsetMin = -new Date().getTimezoneOffset();
    const offsetStr = `UTC${offsetMin >= 0 ? "+" : ""}${offsetMin / 60}`;
    const exitData =
      lastExitClassification ||
      core.classifyExit(
        livePowSnapshot && livePowSnapshot.loc,
        livePowSnapshot && livePowSnapshot.colo,
        "off",
        `${tz} (${offsetStr})`,
        currentLang
      );

    const card = core.formatShareCardData({
      pow: powParsed,
      exit: exitData,
      livePow: livePowSnapshot,
      isLive: Boolean(powUsingLive && livePowSnapshot && livePowSnapshot.difficulty),
      lang: currentLang,
      timestamp: Date.now(),
    });

    const canvas = document.createElement("canvas");
    canvas.width = card.width;
    canvas.height = card.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fontSans = '-apple-system, BlinkMacSystemFont, "PingFang TC", "PingFang SC", "Segoe UI", sans-serif';
    const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, monospace';

    // Background ivory + soft emerald radial glow
    ctx.fillStyle = "#faf8f4";
    ctx.fillRect(0, 0, card.width, card.height);

    const glow = ctx.createRadialGradient(840, 80, 20, 840, 80, 420);
    glow.addColorStop(0, "rgba(167, 243, 208, 0.45)");
    glow.addColorStop(1, "rgba(250, 248, 244, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, card.width, card.height);

    // Top emerald accent bar
    const topGrad = ctx.createLinearGradient(0, 0, card.width, 0);
    topGrad.addColorStop(0, "#047857");
    topGrad.addColorStop(1, "#0f766e");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, card.width, 10);

    // Header brand pill & title
    drawRoundRect(ctx, 44, 34, 46, 46, 12);
    ctx.fillStyle = "#047857";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 22px ${fontSans}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("P", 67, 58);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#111827";
    ctx.font = `800 26px ${fontSans}`;
    ctx.fillText(card.title, 104, 57);

    ctx.fillStyle = "#4b5563";
    ctx.font = `500 14px ${fontSans}`;
    ctx.fillText(card.subtitle, 104, 79);

    // Source badge on top right
    ctx.font = `700 13px ${fontSans}`;
    const badgeW = Math.max(150, ctx.measureText(card.sourceBadge).width + 34);
    const badgeX = card.width - 44 - badgeW;
    drawRoundRect(ctx, badgeX, 40, badgeW, 34, 999);
    ctx.fillStyle = card.isLive ? "#ecfdf5" : "#f3f4f6";
    ctx.fill();
    ctx.strokeStyle = card.isLive ? "#6ee7b7" : "#d1d5db";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(badgeX + 16, 57, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = card.isLive ? "#059669" : "#6b7280";
    ctx.fill();

    ctx.fillStyle = card.isLive ? "#065f46" : "#374151";
    ctx.textBaseline = "middle";
    ctx.fillText(card.sourceBadge, badgeX + 27, 57);
    ctx.textBaseline = "alphabetic";

    // Left Hero Card (PoW Difficulty)
    drawRoundRect(ctx, 44, 106, 474, 344, 18);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#6b7280";
    ctx.font = `700 14px ${fontSans}`;
    ctx.fillText(card.powLabel.toUpperCase(), 72, 144);

    // Tier pill inside left card
    ctx.font = `800 15px ${fontSans}`;
    const tierW = ctx.measureText(card.tierName).width + 28;
    const tierX = 518 - 28 - tierW;
    drawRoundRect(ctx, tierX, 122, tierW, 32, 999);
    ctx.fillStyle = card.bg;
    ctx.fill();
    ctx.strokeStyle = card.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = card.color;
    ctx.textBaseline = "middle";
    ctx.fillText(card.tierName, tierX + 14, 138);
    ctx.textBaseline = "alphabetic";

    // Hero Hex
    ctx.fillStyle = "#0f172a";
    ctx.font = `800 54px ${fontMono}`;
    ctx.fillText(card.hexDisplay, 72, 224);

    ctx.fillStyle = "#4b5563";
    ctx.font = `600 16px ${fontMono}`;
    ctx.fillText(card.decDisplay, 74, 256);

    // 5-bar meter
    const barStartX = 72;
    const barY = 284;
    const barGap = 10;
    const barW = (418 - barGap * 4) / 5;
    for (let i = 0; i < 5; i++) {
      drawRoundRect(ctx, barStartX + i * (barW + barGap), barY, barW, 14, 7);
      ctx.fillStyle = i < card.segs ? card.color : "#e5e7eb";
      ctx.fill();
    }

    // Tier summary box
    drawRoundRect(ctx, 72, 322, 418, 96, 12);
    ctx.fillStyle = card.bg;
    ctx.fill();
    ctx.strokeStyle = card.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#111827";
    ctx.font = `600 16px ${fontSans}`;
    wrapCanvasText(ctx, card.tierSummary, 90, 356, 382, 26, 3);

    // Right Environment Details Card
    drawRoundRect(ctx, 540, 106, 376, 344, 18);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#047857";
    ctx.font = `800 16px ${fontSans}`;
    ctx.fillText(card.lang === "en" ? "ENVIRONMENT SIGNALS" : "出口与环境快照", 568, 144);

    let rowY = 186;
    for (const row of card.rows) {
      drawRoundRect(ctx, 568, rowY - 24, 320, 56, 10);
      ctx.fillStyle = "#faf8f4";
      ctx.fill();
      ctx.strokeStyle = "#ece7dd";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#6b7280";
      ctx.font = `600 12px ${fontSans}`;
      ctx.fillText(row.label, 582, rowY - 4);

      ctx.fillStyle = "#111827";
      ctx.font = `700 16px ${fontSans}`;
      ctx.fillText(String(row.value).slice(0, 32), 582, rowY + 20);
      rowY += 68;
    }

    // Footer bar
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(44, 476);
    ctx.lineTo(916, 476);
    ctx.stroke();

    ctx.fillStyle = "#6b7280";
    ctx.font = `500 13px ${fontSans}`;
    ctx.fillText(card.disclaimer, 44, 507);

    ctx.fillStyle = "#047857";
    ctx.font = `800 15px ${fontMono}`;
    ctx.textAlign = "right";
    ctx.fillText(card.watermark, 916, 507);
    ctx.textAlign = "left";

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 12);
      a.href = url;
      a.download = `payforgpt-pow-card-${stamp}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      const btn = document.getElementById("btn-export-png");
      const prevText = t().exportPng;
      btn.textContent = t().exportDone;
      setTimeout(() => {
        btn.textContent = t().exportPng || prevText;
      }, 1800);
    }, "image/png");
  }

  function switchTab(tab) {
    const isEnv = tab === "env";
    document.getElementById("tab-env").classList.toggle("active", isEnv);
    document.getElementById("tab-env").setAttribute("aria-selected", String(isEnv));
    document.getElementById("tab-pow").classList.toggle("active", !isEnv);
    document.getElementById("tab-pow").setAttribute("aria-selected", String(!isEnv));
    document.getElementById("panel-env").classList.toggle("hidden", !isEnv);
    document.getElementById("panel-pow").classList.toggle("hidden", isEnv);
  }

  function setLang(lang) {
    currentLang = lang;
    try {
      if (chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [STORAGE_KEYS.LANG]: lang });
      }
    } catch {
      // ignore outside extension context
    }
    applyLang();
  }

  function loadStorageState() {
    if (!window.chrome || !chrome.storage || !chrome.storage.local) {
      document.getElementById("pow-input").value = lastPowRaw;
      applyLang();
      return;
    }

    chrome.storage.local.get(
      [STORAGE_KEYS.LIVE_POW, STORAGE_KEYS.BADGE_ENABLED, STORAGE_KEYS.LANG],
      (items) => {
        if (items && items[STORAGE_KEYS.LANG] && I18N[items[STORAGE_KEYS.LANG]]) {
          currentLang = items[STORAGE_KEYS.LANG];
        }
        const badgeToggle = document.getElementById("toggle-badge");
        badgeToggle.checked = items ? items[STORAGE_KEYS.BADGE_ENABLED] !== false : true;

        if (items && items[STORAGE_KEYS.LIVE_POW] && items[STORAGE_KEYS.LIVE_POW].difficulty) {
          livePowSnapshot = items[STORAGE_KEYS.LIVE_POW];
          if (!userEditedPow) {
            const parsed = core.classifyPow(livePowSnapshot.difficulty);
            lastPowRaw = parsed ? parsed.hex : livePowSnapshot.difficulty;
            powUsingLive = true;
            document.getElementById("pow-input").value = lastPowRaw;
          }
        } else {
          document.getElementById("pow-input").value = lastPowRaw;
        }
        applyLang();
      }
    );

    if (chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local") return;
        if (changes[STORAGE_KEYS.LIVE_POW]) {
          livePowSnapshot = changes[STORAGE_KEYS.LIVE_POW].newValue || null;
          if (livePowSnapshot && livePowSnapshot.difficulty && !userEditedPow) {
            const parsed = core.classifyPow(livePowSnapshot.difficulty);
            lastPowRaw = parsed ? parsed.hex : livePowSnapshot.difficulty;
            powUsingLive = true;
            document.getElementById("pow-input").value = lastPowRaw;
            renderPow(lastPowRaw);
          }
          renderLiveBanner();
        }
        if (changes[STORAGE_KEYS.BADGE_ENABLED]) {
          document.getElementById("toggle-badge").checked =
            changes[STORAGE_KEYS.BADGE_ENABLED].newValue !== false;
        }
      });
    }
  }

  // Event listeners
  document.getElementById("btn-zh-hant").addEventListener("click", () => setLang("zh-hant"));
  document.getElementById("btn-zh-hans").addEventListener("click", () => setLang("zh-hans"));
  document.getElementById("btn-en").addEventListener("click", () => setLang("en"));

  document.getElementById("tab-env").addEventListener("click", () => switchTab("env"));
  document.getElementById("tab-pow").addEventListener("click", () => switchTab("pow"));

  document.getElementById("btn-inspect-live").addEventListener("click", () => {
    if (livePowSnapshot && livePowSnapshot.difficulty) {
      const parsed = core.classifyPow(livePowSnapshot.difficulty);
      lastPowRaw = parsed ? parsed.hex : livePowSnapshot.difficulty;
      powUsingLive = true;
      userEditedPow = false;
      document.getElementById("pow-input").value = lastPowRaw;
      renderPow(lastPowRaw);
    }
    switchTab("pow");
  });

  document.getElementById("toggle-badge").addEventListener("change", (e) => {
    const enabled = Boolean(e.target.checked);
    try {
      if (chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [STORAGE_KEYS.BADGE_ENABLED]: enabled });
      }
    } catch {
      // ignore
    }
  });

  document.getElementById("btn-run-env").addEventListener("click", runEnvCheck);

  const powInput = document.getElementById("pow-input");
  function submitPowInput() {
    userEditedPow = true;
    powUsingLive = false;
    lastPowRaw = powInput.value;
    renderPow(lastPowRaw);
  }

  document.getElementById("btn-parse-pow").addEventListener("click", submitPowInput);
  powInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitPowInput();
  });

  document.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sample = btn.getAttribute("data-sample") || "";
      lastPowRaw = sample;
      powUsingLive = btn.id === "chip-use-live";
      userEditedPow = !powUsingLive;
      powInput.value = lastPowRaw;
      renderPow(lastPowRaw);
    });
  });

  document.getElementById("btn-export-png").addEventListener("click", exportPngCard);

  loadStorageState();
  runEnvCheck();
})();
