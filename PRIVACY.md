# Privacy Policy — ChatGPT Env & Live PoW Monitor (PayForGPT)

**Last Updated**: 2026-12-03  
**Applies to**: Version 1.1.0+ (Chrome & Microsoft Edge Manifest V3 Extension)

1. **Zero Personal Data Collection**: This extension does **not** collect, store, sell, or transmit personally identifiable information (PII), browsing history, IP addresses, cookies, authentication headers, `Authorization` tokens, Session JSON, or ChatGPT conversation content.
2. **Passive Read-Only ChatGPT PoW Inspection**: On `https://chatgpt.com/*` and `https://chat.openai.com/*`, the bundled content script (`content/pow-hook.js`) passively inspects only JSON responses whose URL contains `sentinel/chat-requirements` (or `chat-requirements`). It extracts strictly four non-sensitive technical fields (`proofofwork.difficulty`, `proofofwork.required`, `persona`, `turnstile.required`) and never inspects request headers, cookies, or chat messages.
3. **Local-Only Browser Storage (`chrome.storage.local`)**: The extension stores only:
   - The latest sanitized PoW/exit snapshot (`difficulty`, `required`, `persona`, `turnstileRequired`, `loc`, `colo`, `updatedAt`) so the popup and floating pill stay in sync locally.
   - Your UI preferences (`pfg_badge_enabled` for showing/hiding the floating pill, and `pfg_lang` for `繁體` / `简体` / `EN`).
   All data remains strictly inside your local browser profile and is never synced or uploaded to any external server.
4. **Public Diagnostic Trace Requests**: When you open the popup, click "Re-check", or visit `chatgpt.com`, the extension performs a direct client-side HTTP GET request with `credentials: "omit"` to Cloudflare's public trace endpoint (`/cdn-cgi/trace`) solely to display the exit country code (`loc`), Cloudflare PoP (`colo`), and WARP status locally. No traffic is ever proxied or logged by PayForGPT servers.
5. **Local PNG Report Export**: Clicking "Export PNG Card" renders the 960×540 diagnostic card 100% locally via an in-memory HTML5 `<canvas>` and downloads the PNG directly to your device.
6. **Contact & Official Policy**: <https://payforgpt.com/privacy>
