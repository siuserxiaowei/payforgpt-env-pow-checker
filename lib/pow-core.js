/* PayForGPT ChatGPT Env & Live PoW Monitor — Pure Core Logic (UMD: Browser + Node.js) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PayForGPTPowCore = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const RESTRICTED_REGIONS = new Set([
    "HK",
    "MO",
    "CN",
    "RU",
    "BY",
    "IR",
    "KP",
    "SY",
    "CU",
  ]);

  const RISKY_COLOS = new Set([
    "HKG",
    "MFM",
    "PEK",
    "PVG",
    "CAN",
    "SZX",
    "SHA",
    "CTU",
    "HGH",
    "TSN",
    "KMG",
    "WUH",
    "CKG",
    "XIY",
    "DME",
    "LED",
    "MSQ",
  ]);

  const UTC8_SUPPORTED_REGIONS = new Set(["TW", "SG", "MY", "PH", "BN"]);

  const UTC8_TIMEZONES = new Set([
    "Asia/Shanghai",
    "Asia/Hong_Kong",
    "Asia/Macau",
    "Asia/Chongqing",
    "Asia/Harbin",
    "Asia/Urumqi",
    "Asia/Taipei",
    "Asia/Singapore",
    "Asia/Kuala_Lumpur",
    "Asia/Manila",
    "PRC",
    "Hongkong",
  ]);

  const TIER_META = {
    relaxed: { score: 5, level: "good", segs: 5, segCls: "on-good", color: "#047857", bg: "#ecfdf5", border: "#6ee7b7" },
    loose: { score: 4, level: "good", segs: 4, segCls: "on-good", color: "#059669", bg: "#ecfdf5", border: "#6ee7b7" },
    moderate: { score: 3, level: "warn", segs: 3, segCls: "on-warn", color: "#d97706", bg: "#fffbeb", border: "#fcd34d" },
    strict: { score: 2, level: "warn", segs: 2, segCls: "on-warn", color: "#ea580c", bg: "#fff7ed", border: "#fdba74" },
    severe: { score: 1, level: "danger", segs: 1, segCls: "on-danger", color: "#dc2626", bg: "#fef2f2", border: "#fca5a5" },
  };

  /**
   * Parse a PoW difficulty hexadecimal string (e.g. "0x00ffff", "005200", "000032").
   * Returns null if invalid or empty.
   */
  function parsePowHex(raw) {
    if (typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const clean = trimmed.replace(/^0x/i, "");
    if (!/^[0-9a-f]{1,12}$/i.test(clean)) return null;
    const lower = clean.toLowerCase();
    const value = Number.parseInt(lower, 16);
    if (!Number.isFinite(value) || value < 0) return null;
    const leadingZeroMatch = lower.match(/^0+/);
    const leadingZeros = leadingZeroMatch ? leadingZeroMatch[0].length : 0;
    const isShortSentinel = lower.length === 6 && leadingZeros >= 4;
    return {
      raw: trimmed,
      clean: lower,
      normalized: "0x" + lower,
      value,
      leadingZeros,
      isShortSentinel,
    };
  }

  /**
   * Classify a PoW difficulty hex string (or parsed object) into 5 community experience tiers.
   * Preserves exact v1.0.0 numeric thresholds:
   *   relaxed  >= 0x10000
   *   loose    0x4000..0xffff
   *   moderate 0x1000..0x3fff
   *   strict   0x0400..0x0fff
   *   severe   < 0x0400 (including short Sentinel prefixes like 000032, 000008, 000002)
   */
  function classifyPow(input) {
    const parsed =
      input && typeof input === "object" && typeof input.value === "number" && typeof input.clean === "string"
        ? input
        : parsePowHex(input);
    if (!parsed) return null;

    let tier = "severe";
    if (parsed.value >= 0x10000) tier = "relaxed";
    else if (parsed.value >= 0x4000) tier = "loose";
    else if (parsed.value >= 0x1000) tier = "moderate";
    else if (parsed.value >= 0x0400) tier = "strict";
    else tier = "severe";

    const meta = TIER_META[tier];
    return {
      tier,
      value: parsed.value,
      clean: parsed.clean,
      hex: parsed.normalized,
      leadingZeros: parsed.leadingZeros,
      isShortSentinel: parsed.isShortSentinel,
      score: meta.score,
      level: meta.level,
      segs: meta.segs,
      segCls: meta.segCls,
      color: meta.color,
      bg: meta.bg,
      border: meta.border,
    };
  }

  /**
   * Parse Cloudflare /cdn-cgi/trace plain text body into key-value object.
   */
  function parseCloudflareTrace(text) {
    const parsed = {};
    if (typeof text !== "string") return parsed;
    for (const line of text.split(/\r?\n/)) {
      const idx = line.indexOf("=");
      if (idx > 0) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        if (key) parsed[key] = val;
      }
    }
    return parsed;
  }

  /**
   * Classify browser exit environment signals.
   * @param {string} loc - 2-letter ISO country/region code from Cloudflare trace
   * @param {string} colo - 3-letter Cloudflare POP code
   * @param {string} warp - WARP status ("off", "on", "plus")
   * @param {string} tz - IANA timezone string
   * @param {string} lang - Browser language(s)
   * @param {object} [opts] - Optional { tzOffsetMin, webdriver }
   */
  function classifyExit(loc, colo, warp, tz, lang, opts) {
    const options = opts && typeof opts === "object" ? opts : {};
    const locUpper = typeof loc === "string" ? loc.trim().toUpperCase() : "";
    const coloUpper = typeof colo === "string" ? colo.trim().toUpperCase() : "";
    const warpNorm = typeof warp === "string" && warp.trim() ? warp.trim().toLowerCase() : "off";
    const tzStr = typeof tz === "string" && tz.trim() ? tz.trim() : "Unknown";
    const langStr = typeof lang === "string" && lang.trim() ? lang.trim() : "Unknown";

    const restrictedRegion = Boolean(locUpper && RESTRICTED_REGIONS.has(locUpper));
    const riskyColo = Boolean(coloUpper && RISKY_COLOS.has(coloUpper));
    const warpActive = warpNorm === "on" || warpNorm === "plus";
    const webdriver = Boolean(options.webdriver);

    const isUtc8 =
      typeof options.tzOffsetMin === "number"
        ? options.tzOffsetMin === 480
        : UTC8_TIMEZONES.has(tzStr);
    const tzMismatch = Boolean(
      !restrictedRegion &&
        isUtc8 &&
        locUpper &&
        !UTC8_SUPPORTED_REGIONS.has(locUpper)
    );

    const warnings = [];
    if (restrictedRegion) warnings.push("restricted_region");
    if (riskyColo) warnings.push("risky_colo");
    if (warpActive) warnings.push("warp_active");
    if (tzMismatch) warnings.push("tz_mismatch");
    if (webdriver) warnings.push("webdriver");

    let status = "good";
    if (!locUpper) {
      status = warnings.length > 0 ? "warn" : "neutral";
    } else if (restrictedRegion) {
      status = "danger";
    } else if (riskyColo || warpActive || tzMismatch || webdriver) {
      status = "warn";
    }

    return {
      status,
      loc: locUpper || "N/A",
      colo: coloUpper || "-",
      warp: warpNorm,
      tz: tzStr,
      lang: langStr,
      flags: {
        restrictedRegion,
        riskyColo,
        warpActive,
        tzMismatch,
        webdriver,
      },
      warnings,
    };
  }

  const CARD_I18N = {
    "zh-hant": {
      title: "ChatGPT 環境與 PoW 檢測報告",
      subtitle: "純本地零上傳 · PayForGPT 獨立第三方診斷卡",
      sourceLive: "ChatGPT 實時捕獲",
      sourceManual: "本地手動解析",
      powLabel: "PoW 校驗難度",
      tierTitle: "強度分級",
      exitLabel: "出口地區 / 節點",
      warpLabel: "WARP 狀態",
      tzLabel: "時區設定",
      timeLabel: "檢測時間",
      disclaimer: "僅反映本地網絡與社群經驗分級，不代表 OpenAI 官方風控結論 · 零 Cookie 讀取",
      tiers: {
        relaxed: { name: "寬鬆 (5/5)", summary: "乾淨低爭議出口，瀏覽器側運算幾乎無感" },
        loose: { name: "偏鬆 (4/5)", summary: "日常正常區間，通常無需更換節點" },
        moderate: { name: "中等 (3/5)", summary: "校驗強度略收緊，建議搭配能力探針複測" },
        strict: { name: "偏嚴 (2/5)", summary: "高併發共享出口特徵，建議換淨節點複測" },
        severe: { name: "嚴苛 (1/5)", summary: "極高算力校驗，高度關聯高爭議出口或異常環境" },
      },
    },
    "zh-hans": {
      title: "ChatGPT 环境与 PoW 检测报告",
      subtitle: "纯本地零上传 · PayForGPT 独立第三方诊断卡",
      sourceLive: "ChatGPT 实时捕获",
      sourceManual: "本地手动解析",
      powLabel: "PoW 校验难度",
      tierTitle: "强度分级",
      exitLabel: "出口地区 / 节点",
      warpLabel: "WARP 状态",
      tzLabel: "时区设置",
      timeLabel: "检测时间",
      disclaimer: "仅反映本地网络与社区经验分级，不代表 OpenAI 官方风控结论 · 零 Cookie 读取",
      tiers: {
        relaxed: { name: "宽松 (5/5)", summary: "干净低争议出口，浏览器侧计算几乎无感" },
        loose: { name: "偏松 (4/5)", summary: "日常正常区间，通常无需更换节点" },
        moderate: { name: "中等 (3/5)", summary: "校验强度略收紧，建议搭配能力探针复测" },
        strict: { name: "偏严 (2/5)", summary: "高并发共享出口特征，建议换干净节点复测" },
        severe: { name: "严苛 (1/5)", summary: "极高算力校验，高度关联高争议出口或异常环境" },
      },
    },
    en: {
      title: "ChatGPT Env & PoW Diagnostic Card",
      subtitle: "100% Local Zero-Upload · Independent PayForGPT Utility",
      sourceLive: "LIVE CHATGPT CAPTURE",
      sourceManual: "LOCAL HEX ANALYSIS",
      powLabel: "PoW Difficulty",
      tierTitle: "Difficulty Tier",
      exitLabel: "Exit Region / PoP",
      warpLabel: "WARP Status",
      tzLabel: "Timezone",
      timeLabel: "Checked At",
      disclaimer: "Community-based local signal estimate only. Not affiliated with OpenAI. Zero cookies read.",
      tiers: {
        relaxed: { name: "Relaxed (5/5)", summary: "Clean, low-contention exit; near-instant browser PoW" },
        loose: { name: "Loose (4/5)", summary: "Normal everyday range; no need to switch nodes" },
        moderate: { name: "Moderate (3/5)", summary: "Slightly tighter checks; pair with capability probes" },
        strict: { name: "Strict (2/5)", summary: "Shared/high-concurrency IP pattern; re-test cleanly" },
        severe: { name: "Severe (1/5)", summary: "Heavy client PoW; strongly linked to contested exits" },
      },
    },
  };

  function formatTimestamp(ts) {
    const d = ts ? new Date(ts) : new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  /**
   * Build structured data for local 960x540 Canvas PNG report card rendering.
   */
  function formatShareCardData(params) {
    const opts = params && typeof params === "object" ? params : {};
    const langKey = CARD_I18N[opts.lang] ? opts.lang : "zh-hans";
    const dict = CARD_I18N[langKey];

    const powResult =
      opts.pow && typeof opts.pow === "object" && opts.pow.tier
        ? opts.pow
        : classifyPow(opts.powRaw || (opts.livePow && opts.livePow.difficulty) || "0x005200");

    const exitResult = opts.exit || classifyExit("", "", "off", "Unknown", langKey);
    const isLive = Boolean(opts.isLive);
    const tierInfo = powResult ? dict.tiers[powResult.tier] : null;
    const locDisplay =
      exitResult.loc && exitResult.loc !== "N/A"
        ? `${exitResult.loc}${exitResult.colo && exitResult.colo !== "-" ? " / " + exitResult.colo : ""}`
        : opts.livePow && opts.livePow.loc
          ? `${opts.livePow.loc}${opts.livePow.colo ? " / " + opts.livePow.colo : ""}`
          : "N/A";

    return {
      width: 960,
      height: 540,
      lang: langKey,
      title: dict.title,
      subtitle: dict.subtitle,
      sourceBadge: isLive ? dict.sourceLive : dict.sourceManual,
      isLive,
      powLabel: dict.powLabel,
      tierTitle: dict.tierTitle,
      hexDisplay: powResult ? powResult.hex : "N/A",
      decDisplay: powResult ? `dec ${powResult.value}` : "-",
      tierKey: powResult ? powResult.tier : "moderate",
      tierName: tierInfo ? tierInfo.name : "-",
      tierSummary: tierInfo ? tierInfo.summary : "",
      score: powResult ? powResult.score : 0,
      segs: powResult ? powResult.segs : 0,
      color: powResult ? powResult.color : "#4b5563",
      bg: powResult ? powResult.bg : "#f9fafb",
      border: powResult ? powResult.border : "#e5e7eb",
      isShortSentinel: powResult ? powResult.isShortSentinel : false,
      exitStatus: exitResult.status,
      rows: [
        { label: dict.exitLabel, value: locDisplay },
        { label: dict.warpLabel, value: exitResult.warp || "off" },
        { label: dict.tzLabel, value: exitResult.tz || "Unknown" },
        { label: dict.timeLabel, value: formatTimestamp(opts.timestamp) },
      ],
      watermark: "payforgpt.com/tools/jiangzhi-check",
      disclaimer: dict.disclaimer,
    };
  }

  return {
    RESTRICTED_REGIONS,
    RISKY_COLOS,
    UTC8_SUPPORTED_REGIONS,
    TIER_META,
    parsePowHex,
    classifyPow,
    parseCloudflareTrace,
    classifyExit,
    formatShareCardData,
  };
});
