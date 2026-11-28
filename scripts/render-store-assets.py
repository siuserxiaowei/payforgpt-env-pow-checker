#!/usr/bin/env python3
"""Render exact Chrome Web Store 24-bit RGB PNG assets using headless Google Chrome + Pillow."""
import base64
import os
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
    return f"""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 1280px; height: 800px;
  background: radial-gradient(circle at 82% 20%, #d1fae5 0%, #faf8f4 45%, #f3efe6 100%);
  color: #111827;
  display: flex; align-items: center; justify-content: space-between;
  padding: 58px 72px;
  position: relative;
}}
.left {{
  width: 640px;
  display: flex; flex-direction: column; gap: 22px;
}}
.pill {{
  display: inline-flex; align-items: center; gap: 10px;
  width: fit-content;
  padding: 8px 16px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 15px; font-weight: 700;
}}
.pill img {{ width: 22px; height: 22px; border-radius: 5px; }}
h1 {{
  font-size: 46px; line-height: 1.22; font-weight: 800; letter-spacing: -0.02em;
  color: #0f172a;
}}
h1 span {{ color: #047857; }}
.sub {{
  font-size: 20px; line-height: 1.6; color: #374151; font-weight: 500;
}}
.features {{
  display: flex; flex-direction: column; gap: 14px; margin-top: 6px;
}}
.feat {{
  display: flex; align-items: flex-start; gap: 14px;
  background: rgba(255,255,255,0.88);
  border: 1px solid #e5e7eb; border-radius: 16px;
  padding: 16px 18px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
}}
.feat-dot {{
  width: 28px; height: 28px; border-radius: 8px;
  background: #047857; color: #ffffff;
  font-size: 14px; font-weight: 800;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  margin-top: 2px;
}}
.feat-title {{ font-size: 17px; font-weight: 700; color: #111827; }}
.feat-desc {{ font-size: 14px; color: #4b5563; margin-top: 3px; line-height: 1.45; }}
.brand-foot {{
  margin-top: 6px; font-size: 14px; color: #4b5563; font-weight: 600;
}}
.brand-foot strong {{ color: #047857; }}

/* Realistic Popup Mockup */
.popup-shell {{
  width: 440px;
  background: #faf8f4;
  border-radius: 20px;
  border: 1px solid #d1d5db;
  box-shadow: 0 28px 60px rgba(6, 95, 70, 0.18), 0 8px 20px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}}
.topbar {{
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 18px; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.brand {{ display: flex; align-items: center; gap: 10px; }}
.brand img {{ width: 30px; height: 30px; border-radius: 7px; }}
.b-title {{ font-size: 16px; font-weight: 800; color: #111827; }}
.b-sub {{ font-size: 12px; color: #4b5563; }}
.lang {{
  display: inline-flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #faf8f4;
}}
.lang span {{ padding: 5px 10px; font-size: 12px; font-weight: 700; color: #4b5563; }}
.lang span.active {{ background: #047857; color: #ffffff; }}
.tabs {{
  display: grid; grid-template-columns: 1fr 1fr; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.tab {{ text-align: center; padding: 12px 8px; font-size: 14px; font-weight: 700; color: #4b5563; border-bottom: 3px solid transparent; }}
.tab.active {{ color: #047857; border-bottom-color: #047857; }}
.body {{ padding: 16px 18px; }}
.card {{ background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 16px; }}
.card-head {{ display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }}
.card-title {{ font-size: 15px; font-weight: 800; color: #111827; }}
.btn {{ background: #047857; color: #ffffff; font-size: 13px; font-weight: 700; padding: 7px 14px; border-radius: 8px; }}
.kv {{ display: grid; grid-template-columns: 130px 1fr; gap: 9px 10px; font-size: 13.5px; }}
.kv .k {{ color: #4b5563; font-weight: 500; }}
.kv .v {{ color: #111827; font-weight: 700; }}
.kv .v.red {{ color: #991b1b; }}
.verdict {{
  margin-top: 14px; padding: 12px 13px; border-radius: 10px;
  background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b;
  font-size: 13px; line-height: 1.55; font-weight: 600;
}}
.note {{ margin-top: 10px; font-size: 12px; color: #4b5563; line-height: 1.5; }}
.foot {{
  padding: 13px 18px 15px; background: #ffffff; border-top: 1px solid #e5e7eb;
}}
.flinks {{ display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: #047857; text-decoration: underline; text-underline-offset: 3px; }}
.fnote {{ margin-top: 8px; text-align: center; font-size: 12px; color: #4b5563; }}
</style></head><body>
  <div class="left">
    <div class="pill"><img src="{icon_uri}" /> PayForGPT · 簡繁雙語免費小工具</div>
    <h1>一鍵檢測 <span>ChatGPT 出口地區</span><br/>與瀏覽器環境一致性</h1>
    <p class="sub">專為香港、澳門與內地開發者及團隊設計：純本地運行、零上傳、不讀 Cookie 與密碼，快速排查地區限制與驗證異常線索。</p>
    <div class="features">
      <div class="feat">
        <div class="feat-dot">1</div>
        <div>
          <div class="feat-title">自動識別出口地區（HK / MO / CN vs 支援區）</div>
          <div class="feat-desc">直連 Cloudflare 公開 Trace 顯示出口國家碼、邊緣節點與 WARP 狀態，第一時間發現是否落在非支援地區。</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-dot">2</div>
        <div>
          <div class="feat-title">時區、語言與跨境出口一致性提示</div>
          <div class="feat-desc">對照本地時區（UTC+8）與海外出口差異，減少登入轉圈與頻繁人機驗證。</div>
        </div>
      </div>
      <div class="feat">
        <div class="feat-dot">3</div>
        <div>
          <div class="feat-title">零敏感權限 · 純本地運算零上傳</div>
          <div class="feat-desc">不申請 Tabs / Cookies / History 權限，絕不接觸任何帳號密碼或 Session 憑證。</div>
        </div>
      </div>
    </div>
    <div class="brand-foot">官方網頁版完整工具：<strong>payforgpt.com/tools/env-check</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 環境與降智自檢</div>
          <div class="b-sub">純本地零上傳 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span class="active">繁體</span><span>简体</span></div>
    </div>
    <div class="tabs">
      <div class="tab active">出口與環境自檢</div>
      <div class="tab">PoW 難度解讀</div>
    </div>
    <div class="body">
      <div class="card">
        <div class="card-head">
          <div class="card-title">本地瀏覽器與出口線索</div>
          <div class="btn">重新檢測</div>
        </div>
        <div class="kv">
          <div class="k">偵測出口地區</div><div class="v red">HK（非支援名單）</div>
          <div class="k">Cloudflare 節點</div><div class="v">HKG</div>
          <div class="k">WARP 狀態</div><div class="v">off</div>
          <div class="k">瀏覽器時區</div><div class="v">Asia/Hong_Kong (UTC+8)</div>
          <div class="k">介面語言</div><div class="v">zh-HK, zh-Hant, en-US</div>
        </div>
        <div class="verdict">
          偵測出口為 HK（不在 OpenAI 支援地區名單內）：從港澳或內地直連容易遇到登入阻擋或信用卡拒付，建議先核對支援地區環境與付款方案。
        </div>
      </div>
      <div class="note">僅提供瀏覽器與網絡線索，不讀取任何帳號密碼、Cookie 或 Session，亦不代表 OpenAI 官方風控結論。</div>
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
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
{base_styles()}
body {{
  width: 1280px; height: 800px;
  background: radial-gradient(circle at 18% 82%, #d1fae5 0%, #faf8f4 48%, #f3efe6 100%);
  color: #111827;
  display: flex; align-items: center; justify-content: space-between;
  padding: 58px 72px;
}}
.left {{
  width: 640px;
  display: flex; flex-direction: column; gap: 20px;
}}
.pill {{
  display: inline-flex; align-items: center; gap: 10px;
  width: fit-content;
  padding: 8px 16px; border-radius: 999px;
  background: #ecfdf5; border: 1px solid #a7f3d0;
  color: #065f46; font-size: 15px; font-weight: 700;
}}
.pill img {{ width: 22px; height: 22px; border-radius: 5px; }}
h1 {{
  font-size: 46px; line-height: 1.22; font-weight: 800; letter-spacing: -0.02em;
  color: #0f172a;
}}
h1 span {{ color: #047857; }}
.sub {{
  font-size: 19px; line-height: 1.6; color: #374151; font-weight: 500;
}}
.tiers-table {{
  background: rgba(255,255,255,0.92);
  border: 1px solid #e5e7eb; border-radius: 16px;
  padding: 16px 20px;
  display: flex; flex-direction: column; gap: 11px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
}}
.trow {{
  display: grid; grid-template-columns: 115px 150px 1fr; align-items: center; gap: 12px;
  font-size: 14px;
}}
.badge {{
  display: inline-block; text-align: center; padding: 4px 10px; border-radius: 8px;
  font-weight: 800; font-size: 13px;
}}
.b-good {{ background: #ecfdf5; color: #065f46; border: 1px solid #6ee7b7; }}
.b-warn {{ background: #fffbeb; color: #92400e; border: 1px solid #fcd34d; }}
.b-danger {{ background: #fef2f2; color: #991b1b; border: 1px solid #fca5a5; }}
.hex {{ font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 700; color: #111827; font-size: 13.5px; }}
.tdesc {{ color: #4b5563; font-size: 13.5px; }}
.brand-foot {{ margin-top: 4px; font-size: 14px; color: #4b5563; font-weight: 600; }}
.brand-foot strong {{ color: #047857; }}

.popup-shell {{
  width: 440px;
  background: #faf8f4;
  border-radius: 20px;
  border: 1px solid #d1d5db;
  box-shadow: 0 28px 60px rgba(6, 95, 70, 0.18), 0 8px 20px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}}
.topbar {{
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 18px; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.brand {{ display: flex; align-items: center; gap: 10px; }}
.brand img {{ width: 30px; height: 30px; border-radius: 7px; }}
.b-title {{ font-size: 16px; font-weight: 800; color: #111827; }}
.b-sub {{ font-size: 12px; color: #4b5563; }}
.lang {{
  display: inline-flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #faf8f4;
}}
.lang span {{ padding: 5px 10px; font-size: 12px; font-weight: 700; color: #4b5563; }}
.lang span.active {{ background: #047857; color: #ffffff; }}
.tabs {{
  display: grid; grid-template-columns: 1fr 1fr; background: #ffffff; border-bottom: 1px solid #e5e7eb;
}}
.tab {{ text-align: center; padding: 12px 8px; font-size: 14px; font-weight: 700; color: #4b5563; border-bottom: 3px solid transparent; }}
.tab.active {{ color: #047857; border-bottom-color: #047857; }}
.body {{ padding: 16px 18px; }}
.card {{ background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 16px; }}
.card-title {{ font-size: 15px; font-weight: 800; color: #111827; }}
.card-desc {{ margin-top: 6px; margin-bottom: 12px; font-size: 13px; color: #4b5563; line-height: 1.5; }}
.input-row {{ display: flex; gap: 8px; }}
.fake-input {{
  flex: 1; border: 1.5px solid #047857; border-radius: 8px; padding: 8px 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 14px; font-weight: 700; color: #111827; background: #ffffff;
}}
.btn {{ background: #047857; color: #ffffff; font-size: 13px; font-weight: 700; padding: 8px 16px; border-radius: 8px; display: flex; align-items: center; }}
.samples {{ margin-top: 10px; display: flex; align-items: center; gap: 6px; font-size: 12px; color: #4b5563; }}
.chip {{ border: 1px solid #e5e7eb; background: #faf8f4; padding: 3px 8px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 11.5px; color: #111827; }}
.chip.sel {{ border-color: #047857; background: #ecfdf5; color: #065f46; font-weight: 700; }}
.verdict {{
  margin-top: 14px; padding: 12px 13px; border-radius: 10px;
  background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46;
  font-size: 13px; line-height: 1.55; font-weight: 600;
}}
.meter {{ margin-top: 12px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }}
.seg {{ height: 8px; border-radius: 999px; background: #e5e7eb; }}
.seg.on {{ background: #047857; }}
.note {{ margin-top: 10px; font-size: 12px; color: #4b5563; line-height: 1.5; }}
.foot {{
  padding: 13px 18px 15px; background: #ffffff; border-top: 1px solid #e5e7eb;
}}
.flinks {{ display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: #047857; text-decoration: underline; text-underline-offset: 3px; }}
.fnote {{ margin-top: 8px; text-align: center; font-size: 12px; color: #4b5563; }}
</style></head><body>
  <div class="left">
    <div class="pill"><img src="{icon_uri}" /> 本地 PoW 难度解析 · 简繁双语一键切换</div>
    <h1>快速解读 <span>PoW 校验强度</span><br/>定位高风险共享出口</h1>
    <p class="sub">将浏览器 Network 面板里的 proofofwork.difficulty 粘贴至本地解读，按 5 档社区经验阈值快速判断当前出口校验压力。</p>
    <div class="tiers-table">
      <div class="trow"><span class="badge b-good">宽松 (5/5)</span><span class="hex">&gt;= 0x10000</span><span class="tdesc">干净低争议出口，计算几乎无感</span></div>
      <div class="trow"><span class="badge b-good">偏松 (4/5)</span><span class="hex">0x4000–0xffff</span><span class="tdesc">日常正常区间，通常无需换节点</span></div>
      <div class="trow"><span class="badge b-warn">中等 (3/5)</span><span class="hex">0x1000–0x3fff</span><span class="tdesc">校验略收紧，建议配探针题交叉观察</span></div>
      <div class="trow"><span class="badge b-warn">偏严 (2/5)</span><span class="hex">0x0400–0x0fff</span><span class="tdesc">常见高并发共享节点，建议无痕复测</span></div>
      <div class="trow"><span class="badge b-danger">严苛 (1/5)</span><span class="hex">&lt; 0x0400</span><span class="tdesc">极高算力校验，高度关联高争议出口</span></div>
    </div>
    <div class="brand-foot">完整 5 道能力探针网页版：<strong>payforgpt.com/tools/jiangzhi-check</strong></div>
  </div>

  <div class="popup-shell">
    <div class="topbar">
      <div class="brand">
        <img src="{icon_uri}" />
        <div>
          <div class="b-title">AI 环境与降智自检</div>
          <div class="b-sub">纯本地零上传 · PayForGPT 工具</div>
        </div>
      </div>
      <div class="lang"><span>繁體</span><span class="active">简体</span></div>
    </div>
    <div class="tabs">
      <div class="tab">出口与环境自检</div>
      <div class="tab active">PoW 难度解读</div>
    </div>
    <div class="body">
      <div class="card">
        <div class="card-title">输入 PoW difficulty 十六进制值</div>
        <div class="card-desc">粘贴浏览器 Network 面板中的 proofofwork.difficulty，立即在本地解读校验强度。</div>
        <div class="input-row">
          <div class="fake-input">0x005200</div>
          <div class="btn">解读</div>
        </div>
        <div class="samples">
          <span>示例：</span>
          <span class="chip">0x01ffff</span>
          <span class="chip sel">0x005200</span>
          <span class="chip">0x001800</span>
          <span class="chip">0x000280</span>
        </div>
        <div class="verdict">
          偏松（0x4000–0xffff）（0x005200 / dec 20992）— 属于社区日常常见区间，通常无需仅因该数值更换网络出口。
        </div>
        <div class="meter">
          <div class="seg on"></div>
          <div class="seg on"></div>
          <div class="seg on"></div>
          <div class="seg on"></div>
          <div class="seg"></div>
        </div>
      </div>
      <div class="note">强度分级源自社区经验参考，不等于官方账号标记结果；完整 5 道能力探针题请使用网页版工具。</div>
    </div>
    <div class="foot">
      <div class="flinks">
        <span>网页版 6 维自检</span>
        <span>完整降智探针</span>
        <span>企业开票与港澳</span>
      </div>
      <div class="fnote">独立第三方工具 · 非 OpenAI 官方</div>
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
  padding: 26px 28px;
  position: relative;
}}
.ring {{
  position: absolute; right: -44px; top: -44px;
  width: 190px; height: 190px; border-radius: 50%;
  border: 22px solid rgba(255,255,255,0.09);
}}
.top {{ display: flex; align-items: center; gap: 12px; position: relative; z-index: 1; }}
.top img {{
  width: 46px; height: 46px; border-radius: 12px;
  background: #ffffff; padding: 3px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.22);
}}
.kicker {{
  font-size: 12px; font-weight: 700; letter-spacing: 0.04em;
  color: #d1fae5; text-transform: uppercase;
}}
.name {{ font-size: 18px; font-weight: 800; color: #ffffff; margin-top: 2px; }}
.hero {{ position: relative; z-index: 1; }}
.headline {{ font-size: 25px; line-height: 1.28; font-weight: 800; color: #ffffff; }}
.sub {{ font-size: 13px; color: #ecfdf5; margin-top: 8px; line-height: 1.45; }}
.tags {{ display: flex; gap: 8px; position: relative; z-index: 1; }}
.tag {{
  background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.28);
  color: #ffffff; font-size: 11.5px; font-weight: 700;
  padding: 4px 10px; border-radius: 999px;
}}
</style></head><body>
  <div class="ring"></div>
  <div class="top">
    <img src="{icon_uri}" />
    <div>
      <div class="kicker">PayForGPT Free Utility</div>
      <div class="name">AI Env &amp; PoW Check</div>
    </div>
  </div>
  <div class="hero">
    <div class="headline">ChatGPT 環境與降智自檢</div>
    <div class="sub">一鍵檢測出口地區（港澳／支援區）、時區一致性與 PoW 校驗強度</div>
  </div>
  <div class="tags">
    <span class="tag">簡繁雙語</span>
    <span class="tag">純本地零上傳</span>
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
        # Convert to exact 24-bit RGB PNG (no alpha channel, required by Chrome Web Store)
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
    render_page(promo_tile_html(icon_uri), OUT_DIR / "small-promo-tile-440x280.png", 440, 280)


if __name__ == "__main__":
    main()
