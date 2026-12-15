"""Full-site headless Chrome runtime, canvas/SVG geometry & UI audit scanner.

Scans Primary_School, Secondary_School, root index, and typing test
using local Chrome via Playwright async API against a threaded local HTTP server.
"""
from __future__ import annotations

import argparse
import asyncio
import functools
import http.server
import json
import os
import re
import threading
import time
import urllib.parse
from pathlib import Path
from typing import Any

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

EXCLUDE_DIR_PARTS = {
    ".git",
    "node_modules",
    "bible_study",
    "Music Therapy",
    "__pycache__",
    ".venv",
    "venv",
    "scripts",
}

IGNORE_404_SUBSTRINGS = (
    "/api/edge-tts/health",
    "/favicon.ico",
    "favicon.ico",
)

HEAVY_KEYWORDS = ("three", "matter", "babylon", "p5", "chart", "babel", "<canvas", "webgl", "konva", "d3")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        pass


def start_server() -> tuple[http.server.ThreadingHTTPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def to_url(port: int, rel: str) -> str:
    encoded = "/".join(urllib.parse.quote(part) for part in rel.split("/"))
    return f"http://127.0.0.1:{port}/{encoded}"


def discover_html_files(scope: str, filter_substr: str | None) -> list[str]:
    files: list[str] = []

    def add_if_valid(p: Path) -> None:
        rel = p.relative_to(ROOT).as_posix()
        parts = set(p.relative_to(ROOT).parts[:-1])
        if parts & EXCLUDE_DIR_PARTS:
            return
        # Skip Vite dev entry index.html when a built dist/index.html sits right next to it
        if p.name == "index.html" and (p.parent / "dist" / "index.html").is_file():
            return
        if filter_substr and filter_substr.lower() not in rel.lower():
            return
        files.append(rel)

    if scope in ("all", "root"):
        for candidate in [
            ROOT / "index.html",
            ROOT / "typing test" / "index.html",
        ]:
            if candidate.is_file():
                add_if_valid(candidate)

    if scope in ("all", "primary"):
        ps = ROOT / "Primary_School"
        if ps.is_dir():
            for p in sorted(ps.rglob("*.html")):
                add_if_valid(p)

    if scope in ("all", "secondary"):
        ss = ROOT / "Secondary_School"
        if ss.is_dir():
            for p in sorted(ss.rglob("*.html")):
                add_if_valid(p)

    # Deduplicate preserving order
    seen: set[str] = set()
    uniq: list[str] = []
    for f in files:
        if f not in seen:
            seen.add(f)
            uniq.append(f)
    return uniq


DOM_AUDIT_JS = r"""
() => {
  const isVisible = (el) => {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const st = window.getComputedStyle(cur);
      if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) {
        return false;
      }
      cur = cur.parentElement;
    }
    return true;
  };

  const body = document.body;
  const text = body ? (body.innerText || '').trim() : '';
  const canvases = Array.from(document.querySelectorAll('canvas')).map((c) => {
    const r = c.getBoundingClientRect();
    const st = window.getComputedStyle(c);
    return {
      id: c.id || '',
      cls: typeof c.className === 'string' ? c.className.slice(0, 80) : '',
      attrW: c.width,
      attrH: c.height,
      cssW: Math.round(r.width),
      cssH: Math.round(r.height),
      visible: isVisible(c),
      display: st.display,
    };
  });

  const brokenCanvases = [];
  for (const c of canvases) {
    if (!c.visible) continue;
    if (c.attrW === 0 || c.attrH === 0 || c.cssW === 0 || c.cssH === 0) {
      brokenCanvases.push({ reason: 'zero_dim', ...c });
    } else if (c.attrH === 150 && c.cssH > 250) {
      brokenCanvases.push({ reason: 'default_150_stretched', ...c });
    } else if (c.attrW === 300 && c.attrH === 150 && (c.cssW > 450 || c.cssH > 250)) {
      brokenCanvases.push({ reason: 'default_300x150_stretched', ...c });
    } else if (c.attrH === 150 && c.cssH === 150 && c.attrW >= 500) {
      brokenCanvases.push({ reason: 'squished_150px_height', ...c });
    }
  }

  const svgs = Array.from(document.querySelectorAll('svg'));
  const brokenSvgs = [];
  let visibleBigSvgCount = 0;
  for (const s of svgs) {
    if (!isVisible(s)) continue;
    const r = s.getBoundingClientRect();
    const vb = s.getAttribute('viewBox') || '';
    const wAttr = s.getAttribute('width') || '';
    const hAttr = s.getAttribute('height') || '';
    if (r.width > 40 && r.height > 40) visibleBigSvgCount++;
    const isLikelyStage = vb !== '' || parseFloat(wAttr) >= 80 || parseFloat(hAttr) >= 80 || s.children.length >= 4;
    if (isLikelyStage && (r.width === 0 || r.height === 0)) {
      brokenSvgs.push({
        id: s.id || '',
        viewBox: vb,
        w: Math.round(r.width),
        h: Math.round(r.height),
        children: s.children.length,
      });
    }
  }

  const imgs = Array.from(document.querySelectorAll('img'));
  const brokenImgs = [];
  let visibleImgCount = 0;
  for (const img of imgs) {
    if (!isVisible(img)) continue;
    const r = img.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) visibleImgCount++;
    if (img.complete && img.naturalWidth === 0) {
      brokenImgs.push({ src: (img.getAttribute('src') || '').slice(0, 140), alt: (img.alt || '').slice(0, 40) });
    }
  }

  const iframes = Array.from(document.querySelectorAll('iframe')).filter((f) => {
    const r = f.getBoundingClientRect();
    return isVisible(f) && r.width > 50 && r.height > 50;
  });

  const visibleCanvasCount = canvases.filter((c) => c.visible && c.cssW > 10 && c.cssH > 10).length;
  const blankPage = text.length < 5 && visibleCanvasCount === 0 && visibleBigSvgCount === 0 && visibleImgCount === 0 && iframes.length === 0;

  // Check fixed top-left gifted badge overlap with h1 / top heading
  let badgeOverlap = null;
  const badgeCandidates = Array.from(document.querySelectorAll('button, a, div')).filter((el) => {
    if (!isVisible(el)) return false;
    const st = window.getComputedStyle(el);
    if (st.position !== 'fixed') return false;
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 18 || r.width > 340 || r.height > 70) return false;
    if (r.top > 45 || r.left > 60) return false;
    const t = (el.innerText || '').trim();
    return t.includes('資優') || (el.id || '').toLowerCase().includes('gifted');
  });

  if (badgeCandidates.length > 0) {
    const bRect = badgeCandidates[0].getBoundingClientRect();
    const targets = Array.from(document.querySelectorAll('h1, h2, header button, header a, .back-btn'));
    for (const t of targets) {
      if (!isVisible(t) || t === badgeCandidates[0] || badgeCandidates[0].contains(t) || t.contains(badgeCandidates[0])) continue;
      const r = t.getBoundingClientRect();
      if (r.width < 10 || r.height < 10 || r.top > 90) continue;
      const ox = Math.min(bRect.right, r.right) - Math.max(bRect.left, r.left);
      const oy = Math.min(bRect.bottom, r.bottom) - Math.max(bRect.top, r.top);
      if (ox > 4 && oy > 4) {
        badgeOverlap = {
          badgeText: (badgeCandidates[0].innerText || '').trim().slice(0, 30),
          targetTag: t.tagName,
          targetText: (t.innerText || '').trim().slice(0, 40),
          overlapPx: [Math.round(ox), Math.round(oy)],
        };
        break;
      }
    }
  }

  // Detect untranslated English UI fragments on Chinese-mode pages
  const hasZh = /[\u4e00-\u9fff]/.test(text);
  const enLeaks = [];
  if (hasZh) {
    const leakPatterns = [
      /Move \d+ steps? (Left|Right)/i,
      /\bANSWER\b/,
      /\bNext Question\b/,
      /\bTry Again\b/,
      /\bCorrect!\b/,
      /\bWrong!\b/,
      /\bCheck Answer\b/,
      /\bReset All\b/,
    ];
    for (const pat of leakPatterns) {
      const m = text.match(pat);
      if (m) enLeaks.push(m[0]);
    }
  }

  const overflowX = document.documentElement.scrollWidth - window.innerWidth;

  return {
    title: (document.title || '').slice(0, 100),
    textLen: text.length,
    canvasCount: canvases.length,
    canvases: canvases.slice(0, 6),
    brokenCanvases,
    brokenSvgs: brokenSvgs.slice(0, 6),
    brokenImgs: brokenImgs.slice(0, 8),
    blankPage,
    badgeOverlap,
    enLeaks,
    overflowX: overflowX > 24 ? overflowX : 0,
  };
}
"""


async def scan_one(
    sem: asyncio.Semaphore,
    context: Any,
    port: int,
    rel: str,
    progress: dict[str, int],
    total: int,
) -> dict[str, Any]:
    async with sem:
        file_path = ROOT / rel
        try:
            raw = file_path.read_text(encoding="utf-8", errors="replace")
        except Exception as exc:
            return {"file": rel, "read_error": str(exc)}

        low = raw.lower()
        is_heavy = any(k in low for k in HEAVY_KEYWORDS)
        has_use_layout = "uselayouteffect" in low
        has_vite_src = bool(re.search(r'<script[^>]+src=["\']/src/', raw, re.I))

        page = await context.new_page()
        page_errors: list[str] = []
        console_errors: list[str] = []
        local_404: list[str] = []

        def on_pageerror(err: Any) -> None:
            page_errors.append(str(err)[:300])

        def on_console(msg: Any) -> None:
            if msg.type == "error":
                txt = msg.text[:300]
                if not any(ig in txt for ig in IGNORE_404_SUBSTRINGS):
                    console_errors.append(txt)

        def on_response(resp: Any) -> None:
            if resp.status >= 400 and resp.url.startswith(f"http://127.0.0.1:{port}/"):
                if not any(ig in resp.url for ig in IGNORE_404_SUBSTRINGS):
                    local_404.append(f"{resp.status} {resp.url.replace(f'http://127.0.0.1:{port}', '')}")

        page.on("pageerror", on_pageerror)
        page.on("console", on_console)
        page.on("response", on_response)

        url = to_url(port, rel)
        nav_error = None
        dom_info: dict[str, Any] = {}
        try:
            await page.goto(url, wait_until="domcontentloaded", timeout=12000)
            try:
                await page.wait_for_load_state("load", timeout=4500)
            except Exception:
                pass
            await page.wait_for_timeout(1100 if is_heavy else 450)
            dom_info = await page.evaluate(DOM_AUDIT_JS)
        except Exception as exc:
            nav_error = str(exc)[:300]
        finally:
            await page.close()

        progress["done"] += 1
        done = progress["done"]
        if done % 100 == 0 or done == total:
            print(f"[scan] {done}/{total} pages scanned...", flush=True)

        # Ignore enLeaks on English subject pages
        is_english_subject = rel.startswith("Primary_School/English/") or "/English/" in rel
        if is_english_subject and dom_info.get("enLeaks"):
            dom_info["enLeaks"] = []

        rec: dict[str, Any] = {
            "file": rel,
            "is_heavy": is_heavy,
            "has_useLayoutEffect": has_use_layout,
            "has_vite_src": has_vite_src,
            "nav_error": nav_error,
            "page_errors": page_errors,
            "console_errors": console_errors[:5],
            "local_404": local_404[:8],
            **dom_info,
        }

        # Severity classification
        critical_flags: list[str] = []
        advisory_flags: list[str] = []
        if nav_error:
            critical_flags.append("nav_error")
        if page_errors:
            critical_flags.append("pageerror")
        if local_404:
            critical_flags.append("local_404")
        if dom_info.get("brokenCanvases"):
            critical_flags.append("broken_canvas")
        if dom_info.get("brokenSvgs"):
            critical_flags.append("broken_svg")
        if dom_info.get("brokenImgs"):
            critical_flags.append("broken_img")
        if dom_info.get("blankPage"):
            critical_flags.append("blank_page")

        if dom_info.get("badgeOverlap"):
            advisory_flags.append("badge_overlap")
        if dom_info.get("enLeaks"):
            advisory_flags.append("en_leak_in_zh")
        if has_use_layout and is_heavy:
            advisory_flags.append("useLayoutEffect_canvas")
        if dom_info.get("overflowX", 0) > 80:
            advisory_flags.append("overflow_x")

        rec["critical_flags"] = critical_flags
        rec["advisory_flags"] = advisory_flags
        return rec


async def run_scan(scope: str, concurrency: int, filter_substr: str | None, out_path: Path) -> None:
    files = discover_html_files(scope, filter_substr)
    print(f"[scan] Discovered {len(files)} HTML pages for scope='{scope}' (concurrency={concurrency})", flush=True)
    httpd, port = start_server()
    t0 = time.time()
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                executable_path=CHROME_PATH,
                args=[
                    "--no-sandbox",
                    "--disable-dev-shm-usage",
                    "--use-gl=angle",
                    "--use-angle=swiftshader",
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                ],
            )
            context = await browser.new_context(viewport={"width": 1280, "height": 820})
            sem = asyncio.Semaphore(concurrency)
            progress = {"done": 0}
            tasks = [scan_one(sem, context, port, rel, progress, len(files)) for rel in files]
            results = await asyncio.gather(*tasks)
            await browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    elapsed = round(time.time() - t0, 1)
    crit = [r for r in results if r.get("critical_flags")]
    adv = [r for r in results if r.get("advisory_flags") and not r.get("critical_flags")]

    # Summarize counts by flag
    flag_counts: dict[str, int] = {}
    for r in results:
        for f in r.get("critical_flags", []) + r.get("advisory_flags", []):
            flag_counts[f] = flag_counts.get(f, 0) + 1

    summary = {
        "scope": scope,
        "total_scanned": len(results),
        "elapsed_sec": elapsed,
        "critical_pages": len(crit),
        "advisory_only_pages": len(adv),
        "flag_counts": flag_counts,
        "critical_items": crit,
        "advisory_items": adv,
    }
    out_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n[DONE] Scanned {len(results)} pages in {elapsed}s")
    print(f"       Critical pages: {len(crit)} | Advisory-only pages: {len(adv)}")
    print(f"       Flag counts: {json.dumps(flag_counts, ensure_ascii=False)}")
    print(f"       Report written to: {out_path}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--scope", choices=("all", "primary", "secondary", "root"), default="all")
    parser.add_argument("--concurrency", type=int, default=8)
    parser.add_argument("--filter", type=str, default=None)
    parser.add_argument("--out", type=str, default=str(ROOT / "scripts" / "all-webapps-chrome-scan.json"))
    args = parser.parse_args()
    asyncio.run(run_scan(args.scope, args.concurrency, args.filter, Path(args.out)))


if __name__ == "__main__":
    main()
