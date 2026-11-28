# PayForGPT AI Env & PoW Check (Chrome Extension)

Pure client-side, zero-tracking Chrome Manifest V3 extension for checking browser timezone/language consistency, Cloudflare edge exit region (`HK` / `MO` / `CN` vs supported regions), and interpreting ChatGPT `proofofwork.difficulty` hex strings — in both **繁體中文（港澳）** and **简体中文**.

- Web full version (6-dimension Env Check): <https://payforgpt.com/tools/env-check>
- Web full version (PoW + 5 capability probes): <https://payforgpt.com/tools/jiangzhi-check>
- Hong Kong & Macau team/company procurement guide: <https://payforgpt.com/zh-hant/region/hong-kong-macau-company-chatgpt-procurement-guide>
- Enterprise China VAT invoice & procurement hub: <https://payforgpt.com/qiye-caigou>

## Privacy & Security First

- **Zero permissions on browser tabs, cookies, history, or storage.**
- **Never reads or transmits** ChatGPT passwords, cookies, `Session JSON`, or conversation history.
- Only optionally calls the public Cloudflare diagnostic endpoint `https://www.cloudflare.com/cdn-cgi/trace` inside the user's own browser when the popup is opened.
- Independent third-party utility by PayForGPT; not affiliated with or endorsed by OpenAI.

## Local Install / Chrome Web Store Upload

1. Open `chrome://extensions/` and enable **Developer mode**.
2. Click **Load unpacked** and select this repository folder.
3. For Chrome Web Store submission, upload `dist/payforgpt-env-pow-checker-v1.0.0.zip` and copy store listing metadata from [STORE_LISTING.md](./STORE_LISTING.md) & [PRIVACY.md](./PRIVACY.md).
