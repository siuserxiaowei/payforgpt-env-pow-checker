# Privacy Policy — ChatGPT Env & PoW Check (PayForGPT)

**Last Updated**: 2026-11-28

1. **No Personal Data Collection**: This extension does not collect, store, sell, or transmit personally identifiable information, browsing history, cookies, authentication tokens, Session JSON, or ChatGPT conversations.
2. **Local-Only Processing**: Browser timezone, language settings, and any `proofofwork.difficulty` hex value manually entered by the user are processed 100% locally inside the extension popup.
3. **Public Diagnostic Endpoint**: When the user opens the popup or clicks "Re-check", the extension sends a direct client-side HTTP GET request to Cloudflare's public trace endpoint (`https://www.cloudflare.com/cdn-cgi/trace`) solely to display the current exit country code (`loc`), edge node (`colo`), and WARP status locally. No data is relayed through PayForGPT servers.
4. **Contact**: Official site `https://payforgpt.com/privacy`.
