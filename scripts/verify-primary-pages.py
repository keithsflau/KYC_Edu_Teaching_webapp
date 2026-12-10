"""Live headless Chromium verification for Primary_School portals & flagship apps."""
from __future__ import annotations

import functools
import http.server
import json
import socketserver
import threading
import urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOT_DIR = Path(r"C:\Users\keith\.gemini\antigravity\brain\322b156e-efaf-468b-b307-084271f66e9f\scratch\verify_shots")
SHOT_DIR.mkdir(parents=True, exist_ok=True)

PAGES = [
    # Portals
    ("portal_primary", "Primary_School/index.html", False),
    ("portal_chinese", "Primary_School/PrimaryChinese/index.html", False),
    ("portal_english", "Primary_School/English/index.html", False),
    ("portal_gs", "Primary_School/General_Studies/index.html", True),
    ("portal_math", "Primary_School/Mathematics/index.html", False),
    ("portal_math_p1", "Primary_School/Mathematics/P1/index.html", False),
    ("portal_math_p2", "Primary_School/Mathematics/P2/index.html", False),
    ("portal_math_p3", "Primary_School/Mathematics/P3/index.html", False),
    ("portal_math_p4", "Primary_School/Mathematics/P4/index.html", False),
    ("portal_math_p5", "Primary_School/Mathematics/P5/index.html", False),
    ("portal_math_p6", "Primary_School/Mathematics/P6/index.html", True),
    # Agent 1: Chinese & English flagship
    ("cn_lanyu", "Primary_School/PrimaryChinese/粵語伴讀：濫竽充數/index.html", True),
    ("cn_fireworks", "Primary_School/PrimaryChinese/character_fireworks/index.html", False),
    ("cn_radical_cube", "Primary_School/PrimaryChinese/The Radical Cube/index.html", False),
    ("cn_poetry", "Primary_School/PrimaryChinese/poetry_royale/index.html", False),
    ("en_vocab", "Primary_School/English/English_Vocabulary/dist/index.html", False),
    ("en_oral", "Primary_School/English/English Oral Tutor/index.html", False),
    # Agent 2: GS P1-P2 flagship
    ("gs_p1_weather", "Primary_School/General_Studies/P1/19_Weather_Reporter/index.html", True),
    ("gs_p1_professions", "Primary_School/General_Studies/P1/24_Helping_Professions/index.html", True),
    ("gs_p1_flag", "Primary_School/General_Studies/P1/29_Flag_Raising/index.html", True),
    ("gs_p1_recycle", "Primary_School/General_Studies/P1/20_Recycling_Bin/index.html", False),
    ("gs_p2_shadow", "Primary_School/General_Studies/P2/22_Light_And_Shadow/index.html", False),
    ("gs_p2_shopping", "Primary_School/General_Studies/P2/18_Go_Shopping/index.html", False),
    # Agent 3: GS P3-P4 circuits & signals flagship
    ("gs_p3_weather", "Primary_School/General_Studies/P3/11_Weather_Signals/index.html", True),
    ("gs_p4_electromagnet", "Primary_School/General_Studies/P4/13_Magnet_Electromagnet/index.html", True),
    ("gs_p4_circuit", "Primary_School/General_Studies/P4/10_Circuit_Builder/index.html", True),
    ("gs_p4_conductors", "Primary_School/General_Studies/P4/11_Conductors_Test/index.html", True),
    ("gs_p4_safety", "Primary_School/General_Studies/P4/12_Electrical_Safety/index.html", False),
    ("gs_p4_typhoon", "Primary_School/General_Studies/P4/30_Typhoon_Prep/index.html", False),
    # Agent 4: GS P5 flagship
    ("gs_p5_series_parallel", "Primary_School/General_Studies/P5/08_Electric_Conductors_Lv2/index.html", True),
    ("gs_p5_circulatory", "Primary_School/General_Studies/P5/03_Circulatory_Flow/index.html", False),
    ("gs_p5_gba", "Primary_School/General_Studies/P5/20_Greater_Bay_Area/index.html", False),
    # Agent 5: GS P6 flagship
    ("gs_p6_circuit_master", "Primary_School/General_Studies/P6/02_Electric_Circuit_Master/index.html", True),
    ("gs_p6_prism", "Primary_School/General_Studies/P6/17_Light_Prism/index.html", False),
    ("gs_p6_pulley", "Primary_School/General_Studies/P6/04_Simple_Machines_Pulley/index.html", False),
    # Agents 6-10: Math P1-P6 flagship
    ("math_p1_coins", "Primary_School/Mathematics/P1/22_Coins_id/index.html", True),
    ("math_p1_ruler", "Primary_School/Mathematics/P1/37_Ruler_Reading/index.html", False),
    ("math_p2_length", "Primary_School/Mathematics/P2/31_Measuring_Length/index.html", False),
    ("math_p2_money", "Primary_School/Mathematics/P2/24_Money_Recognition/index.html", False),
    ("math_p3_angles", "Primary_School/Mathematics/P3/17_Angles_Right/index.html", False),
    ("math_p3_mixed", "Primary_School/Mathematics/P3/34_Mixed_Operations/index.html", False),
    ("math_p4_quads", "Primary_School/Mathematics/P4/05_Quadrilaterals_Prop/index.html", False),
    ("math_p4_decimals", "Primary_School/Mathematics/P4/10_Decimals_Intro/index.html", False),
    ("math_p5_pyramids", "Primary_School/Mathematics/P5/25_3D_Pyramids_Nets/index.html", False),
    ("math_p6_circumference", "Primary_School/Mathematics/P6/14_Circle_Circumference/index.html", False),
    ("math_p6_tessellation", "Primary_School/Mathematics/P6/39_Tessellation/index.html", False),
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def to_url(port: int, rel: str) -> str:
    encoded = "/".join(urllib.parse.quote(part) for part in rel.split("/"))
    return f"http://127.0.0.1:{port}/{encoded}"


def main() -> None:
    httpd, port = start_server()
    results = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                args=["--no-sandbox", "--disable-dev-shm-usage"],
            )
            context = browser.new_context(viewport={"width": 1280, "height": 820})
            for tag, rel, take_shot in PAGES:
                page = context.new_page()
                page_errors = []
                local_404 = []

                page.on("pageerror", lambda err, pe=page_errors: pe.append(str(err)))
                page.on(
                    "response",
                    lambda resp, l4=local_404: (
                        l4.append(f"{resp.status} {resp.url}")
                        if resp.status >= 400 and resp.url.startswith(f"http://127.0.0.1:{port}/")
                        else None
                    ),
                )

                url = to_url(port, rel)
                try:
                    resp = page.goto(url, wait_until="domcontentloaded", timeout=20000)
                    page.wait_for_timeout(900)
                    status = resp.status if resp else 0

                    # Interactive verification on key flagship apps before screenshot
                    if tag == "gs_p4_electromagnet":
                        # Turn power ON and test magnet so screenshot shows live closed circuit + attracted clips
                        on_btn = page.locator("button").filter(has_text="關閉").first
                        if on_btn.count():
                            on_btn.click()
                            page.wait_for_timeout(300)
                        test_btn = page.locator("button").filter(has_text="測試磁力").first
                        if test_btn.count():
                            test_btn.click()
                            page.wait_for_timeout(900)
                    elif tag == "gs_p6_circuit_master":
                        demo_btn = page.locator("button").filter(has_text="示範").first
                        if demo_btn.count():
                            demo_btn.click()
                            page.wait_for_timeout(500)

                    info = page.evaluate(
                        """() => {
                            const text = (document.body?.innerText || "").trim();
                            const svgs = document.querySelectorAll("svg").length;
                            const missingVb = Array.from(document.querySelectorAll("svg")).filter(s => !s.getAttribute("viewBox") && !s.getAttribute("width")).length;
                            return { textLen: text.length, title: document.title, svgs, missingVb, snippet: text.slice(0, 120) };
                        }"""
                    )

                    if take_shot:
                        shot_path = SHOT_DIR / f"{tag}.png"
                        page.screenshot(path=str(shot_path), full_page=False)

                    ok = status == 200 and len(page_errors) == 0 and len(local_404) == 0 and info["textLen"] > 10
                    results.append(
                        {
                            "tag": tag,
                            "file": rel,
                            "ok": ok,
                            "status": status,
                            "page_errors": page_errors,
                            "local_404": local_404,
                            "svgs": info["svgs"],
                            "missingVb": info["missingVb"],
                            "textLen": info["textLen"],
                        }
                    )
                    mark = "PASS" if ok else "FAIL"
                    print(f"[{mark}] {tag:24s} | HTTP {status} | text={info['textLen']:4d} | svgs={info['svgs']:2d} | errs={len(page_errors)} | 404={len(local_404)}")
                    if not ok:
                        print("   ERR:", page_errors, local_404)
                except Exception as exc:
                    results.append({"tag": tag, "file": rel, "ok": False, "error": str(exc)})
                    print(f"[FAIL] {tag:24s} | EXC: {exc}")
                finally:
                    page.close()
            browser.close()
    finally:
        httpd.shutdown()

    passed = sum(1 for r in results if r["ok"])
    failed = len(results) - passed
    print(f"\nSUMMARY: {passed}/{len(results)} PASS, {failed} FAIL")
    print(f"Screenshots saved in: {SHOT_DIR}")


if __name__ == "__main__":
    main()
