/* PayForGPT Floating PoW Status Pill (ISOLATED world, document_idle)
 * Renders an unobtrusive Shadow DOM pill in bottom-right of chatgpt.com / chat.openai.com.
 * Stores strictly non-sensitive PoW/exit snapshots in chrome.storage.local (zero PII/tokens).
 */
(function () {
  "use strict";

  if (window.__pfgBadgeInitialized) return;
  window.__pfgBadgeInitialized = true;

  const core = window.PayForGPTPowCore;
  if (!core) return;

  const STORAGE_KEYS = {
    LIVE_POW: "pfg_live_pow",
    BADGE_ENABLED: "pfg_badge_enabled",
    LANG: "pfg_lang",
  };

  const I18N = {
    "zh-hant": {
      waiting: "等待偵測",
      title: "PayForGPT 實時 PoW",
      powDifficulty: "PoW 難度",
      powRequired: "PoW 要求",
      turnstile: "Turnstile",
      persona: "Persona",
      exitRegion: "出口 / 節點",
      yes: "需要",
      no: "否",
      hide: "隱藏懸浮燈",
      probes: "降智探針",
      tiers: {
        relaxed: "寬鬆 5/5",
        loose: "偏鬆 4/5",
        moderate: "中等 3/5",
        strict: "偏嚴 2/5",
        severe: "嚴苛 1/5",
      },
      hint: "在 ChatGPT 發送訊息或重新整理後自動更新 · 零 Cookie 讀取",
    },
    "zh-hans": {
      waiting: "等待检测",
      title: "PayForGPT 实时 PoW",
      powDifficulty: "PoW 难度",
      powRequired: "PoW 要求",
      turnstile: "Turnstile",
      persona: "Persona",
      exitRegion: "出口 / 节点",
      yes: "需要",
      no: "否",
      hide: "隐藏悬浮灯",
      probes: "降智探针",
      tiers: {
        relaxed: "宽松 5/5",
        loose: "偏松 4/5",
        moderate: "中等 3/5",
        strict: "偏严 2/5",
        severe: "严苛 1/5",
      },
      hint: "在 ChatGPT 发送消息或刷新后自动更新 · 零 Cookie 读取",
    },
    en: {
      waiting: "Waiting",
      title: "PayForGPT Live PoW",
      powDifficulty: "PoW Hex",
      powRequired: "PoW Req",
      turnstile: "Turnstile",
      persona: "Persona",
      exitRegion: "Exit / PoP",
      yes: "Yes",
      no: "No",
      hide: "Hide pill",
      probes: "Full probes",
      tiers: {
        relaxed: "Relaxed 5/5",
        loose: "Loose 4/5",
        moderate: "Moderate 3/5",
        strict: "Strict 2/5",
        severe: "Severe 1/5",
      },
      hint: "Updates passively on chat activity · Zero cookies read",
    },
  };

  function detectLang() {
    const raw = (navigator.language || "en").toLowerCase();
    if (raw.includes("tw") || raw.includes("hk") || raw.includes("mo") || raw.includes("hant")) {
      return "zh-hant";
    }
    if (raw.startsWith("zh")) {
      return "zh-hans";
    }
    return "en";
  }

  let currentLang = detectLang();
  let badgeEnabled = true;
  let expanded = false;
  let hostEl = null;
  let shadow = null;
  let traceInfo = { loc: null, colo: null };
  let liveSnapshot = null;

  function dict() {
    return I18N[currentLang] || I18N.en;
  }

  function sanitizeSnapshot(raw) {
    const difficulty =
      raw && typeof raw.difficulty === "string" && raw.difficulty.trim()
        ? raw.difficulty.trim().slice(0, 24)
        : null;
    const persona =
      raw && typeof raw.persona === "string" && raw.persona.trim()
        ? raw.persona.trim().slice(0, 48)
        : null;
    const loc =
      (raw && typeof raw.loc === "string" && raw.loc.trim()) ||
      (traceInfo.loc || null);
    const colo =
      (raw && typeof raw.colo === "string" && raw.colo.trim()) ||
      (traceInfo.colo || null);

    return {
      difficulty,
      required: Boolean(raw && raw.required),
      persona,
      turnstileRequired: Boolean(raw && raw.turnstileRequired),
      loc: loc ? loc.toUpperCase().slice(0, 8) : null,
      colo: colo ? colo.toUpperCase().slice(0, 8) : null,
      updatedAt: typeof raw?.updatedAt === "number" ? raw.updatedAt : Date.now(),
    };
  }

  function saveSnapshot(snapshot) {
    try {
      if (chrome && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [STORAGE_KEYS.LIVE_POW]: snapshot });
      }
    } catch {
      // Ignore if extension context invalidated
    }
  }

  function fetchSameOriginTrace() {
    return fetch("/cdn-cgi/trace", { credentials: "omit", cache: "no-store" })
      .then((res) => (res.ok ? res.text() : ""))
      .then((text) => {
        if (!text) return;
        const parsed = core.parseCloudflareTrace(text);
        if (parsed.loc || parsed.colo) {
          traceInfo = {
            loc: parsed.loc ? parsed.loc.toUpperCase() : null,
            colo: parsed.colo ? parsed.colo.toUpperCase() : null,
          };
          if (liveSnapshot) {
            liveSnapshot = sanitizeSnapshot({
              ...liveSnapshot,
              loc: traceInfo.loc || liveSnapshot.loc,
              colo: traceInfo.colo || liveSnapshot.colo,
            });
            saveSnapshot(liveSnapshot);
          }
          render();
        }
      })
      .catch(() => {
        // Silent fallback if trace is unreachable
      });
  }

  function ensureHost() {
    if (hostEl && document.documentElement.contains(hostEl)) return;
    if (!document.body) return;

    hostEl = document.createElement("div");
    hostEl.id = "payforgpt-pow-monitor-host";
    hostEl.style.cssText =
      "position:fixed;right:16px;bottom:18px;z-index:2147483640;font-family:-apple-system,BlinkMacSystemFont,'PingFang TC','PingFang SC','Segoe UI',sans-serif;";
    shadow = hostEl.attachShadow({ mode: "open" });

    shadow.innerHTML = `
      <style>
        :host { all: initial; }
        * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "PingFang TC", "PingFang SC", "Segoe UI", Roboto, sans-serif; }
        .wrap { position: relative; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
        .pill {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 6px 11px; border-radius: 999px;
          background: rgba(250, 248, 244, 0.96);
          color: #111827;
          border: 1px solid rgba(4, 120, 87, 0.28);
          box-shadow: 0 6px 20px rgba(15, 23, 42, 0.14), 0 1px 3px rgba(15, 23, 42, 0.08);
          font-size: 12px; font-weight: 600; line-height: 1;
          cursor: grab; user-select: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .pill:hover { border-color: #047857; box-shadow: 0 8px 24px rgba(4, 120, 87, 0.18); }
        .pill:active { cursor: grabbing; }
        .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; background: #9ca3af; }
        .dot.good { background: #059669; box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.2); }
        .dot.warn { background: #d97706; box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.2); }
        .dot.danger { background: #dc2626; box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.22); }
        .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, monospace; font-weight: 700; }
        .sep { color: #9ca3af; }
        .chev { color: #6b7280; font-size: 10px; margin-left: 1px; }
        .card {
          width: 254px; border-radius: 14px; padding: 12px;
          background: #faf8f4; color: #111827;
          border: 1px solid #d1d5db;
          box-shadow: 0 16px 38px rgba(15, 23, 42, 0.18);
          display: none;
        }
        .card.open { display: block; }
        .chead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
        .ctitle { font-size: 12px; font-weight: 800; color: #047857; }
        .tbadge { font-size: 10.5px; font-weight: 700; padding: 2px 7px; border-radius: 999px; border: 1px solid #e5e7eb; background: #ffffff; color: #374151; }
        .tbadge.good { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
        .tbadge.warn { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
        .tbadge.danger { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }
        .meter { display: grid; grid-template-columns: repeat(5, 1fr); gap: 3px; margin-bottom: 9px; }
        .seg { height: 5px; border-radius: 999px; background: #e5e7eb; }
        .seg.good { background: #047857; }
        .seg.warn { background: #d97706; }
        .seg.danger { background: #dc2626; }
        .kv { display: grid; grid-template-columns: 84px 1fr; gap: 5px 8px; font-size: 11.5px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 8px 9px; }
        .k { color: #6b7280; font-weight: 500; }
        .v { color: #111827; font-weight: 700; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .hint { margin-top: 7px; font-size: 10.5px; color: #6b7280; line-height: 1.4; }
        .actions { margin-top: 9px; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .link { font-size: 11px; font-weight: 700; color: #047857; text-decoration: underline; text-underline-offset: 2px; }
        .hide-btn { border: 1px solid #d1d5db; background: #ffffff; color: #4b5563; font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 6px; cursor: pointer; }
        .hide-btn:hover { border-color: #9ca3af; color: #111827; }
      </style>
      <div class="wrap">
        <div class="card" id="pfg-card">
          <div class="chead">
            <span class="ctitle" id="pfg-title"></span>
            <span class="tbadge" id="pfg-tier"></span>
          </div>
          <div class="meter" id="pfg-meter">
            <span class="seg"></span><span class="seg"></span><span class="seg"></span><span class="seg"></span><span class="seg"></span>
          </div>
          <div class="kv" id="pfg-kv"></div>
          <div class="hint" id="pfg-hint"></div>
          <div class="actions">
            <a class="link" id="pfg-link" target="_blank" rel="noopener noreferrer"></a>
            <button type="button" class="hide-btn" id="pfg-hide"></button>
          </div>
        </div>
        <button type="button" class="pill" id="pfg-pill" title="PayForGPT PoW Monitor">
          <span class="dot" id="pfg-dot"></span>
          <span id="pfg-pill-text"></span>
          <span class="chev" id="pfg-chev">▴</span>
        </button>
      </div>
    `;

    const pill = shadow.getElementById("pfg-pill");
    const hideBtn = shadow.getElementById("pfg-hide");

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origRight = 16;
    let origBottom = 18;

    pill.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      const rect = hostEl.getBoundingClientRect();
      origRight = Math.max(8, window.innerWidth - rect.right);
      origBottom = Math.max(8, window.innerHeight - rect.bottom);
      pill.setPointerCapture(e.pointerId);
    });

    pill.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      if (!moved) return;
      const nextRight = Math.min(Math.max(8, origRight - dx), window.innerWidth - 140);
      const nextBottom = Math.min(Math.max(8, origBottom - dy), window.innerHeight - 44);
      hostEl.style.right = `${Math.round(nextRight)}px`;
      hostEl.style.bottom = `${Math.round(nextBottom)}px`;
    });

    pill.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      try {
        pill.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (!moved) {
        expanded = !expanded;
        render();
      }
    });

    hideBtn.addEventListener("click", () => {
      badgeEnabled = false;
      expanded = false;
      try {
        chrome.storage.local.set({ [STORAGE_KEYS.BADGE_ENABLED]: false });
      } catch {
        // ignore
      }
      render();
    });

    document.body.appendChild(hostEl);
  }

  function render() {
    if (!badgeEnabled) {
      if (hostEl) hostEl.style.display = "none";
      return;
    }
    ensureHost();
    if (!hostEl || !shadow) return;
    hostEl.style.display = "block";

    const t = dict();
    const pow = liveSnapshot && liveSnapshot.difficulty ? core.classifyPow(liveSnapshot.difficulty) : null;
    const loc = (liveSnapshot && liveSnapshot.loc) || traceInfo.loc || null;
    const colo = (liveSnapshot && liveSnapshot.colo) || traceInfo.colo || null;
    const isRestricted = Boolean(loc && core.RESTRICTED_REGIONS.has(loc));

    let statusClass = "";
    if (isRestricted) statusClass = "danger";
    else if (pow) statusClass = pow.level;
    else if (loc) statusClass = "good";

    const dot = shadow.getElementById("pfg-dot");
    dot.className = `dot ${statusClass}`;

    const pillText = shadow.getElementById("pfg-pill-text");
    pillText.textContent = "";
    const powSpan = document.createElement("span");
    powSpan.textContent = "PoW: ";
    const valSpan = document.createElement("span");
    valSpan.className = "mono";
    valSpan.textContent = pow ? pow.hex : t.waiting;
    pillText.appendChild(powSpan);
    pillText.appendChild(valSpan);
    if (loc) {
      const sep = document.createElement("span");
      sep.className = "sep";
      sep.textContent = " · ";
      const locSpan = document.createElement("span");
      locSpan.textContent = loc;
      pillText.appendChild(sep);
      pillText.appendChild(locSpan);
    }

    const chev = shadow.getElementById("pfg-chev");
    chev.textContent = expanded ? "▾" : "▴";

    const card = shadow.getElementById("pfg-card");
    card.classList.toggle("open", expanded);

    shadow.getElementById("pfg-title").textContent = t.title;
    const tierEl = shadow.getElementById("pfg-tier");
    tierEl.textContent = pow ? t.tiers[pow.tier] : t.waiting;
    tierEl.className = `tbadge ${pow ? pow.level : ""}`;

    const segs = shadow.querySelectorAll("#pfg-meter .seg");
    segs.forEach((seg, idx) => {
      seg.className = "seg";
      if (pow && idx < pow.segs) {
        seg.classList.add(pow.level);
      }
    });

    const kv = shadow.getElementById("pfg-kv");
    kv.textContent = "";
    const rows = [
      [t.powDifficulty, pow ? `${pow.hex} (${pow.value})` : t.waiting],
      [t.exitRegion, loc ? `${loc}${colo ? " / " + colo : ""}` : "-"],
      [t.powRequired, liveSnapshot ? (liveSnapshot.required ? t.yes : t.no) : "-"],
      [t.turnstile, liveSnapshot ? (liveSnapshot.turnstileRequired ? t.yes : t.no) : "-"],
      [t.persona, liveSnapshot && liveSnapshot.persona ? liveSnapshot.persona : "-"],
    ];
    for (const [k, v] of rows) {
      const kEl = document.createElement("div");
      kEl.className = "k";
      kEl.textContent = k;
      const vEl = document.createElement("div");
      vEl.className = "v";
      vEl.textContent = v;
      kv.appendChild(kEl);
      kv.appendChild(vEl);
    }

    shadow.getElementById("pfg-hint").textContent = t.hint;
    const link = shadow.getElementById("pfg-link");
    const utmSource =
      typeof navigator !== "undefined" &&
      navigator.userAgent &&
      navigator.userAgent.includes("Edg/")
        ? "edge_addon"
        : "chrome_extension";
    link.textContent = t.probes;
    link.href = `https://payforgpt.com/tools/jiangzhi-check?lang=${currentLang}&utm_source=${utmSource}&utm_medium=content_badge&utm_campaign=env_pow_checker`;
    shadow.getElementById("pfg-hide").textContent = t.hide;
  }

  window.addEventListener("pfg-pow-update", (event) => {
    const detail = event && event.detail;
    if (!detail || typeof detail !== "object") return;
    liveSnapshot = sanitizeSnapshot(detail);
    saveSnapshot(liveSnapshot);
    render();
  });

  if (chrome && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      if (changes[STORAGE_KEYS.BADGE_ENABLED]) {
        badgeEnabled = changes[STORAGE_KEYS.BADGE_ENABLED].newValue !== false;
        render();
      }
      if (changes[STORAGE_KEYS.LANG] && I18N[changes[STORAGE_KEYS.LANG].newValue]) {
        currentLang = changes[STORAGE_KEYS.LANG].newValue;
        render();
      }
    });
  }

  function init() {
    try {
      chrome.storage.local.get(
        [STORAGE_KEYS.BADGE_ENABLED, STORAGE_KEYS.LANG, STORAGE_KEYS.LIVE_POW],
        (items) => {
          if (items && typeof items[STORAGE_KEYS.BADGE_ENABLED] === "boolean") {
            badgeEnabled = items[STORAGE_KEYS.BADGE_ENABLED];
          }
          if (items && items[STORAGE_KEYS.LANG] && I18N[items[STORAGE_KEYS.LANG]]) {
            currentLang = items[STORAGE_KEYS.LANG];
          }
          // Only pre-populate recent live snapshot (< 30 min) while waiting for fresh hook event
          const stored = items && items[STORAGE_KEYS.LIVE_POW];
          if (stored && typeof stored.updatedAt === "number" && Date.now() - stored.updatedAt < 30 * 60 * 1000) {
            liveSnapshot = sanitizeSnapshot(stored);
          }
          render();
          // Request any early capture from pow-hook.js (document_start)
          window.dispatchEvent(new CustomEvent("pfg-pow-request-latest"));
        }
      );
    } catch {
      render();
      window.dispatchEvent(new CustomEvent("pfg-pow-request-latest"));
    }

    fetchSameOriginTrace();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
