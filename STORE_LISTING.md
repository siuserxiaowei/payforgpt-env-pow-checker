# Store Listing Kit — Chrome Web Store & Microsoft Edge Add-ons (v1.1.0)

Ready-to-paste metadata for both **Chrome Web Store** and **Microsoft Edge Add-ons**.

---

## 1. Extension Name (<= 55 chars recommended)

- **繁體中文（zh_TW / zh_HK）**：`ChatGPT 環境與實時 PoW 監測 — PayForGPT`
- **简体中文（zh_CN）**：`ChatGPT 环境与实时 PoW 监测 — PayForGPT`
- **English (en)**：`ChatGPT Env & Live PoW Monitor — PayForGPT`

---

## 2. Short Description (<= 132 chars)

- **繁體中文**：`純本地零上傳！在 chatgpt.com 實時監測 PoW 難度懸浮燈、檢測出口地區與時區一致性，支援本地匯出 PNG 診斷卡（繁/簡/EN）。`
- **简体中文**：`纯本地零上传！在 chatgpt.com 实时监测 PoW 难度悬浮灯、检测出口地区与时区一致性，支持本地导出 PNG 诊断卡（繁/简/EN）。`
- **English**：`Local-only live ChatGPT PoW difficulty monitor, exit region & timezone checker with PNG report export. Zero cookies, zero upload.`

---

## 3. Detailed Description

### 繁體中文（zh_TW / zh_HK）
PayForGPT 推出的獨立第三方瀏覽器擴充功能（Manifest V3），專為關注網絡出口品質、地區限制（港澳／內地 vs 支援地區）及 ChatGPT PoW 校驗強度的用戶與團隊設計。全程於本機運算，零 Cookie 讀取、零帳號接觸、零資料上傳。

**v1.1.0 核心功能：**
- **ChatGPT 實時 PoW 懸浮狀態燈**：在 `chatgpt.com` / `chat.openai.com` 右下角顯示可拖曳、可隱藏的 Shadow DOM 狀態膠囊（綠／黃／紅指示燈 + `PoW: 0x00ffff · JP`），無需開啟開發者工具即可掌握當前校驗強度。
- **出口地區與瀏覽器環境自檢**：直連 Cloudflare 公開 `/cdn-cgi/trace`（不附帶 Cookie），識別出口國家碼、邊緣節點（PoP）、WARP 狀態、時區一致性與自動化標記（webdriver）。
- **5 檔 PoW 難度解讀儀表盤**：自動同步實時捕獲的 `proofofwork.difficulty`，亦支援手動輸入（相容 `0x00ffff` 及 Sentinel 6 位短前綴如 `000032`），以社群經驗 5 檔視覺化呈現。
- **一鍵匯出檢測卡片（PNG）**：純本地 Canvas 渲染 960×540 高清診斷報告卡，方便在社群或團隊內分享排查（不含任何個人 IP 或帳號資訊）。
- **繁體／简体／English 三語切換**：自動偵測瀏覽器語言，一鍵切換並同步至頁面懸浮燈。

**免責聲明**：本擴充功能為 PayForGPT 獨立第三方工具，非 OpenAI 官方產品，所有結果僅供本地網絡與社群經驗參考。

### 简体中文（zh_CN）
PayForGPT 推出的独立第三方浏览器扩展（Manifest V3），专为关注网络出口质量、地区限制与 ChatGPT PoW 校验强度的开发者与团队打造。全程纯本地运行，零 Cookie 读取、零账号接触、零数据上传。

**v1.1.0 核心功能：**
- **ChatGPT 实时 PoW 悬浮状态灯**：在 `chatgpt.com` / `chat.openai.com` 右下角展示可拖拽、可一键隐藏的 Shadow DOM 状态胶囊（绿／黄／红指示灯 + `PoW: 0x00ffff · JP`），无需打开 DevTools 即可实时查看当前 PoW 难度。
- **出口地区与环境一致性自检**：直连 Cloudflare 公开 `/cdn-cgi/trace`（`credentials: "omit"`），本地检测出口国家码、边缘节点（PoP）、WARP 状态、浏览器时区一致性与 `webdriver` 自动化标记。
- **5 档 PoW 难度仪表盘**：自动同步实时捕获值，同时支持手动输入 `0x00ffff` 或 Sentinel 6 位短前缀（如 `000032`）进行本地分级解读。
- **纯本地导出检测卡片（PNG）**：通过本地 Canvas 生成 960×540 诊断报告卡，便于在 Linux.do、V2EX 或团队群聊中分享排查，不泄露 IP 或账号信息。
- **繁體 / 简体 / EN 三语无缝切换**：自动识别浏览器语言并支持一键切换。

**免责声明**：独立第三方诊断工具，与 OpenAI 无隶属或背书关系；PoW 分级源自社区经验参考，不代表官方风控结论。

### English (en)
An independent, privacy-first Manifest V3 extension by PayForGPT for Chrome and Microsoft Edge. Monitor ChatGPT's live Proof-of-Work (`proofofwork.difficulty`) tier passively, verify exit region / Cloudflare PoP / WARP / timezone consistency, and export clean local PNG diagnostic cards — with zero cookies read and zero cloud uploads.

**What's in v1.1.0:**
- **Passive Live PoW Floating Pill on ChatGPT**: A sleek, draggable, hideable Shadow DOM status pill in the bottom-right corner of `chatgpt.com` and `chat.openai.com` displaying live PoW hex difficulty and exit region (`PoW: 0x00ffff · JP`).
- **Local Exit & Browser Env Check**: Queries Cloudflare's public `/cdn-cgi/trace` directly (`credentials: "omit"`) to inspect exit country code, Cloudflare PoP, WARP status, timezone/region consistency, and `navigator.webdriver` flags.
- **5-Tier PoW Difficulty Analyzer**: Auto-fills live captures or parses manually pasted hex strings (supporting both classic values like `0x00ffff` and short Sentinel prefixes like `000032`).
- **Local PNG Diagnostic Card Export**: Renders a crisp 960×540 shareable PNG report 100% locally via `<canvas>` (no IP, no account info, no upload).
- **Trilingual UI (Traditional Chinese / Simplified Chinese / English)**: Auto-detects browser locale with 1-click switching.

**Disclaimer**: Independent third-party utility by PayForGPT. Not affiliated with or endorsed by OpenAI.

---

## 4. Official Website, Support & Privacy URLs

- **Official Website / Homepage**: `https://payforgpt.com/`
- **Support URL**: `https://payforgpt.com/tools/env-check`
- **Privacy Policy URL**: `https://payforgpt.com/privacy`
- **Category**: Developer Tools (or Productivity)

---

## 5. Chrome Web Store & Microsoft Edge Add-ons Review Justifications

### Single Purpose Statement
Provide a local-only network exit checker, passive ChatGPT PoW difficulty monitor, and local PNG diagnostic report exporter for ChatGPT users.

### Permission Justifications
1. **`storage` (`chrome.storage.local`)**:
   - Used exclusively to store: (a) the latest non-sensitive PoW diagnostic snapshot (`difficulty`, `required`, `persona`, `turnstileRequired`, `loc`, `colo`, `updatedAt`) so the popup can display live captures from an open ChatGPT tab, (b) the user's floating badge visibility preference (`pfg_badge_enabled`), and (c) the user's selected UI language (`pfg_lang`). No PII, cookies, tokens, or chat messages are ever stored.
2. **Host Permission (`https://www.cloudflare.com/cdn-cgi/trace`)**:
   - Used solely to send a credential-free (`credentials: "omit"`) GET request to Cloudflare's public diagnostic trace endpoint when the user opens the popup or clicks Re-check, displaying the user's current exit region code (`loc`), Cloudflare PoP (`colo`), and WARP status locally.
3. **Content Scripts on `https://chatgpt.com/*` and `https://chat.openai.com/*`**:
   - `content/pow-hook.js` (`world: "MAIN"`, `run_at: "document_start"`): Passively wraps `window.fetch` strictly to clone and read JSON responses whose URL contains `sentinel/chat-requirements` (or `chat-requirements`). It extracts **only** 4 non-sensitive diagnostic fields (`proofofwork.difficulty`, `proofofwork.required`, `persona`, `turnstile.required`) and dispatches them via a local `CustomEvent`. It never inspects request headers, `Authorization`, cookies, Session JSON, or chat conversation payloads.
   - `content/badge.js` (`world: "ISOLATED"`, `run_at: "document_idle"`): Listens for that local event, fetches same-origin `/cdn-cgi/trace` with `credentials: "omit"` for exit `loc`/`colo`, renders an optional hideable Shadow DOM status pill, and writes only the sanitized 7-field snapshot to `chrome.storage.local`.
4. **Remote Code**:
   - None. All JavaScript, CSS, and icon assets are bundled directly inside the extension package (`dist/payforgpt-env-pow-checker-v1.1.0.zip`).

---

## 6. Edge Add-ons Partner Center Checklist

- **Package Upload**: `dist/payforgpt-env-pow-checker-v1.1.0.zip` (Manifest V3 with built-in `_locales/{zh_CN,zh_TW,en}/messages.json` — automatically localizes store name & short description on both Chrome and Microsoft Edge).
- **Edge Store Logo (300×300, 24-bit RGB PNG)**: `store-assets/store-logo-300x300.png` (Chrome uses `icons/icon-128.png` automatically).
- **Screenshots (1280×800, 24-bit RGB PNG)**:
  1. `store-assets/screenshot-1-env-check-1280x800.png` — Live Floating Pill on ChatGPT + Env Check
  2. `store-assets/screenshot-2-pow-check-1280x800.png` — PoW Difficulty Meter + Local PNG Card Export
  3. `store-assets/screenshot-3-trilingual-privacy-1280x800.png` — Trilingual UI (繁/简/EN) & Zero-Cookie Privacy Guarantee
- **Small Promo Tile (440×280, 24-bit RGB PNG)**:
  - `store-assets/small-promo-tile-440x280.png`
- **Large / Marquee Promo Tile (1400×560, 24-bit RGB PNG)**:
  - `store-assets/large-promo-tile-1400x560.png`
- **Notes for Certification (Edge Partner Center)**:
  > This extension is 100% local and read-only. To test: (1) Open the extension popup to verify Cloudflare trace exit detection, trilingual switcher (繁體 / 简体 / EN), PoW difficulty analyzer, and local PNG card download; (2) Visit `https://chatgpt.com` (logged in or anonymous) to verify the unobtrusive bottom-right Shadow DOM pill displays live PoW status and can be toggled on/off from the popup. Zero user data or credentials are collected or transmitted.

---

## 7. Microsoft Edge Partner Center 专属上架填写字段

- **Search Terms（最多 7 个关键词，建议逐条填入）**：
  1. `ChatGPT降智检测`
  2. `ChatGPT PoW`
  3. `ChatGPT环境自检`
  4. `OpenAI风控检测`
  5. `Cloudflare出口检测`
  6. `ChatGPT Sentinel`
  7. `PayForGPT`
- **YouTube Video URL 填写提示**：
  - **留空，严禁填写带广告/引流或营销风险的 YouTube 链接**。Edge Partner Center 视频链接为选填项，国内访问受限且外链广告检测容易触发退审，直接提交本仓库提供的 1280×800 静态截图与 Promotional Tiles 即可。
- **`MAIN` World 只读认证说明（提交给 Edge 审核团队的 Technical Justification）**：
  > **Why `content/pow-hook.js` uses `world: "MAIN"` at `document_start`**:
  > Standard `ISOLATED` world content scripts cannot observe page-initiated `window.fetch` / `XMLHttpRequest` response payloads. To passively read ChatGPT's Sentinel Proof-of-Work challenge difficulty without requiring invasive `webRequest` or `debugger` permissions, `content/pow-hook.js` runs strictly in read-only passive mode:
  > 1. It wraps `window.fetch` / `XMLHttpRequest.prototype.open` solely to observe responses whose URL contains `sentinel/chat-requirements` (or `chat-requirements`).
  > 2. It clones (`response.clone()`) the response without modifying, delaying, or blocking the original request or response.
  > 3. It extracts **only 4 non-sensitive diagnostic fields** (`proofofwork.difficulty`, `proofofwork.required`, `persona`, `turnstile.required`) and sends them via a local `CustomEvent("pfg-pow-update")` to the `ISOLATED` world UI script (`content/badge.js`).
  > 4. It **never** reads, inspects, stores, or transmits `Authorization` headers, cookies, `Session JSON`, user prompts, or chat replies, and never communicates with any PayForGPT server.
- **UTM 流量归因说明**：
  - 弹窗页脚与页面悬浮胶囊跳转官网工具时，自动通过 `navigator.userAgent.includes("Edg/")` 判断浏览器来源：Microsoft Edge 环境下自动附加 `utm_source=edge_addon`（弹窗为 `utm_medium=extension_popup`，悬浮胶囊为 `utm_medium=content_badge`，`utm_campaign=env_pow_checker`），Chrome 环境下自动附加 `utm_source=chrome_extension`。
