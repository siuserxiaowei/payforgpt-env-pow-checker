#!/usr/bin/env python3
"""Render exact Chrome Web Store & Microsoft Edge Add-ons 24-bit RGB PNG assets using headless Google Chrome + Pillow."""
import base64
import subprocess
import tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "store-assets"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def data_uri_png(path: Path) -> str:
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def base_styles() -> str:
    return """
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      font-family: "PingFang TC", "PingFang SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    """


def screenshot_1_html(icon_uri: str) -> str:
    """Screenshot 1: Live Floating Pill on ChatGPT + Env Check (1280x800)."""
    return f"""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 1280px; height: 800px;
  background: radial-gradient(circle at 84% 18%, #d1fae5 0%, #faf8f4 46%, #f3efe6 100%);
  color: #111827;
  display: flex; align-items: center; justify-content: space-between;
  padding: 50px 64px;
  position: relative;
}}
.left {{
  width: 650px;
  display: flex; flex-direction: column; gap: 18px;
}}
.pill-top {{
  display: inline-flex; align-items: center; gap: 10px;
  width: fit-content;
  padding: 8px 16px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 14.5px; font-weight: 700;
}}
.pill-top img {{ width: 22px; height: 22px; border-radius: 5px; }}
h1 {{
  font-size: 44px; line-height: 1.2; font-weight: 800; letter-spacing: -0.02em;
  color: #0f172a;
}}
h1 span {{ color: #047857; }}
.sub {{
  font-size: 18.5px; line-height: 1.55; color: #374151; font-weight: 500;
}}
/* Simulated ChatGPT corner with live floating pill */
.chat-preview {{
  margin-top: 4px;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 16px;
  padding: 16px 18px;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
  position: relative;
}}
.chat-bar {{
  display: flex; align-items: center; justify-content: space-between;
  padding-bottom: 10px; border-bottom: 1px solid #f3f4f6;
  font-size: 13px; font-weight: 700; color: #4b5563;
}}
.chat-dots {{ display: flex; gap: 6px; }}
.chat-dots span {{ width: 9px; height: 9px; border-radius: 50%; background: #e5e7eb; }}
.chat-msg {{
  margin-top: 12px;
  background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px;
  padding: 12px 14px; font-size: 13.5px; color: #374151; line-height: 1.5;
}}
.floating-row {{
  margin-top: 14px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
}}
.floating-caption {{
  font-size: 13px; color: #065f46; font-weight: 700;
}}
.live-pill-demo {{
  display: inline-flex; align-items: center; gap: 8px;
  padding: 8px 14px; border-radius: 999px;
  background: #faf8f4;
  border: 1.5px solid #047857;
  box-shadow: 0 8px 20px rgba(4, 120, 87, 0.18);
  font-size: 13px; font-weight: 700; color: #111827;
}}
.live-pill-demo .dot {{
  width: 9px; height: 9px; border-radius: 50%; background: #059669;
  box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.22);
}}
.live-pill-demo .mono {{ font-family: ui-monospace, Menlo, monospace; font-weight: 800; color: #047857; }}

.features {{
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
}}
.feat {{
  background: rgba(255,255,255,0.9);
  border: 1px solid #e5e7eb; border-radius: 14px;
  padding: 13px 15px;
}}
.feat-title {{ font-size: 15px; font-weight: 800; color: #111827; }}
.feat-desc {{ font-size: 13px; color: #4b5563; margin-top: 3px; line-height: 1.45; }}
.brand-foot {{ font-size: 14px; color: #4b5563; font-weight: 600; }}
.brand-foot strong {{ color: #047857; }}

/* Realistic v1.1.0 Popup Mockup */
.popup-shell {{
  width: 452px;
  background: #faf8f4;
  border-radius: 20px;
  border: 1px solid #d1d5db;
  box-shadow: 0 28px 60px rgba(6, 95, 70, 0.18), 0 8px 20px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}}
.topbar {{
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.brand {{ display: flex; align-items: center; gap: 9px; }}
.brand img {{ width: 28px; height: 28px; border-radius: 7px; }}
.b-title {{ font-size: 15px; font-weight: 800; color: #111827; }}
.b-sub {{ font-size: 11.5px; color: #4b5563; }}
.lang {{
  display: inline-flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #faf8f4;
}}
.lang span {{ padding: 4px 8px; font-size: 11.5px; font-weight: 700; color: #4b5563; }}
.lang span.active {{ background: #047857; color: #ffffff; }}
.tabs {{
  display: grid; grid-template-columns: 1fr 1fr; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.tab {{ text-align: center; padding: 11px 8px; font-size: 13.5px; font-weight: 700; color: #4b5563; border-bottom: 3px solid transparent; }}
.tab.active {{ color: #047857; border-bottom-color: #047857; }}
.body {{ padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }}
.live-banner {{
  background: #ecfdf5; border: 1px solid #6ee7b7; border-radius: 12px; padding: 10px 12px;
}}
.lb-head {{ display: flex; align-items: center; justify-content: space-between; }}
.lb-title {{ display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 800; color: #065f46; }}
.lb-dot {{ width: 8px; height: 8px; border-radius: 50%; background: #059669; }}
.lb-btn {{ background: #ffffff; border: 1px solid #6ee7b7; color: #047857; font-size: 11px; font-weight: 800; padding: 2px 9px; border-radius: 999px; }}
.lb-pills {{ margin-top: 7px; display: flex; gap: 6px; flex-wrap: wrap; }}
.lb-pill {{ background: #ffffff; border: 1px solid rgba(6,95,70,0.16); padding: 2px 8px; border-radius: 6px; font-size: 11.5px; font-weight: 700; color: #111827; }}
.lb-pill.mono {{ font-family: ui-monospace, Menlo, monospace; }}
.toggle-row {{
  display: flex; align-items: center; justify-content: space-between;
  background: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 9px 12px;
}}
.tg-t {{ font-size: 12.5px; font-weight: 700; color: #111827; }}
.tg-s {{ font-size: 11px; color: #4b5563; }}
.tg-sw {{ width: 38px; height: 20px; border-radius: 999px; background: #047857; position: relative; }}
.tg-sw::after {{ content: ""; position: absolute; right: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: #ffffff; }}
.card {{ background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 14px; }}
.card-head {{ display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }}
.card-title {{ font-size: 14px; font-weight: 800; color: #111827; }}
.btn {{ background: #047857; color: #ffffff; font-size: 12px; font-weight: 700; padding: 6px 12px; border-radius: 8px; }}
.kv {{ display: grid; grid-template-columns: 128px 1fr; gap: 7px 10px; font-size: 12.5px; }}
.kv .k {{ color: #4b5563; font-weight: 500; }}
.kv .v {{ color: #111827; font-weight: 700; }}
.kv .v.good {{ color: #047857; }}
.verdict {{
  margin-top: 10px; padding: 10px 11px; border-radius: 10px;
  background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46;
  font-size: 12px; line-height: 1.5; font-weight: 600;
}}
.foot {{
  padding: 11px 16px 13px; background: #ffffff; border-top: 1px solid #e5e7eb;
}}
.flinks {{ display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 700; color: #047857; text-decoration: underline; text-underline-offset: 3px; }}
.fnote {{ margin-top: 6px; text-align: center; font-size: 11.5px; color: #4b5563; }}
</style></head><body>
  <div class="left">
    <div class="pill-top"><img src="{icon_uri}" /> PayForGPT v1.1 · ChatGPT 實時 PoW 監測</div>
    <h1><span>ChatGPT 實時 PoW 懸浮燈</span><br/>與出口環境一鍵自檢</h1>
    <p class="sub">無需打開開發者工具！在 chatgpt.com 被動捕獲實時 proofofwork.difficulty，同時核查出口地區、Cloudflare 節點與時區一致性。</p>

    <div class="chat-preview">
      <div class="chat-bar">
        <span>chatgpt.com — Live Passive Monitor</span>
        <div class="chat-dots"><span></span><span></span><span></span></div>
      </div>
      <div class="chat-msg">
        Shadow DOM 輕量級懸浮膠囊可拖曳、可隱藏，僅被動讀取 sentinel/chat-requirements 難度欄位，不干擾任何對話操作。
      </div>
      <div class="floating-row">
        <span class="floating-caption">↘ 頁面右下角實時狀態膠囊</span>
        <div class="live-pill-demo">
          <span class="dot"></span>
          <span>PoW: <span class="mono">0x00ffff</span> · JP</span>
          <span>▴</span>
        </div>
      </div>
    </div>

    <div class="features">
      <div class="feat">
        <div class="feat-title">實時同步至 Popup 看板</div>
        <div class="feat-desc">即時顯示 PoW 十六進位值、Turnstile 與出口節點，一鍵跳轉五檔深度解讀。</div>
      </div>
      <div class="feat">
        <div class="feat-title">受限出口與高風險節點預警</div>
        <div class="feat-desc">識別 HK / MO / CN 受限區、高爭議 PoP、WARP 與 webdriver 自動化標記。</div>
      </div>
    </div>

    <div class="brand-foot">官方網頁版 6 維自檢：<strong>payforgpt.com/tools/env-check</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 環境與實時 PoW 監測</div>
          <div class="b-sub">純本地零上傳 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span class="active">繁體</span><span>简体</span><span>EN</span></div>
    </div>
    <div class="tabs">
      <div class="tab active">出口與環境自檢</div>
      <div class="tab">PoW 難度解讀</div>
    </div>
    <div class="body">
      <div class="live-banner">
        <div class="lb-head">
          <div class="lb-title"><span class="lb-dot"></span>Live ChatGPT PoW · 剛剛</div>
          <span class="lb-btn">解讀 →</span>
        </div>
        <div class="lb-pills">
          <span class="lb-pill mono">0x00ffff</span>
          <span class="lb-pill">偏鬆 4/5</span>
          <span class="lb-pill">JP / NRT</span>
        </div>
      </div>
      <div class="toggle-row">
        <div>
          <div class="tg-t">顯示頁面懸浮燈</div>
          <div class="tg-s">在 chatgpt.com 右下角顯示非侵入式狀態膠囊</div>
        </div>
        <div class="tg-sw"></div>
      </div>
      <div class="card">
        <div class="card-head">
          <div class="card-title">本地瀏覽器與出口線索</div>
          <div class="btn">重新檢測</div>
        </div>
        <div class="kv">
          <div class="k">偵測出口地區</div><div class="v good">JP（支援地區）</div>
          <div class="k">Cloudflare 節點</div><div class="v">NRT</div>
          <div class="k">WARP 狀態</div><div class="v">off</div>
          <div class="k">瀏覽器時區</div><div class="v">Asia/Tokyo (UTC+9)</div>
          <div class="k">自動化 / WebRTC</div><div class="v">正常（非自動化）</div>
        </div>
        <div class="verdict">
          偵測出口為 JP（常見支援地區）。瀏覽器時區、語言與節點狀態正常，仍建議避免頻繁切換多國共用節點。
        </div>
      </div>
    </div>
    <div class="foot">
      <div class="flinks">
        <span>網頁版 6 維自檢</span>
        <span>完整降智探針</span>
        <span>港澳與企業開票</span>
      </div>
      <div class="fnote">獨立第三方工具 · 非 OpenAI 官方</div>
    </div>
  </div>
</body></html>"""


def screenshot_2_html(icon_uri: str) -> str:
    """Screenshot 2: PoW Difficulty Meter + Local PNG Card Export (1280x800)."""
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 1280px; height: 800px;
  background: radial-gradient(circle at 16% 84%, #d1fae5 0%, #faf8f4 48%, #f3efe6 100%);
  color: #111827;
  display: flex; align-items: center; justify-content: space-between;
  padding: 50px 64px;
}}
.left {{
  width: 650px;
  display: flex; flex-direction: column; gap: 18px;
}}
.pill-top {{
  display: inline-flex; align-items: center; gap: 10px;
  width: fit-content;
  padding: 8px 16px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 14.5px; font-weight: 700;
}}
.pill-top img {{ width: 22px; height: 22px; border-radius: 5px; }}
h1 {{
  font-size: 44px; line-height: 1.2; font-weight: 800; letter-spacing: -0.02em;
  color: #0f172a;
}}
h1 span {{ color: #047857; }}
.sub {{
  font-size: 18px; line-height: 1.55; color: #374151; font-weight: 500;
}}
/* Mini preview of exported 960x540 PNG Share Card */
.png-card-preview {{
  background: #faf8f4;
  border: 1.5px solid #047857;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 14px 32px rgba(4, 120, 87, 0.14);
}}
.png-bar {{
  height: 7px;
  background: linear-gradient(90deg, #047857 0%, #0f766e 100%);
}}
.png-inner {{
  padding: 16px 20px;
}}
.png-top {{
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;
}}
.png-title {{ font-size: 16px; font-weight: 800; color: #111827; }}
.png-badge {{
  font-size: 11.5px; font-weight: 800; color: #065f46;
  background: #ecfdf5; border: 1px solid #6ee7b7; padding: 3px 10px; border-radius: 999px;
}}
.png-grid {{
  display: grid; grid-template-columns: 1.15fr 1fr; gap: 14px;
}}
.png-box {{
  background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 12px 14px;
}}
.png-hex {{ font-family: ui-monospace, Menlo, monospace; font-size: 28px; font-weight: 800; color: #0f172a; }}
.png-tier {{ display: inline-block; margin-top: 4px; font-size: 12px; font-weight: 800; color: #065f46; background: #ecfdf5; padding: 2px 9px; border-radius: 999px; }}
.png-meter {{ margin-top: 10px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }}
.png-seg {{ height: 7px; border-radius: 999px; background: #e5e7eb; }}
.png-seg.on {{ background: #047857; }}
.png-kv {{ display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; }}
.png-kv div {{ display: flex; justify-content: space-between; }}
.png-kv span {{ color: #6b7280; }}
.png-kv strong {{ color: #111827; }}
.png-foot {{
  margin-top: 10px; padding-top: 8px; border-top: 1px solid #e5e7eb;
  display: flex; justify-content: space-between; font-size: 11.5px; color: #6b7280;
}}
.png-foot strong {{ color: #047857; font-family: ui-monospace, Menlo, monospace; }}

.tiers-strip {{
  display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px;
}}
.tchip {{
  background: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 8px 10px; text-align: center;
}}
.tchip .tn {{ font-size: 13px; font-weight: 800; }}
.tchip .th {{ font-family: ui-monospace, Menlo, monospace; font-size: 11px; color: #4b5563; margin-top: 2px; }}
.tchip.g .tn {{ color: #047857; }}
.tchip.w .tn {{ color: #d97706; }}
.tchip.d .tn {{ color: #dc2626; }}

.brand-foot {{ font-size: 14px; color: #4b5563; font-weight: 600; }}
.brand-foot strong {{ color: #047857; }}

/* Popup Tab 2 */
.popup-shell {{
  width: 452px;
  background: #faf8f4;
  border-radius: 20px;
  border: 1px solid #d1d5db;
  box-shadow: 0 28px 60px rgba(6, 95, 70, 0.18), 0 8px 20px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}}
.topbar {{
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.brand {{ display: flex; align-items: center; gap: 9px; }}
.brand img {{ width: 28px; height: 28px; border-radius: 7px; }}
.b-title {{ font-size: 15px; font-weight: 800; color: #111827; }}
.b-sub {{ font-size: 11.5px; color: #4b5563; }}
.lang {{
  display: inline-flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #faf8f4;
}}
.lang span {{ padding: 4px 8px; font-size: 11.5px; font-weight: 700; color: #4b5563; }}
.lang span.active {{ background: #047857; color: #ffffff; }}
.tabs {{
  display: grid; grid-template-columns: 1fr 1fr; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.tab {{ text-align: center; padding: 11px 8px; font-size: 13.5px; font-weight: 700; color: #4b5563; border-bottom: 3px solid transparent; }}
.tab.active {{ color: #047857; border-bottom-color: #047857; }}
.body {{ padding: 16px; }}
.card {{ background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 15px; }}
.card-title {{ font-size: 14.5px; font-weight: 800; color: #111827; }}
.card-desc {{ margin-top: 5px; margin-bottom: 11px; font-size: 12.5px; color: #4b5563; line-height: 1.5; }}
.input-row {{ display: flex; gap: 8px; }}
.fake-input {{
  flex: 1; border: 1.5px solid #047857; border-radius: 8px; padding: 7px 11px;
  font-family: ui-monospace, Menlo, monospace; font-size: 14px; font-weight: 700; color: #111827;
}}
.btn {{ background: #047857; color: #ffffff; font-size: 13px; font-weight: 700; padding: 7px 15px; border-radius: 8px; display: flex; align-items: center; }}
.samples {{ margin-top: 9px; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 11.5px; color: #4b5563; }}
.chip {{ border: 1px solid #e5e7eb; background: #faf8f4; padding: 3px 8px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 11.5px; color: #111827; }}
.chip.live {{ border-color: #047857; background: #ecfdf5; color: #065f46; font-weight: 800; }}
.verdict {{
  margin-top: 12px; padding: 11px 12px; border-radius: 10px;
  background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46;
  font-size: 12.5px; line-height: 1.5; font-weight: 600;
}}
.meter {{ margin-top: 11px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }}
.seg {{ height: 7px; border-radius: 999px; background: #e5e7eb; }}
.seg.on {{ background: #047857; }}
.export-row {{
  margin-top: 13px; padding-top: 12px; border-top: 1px solid #e5e7eb;
  display: flex; align-items: center; justify-content: space-between;
}}
.btn-out {{
  border: 1.5px solid #047857; background: #ecfdf5; color: #047857;
  font-size: 12.5px; font-weight: 800; padding: 7px 13px; border-radius: 8px;
}}
.exp-hint {{ font-size: 11.5px; color: #4b5563; }}
.note {{ margin-top: 10px; font-size: 11.5px; color: #4b5563; line-height: 1.5; }}
.foot {{
  padding: 12px 16px 14px; background: #ffffff; border-top: 1px solid #e5e7eb;
}}
.flinks {{ display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 700; color: #047857; text-decoration: underline; text-underline-offset: 3px; }}
.fnote {{ margin-top: 6px; text-align: center; font-size: 11.5px; color: #4b5563; }}
</style></head><body>
  <div class="left">
    <div class="pill-top"><img src="{icon_uri}" /> 5 档 PoW 难度解析 · 一键导出 PNG 诊断卡</div>
    <h1><span>5 档 PoW 强度仪表盘</span><br/>纯本地导出 960×540 报告卡</h1>
    <p class="sub">自动填充 ChatGPT 实时捕获值，同时兼容 0x00ffff 与 Sentinel 短前缀（如 000032）。支持浏览器本地 Canvas 一键生成高清 PNG 卡片，方便群聊与社区排查分享。</p>

    <div class="png-card-preview">
      <div class="png-bar"></div>
      <div class="png-inner">
        <div class="png-top">
          <div class="png-title">ChatGPT 环境与 PoW 检测报告 (PNG Export)</div>
          <span class="png-badge">● ChatGPT 实时捕获</span>
        </div>
        <div class="png-grid">
          <div class="png-box">
            <div class="png-hex">0x00ffff</div>
            <div class="png-tier">偏松 (4/5) · dec 65535</div>
            <div class="png-meter">
              <div class="png-seg on"></div><div class="png-seg on"></div><div class="png-seg on"></div><div class="png-seg on"></div><div class="png-seg"></div>
            </div>
          </div>
          <div class="png-box png-kv">
            <div><span>出口 / 节点</span><strong>JP / NRT</strong></div>
            <div><span>WARP 状态</span><strong>off</strong></div>
            <div><span>时区设置</span><strong>Asia/Tokyo</strong></div>
            <div><span>检测时间</span><strong>2026-12-03</strong></div>
          </div>
        </div>
        <div class="png-foot">
          <span>纯本地 Canvas 渲染 · 零 Cookie 上传</span>
          <strong>payforgpt.com/tools/jiangzhi-check</strong>
        </div>
      </div>
    </div>

    <div class="tiers-strip">
      <div class="tchip g"><div class="tn">宽松 5/5</div><div class="th">&gt;= 0x10000</div></div>
      <div class="tchip g"><div class="tn">偏松 4/5</div><div class="th">0x4000–ffff</div></div>
      <div class="tchip w"><div class="tn">中等 3/5</div><div class="th">0x1000–3fff</div></div>
      <div class="tchip w"><div class="tn">偏严 2/5</div><div class="th">0x0400–0fff</div></div>
      <div class="tchip d"><div class="tn">严苛 1/5</div><div class="th">&lt; 0x0400</div></div>
    </div>

    <div class="brand-foot">完整 5 道能力探针网页版：<strong>payforgpt.com/tools/jiangzhi-check</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 环境与实时 PoW 监测</div>
          <div class="b-sub">纯本地零上传 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span>繁體</span><span class="active">简体</span><span>EN</span></div>
    </div>
    <div class="tabs">
      <div class="tab">出口与环境自检</div>
      <div class="tab active">PoW 难度解读</div>
    </div>
    <div class="body">
      <div class="card">
        <div class="card-title">输入 PoW difficulty 十六进制值</div>
        <div class="card-desc">已支持自动同步 ChatGPT 实时捕获值，也可手动粘贴 proofofwork.difficulty 本地解读。</div>
        <div class="input-row">
          <div class="fake-input">0x00ffff</div>
          <div class="btn">解读</div>
        </div>
        <div class="samples">
          <span>示例：</span>
          <span class="chip live">实时：0x00ffff</span>
          <span class="chip">0x01ffff</span>
          <span class="chip">0x001800</span>
          <span class="chip">000032</span>
        </div>
        <div class="verdict">
          偏松（0x4000–0xffff）(0x00ffff / dec 65535) — 属于社区日常常见区间，通常无需仅因该数值更换网络出口。
        </div>
        <div class="meter">
          <div class="seg on"></div><div class="seg on"></div><div class="seg on"></div><div class="seg on"></div><div class="seg"></div>
        </div>
        <div class="export-row">
          <span class="btn-out">导出检测卡片 (PNG)</span>
          <span class="exp-hint">纯本地 Canvas 渲染 · 960×540</span>
        </div>
      </div>
      <div class="note">强度分级源自社区经验参考，不等于官方账号标记结果；完整 5 道能力探针题请使用网页版工具。</div>
    </div>
    <div class="foot">
      <div class="flinks">
        <span>网页版 6 维自检</span>
        <span>完整降智探针</span>
        <span>企业开票与采购</span>
      </div>
      <div class="fnote">独立第三方工具 · 非 OpenAI 官方</div>
    </div>
  </div>
</body></html>"""


def screenshot_3_html(icon_uri: str) -> str:
    """Screenshot 3: Trilingual (繁體/简体/EN) & Zero-Cookie Privacy Guarantee (1280x800)."""
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 1280px; height: 800px;
  background: radial-gradient(circle at 80% 80%, #d1fae5 0%, #faf8f4 50%, #f3efe6 100%);
  color: #111827;
  display: flex; align-items: center; justify-content: space-between;
  padding: 50px 64px;
}}
.left {{
  width: 650px;
  display: flex; flex-direction: column; gap: 20px;
}}
.pill-top {{
  display: inline-flex; align-items: center; gap: 10px;
  width: fit-content;
  padding: 8px 16px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 14.5px; font-weight: 700;
}}
.pill-top img {{ width: 22px; height: 22px; border-radius: 5px; }}
h1 {{
  font-size: 44px; line-height: 1.18; font-weight: 800; letter-spacing: -0.02em;
  color: #0f172a;
}}
h1 span {{ color: #047857; }}
.sub {{
  font-size: 18.5px; line-height: 1.55; color: #374151; font-weight: 500;
}}
.privacy-grid {{
  display: grid; grid-template-columns: 1fr 1fr; gap: 14px;
}}
.pcard {{
  background: rgba(255,255,255,0.92);
  border: 1px solid #e5e7eb; border-radius: 16px;
  padding: 16px 18px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
}}
.pcard-tag {{
  display: inline-block; font-size: 11.5px; font-weight: 800;
  color: #065f46; background: #ecfdf5; border: 1px solid #a7f3d0;
  padding: 2px 9px; border-radius: 999px; margin-bottom: 8px;
}}
.pcard-title {{ font-size: 16.5px; font-weight: 800; color: #111827; }}
.pcard-desc {{ font-size: 13.5px; color: #4b5563; margin-top: 5px; line-height: 1.48; }}

.lang-bar {{
  display: flex; align-items: center; gap: 12px;
  background: #ffffff; border: 1px solid #d1d5db; border-radius: 14px; padding: 13px 16px;
}}
.lang-pill {{
  padding: 5px 12px; border-radius: 8px; font-size: 13px; font-weight: 800;
  background: #ecfdf5; color: #065f46; border: 1px solid #6ee7b7;
}}
.lang-pill.dark {{ background: #047857; color: #ffffff; border-color: #047857; }}
.lang-desc {{ font-size: 13.5px; color: #374151; font-weight: 600; }}

.brand-foot {{ font-size: 14px; color: #4b5563; font-weight: 600; }}
.brand-foot strong {{ color: #047857; }}

/* English Popup Shell */
.popup-shell {{
  width: 452px;
  background: #faf8f4;
  border-radius: 20px;
  border: 1px solid #d1d5db;
  box-shadow: 0 28px 60px rgba(6, 95, 70, 0.18), 0 8px 20px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}}
.topbar {{
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.brand {{ display: flex; align-items: center; gap: 9px; }}
.brand img {{ width: 28px; height: 28px; border-radius: 7px; }}
.b-title {{ font-size: 14.5px; font-weight: 800; color: #111827; }}
.b-sub {{ font-size: 11px; color: #4b5563; }}
.lang {{
  display: inline-flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #faf8f4;
}}
.lang span {{ padding: 4px 8px; font-size: 11.5px; font-weight: 700; color: #4b5563; }}
.lang span.active {{ background: #047857; color: #ffffff; }}
.tabs {{
  display: grid; grid-template-columns: 1fr 1fr; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.tab {{ text-align: center; padding: 11px 8px; font-size: 13.5px; font-weight: 700; color: #4b5563; border-bottom: 3px solid transparent; }}
.tab.active {{ color: #047857; border-bottom-color: #047857; }}
.body {{ padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }}
.live-banner {{
  background: #fef2f2; border: 1px solid #fca5a5; border-radius: 12px; padding: 10px 12px;
}}
.lb-head {{ display: flex; align-items: center; justify-content: space-between; }}
.lb-title {{ display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 800; color: #991b1b; }}
.lb-dot {{ width: 8px; height: 8px; border-radius: 50%; background: #dc2626; }}
.lb-btn {{ background: #ffffff; border: 1px solid #fca5a5; color: #991b1b; font-size: 11px; font-weight: 800; padding: 2px 9px; border-radius: 999px; }}
.lb-pills {{ margin-top: 7px; display: flex; gap: 6px; flex-wrap: wrap; }}
.lb-pill {{ background: #ffffff; border: 1px solid rgba(153,27,27,0.16); padding: 2px 8px; border-radius: 6px; font-size: 11.5px; font-weight: 700; color: #111827; }}
.lb-pill.mono {{ font-family: ui-monospace, Menlo, monospace; }}
.card {{ background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 14px; }}
.card-head {{ display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }}
.card-title {{ font-size: 14px; font-weight: 800; color: #111827; }}
.btn {{ background: #047857; color: #ffffff; font-size: 12px; font-weight: 700; padding: 6px 12px; border-radius: 8px; }}
.kv {{ display: grid; grid-template-columns: 132px 1fr; gap: 7px 10px; font-size: 12.5px; }}
.kv .k {{ color: #4b5563; font-weight: 500; }}
.kv .v {{ color: #111827; font-weight: 700; }}
.kv .v.warn {{ color: #b45309; }}
.verdict {{
  margin-top: 10px; padding: 10px 11px; border-radius: 10px;
  background: #fffbeb; border: 1px solid #fcd34d; color: #92400e;
  font-size: 12px; line-height: 1.5; font-weight: 600;
}}
.note {{ font-size: 11.5px; color: #4b5563; line-height: 1.45; }}
.foot {{
  padding: 11px 16px 13px; background: #ffffff; border-top: 1px solid #e5e7eb;
}}
.flinks {{ display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 700; color: #047857; text-decoration: underline; text-underline-offset: 3px; }}
.fnote {{ margin-top: 6px; text-align: center; font-size: 11.5px; color: #4b5563; }}
</style></head><body>
  <div class="left">
    <div class="pill-top"><img src="{icon_uri}" /> Trilingual UI · Privacy-First Architecture</div>
    <h1><span>Zero Cookies. Zero Upload.</span><br/>Built for Chrome &amp; Edge</h1>
    <p class="sub">Strictly least-privilege Manifest V3 design: requests only local storage, never touches cookies, sessions, tokens, or chat messages.</p>

    <div class="privacy-grid">
      <div class="pcard">
        <span class="pcard-tag">ZERO SENSITIVE PERMS</span>
        <div class="pcard-title">Only "storage" Permission</div>
        <div class="pcard-desc">No cookies, tabs, history, or webRequest permissions. All analysis runs 100% locally in your browser.</div>
      </div>
      <div class="pcard">
        <span class="pcard-tag">PASSIVE READ-ONLY</span>
        <div class="pcard-title">Strict 4-Field PoW Filter</div>
        <div class="pcard-desc">Extracts only difficulty, required, persona &amp; turnstile flag from chat-requirements — zero chat content.</div>
      </div>
      <div class="pcard">
        <span class="pcard-tag">NO CLOUD RELAY</span>
        <div class="pcard-title">Direct Local Diagnostics</div>
        <div class="pcard-desc">Cloudflare /cdn-cgi/trace is queried directly with credentials omitted; nothing is sent to PayForGPT.</div>
      </div>
      <div class="pcard">
        <span class="pcard-tag">CHROME + EDGE MV3</span>
        <div class="pcard-title">Instant PNG Card Export</div>
        <div class="pcard-desc">Share anonymized PoW &amp; exit diagnostic snapshots in communities without leaking IP or account info.</div>
      </div>
    </div>

    <div class="lang-bar">
      <span class="lang-pill">繁體中文</span>
      <span class="lang-pill">简体中文</span>
      <span class="lang-pill dark">English</span>
      <span class="lang-desc">Auto-detects browser locale with 1-click switching</span>
    </div>

    <div class="brand-foot">Privacy Policy &amp; Open Docs: <strong>payforgpt.com/privacy</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI Env &amp; Live PoW Monitor</div>
          <div class="b-sub">100% Local Zero-Upload · PayForGPT</div>
        </div>
      </div>
      <div class="lang"><span>繁體</span><span>简体</span><span class="active">EN</span></div>
    </div>
    <div class="tabs">
      <div class="tab active">Env Check</div>
      <div class="tab">PoW Analyzer</div>
    </div>
    <div class="body">
      <div class="live-banner">
        <div class="lb-head">
          <div class="lb-title"><span class="lb-dot"></span>Live ChatGPT PoW · 1m ago</div>
          <span class="lb-btn">Analyze →</span>
        </div>
        <div class="lb-pills">
          <span class="lb-pill mono">0x000032</span>
          <span class="lb-pill">Severe 1/5</span>
          <span class="lb-pill">US / SJC</span>
          <span class="lb-pill">Turnstile</span>
        </div>
      </div>
      <div class="card">
        <div class="card-head">
          <div class="card-title">Local Browser &amp; Exit Signals</div>
          <div class="btn">Re-check</div>
        </div>
        <div class="kv">
          <div class="k">Exit Region</div><div class="v">US</div>
          <div class="k">Cloudflare PoP</div><div class="v">SJC</div>
          <div class="k">WARP Status</div><div class="v warn">on (Shared)</div>
          <div class="k">Browser Timezone</div><div class="v">Asia/Shanghai (UTC+8)</div>
          <div class="k">UI Languages</div><div class="v">en-US, zh-CN</div>
          <div class="k">Automation / WebRTC</div><div class="v">Clean (No webdriver)</div>
        </div>
        <div class="verdict">
          Detected exit US (supported region). Note: Cloudflare WARP is active; shared WARP egress IPs can trigger stricter PoW/Turnstile.
        </div>
      </div>
      <div class="note">Local network &amp; browser heuristics only. Never reads passwords, cookies, or Session JSON.</div>
    </div>
    <div class="foot">
      <div class="flinks">
        <span>Web 6D Env Check</span>
        <span>Full PoW Probes</span>
        <span>Team &amp; Billing</span>
      </div>
      <div class="fnote">Independent 3rd-Party Utility · Not Affiliated with OpenAI</div>
    </div>
  </div>
</body></html>"""


def promo_tile_html(icon_uri: str) -> str:
    return f"""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 440px; height: 280px;
  background: linear-gradient(135deg, #065f46 0%, #047857 55%, #0f766e 100%);
  color: #ffffff;
  display: flex; flex-direction: column; justify-content: space-between;
  padding: 24px 26px;
  position: relative;
}}
.ring {{
  position: absolute; right: -44px; top: -44px;
  width: 190px; height: 190px; border-radius: 50%;
  border: 22px solid rgba(255,255,255,0.09);
}}
.top {{ display: flex; align-items: center; justify-content: space-between; position: relative; z-index: 1; }}
.top-l {{ display: flex; align-items: center; gap: 11px; }}
.top img {{
  width: 44px; height: 44px; border-radius: 12px;
  background: #ffffff; padding: 3px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.22);
}}
.kicker {{
  font-size: 11px; font-weight: 700; letter-spacing: 0.05em;
  color: #d1fae5; text-transform: uppercase;
}}
.name {{ font-size: 17px; font-weight: 800; color: #ffffff; margin-top: 2px; }}
.live-chip {{
  display: inline-flex; align-items: center; gap: 5px;
  background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.32);
  padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 800;
}}
.live-chip span {{ width: 7px; height: 7px; border-radius: 50%; background: #6ee7b7; }}
.hero {{ position: relative; z-index: 1; }}
.headline {{ font-size: 24px; line-height: 1.25; font-weight: 800; color: #ffffff; }}
.sub {{ font-size: 12.5px; color: #ecfdf5; margin-top: 7px; line-height: 1.45; }}
.tags {{ display: flex; gap: 7px; position: relative; z-index: 1; flex-wrap: wrap; }}
.tag {{
  background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.28);
  color: #ffffff; font-size: 11px; font-weight: 700;
  padding: 4px 9px; border-radius: 999px;
}}
</style></head><body>
  <div class="ring"></div>
  <div class="top">
    <div class="top-l">
      <img src="{icon_uri}" />
      <div>
        <div class="kicker">PayForGPT v1.1</div>
        <div class="name">Env &amp; Live PoW</div>
      </div>
    </div>
    <div class="live-chip"><span></span>LIVE PoW</div>
  </div>
  <div class="hero">
    <div class="headline">ChatGPT 實時 PoW 與環境監測</div>
    <div class="sub">頁面懸浮狀態燈 · 出口與時區自檢 · 本地匯出 PNG 診斷卡</div>
  </div>
  <div class="tags">
    <span class="tag">繁 / 简 / EN</span>
    <span class="tag">零 Cookie 零上傳</span>
    <span class="tag">payforgpt.com</span>
  </div>
</body></html>"""


def render_page(html: str, out_path: Path, width: int, height: int) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        html_file = Path(tmp) / "page.html"
        raw_png = Path(tmp) / "raw.png"
        html_file.write_text(html, encoding="utf-8")
        subprocess.run(
            [
                CHROME,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--force-device-scale-factor=1",
                f"--window-size={width},{height}",
                f"--screenshot={raw_png}",
                html_file.as_uri(),
            ],
            check=True,
            capture_output=True,
        )
        # Convert to exact 24-bit RGB PNG (no alpha channel, required by Chrome Web Store & Edge Add-ons)
        img = Image.open(raw_png).convert("RGB")
        if img.size != (width, height):
            img = img.crop((0, 0, width, height))
        img.save(out_path, format="PNG", optimize=True)
        print(f"OK {out_path.name}: {img.size} mode={img.mode} ({out_path.stat().st_size} bytes)")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    icon_uri = data_uri_png(ROOT / "icons/icon-128.png")
    render_page(screenshot_1_html(icon_uri), OUT_DIR / "screenshot-1-env-check-1280x800.png", 1280, 800)
    render_page(screenshot_2_html(icon_uri), OUT_DIR / "screenshot-2-pow-check-1280x800.png", 1280, 800)
    render_page(screenshot_3_html(icon_uri), OUT_DIR / "screenshot-3-trilingual-privacy-1280x800.png", 1280, 800)
    render_page(promo_tile_html(icon_uri), OUT_DIR / "small-promo-tile-440x280.png", 440, 280)


if __name__ == "__main__":
    main()
