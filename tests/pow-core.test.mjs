import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const powCore = require(path.join(ROOT, "lib/pow-core.js"));

test("parsePowHex parses standard, 0x-prefixed, and Sentinel 6-hex strings", () => {
  const a = powCore.parsePowHex("0x00ffff");
  assert.equal(a.clean, "00ffff");
  assert.equal(a.normalized, "0x00ffff");
  assert.equal(a.value, 65535);
  assert.equal(a.leadingZeros, 2);
  assert.equal(a.isShortSentinel, false);

  const b = powCore.parsePowHex("  000032  ");
  assert.equal(b.clean, "000032");
  assert.equal(b.normalized, "0x000032");
  assert.equal(b.value, 50);
  assert.equal(b.leadingZeros, 4);
  assert.equal(b.isShortSentinel, true);

  const c = powCore.parsePowHex("000008");
  assert.equal(c.value, 8);
  assert.equal(c.leadingZeros, 5);
  assert.equal(c.isShortSentinel, true);

  assert.equal(powCore.parsePowHex(""), null);
  assert.equal(powCore.parsePowHex("   "), null);
  assert.equal(powCore.parsePowHex("0xZZZZ"), null);
  assert.equal(powCore.parsePowHex("0x1234567890abcdef"), null);
  assert.equal(powCore.parsePowHex(null), null);
});

test("classifyPow accurately grades all 5 tiers and exact boundary values", () => {
  assert.equal(powCore.classifyPow("0x01ffff").tier, "relaxed");
  assert.equal(powCore.classifyPow("0x10000").tier, "relaxed");
  assert.equal(powCore.classifyPow("0x10000").segs, 5);
  assert.equal(powCore.classifyPow("0x10000").level, "good");

  assert.equal(powCore.classifyPow("00ffff").tier, "loose");
  assert.equal(powCore.classifyPow("0x005200").tier, "loose");
  assert.equal(powCore.classifyPow("0x4000").tier, "loose");
  assert.equal(powCore.classifyPow("0x4000").segs, 4);
  assert.equal(powCore.classifyPow("0x4000").level, "good");

  assert.equal(powCore.classifyPow("0x3fff").tier, "moderate");
  assert.equal(powCore.classifyPow("0x001800").tier, "moderate");
  assert.equal(powCore.classifyPow("0x1000").tier, "moderate");
  assert.equal(powCore.classifyPow("0x1000").segs, 3);
  assert.equal(powCore.classifyPow("0x1000").level, "warn");

  assert.equal(powCore.classifyPow("0x0fff").tier, "strict");
  assert.equal(powCore.classifyPow("0x0400").tier, "strict");
  assert.equal(powCore.classifyPow("0x0400").segs, 2);
  assert.equal(powCore.classifyPow("0x0400").level, "warn");

  assert.equal(powCore.classifyPow("0x03ff").tier, "severe");
  assert.equal(powCore.classifyPow("0x000280").tier, "severe");
  assert.equal(powCore.classifyPow("000032").tier, "severe");
  assert.equal(powCore.classifyPow("000008").tier, "severe");
  assert.equal(powCore.classifyPow("000002").tier, "severe");
  assert.equal(powCore.classifyPow("000032").segs, 1);
  assert.equal(powCore.classifyPow("000032").level, "danger");
  assert.equal(powCore.classifyPow("000032").isShortSentinel, true);

  assert.equal(powCore.classifyPow("not-hex"), null);
});

test("parseCloudflareTrace extracts loc, colo, warp cleanly", () => {
  const sample = "fl=123f45\nh=www.cloudflare.com\nip=1.2.3.4\nloc=JP\ncolo=NRT\nwarp=off\n";
  const parsed = powCore.parseCloudflareTrace(sample);
  assert.equal(parsed.loc, "JP");
  assert.equal(parsed.colo, "NRT");
  assert.equal(parsed.warp, "off");
});

test("classifyExit detects restricted regions, risky colos, WARP, tz mismatch, and webdriver", () => {
  const hk = powCore.classifyExit("HK", "HKG", "off", "Asia/Hong_Kong", "zh-HK", { tzOffsetMin: 480 });
  assert.equal(hk.status, "danger");
  assert.equal(hk.flags.restrictedRegion, true);
  assert.equal(hk.flags.riskyColo, true);
  assert.ok(hk.warnings.includes("restricted_region"));

  const cn = powCore.classifyExit("cn", "PVG", "off", "Asia/Shanghai", "zh-CN", { tzOffsetMin: 480 });
  assert.equal(cn.status, "danger");
  assert.equal(cn.flags.restrictedRegion, true);

  const riskyColo = powCore.classifyExit("US", "HKG", "off", "America/Los_Angeles", "en-US", { tzOffsetMin: -420 });
  assert.equal(riskyColo.status, "warn");
  assert.equal(riskyColo.flags.riskyColo, true);
  assert.ok(riskyColo.warnings.includes("risky_colo"));

  const warp = powCore.classifyExit("JP", "NRT", "on", "Asia/Tokyo", "ja-JP", { tzOffsetMin: 540 });
  assert.equal(warp.status, "warn");
  assert.equal(warp.flags.warpActive, true);
  assert.ok(warp.warnings.includes("warp_active"));

  const tzMismatch = powCore.classifyExit("US", "SJC", "off", "Asia/Shanghai", "zh-CN", { tzOffsetMin: 480 });
  assert.equal(tzMismatch.status, "warn");
  assert.equal(tzMismatch.flags.tzMismatch, true);
  assert.ok(tzMismatch.warnings.includes("tz_mismatch"));

  const webdriver = powCore.classifyExit("US", "SJC", "off", "America/Los_Angeles", "en-US", {
    tzOffsetMin: -420,
    webdriver: true,
  });
  assert.equal(webdriver.status, "warn");
  assert.equal(webdriver.flags.webdriver, true);
  assert.ok(webdriver.warnings.includes("webdriver"));

  const clean = powCore.classifyExit("TW", "TPE", "off", "Asia/Taipei", "zh-TW", { tzOffsetMin: 480 });
  assert.equal(clean.status, "good");
  assert.equal(clean.warnings.length, 0);
});

test("formatShareCardData produces structured 960x540 trilingual report payloads", () => {
  const pow = powCore.classifyPow("0x00ffff");
  const exit = powCore.classifyExit("JP", "NRT", "off", "Asia/Tokyo", "en-US", { tzOffsetMin: 540 });

  for (const lang of ["zh-hant", "zh-hans", "en"]) {
    const card = powCore.formatShareCardData({
      pow,
      exit,
      isLive: true,
      lang,
      timestamp: Date.UTC(2026, 11, 3, 8, 30),
    });
    assert.equal(card.width, 960);
    assert.equal(card.height, 540);
    assert.equal(card.hexDisplay, "0x00ffff");
    assert.equal(card.tierKey, "loose");
    assert.equal(card.segs, 4);
    assert.equal(card.watermark, "payforgpt.com/tools/jiangzhi-check");
    assert.equal(card.rows.length, 4);
    assert.equal(card.rows[0].value, "JP / NRT");
  }
});

test("manifest.json v1.1.0 schema, strict least-privilege permissions, and referenced files exist", () => {
  const manifestPath = path.join(ROOT, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, "1.1.0");
  assert.equal(manifest.update_url, undefined, "Must not hardcode Chrome update_url");
  assert.deepEqual(manifest.permissions, ["storage"]);
  assert.deepEqual(manifest.host_permissions, ["https://www.cloudflare.com/cdn-cgi/trace"]);

  assert.ok(Array.isArray(manifest.content_scripts));
  assert.equal(manifest.content_scripts.length, 2);

  const mainScript = manifest.content_scripts.find((c) => c.world === "MAIN");
  const isolatedScript = manifest.content_scripts.find((c) => c.world === "ISOLATED");
  assert.ok(mainScript, "MAIN world content script must exist");
  assert.ok(isolatedScript, "ISOLATED world content script must exist");
  assert.equal(mainScript.run_at, "document_start");
  assert.equal(isolatedScript.run_at, "document_idle");
  assert.deepEqual(mainScript.matches, ["https://chatgpt.com/*", "https://chat.openai.com/*"]);
  assert.deepEqual(isolatedScript.matches, ["https://chatgpt.com/*", "https://chat.openai.com/*"]);

  const filesToCheck = [
    manifest.action.default_popup,
    ...Object.values(manifest.icons),
    ...mainScript.js,
    ...isolatedScript.js,
  ];
  for (const rel of filesToCheck) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Referenced extension file missing: ${rel}`);
  }

  assert.equal(manifest.default_locale, "zh_CN");
  assert.equal(manifest.name, "__MSG_extName__");
  assert.equal(manifest.short_name, "__MSG_extShortName__");
  assert.equal(manifest.description, "__MSG_extDesc__");

  for (const loc of ["zh_CN", "zh_TW", "en"]) {
    const locFile = path.join(ROOT, "_locales", loc, "messages.json");
    assert.ok(fs.existsSync(locFile), `Missing locale file: ${loc}`);
    const msgs = JSON.parse(fs.readFileSync(locFile, "utf8"));
    assert.ok(msgs.extName.message.length <= 45, `${loc} extName exceeds 45 chars`);
    assert.ok(msgs.extShortName.message.length <= 12, `${loc} extShortName exceeds 12 chars`);
    assert.ok(msgs.extDesc.message.length <= 132, `${loc} extDesc exceeds 132 chars`);
  }
});
