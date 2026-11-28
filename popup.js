const RESTRICTED_REGIONS = new Set(["HK", "MO", "CN", "RU", "BY", "IR", "KP", "SY", "CU"]);

const I18N = {
  "zh-hant": {
    appTitle: "AI 環境與降智自檢",
    appSub: "純本地零上傳 · PayForGPT 工具",
    tabEnv: "出口與環境自檢",
    tabPow: "PoW 難度解讀",
    localSignals: "本地瀏覽器與出口線索",
    runCheck: "重新檢測",
    envDisclaimer: "僅提供瀏覽器與網絡線索，不讀取任何帳號密碼、Cookie 或 Session，亦不代表 OpenAI 官方風控結論。",
    powHeading: "輸入 PoW difficulty 十六進位值",
    powDesc: "貼上瀏覽器 Network 面板中的 proofofwork.difficulty（如 0x00ffff、0x001a2b 或 0003f0），立即於本地解讀校驗強度。",
    parseBtn: "解讀",
    sampleLabel: "快速範例：",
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
    checking: "檢測中...",
    traceErr: "無法連線至 Cloudflare Trace（請檢查目前網絡）",
    verdictRestricted: (loc) => `偵測出口為 ${loc}（不在 OpenAI 支援地區名單內）：從港澳或內地直連容易遇到登入阻擋或信用卡拒付，建議先核對支援地區環境與付款方案。`,
    verdictSupported: (loc, tzHint) => `偵測出口為 ${loc}（常見支援地區）。${tzHint}`,
    tzMatchHint: "瀏覽器時區與語言設定正常，仍建議避免頻繁切換多國共用節點。",
    tzMismatchHint: "注意：目前時區為亞洲（UTC+8）但出口在海外，屬跨境使用常見現象；若頻繁觸發驗證可改用較穩定的單一出口。",
    powEmpty: "請輸入或點選上方範例十六進位數值（例如 0x00ffff）。",
    powInvalid: "無法解析為有效十六進位數值，請確認不含空白或非法字元。",
    tiers: {
      relaxed: { label: "寬鬆（>= 0x10000）", desc: "社群經驗中常見於乾淨、低爭議網絡出口，瀏覽器側 PoW 運算幾乎無感。", cls: "good", segs: 5, segCls: "on-good" },
      loose: { label: "偏鬆（0x4000–0xffff）", desc: "屬於社群日常常見區間，通常無需僅因該數值更換出口。", cls: "good", segs: 4, segCls: "on-good" },
      moderate: { label: "中等（0x1000–0x3fff）", desc: "校驗強度略微收緊，建議搭配網頁版 5 道能力探針交叉觀察。", cls: "warn", segs: 3, segCls: "on-warn" },
      strict: { label: "偏嚴（0x0400–0x0fff）", desc: "常見於高併發共享節點或頻繁切換出口環境，建議切換較乾淨節點並無痕複測。", cls: "warn", segs: 2, segCls: "on-warn" },
      severe: { label: "嚴苛（< 0x0400）", desc: "用戶端需執行極高算力校驗，高度關聯高爭議出口或異常工作階段環境。", cls: "danger", segs: 1, segCls: "on-danger" },
    },
  },
  "zh-hans": {
    appTitle: "AI 环境与降智自检",
    appSub: "纯本地零上传 · PayForGPT 工具",
    tabEnv: "出口与环境自检",
    tabPow: "PoW 难度解读",
    localSignals: "本地浏览器与出口线索",
    runCheck: "重新检测",
    envDisclaimer: "仅提供浏览器与网络线索，不读取任何账号密码、Cookie 或 Session，亦不代表 OpenAI 官方风控结论。",
    powHeading: "输入 PoW difficulty 十六进制值",
    powDesc: "粘贴浏览器 Network 面板中的 proofofwork.difficulty（如 0x00ffff、0x001a2b 或 0003f0），立即在本地解读校验强度。",
    parseBtn: "解读",
    sampleLabel: "快速示例：",
    powDisclaimer: "强度分级源自社区经验参考，不等于官方账号标记结果；完整 5 道能力探针题请使用网页版工具。",
    linkEnvWeb: "网页版 6 维自检",
    linkPowWeb: "完整降智探针",
    linkHkGuide: "企业开票与港澳",
    footerNote: "独立第三方工具 · 非 OpenAI 官方",
    lblRegion: "检测出口地区",
    lblColo: "Cloudflare 节点",
    lblWarp: "WARP 状态",
    lblTz: "浏览器时区",
    lblLang: "界面语言",
    checking: "检测中...",
    traceErr: "无法连接至 Cloudflare Trace（请检查当前网络）",
    verdictRestricted: (loc) => `检测出口为 ${loc}（不在 OpenAI 支持地区名单内）：从港澳或内地直连容易遇到登录拦截或信用卡拒付，建议先核对支持地区环境与付款方案。`,
    verdictSupported: (loc, tzHint) => `检测出口为 ${loc}（常见支持地区）。${tzHint}`,
    tzMatchHint: "浏览器时区与语言设置正常，仍建议避免频繁切换多国共享节点。",
    tzMismatchHint: "提示：当前时区为东八区（UTC+8）而出口在海外，属跨境使用常见现象；若频繁触发人机验证可切换更稳定的单一出口。",
    powEmpty: "请输入或点击上方示例十六进制数值（例如 0x00ffff）。",
    powInvalid: "无法解析为有效十六进制数值，请确认不含空白或非法字符。",
    tiers: {
      relaxed: { label: "宽松（>= 0x10000）", desc: "社区经验中常见于干净、低争议网络出口，浏览器侧 PoW 计算几乎无感。", cls: "good", segs: 5, segCls: "on-good" },
      loose: { label: "偏松（0x4000–0xffff）", desc: "属于社区日常常见区间，通常无需仅因该数值更换网络出口。", cls: "good", segs: 4, segCls: "on-good" },
      moderate: { label: "中等（0x1000–0x3fff）", desc: "校验强度略微收紧，建议结合网页版 5 道能力探针交叉观察。", cls: "warn", segs: 3, segCls: "on-warn" },
      strict: { label: "偏严（0x0400–0x0fff）", desc: "常见于高并发共享节点或频繁切换出口环境，建议核查出口并以无痕窗口复测。", cls: "warn", segs: 2, segCls: "on-warn" },
      severe: { label: "严苛（< 0x0400）", desc: "客户端需执行极高算力校验，社区经验中高度关联高争议出口或异常会话环境。", cls: "danger", segs: 1, segCls: "on-danger" },
    },
  },
};

let currentLang = navigator.language.toLowerCase().includes("tw") || navigator.language.toLowerCase().includes("hk") || navigator.language.toLowerCase().includes("mo")
  ? "zh-hant"
  : "zh-hans";
let lastTrace = null;
let lastPowRaw = "0x005200";

function t() {
  return I18N[currentLang];
}

function updateLinks() {
  const qs = `?lang=${currentLang}`;
  document.getElementById("link-env-web").href = `https://payforgpt.com/tools/env-check${qs}`;
  document.getElementById("link-pow-web").href = `https://payforgpt.com/tools/jiangzhi-check${qs}`;
  document.getElementById("link-hk-guide").href =
    currentLang === "zh-hant"
      ? "https://payforgpt.com/zh-hant/region/hong-kong-macau-company-chatgpt-procurement-guide"
      : "https://payforgpt.com/qiye-caigou";
}

function applyLang() {
  document.documentElement.lang = currentLang === "zh-hant" ? "zh-Hant" : "zh-CN";
  document.getElementById("btn-zh-hant").classList.toggle("active", currentLang === "zh-hant");
  document.getElementById("btn-zh-hans").classList.toggle("active", currentLang === "zh-hans");
  const dict = t();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (typeof dict[key] === "string") {
      el.textContent = dict[key];
    }
  });
  updateLinks();
  renderEnv(lastTrace);
  renderPow(lastPowRaw);
}

function renderEnv(trace) {
  const dict = t();
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";
  const offsetMin = -new Date().getTimezoneOffset();
  const offsetStr = `UTC${offsetMin >= 0 ? "+" : ""}${offsetMin / 60}`;
  const langs = (navigator.languages || [navigator.language]).slice(0, 3).join(", ");

  const rows = [
    [dict.lblRegion, trace ? (trace.error ? dict.traceErr : trace.loc || "Unknown") : dict.checking],
    [dict.lblColo, trace && !trace.error ? trace.colo || "-" : "-"],
    [dict.lblWarp, trace && !trace.error ? trace.warp || "off" : "-"],
    [dict.lblTz, `${tz} (${offsetStr})`],
    [dict.lblLang, langs],
  ];

  const dl = document.getElementById("env-kv");
  dl.innerHTML = "";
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
    verdict.className = "verdict neutral";
    verdict.textContent = dict.checking;
    return;
  }
  if (trace.error) {
    verdict.className = "verdict warn";
    verdict.textContent = dict.traceErr;
    return;
  }
  const loc = (trace.loc || "").toUpperCase();
  if (RESTRICTED_REGIONS.has(loc)) {
    verdict.className = "verdict danger";
    verdict.textContent = dict.verdictRestricted(loc);
  } else {
    const isUtc8 = offsetMin === 480;
    const overseas = loc && !["TW", "SG", "MY", "PH"].includes(loc);
    verdict.className = isUtc8 && overseas ? "verdict warn" : "verdict good";
    verdict.textContent = dict.verdictSupported(loc || "N/A", isUtc8 && overseas ? dict.tzMismatchHint : dict.tzMatchHint);
  }
}

async function runEnvCheck() {
  lastTrace = null;
  renderEnv(null);
  try {
    const res = await fetch("https://www.cloudflare.com/cdn-cgi/trace", { cache: "no-store" });
    const text = await res.text();
    const parsed = {};
    for (const line of text.split("\n")) {
      const idx = line.indexOf("=");
      if (idx > 0) parsed[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
    lastTrace = parsed;
  } catch {
    lastTrace = { error: true };
  }
  renderEnv(lastTrace);
}

function classifyPow(hexClean) {
  const value = Number.parseInt(hexClean, 16);
  if (!Number.isFinite(value) || value < 0) return null;
  if (value >= 0x10000) return { tier: "relaxed", value };
  if (value >= 0x4000) return { tier: "loose", value };
  if (value >= 0x1000) return { tier: "moderate", value };
  if (value >= 0x0400) return { tier: "strict", value };
  return { tier: "severe", value };
}

function renderPow(raw) {
  const dict = t();
  const box = document.getElementById("pow-result");
  const segs = document.querySelectorAll(".seg");
  segs.forEach((s) => { s.className = "seg"; });

  const trimmed = (raw || "").trim();
  if (!trimmed) {
    box.className = "verdict neutral";
    box.textContent = dict.powEmpty;
    return;
  }
  const clean = trimmed.replace(/^0x/i, "");
  if (!/^[0-9a-f]{1,12}$/i.test(clean)) {
    box.className = "verdict warn";
    box.textContent = dict.powInvalid;
    return;
  }
  const parsed = classifyPow(clean);
  if (!parsed) {
    box.className = "verdict warn";
    box.textContent = dict.powInvalid;
    return;
  }
  const meta = dict.tiers[parsed.tier];
  box.className = `verdict ${meta.cls}`;
  box.textContent = `${meta.label}（0x${clean.toLowerCase()} / dec ${parsed.value}）— ${meta.desc}`;
  segs.forEach((s) => {
    const idx = Number(s.getAttribute("data-seg"));
    if (idx <= meta.segs) s.classList.add(meta.segCls);
  });
}

document.getElementById("btn-zh-hant").addEventListener("click", () => {
  currentLang = "zh-hant";
  applyLang();
});
document.getElementById("btn-zh-hans").addEventListener("click", () => {
  currentLang = "zh-hans";
  applyLang();
});
document.getElementById("tab-env").addEventListener("click", () => {
  document.getElementById("tab-env").classList.add("active");
  document.getElementById("tab-pow").classList.remove("active");
  document.getElementById("panel-env").classList.remove("hidden");
  document.getElementById("panel-pow").classList.add("hidden");
});
document.getElementById("tab-pow").addEventListener("click", () => {
  document.getElementById("tab-pow").classList.add("active");
  document.getElementById("tab-env").classList.remove("active");
  document.getElementById("panel-pow").classList.remove("hidden");
  document.getElementById("panel-env").classList.add("hidden");
});
document.getElementById("btn-run-env").addEventListener("click", runEnvCheck);
document.getElementById("btn-parse-pow").addEventListener("click", () => {
  lastPowRaw = document.getElementById("pow-input").value;
  renderPow(lastPowRaw);
});
document.querySelectorAll(".chip").forEach((btn) => {
  btn.addEventListener("click", () => {
    lastPowRaw = btn.getAttribute("data-sample") || "";
    document.getElementById("pow-input").value = lastPowRaw;
    renderPow(lastPowRaw);
  });
});

document.getElementById("pow-input").value = lastPowRaw;
applyLang();
runEnvCheck();
