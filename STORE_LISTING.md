# Chrome Web Store Listing Kit (Ready to Copy-Paste)

## 1. Extension Name (<= 45 chars recommended)
- **繁體中文（zh_TW / zh_HK）**：`ChatGPT 環境與降智自檢助手（簡繁雙語）`
- **简体中文（zh_CN）**：`ChatGPT 环境与降智自检助手（简繁双语）`
- **English**：`AI Env & PoW Difficulty Checker (PayForGPT)`

## 2. Short Description (<= 132 chars)
- **繁體中文**：`純本地零上傳！一鍵檢測當前出口地區（港澳/支援區）、時區一致性與 ChatGPT PoW 難度分級，幫助排查登入驗證與降智線索。`
- **简体中文**：`纯本地零上传！一键检测当前出口地区、时区一致性与 ChatGPT PoW 难度分级，辅助排查登录验证与降智线索。`
- **English**：`Local-only, zero-upload checker for exit region, timezone consistency & ChatGPT PoW difficulty tiers. Supports Traditional & Simplified Chinese.`

## 3. Official Website & Support URLs (Key Backlink Fields!)
- **Official URL / Homepage**: `https://payforgpt.com/`
- **Support URL**: `https://payforgpt.com/tools/env-check`
- **Privacy Policy URL**: `https://payforgpt.com/privacy`

## 4. Permission Justification (for Chrome Web Store Review)
- **Host Permission (`https://www.cloudflare.com/cdn-cgi/trace`)**: Used solely to fetch Cloudflare's public diagnostic trace text when the user opens the popup so the extension can display the user's current exit region code (`loc`) and Cloudflare POP (`colo`) locally. No cookies, tabs, or user credentials are accessed.
- **Single Purpose**: Provide a local-only network region, timezone consistency, and PoW difficulty hex interpreter for ChatGPT users.
- **Remote Code**: No remote code is used; all JS/CSS is bundled inside the extension package.
