"""Deep educational QA static analyzer for all Primary_School webapps."""
from __future__ import annotations

import json
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
PRIMARY = ROOT / "Primary_School"
SKIP = {"node_modules", "venv", ".venv", ".git", "dist"}

# Common Simplified Chinese chars that should NOT appear in zh-HK strings
SIMPLIFIED_CHARS = set(
    "电线铁风云气习题汉语词诗选错对进运动图钟时间认识计算级质热爱国产业"
    "发车马鸟鱼龙长门问关开闭学书画听说话读写练试验观发现变化体压温热冷"
    "灯开关电源磁极环卫护环保护资节减废塑胶纸张属铝罐头历纪战齐国乐师"
    "数个万亿圆周长面积体积角边线图统计概率负号括号乘除加减余商"
)
# Wait: refine SIMPLIFIED_CHARS strictly to uniquely-Simplified glyphs (never Traditional!)
SIMPLIFIED_ONLY = set(
    "电线铁风云气习题汉语词诗选错对进运动图钟时间认识计算级质热爱国产业"
    "发车马鸟鱼龙长门问关开闭学书画听说话读写练试验观发现变化体压温热"
    "灯开关电源磁极环卫护资节减废塑胶纸张属铝罐头历纪战齐乐师"
    "数个万亿圆长面积体积边统计负号括号乘除减余"
)
# Double-check none of SIMPLIFIED_ONLY are valid Traditional Chinese characters!
# Remove any character that is identical in Traditional Chinese:
TRAD_VALID = set("長面角邊計除加冷熱體磁極力光電氣數商餘減乘號")
# Build strictly verified uniquely-simplified characters:
STRICT_SIMPLIFIED = set(
    "电线铁风云气习题汉语词诗选错对进运动图钟时间认识计级质热爱国产业"
    "发车马鸟鱼龙长门问关开闭学书画听说话读写练试验观发现变体压温热"
    "灯开关电源环卫护资节减废塑胶纸张属铝罐头历纪战齐乐师"
    "数个万亿圆积边统计负号括号"
)
# Exclude characters that exist in Traditional: 氣? no 气 is simp; 變/变, 體/体, 壓/压, 溫/温(温 is variant), 熱/热, 膠/胶, 紙/纸, 張/张, 屬/属, 鋁/铝, 罐(trad!), 頭/头, 歷/历, 紀/纪, 戰/战, 齊/齐, 樂/乐, 師/师, 數/数, 個/个, 萬/万, 億/亿, 圓/圆, 積/积, 邊/边, 統/统, 負/负, 號/号, 括(trad!), 號/号, 質/质, 減/减, 廢/废, 塑(trad!)
STRICT_SIMPLIFIED = set(
    "电线铁风云气习题汉语词诗选错对进运动图钟时间认识计级质热爱国产业"
    "发车马鸟鱼龙长门问关开闭学书画听说话读写练试验观发现变体压热"
    "灯开关电源环卫护资节减废胶纸张属铝头历纪战齐乐师"
    "数个万亿圆积边统计负号"
) - set("罐塑括温源")

SUSPECT_COMMENTS = [
    (r"lack images", "author_comment_lack_images"),
    (r"slightly inaccurate", "author_comment_slightly_inaccurate"),
    (r"for visual simplicity", "author_comment_visual_simplicity"),
    (r"close enough", "author_comment_close_enough"),
    (r"implied icon", "author_comment_implied_icon"),
    (r"Using abstraction", "author_comment_abstraction"),
    (r"simulate HK Observatory", "author_comment_fake_hko_icons"),
    (r"mimic HK Observatory", "author_comment_fake_hko_icons"),
    (r"Simplified visuals for signals", "author_comment_fake_hko_icons"),
    (r"\bTODO\b|\bFIXME\b", "todo_fixme"),
]

HARDCODED_EN_PATTERNS = [
    (r'"Connect Wire"', "hardcoded_en_Connect_Wire"),
    (r'"Why would you need a "', "hardcoded_en_Why_would_you_need"),
    (r'"Packed!"', "hardcoded_en_Packed"),
    (r'"Score:\s*"', "hardcoded_en_Score"),
    (r'"Normal Brightness"', "hardcoded_en_Normal_Brightness"),
    (r'"Dimmer Brightness"', "hardcoded_en_Dimmer_Brightness"),
    (r'"Other bulb stays ON!"', "hardcoded_en_Other_bulb"),
    (r'"Circuit broken! All OFF\."', "hardcoded_en_Circuit_broken"),
    (r'"Pro Tip:', "hardcoded_en_Pro_Tip"),
    (r"Warning: API_KEY is missing", "api_key_warning_banner"),
]


def check_catalogs() -> dict:
    issues = []

    # PrimaryChinese
    pc_dir = PRIMARY / "PrimaryChinese"
    pc_idx_path = pc_dir / "index.html"
    if not pc_idx_path.exists():
        issues.append({"area": "PrimaryChinese", "type": "missing_index_html", "file": "Primary_School/PrimaryChinese/index.html"})
    else:
        pc_idx = pc_idx_path.read_text(encoding="utf-8", errors="replace")
        pc_hrefs = set(re.findall(r'href\s*[:=]\s*["\']([^"\']+)["\']', pc_idx, re.I))
        pc_skip = SKIP | {"common", "P1", "P2", "P3", "P4", "P5", "P6"}
        for d in sorted(p for p in pc_dir.iterdir() if p.is_dir() and p.name not in pc_skip):
            has_idx = (d / "index.html").exists()
            other_html = [f.name for f in d.glob("*.html")]
            linked = any(d.name in unquote(h) for h in pc_hrefs)
            if not linked:
                issues.append({"area": "PrimaryChinese", "type": "unlinked_app", "folder": d.name})
            if not has_idx and not other_html:
                issues.append({"area": "PrimaryChinese", "type": "missing_html_entry", "folder": d.name})
            elif not has_idx and other_html:
                issues.append({"area": "PrimaryChinese", "type": "non_index_html_entry", "folder": d.name, "html": other_html})
        for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
            if f"./{g}/index.html" not in pc_idx and f"{g}/index.html" not in pc_idx:
                issues.append({"area": "PrimaryChinese", "type": "missing_grade_link", "grade": g, "file": "Primary_School/PrimaryChinese/index.html"})
        if "中一成語" in pc_idx:
            issues.append({"area": "PrimaryChinese", "type": "wrong_grade_label", "detail": "中一成語情境學習 inside PrimaryChinese/index.html"})
        if "../index.html" not in pc_idx:
            issues.append({"area": "PrimaryChinese", "type": "missing_back_link", "file": "Primary_School/PrimaryChinese/index.html"})

    for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
        g_dir = pc_dir / g
        if not g_dir.is_dir():
            issues.append({"area": f"PrimaryChinese/{g}", "type": "missing_grade_dir", "folder": g})
            continue
        dirs = sorted(p.name for p in g_dir.iterdir() if p.is_dir() and p.name not in SKIP)
        g_idx_path = g_dir / "index.html"
        if not g_idx_path.exists():
            issues.append({"area": f"PrimaryChinese/{g}", "type": "missing_index_html", "file": f"Primary_School/PrimaryChinese/{g}/index.html"})
            continue
        g_idx = g_idx_path.read_text(encoding="utf-8", errors="replace")
        if "../index.html" not in g_idx:
            issues.append({"area": f"PrimaryChinese/{g}", "type": "missing_back_link", "file": f"Primary_School/PrimaryChinese/{g}/index.html"})
        linked_folders = set()
        for p_match in re.findall(r'(?:path|folder)\s*:\s*["\']([^"\']+)["\']', g_idx):
            seg = p_match.strip().lstrip("./").split("/")[0]
            if seg and seg not in {"..", ".", "index.html"} and not seg.startswith(("http:", "https:")):
                linked_folders.add(seg)
        for h_match in re.findall(r'href\s*[:=]\s*["\']([^"\']+)["\']', g_idx, re.I):
            raw_h = unquote(h_match.strip()).split("#", 1)[0].split("?", 1)[0]
            if not raw_h or raw_h.startswith(("#", "http:", "https:", "//", "data:", "mailto:", "javascript:", "..")):
                continue
            clean_h = raw_h[2:] if raw_h.startswith("./") else raw_h
            parts = [pt for pt in clean_h.split("/") if pt]
            if len(parts) >= 2 and parts[-1].lower() == "index.html" and parts[0] not in {"common", "dist"}:
                linked_folders.add(parts[0])
            elif len(parts) == 1 and re.match(r"^\d+_", parts[0]):
                linked_folders.add(parts[0])
        if len(dirs) != 30:
            issues.append({"area": f"PrimaryChinese/{g}", "type": "unexpected_app_count", "expected": 30, "actual": len(dirs)})
        for d in sorted(set(dirs) - linked_folders):
            issues.append({"area": f"PrimaryChinese/{g}", "type": "unlinked_app", "folder": d})
        for d in sorted(linked_folders - set(dirs)):
            issues.append({"area": f"PrimaryChinese/{g}", "type": "missing_folder", "folder": d})
        for d in dirs:
            if not (g_dir / d / "index.html").exists():
                issues.append({"area": f"PrimaryChinese/{g}", "type": "missing_index_html", "folder": d})

    # Humanities
    hum_dir = PRIMARY / "Humanities"
    hum_idx_path = hum_dir / "index.html"
    if not hum_idx_path.exists():
        issues.append({"area": "Humanities", "type": "missing_index_html", "file": "Primary_School/Humanities/index.html"})
    else:
        hum_idx = hum_idx_path.read_text(encoding="utf-8", errors="replace")
        for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
            if f"./{g}/index.html" not in hum_idx and f"{g}/index.html" not in hum_idx:
                issues.append({"area": "Humanities", "type": "missing_grade_link", "grade": g, "file": "Primary_School/Humanities/index.html"})
        if "../index.html" not in hum_idx:
            issues.append({"area": "Humanities", "type": "missing_back_link", "file": "Primary_School/Humanities/index.html"})

    for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
        g_dir = hum_dir / g
        if not g_dir.is_dir():
            issues.append({"area": f"Humanities/{g}", "type": "missing_grade_dir", "folder": g})
            continue
        dirs = sorted(p.name for p in g_dir.iterdir() if p.is_dir() and p.name not in SKIP)
        g_idx_path = g_dir / "index.html"
        if not g_idx_path.exists():
            issues.append({"area": f"Humanities/{g}", "type": "missing_index_html", "file": f"Primary_School/Humanities/{g}/index.html"})
            continue
        g_idx = g_idx_path.read_text(encoding="utf-8", errors="replace")
        if "../index.html" not in g_idx:
            issues.append({"area": f"Humanities/{g}", "type": "missing_back_link", "file": f"Primary_School/Humanities/{g}/index.html"})
        linked_folders = set()
        for p_match in re.findall(r'(?:path|folder)\s*:\s*["\']([^"\']+)["\']', g_idx):
            seg = p_match.strip().lstrip("./").split("/")[0]
            if seg and seg not in {"..", ".", "index.html"} and not seg.startswith(("http:", "https:")):
                linked_folders.add(seg)
        for h_match in re.findall(r'href\s*[:=]\s*["\']([^"\']+)["\']', g_idx, re.I):
            raw_h = unquote(h_match.strip()).split("#", 1)[0].split("?", 1)[0]
            if not raw_h or raw_h.startswith(("#", "http:", "https:", "//", "data:", "mailto:", "javascript:", "..")):
                continue
            clean_h = raw_h[2:] if raw_h.startswith("./") else raw_h
            parts = [pt for pt in clean_h.split("/") if pt]
            if len(parts) >= 2 and parts[-1].lower() == "index.html" and parts[0] not in {"common", "dist"}:
                linked_folders.add(parts[0])
            elif len(parts) == 1 and re.match(r"^\d+_", parts[0]):
                linked_folders.add(parts[0])
        if len(dirs) != 30:
            issues.append({"area": f"Humanities/{g}", "type": "unexpected_app_count", "expected": 30, "actual": len(dirs)})
        for d in sorted(set(dirs) - linked_folders):
            issues.append({"area": f"Humanities/{g}", "type": "unlinked_app", "folder": d})
        for d in sorted(linked_folders - set(dirs)):
            issues.append({"area": f"Humanities/{g}", "type": "missing_folder", "folder": d})
        for d in dirs:
            if not (g_dir / d / "index.html").exists():
                issues.append({"area": f"Humanities/{g}", "type": "missing_index_html", "folder": d})

    # Bible
    bible_dir = PRIMARY / "Bible"
    bible_idx_path = bible_dir / "index.html"
    if not bible_idx_path.exists():
        issues.append({"area": "Bible", "type": "missing_index_html", "file": "Primary_School/Bible/index.html"})
    else:
        bible_idx = bible_idx_path.read_text(encoding="utf-8", errors="replace")
        for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
            if f"./{g}/index.html" not in bible_idx and f"{g}/index.html" not in bible_idx:
                issues.append({"area": "Bible", "type": "missing_grade_link", "grade": g, "file": "Primary_School/Bible/index.html"})
        if "../index.html" not in bible_idx:
            issues.append({"area": "Bible", "type": "missing_back_link", "file": "Primary_School/Bible/index.html"})

    for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
        g_dir = bible_dir / g
        if not g_dir.is_dir():
            issues.append({"area": f"Bible/{g}", "type": "missing_grade_dir", "folder": g})
            continue
        dirs = sorted(p.name for p in g_dir.iterdir() if p.is_dir() and p.name not in SKIP)
        g_idx_path = g_dir / "index.html"
        if not g_idx_path.exists():
            issues.append({"area": f"Bible/{g}", "type": "missing_index_html", "file": f"Primary_School/Bible/{g}/index.html"})
            continue
        g_idx = g_idx_path.read_text(encoding="utf-8", errors="replace")
        if "../index.html" not in g_idx:
            issues.append({"area": f"Bible/{g}", "type": "missing_back_link", "file": f"Primary_School/Bible/{g}/index.html"})
        linked_folders = set()
        for p_match in re.findall(r'(?:path|folder)\s*:\s*["\']([^"\']+)["\']', g_idx):
            seg = p_match.strip().lstrip("./").split("/")[0]
            if seg and seg not in {"..", ".", "index.html"} and not seg.startswith(("http:", "https:")):
                linked_folders.add(seg)
        for h_match in re.findall(r'href\s*[:=]\s*["\']([^"\']+)["\']', g_idx, re.I):
            raw_h = unquote(h_match.strip()).split("#", 1)[0].split("?", 1)[0]
            if not raw_h or raw_h.startswith(("#", "http:", "https:", "//", "data:", "mailto:", "javascript:", "..")):
                continue
            clean_h = raw_h[2:] if raw_h.startswith("./") else raw_h
            parts = [pt for pt in clean_h.split("/") if pt]
            if len(parts) >= 2 and parts[-1].lower() == "index.html" and parts[0] not in {"common", "dist"}:
                linked_folders.add(parts[0])
            elif len(parts) == 1 and re.match(r"^\d+_", parts[0]):
                linked_folders.add(parts[0])
        if len(dirs) != 30:
            issues.append({"area": f"Bible/{g}", "type": "unexpected_app_count", "expected": 30, "actual": len(dirs)})
        for d in sorted(set(dirs) - linked_folders):
            issues.append({"area": f"Bible/{g}", "type": "unlinked_app", "folder": d})
        for d in sorted(linked_folders - set(dirs)):
            issues.append({"area": f"Bible/{g}", "type": "missing_folder", "folder": d})
        for d in dirs:
            if not (g_dir / d / "index.html").exists():
                issues.append({"area": f"Bible/{g}", "type": "missing_index_html", "folder": d})

    # General_Studies
    gs_dir = PRIMARY / "General_Studies"
    gs_idx = (gs_dir / "index.html").read_text(encoding="utf-8", errors="replace")
    if "../index.html" not in gs_idx:
        issues.append({"area": "General_Studies", "type": "missing_back_link", "file": "Primary_School/General_Studies/index.html"})
    for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
        dirs = sorted(p.name for p in (gs_dir / g).iterdir() if p.is_dir())
        m = re.search(rf"{g}:\s*\[(.*?)\]", gs_idx, re.S)
        listed = re.findall(r'"([^"]+)"', m.group(1)) if m else []
        for d in set(dirs) - set(listed):
            issues.append({"area": f"General_Studies/{g}", "type": "unlinked_app", "folder": d})
        for d in set(listed) - set(dirs):
            issues.append({"area": f"General_Studies/{g}", "type": "missing_folder", "folder": d})
        for d in dirs:
            if not (gs_dir / g / d / "index.html").exists():
                issues.append({"area": f"General_Studies/{g}", "type": "missing_index_html", "folder": d})

    # General_Studies/Core
    gs_core_dir = gs_dir / "Core"
    for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
        if f"./Core/{g}/index.html" not in gs_idx and f"Core/{g}/index.html" not in gs_idx:
            issues.append({"area": "General_Studies/Core", "type": "missing_grade_link", "grade": g, "file": "Primary_School/General_Studies/index.html"})
        g_dir = gs_core_dir / g
        if not g_dir.is_dir():
            issues.append({"area": f"General_Studies/Core/{g}", "type": "missing_grade_dir", "folder": g})
            continue
        dirs = sorted(p.name for p in g_dir.iterdir() if p.is_dir() and p.name not in SKIP)
        g_idx_path = g_dir / "index.html"
        if not g_idx_path.exists():
            issues.append({"area": f"General_Studies/Core/{g}", "type": "missing_index_html", "file": f"Primary_School/General_Studies/Core/{g}/index.html"})
            continue
        g_idx = g_idx_path.read_text(encoding="utf-8", errors="replace")
        if "../../index.html" not in g_idx:
            issues.append({"area": f"General_Studies/Core/{g}", "type": "missing_back_link", "file": f"Primary_School/General_Studies/Core/{g}/index.html"})
        linked_folders = set()
        for p_match in re.findall(r'(?:path|folder)\s*:\s*["\']([^"\']+)["\']', g_idx):
            seg = p_match.strip().lstrip("./").split("/")[0]
            if seg and seg not in {"..", ".", "index.html"} and not seg.startswith(("http:", "https:")):
                linked_folders.add(seg)
        for h_match in re.findall(r'href\s*[:=]\s*["\']([^"\']+)["\']', g_idx, re.I):
            raw_h = unquote(h_match.strip()).split("#", 1)[0].split("?", 1)[0]
            if not raw_h or raw_h.startswith(("#", "http:", "https:", "//", "data:", "mailto:", "javascript:", "..")):
                continue
            clean_h = raw_h[2:] if raw_h.startswith("./") else raw_h
            parts = [pt for pt in clean_h.split("/") if pt]
            if len(parts) >= 2 and parts[-1].lower() == "index.html" and parts[0] not in {"common", "dist"}:
                linked_folders.add(parts[0])
            elif len(parts) == 1 and re.match(r"^\d+_", parts[0]):
                linked_folders.add(parts[0])
        if len(dirs) != 30:
            issues.append({"area": f"General_Studies/Core/{g}", "type": "unexpected_app_count", "expected": 30, "actual": len(dirs)})
        for d in sorted(set(dirs) - linked_folders):
            issues.append({"area": f"General_Studies/Core/{g}", "type": "unlinked_app", "folder": d})
        for d in sorted(linked_folders - set(dirs)):
            issues.append({"area": f"General_Studies/Core/{g}", "type": "missing_folder", "folder": d})
        for d in dirs:
            if not (g_dir / d / "index.html").exists():
                issues.append({"area": f"General_Studies/Core/{g}", "type": "missing_index_html", "folder": d})

    # Mathematics
    math_dir = PRIMARY / "Mathematics"
    math_idx = (math_dir / "index.html").read_text(encoding="utf-8", errors="replace")
    if "../index.html" not in math_idx:
        issues.append({"area": "Mathematics", "type": "missing_back_link", "file": "Primary_School/Mathematics/index.html"})
    for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
        dirs = sorted(p.name for p in (math_dir / g).iterdir() if p.is_dir())
        g_idx = (math_dir / g / "index.html").read_text(encoding="utf-8", errors="replace")
        if "../index.html" not in g_idx:
            issues.append({"area": f"Mathematics/{g}", "type": "missing_back_link", "file": f"Primary_School/Mathematics/{g}/index.html"})
        paths = [p.split("/")[0] for p in re.findall(r'path:\s*"([^"]+)"', g_idx)]
        for d in sorted(set(dirs) - set(paths)):
            issues.append({"area": f"Mathematics/{g}", "type": "unlinked_app", "folder": d})
        for d in sorted(set(paths) - set(dirs)):
            issues.append({"area": f"Mathematics/{g}", "type": "missing_folder", "folder": d})
        for d in dirs:
            if not (math_dir / g / d / "index.html").exists():
                issues.append({"area": f"Mathematics/{g}", "type": "missing_index_html", "folder": d})

    # Mathematics/Core
    math_core_dir = math_dir / "Core"
    for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
        if f"./Core/{g}/index.html" not in math_idx and f"Core/{g}/index.html" not in math_idx:
            issues.append({"area": "Mathematics/Core", "type": "missing_grade_link", "grade": g, "file": "Primary_School/Mathematics/index.html"})
        g_dir = math_core_dir / g
        if not g_dir.is_dir():
            issues.append({"area": f"Mathematics/Core/{g}", "type": "missing_grade_dir", "folder": g})
            continue
        dirs = sorted(p.name for p in g_dir.iterdir() if p.is_dir() and p.name not in SKIP)
        g_idx_path = g_dir / "index.html"
        if not g_idx_path.exists():
            issues.append({"area": f"Mathematics/Core/{g}", "type": "missing_index_html", "file": f"Primary_School/Mathematics/Core/{g}/index.html"})
            continue
        g_idx = g_idx_path.read_text(encoding="utf-8", errors="replace")
        if "../../index.html" not in g_idx:
            issues.append({"area": f"Mathematics/Core/{g}", "type": "missing_back_link", "file": f"Primary_School/Mathematics/Core/{g}/index.html"})
        linked_folders = set()
        for p_match in re.findall(r'(?:path|folder)\s*:\s*["\']([^"\']+)["\']', g_idx):
            seg = p_match.strip().lstrip("./").split("/")[0]
            if seg and seg not in {"..", ".", "index.html"} and not seg.startswith(("http:", "https:")):
                linked_folders.add(seg)
        for h_match in re.findall(r'href\s*[:=]\s*["\']([^"\']+)["\']', g_idx, re.I):
            raw_h = unquote(h_match.strip()).split("#", 1)[0].split("?", 1)[0]
            if not raw_h or raw_h.startswith(("#", "http:", "https:", "//", "data:", "mailto:", "javascript:", "..")):
                continue
            clean_h = raw_h[2:] if raw_h.startswith("./") else raw_h
            parts = [pt for pt in clean_h.split("/") if pt]
            if len(parts) >= 2 and parts[-1].lower() == "index.html" and parts[0] not in {"common", "dist"}:
                linked_folders.add(parts[0])
            elif len(parts) == 1 and re.match(r"^\d+_", parts[0]):
                linked_folders.add(parts[0])
        if len(dirs) != 30:
            issues.append({"area": f"Mathematics/Core/{g}", "type": "unexpected_app_count", "expected": 30, "actual": len(dirs)})
        for d in sorted(set(dirs) - linked_folders):
            issues.append({"area": f"Mathematics/Core/{g}", "type": "unlinked_app", "folder": d})
        for d in sorted(linked_folders - set(dirs)):
            issues.append({"area": f"Mathematics/Core/{g}", "type": "missing_folder", "folder": d})
        for d in dirs:
            if not (g_dir / d / "index.html").exists():
                issues.append({"area": f"Mathematics/Core/{g}", "type": "missing_index_html", "folder": d})

    # English
    en_dir = PRIMARY / "English"
    en_idx_path = en_dir / "index.html"
    if not en_idx_path.exists():
        issues.append({"area": "English", "type": "missing_index_html", "file": "Primary_School/English/index.html"})
    else:
        en_idx = en_idx_path.read_text(encoding="utf-8", errors="replace")
        for req_link, issue_type in [
            ("../index.html", "missing_back_link"),
            ("./English_Vocabulary/dist/index.html", "missing_studio_link"),
            ("./English Oral Tutor/index.html", "missing_studio_link"),
        ]:
            if req_link not in en_idx:
                issues.append({"area": "English", "type": issue_type, "link": req_link, "file": "Primary_School/English/index.html"})
        for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
            if f"./{g}/index.html" not in en_idx and f"{g}/index.html" not in en_idx:
                issues.append({"area": "English", "type": "missing_grade_link", "grade": g, "file": "Primary_School/English/index.html"})

    for g in ["P1", "P2", "P3", "P4", "P5", "P6"]:
        g_dir = en_dir / g
        if not g_dir.is_dir():
            issues.append({"area": f"English/{g}", "type": "missing_grade_dir", "folder": g})
            continue
        dirs = sorted(p.name for p in g_dir.iterdir() if p.is_dir() and p.name not in SKIP)
        g_idx_path = g_dir / "index.html"
        if not g_idx_path.exists():
            issues.append({"area": f"English/{g}", "type": "missing_index_html", "file": f"Primary_School/English/{g}/index.html"})
            continue
        g_idx = g_idx_path.read_text(encoding="utf-8", errors="replace")
        if "../index.html" not in g_idx:
            issues.append({"area": f"English/{g}", "type": "missing_back_link", "file": f"Primary_School/English/{g}/index.html"})
        linked_folders = set()
        for p_match in re.findall(r'(?:path|folder)\s*:\s*["\']([^"\']+)["\']', g_idx):
            seg = p_match.strip().lstrip("./").split("/")[0]
            if seg and seg not in {"..", ".", "index.html"} and not seg.startswith(("http:", "https:")):
                linked_folders.add(seg)
        for h_match in re.findall(r'href\s*[:=]\s*["\']([^"\']+)["\']', g_idx, re.I):
            raw_h = unquote(h_match.strip()).split("#", 1)[0].split("?", 1)[0]
            if not raw_h or raw_h.startswith(("#", "http:", "https:", "//", "data:", "mailto:", "javascript:", "..")):
                continue
            clean_h = raw_h[2:] if raw_h.startswith("./") else raw_h
            parts = [pt for pt in clean_h.split("/") if pt]
            if len(parts) >= 2 and parts[-1].lower() == "index.html" and parts[0] not in {"common", "dist"}:
                linked_folders.add(parts[0])
            elif len(parts) == 1 and re.match(r"^\d+_", parts[0]):
                linked_folders.add(parts[0])
        if len(dirs) != 30:
            issues.append({"area": f"English/{g}", "type": "unexpected_app_count", "expected": 30, "actual": len(dirs)})
        for d in sorted(set(dirs) - linked_folders):
            issues.append({"area": f"English/{g}", "type": "unlinked_app", "folder": d})
        for d in sorted(linked_folders - set(dirs)):
            issues.append({"area": f"English/{g}", "type": "missing_folder", "folder": d})
        for d in dirs:
            if not (g_dir / d / "index.html").exists():
                issues.append({"area": f"English/{g}", "type": "missing_index_html", "folder": d})

    return {"catalog_issue_count": len(issues), "issues": issues}


def extract_zh_strings(text: str) -> list[str]:
    """Extract strings specifically associated with zh keys or Traditional Chinese titles."""
    found = []
    for m in re.finditer(r'\bzh\s*:\s*(?:"([^"]*)"|\'([^\']*)\')', text):
        found.append(m.group(1) or m.group(2) or "")
    for m in re.finditer(r"<title>(.*?)</title>", text, re.S | re.I):
        found.append(m.group(1))
    return found


def check_js_syntax_batch(html_files: list[Path]) -> dict[str, str]:
    """Use a single node invocation to syntax-check inline JS scripts across all HTML files."""
    script_map = {}
    for p in html_files:
        txt = p.read_text(encoding="utf-8", errors="replace")
        blocks = []
        for m in re.finditer(r"<script([^>]*)>([\s\S]*?)</script>", txt, re.I):
            attrs = m.group(1) or ""
            body = m.group(2) or ""
            if re.search(r'\bsrc\s*=', attrs, re.I):
                continue
            if re.search(r'type\s*=\s*["\'](?:application/json|text/babel|importmap|module)["\']', attrs, re.I):
                continue
            if body.strip():
                blocks.append(body)
        if blocks:
            script_map[str(p.relative_to(ROOT))] = "\n;\n".join(blocks)

    checker_js = r"""
const fs = require('fs');
const vm = require('vm');
const data = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));
const errs = {};
for (const [file, code] of Object.entries(data)) {
  try {
    new vm.Script(code, { filename: file });
  } catch (e) {
    errs[file] = String(e.message || e);
  }
}
process.stdout.write(JSON.stringify(errs));
"""
    with tempfile.NamedTemporaryFile("w", suffix=".json", encoding="utf-8", delete=False) as tf:
        json.dump(script_map, tf, ensure_ascii=False)
        json_path = tf.name
    try:
        res = subprocess.run(
            ["node", "-e", checker_js, json_path],
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=60,
        )
        if res.returncode == 0 and res.stdout.strip():
            return json.loads(res.stdout)
        return {"_node_error": res.stderr.strip()}
    finally:
        Path(json_path).unlink(missing_ok=True)


def audit_html_files() -> dict:
    html_files = sorted(
        p for p in PRIMARY.rglob("*.html")
        if not any(part in SKIP for part in p.parts)
    )
    js_errors = check_js_syntax_batch(html_files)
    file_findings = []

    for p in html_files:
        rel = str(p.relative_to(ROOT)).replace("\\", "/")
        txt = p.read_text(encoding="utf-8", errors="replace")
        flags = []

        if "_node_error" in js_errors:
            pass
        err_key = rel.replace("/", "\\")
        if err_key in js_errors or rel in js_errors:
            flags.append({"type": "js_syntax_error", "detail": js_errors.get(rel) or js_errors.get(err_key)})

        # Check broken relative local src/href
        for attr, raw in re.findall(r'(href|src)\s*=\s*["\']([^"\']+)["\']', txt, re.I):
            url = raw.strip()
            if not url or url.startswith("#") or "${" in url or urlparse(url).scheme or url.startswith(("//", "data:", "javascript:", "mailto:")):
                continue
            clean = unquote(url.split("#", 1)[0].split("?", 1)[0])
            if not clean:
                continue
            target = (p.parent / clean).resolve()
            if not target.exists():
                flags.append({"type": "broken_local_ref", "detail": f"{attr}={raw}"})

        # React SVGs missing viewBox AND width
        for m in re.finditer(r'createElement\(["\']svg["\']\s*,\s*(\{[^}]*\})', txt):
            props = m.group(1)
            if "viewBox" not in props and "w-full" not in props and "width" not in props:
                flags.append({"type": "svg_missing_viewBox", "detail": props.replace("\n", " ")[:120]})

        # SVG + absolute px sibling mix hazard
        has_svg_vb = bool(re.search(r'createElement\(["\']svg["\'][^)]*viewBox', txt, re.S))
        has_abs_px = bool(re.search(r'(?:left|top|right|bottom)-\[\d+px\]', txt))
        if has_svg_vb and has_abs_px:
            flags.append({"type": "svg_css_px_alignment_hazard", "detail": "Mixes SVG viewBox with absolute pixel-positioned HTML elements"})

        # Suspect developer comments
        for pat, tag in SUSPECT_COMMENTS:
            rx_flags = 0 if tag == "todo_fixme" else re.I
            if re.search(pat, txt, rx_flags):
                flags.append({"type": tag, "detail": pat})

        # Hardcoded English strings (skip English subject apps where English UI is intended)
        if not rel.startswith("Primary_School/English/"):
            for pat, tag in HARDCODED_EN_PATTERNS:
                if re.search(pat, txt):
                    flags.append({"type": tag, "detail": pat})

        # Simplified Chinese in zh strings
        zh_strs = extract_zh_strings(txt)
        simp_hits = set()
        for s in zh_strs:
            for ch in s:
                if ch in STRICT_SIMPLIFIED:
                    simp_hits.add(ch)
        if simp_hits:
            flags.append({"type": "simplified_chinese_in_zh", "detail": "".join(sorted(simp_hits))})

        # Flagpole-like bottom 100% overflow hazard
        if re.search(r'bottom:\s*`\$\{progress\}%`', txt):
            flags.append({"type": "css_percent_overflow", "detail": "bottom: ${progress}% overflows container top at 100%"})

        if flags:
            file_findings.append({"file": rel, "flags": flags})

    return {
        "total_html_scanned": len(html_files),
        "js_syntax_error_count": len([k for k in js_errors if k != "_node_error"]),
        "js_errors": js_errors,
        "flagged_file_count": len(file_findings),
        "findings": file_findings,
    }


def main() -> None:
    report = {
        "catalogs": check_catalogs(),
        "html_audit": audit_html_files(),
    }
    out = ROOT / "scripts" / "primary-deep-report.json"
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print("=== PRIMARY SCHOOL DEEP AUDIT SUMMARY ===")
    print("Total HTML files scanned:", report["html_audit"]["total_html_scanned"])
    print("Catalog issues:", report["catalogs"]["catalog_issue_count"])
    for item in report["catalogs"]["issues"]:
        print("  CAT:", item)
    print("JS syntax errors:", report["html_audit"]["js_syntax_error_count"])
    print("Flagged HTML files:", report["html_audit"]["flagged_file_count"])
    by_type: dict[str, int] = {}
    for entry in report["html_audit"]["findings"]:
        for fl in entry["flags"]:
            by_type[fl["type"]] = by_type.get(fl["type"], 0) + 1
    for k, v in sorted(by_type.items(), key=lambda kv: -kv[1]):
        print(f"  {k}: {v}")
    print("Saved detailed report to:", out)


if __name__ == "__main__":
    main()
