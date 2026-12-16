"""
Generate branded DS Inventek curriculum PDFs from the master Excel curricula.

Usage:  python scripts/generate_curriculum_pdfs.py      (no arguments)

Reads:
  ../resources/course/*.xlsx                (master curricula, one per course)
  data/content.json  -> courses.list        (display names, summaries, facts, kit)
  public/logo.png
Writes:
  data/curriculum-pdfs/<course-id>.pdf      (private folder, served only after the lead form)

Only student/parent-facing columns are used. Internal columns (instructor notes,
safety/instructor control, workbook alignment, stage-overlap/handoff boundaries,
procurement, answer keys, checklists) are deliberately excluded; see CONFIG.

Requires: openpyxl, reportlab, pillow
"""

from __future__ import annotations

import io
import json
import re
import warnings
from collections import Counter, OrderedDict
from pathlib import Path
from xml.sax.saxutils import escape

import openpyxl
from PIL import Image
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.platypus import (
    BaseDocTemplate,
    CondPageBreak,
    Frame,
    KeepTogether,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

warnings.filterwarnings("ignore", category=UserWarning, module="openpyxl")

# --------------------------------------------------------------------------- paths
APP_DIR = Path(__file__).resolve().parent.parent
COURSE_DIR = APP_DIR.parent / "resources" / "course"
CONTENT_JSON = APP_DIR / "data" / "content.json"
LOGO = APP_DIR / "public" / "logo.png"
OUT_DIR = APP_DIR / "data" / "curriculum-pdfs"

# --------------------------------------------------------------------------- brand
NAVY = colors.HexColor("#0B1530")
ORANGE = colors.HexColor("#F26522")
CYAN = colors.HexColor("#22D3EE")
INK = colors.HexColor("#1F2937")
MUTED = colors.HexColor("#5B6475")
RULE = colors.HexColor("#D9DEE8")
SOFT = colors.HexColor("#F4F6FA")
SHOWDOWN_BG = colors.HexColor("#FEF1E8")

TAGLINE = "DS Inventek \u00b7 World Champions, Games of the Future 2024"
WEBSITE = "www.dsinventek.com"
PHONE = "+91 98946 64933"
EMAIL = "info@dsinventek.com"
LOCATION = "Puducherry, India"

PAGE_W, PAGE_H = A4
MARGIN_X = 17 * mm
MARGIN_TOP = 24 * mm
MARGIN_BOTTOM = 20 * mm
CONTENT_W = PAGE_W - 2 * MARGIN_X


# --------------------------------------------------------------------------- fonts
def register_fonts() -> tuple[str, str, str, str]:
    """Prefer Segoe UI / Arial (good Unicode coverage), fall back to Helvetica."""
    candidates = [
        ("DSI", Path("C:/Windows/Fonts/segoeui.ttf"), Path("C:/Windows/Fonts/segoeuib.ttf"),
         Path("C:/Windows/Fonts/segoeuii.ttf"), Path("C:/Windows/Fonts/seguisb.ttf")),
        ("DSI", Path("C:/Windows/Fonts/arial.ttf"), Path("C:/Windows/Fonts/arialbd.ttf"),
         Path("C:/Windows/Fonts/ariali.ttf"), Path("C:/Windows/Fonts/arialbd.ttf")),
        ("DSI", Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
         Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
         Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf"),
         Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")),
    ]
    for name, reg, bold, ital, semi in candidates:
        if all(p.exists() for p in (reg, bold, ital, semi)):
            pdfmetrics.registerFont(TTFont(name, str(reg)))
            pdfmetrics.registerFont(TTFont(name + "-Bold", str(bold)))
            pdfmetrics.registerFont(TTFont(name + "-Italic", str(ital)))
            pdfmetrics.registerFont(TTFont(name + "-Semi", str(semi)))
            from reportlab.pdfbase.pdfmetrics import registerFontFamily
            registerFontFamily(name, normal=name, bold=name + "-Bold",
                               italic=name + "-Italic", boldItalic=name + "-Bold")
            return name, name + "-Bold", name + "-Italic", name + "-Semi"
    return "Helvetica", "Helvetica-Bold", "Helvetica-Oblique", "Helvetica-Bold"


F_REG, F_BOLD, F_ITAL, F_SEMI = register_fonts()

# --------------------------------------------------------------------------- styles
def S(name, **kw):
    base = dict(fontName=F_REG, fontSize=9.5, leading=13.5, textColor=INK)
    base.update(kw)
    return ParagraphStyle(name, **base)


ST = {
    "h1": S("h1", fontName=F_BOLD, fontSize=19, leading=24, textColor=NAVY, spaceAfter=4),
    "h2": S("h2", fontName=F_BOLD, fontSize=13.5, leading=18, textColor=NAVY, spaceBefore=10, spaceAfter=4),
    "kicker": S("kicker", fontName=F_SEMI, fontSize=8, leading=10, textColor=ORANGE),
    "body": S("body", fontSize=9.8, leading=14.5, spaceAfter=6),
    "lead": S("lead", fontSize=10.5, leading=15.5, textColor=INK, spaceAfter=6),
    "small": S("small", fontSize=8.3, leading=11.2, textColor=MUTED),
    "bullet": S("bullet", fontSize=9.6, leading=13.6, leftIndent=11, bulletIndent=0, spaceAfter=2.5,
               bulletColor=ORANGE, bulletFontSize=8),
    "cell": S("cell", fontSize=8.3, leading=11.1),
    "cellb": S("cellb", fontName=F_BOLD, fontSize=8.6, leading=11.4, textColor=NAVY),
    "cellnum": S("cellnum", fontName=F_BOLD, fontSize=9, leading=11.4, textColor=NAVY, alignment=TA_CENTER),
    "cellhead": S("cellhead", fontName=F_SEMI, fontSize=8.3, leading=10.5, textColor=colors.white),
    "label": S("label", fontName=F_SEMI, fontSize=8.4, leading=11.2, textColor=NAVY),
    "val": S("val", fontSize=8.8, leading=12.2),
    "factl": S("factl", fontName=F_SEMI, fontSize=9, leading=12.5, textColor=NAVY),
    "factv": S("factv", fontSize=9.2, leading=12.8),
    "card_t": S("card_t", fontName=F_BOLD, fontSize=10.5, leading=13.5, textColor=NAVY),
}


def P(text, style="cell"):
    return Paragraph(text, ST[style] if isinstance(style, str) else style)


# --------------------------------------------------------------------------- text cleanup
# Obvious spelling/typo fixes in source text (applied to every string used).
SPELLING_FIXES = {
    r"\bfamiliarization\b": "familiarisation",
    r"\bOptimize\b": "Optimise",
    r"\boptimization\b": "optimisation",
    r"\bRecognize\b": "Recognise",
    r"\bbehavior\b": "behaviour",
    r"\bbehaviors\b": "behaviours",
    r"\bcolor\b": "colour",
    r"\bColor\b": "Colour",
    r"\bAuthorization\b": "Authorisation",
    r"\bauthorization\b": "authorisation",
    r"\bunder 3 lightings\b": "under 3 lighting conditions",
}

# Teacher-only guidance that sits inside otherwise student-facing cells; removed.
INTERNAL_PHRASES = [
    r"\s*Identify gaps; do not reteach the foundations\.",
    r" and verify required products/licences; do not make MATLAB a prerequisite for basic Crazyflie connection(?=\.)",
]

# Cell values that are not real content for the column they sit in (per column header).
OMIT_VALUES = {
    # Crazyflie: at Showdown weeks the 'Home learning' cell holds a gate status, not homework.
    "Home learning": r"(passed/remediated|review completed|prior phase remediation|audit complete)",
}


def plural(unit: str) -> str:
    return {"Class": "classes"}.get(unit, unit.lower() + "s")


def num_text(v) -> str:
    if v is None:
        return ""
    if isinstance(v, float):
        return str(int(v)) if v.is_integer() else f"{v:g}"
    return str(v)


def clean(v) -> str:
    s = num_text(v).strip()
    if not s:
        return ""
    for pat, rep in SPELLING_FIXES.items():
        s = re.sub(pat, rep, s)
    for pat in INTERNAL_PHRASES:
        s = re.sub(pat, "", s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\s*\n\s*\n\s*", "\n", s)
    return s.strip()


def html(v) -> str:
    """Escape for Paragraph markup; keep line breaks."""
    s = clean(v)
    return escape(s).replace("\n", "<br/>")


def range_text(s: str) -> str:
    s = clean(s).replace("-", "\u2013")
    m = re.fullmatch(r"(\d+)\s*\u2013\s*(\d+)", s)
    if m and m.group(1) == m.group(2):
        return m.group(1)
    return s


# --------------------------------------------------------------------------- course configuration
# Each detail-sheet column used is listed explicitly. Anything not listed is excluded.
# Session cell layout: [#] [Session] [What students do] [Outcome]
CONFIG = OrderedDict()

CONFIG["basic-electronics"] = dict(
    file="DS_Inventek_Stage_1_Master_Curriculum_36_Sessions (1).xlsx",
    unit="Session", group_word="Season", plan_title="Season-by-season session plan",
    detail=dict(
        num="Session", group="Season", title="Topic",
        session=[("Detailed syllabus / concepts", "Concepts")],
        doing=[("Hands-on activity / deliverable", "Hands-on")],
        outcome=[("Session learning evidence", None)],
    ),
    detail_excluded=["Column 1 (internal remarks)", "Safety / instructor control",
                     "Explorer workbook alignment", "Foundation workbook alignment",
                     "QUAD BOT overlap / handoff"],
    outcomes=dict(key="Season", range="Sessions", title="Theme",
                  fields=[("Season purpose", "Purpose"), ("Knowledge outcomes", "Students learn"),
                          ("Practical skills", "Students can"), ("Evidence / exit criteria", "Shown by")]),
    outcomes_excluded=["QUAD BOT readiness contribution"],
    showdowns=dict(num="Showdown", when="Season / session", title="Challenge title",
                   fields=[("Challenge brief", "The challenge"), ("Student deliverable", "Teams deliver"),
                           ("Suggested format / time", "Format"), ("Scoring rubric (100 points)", "Scoring")]),
    showdowns_excluded=["Equipment / setup", "Safety & judging notes", "Theory assessment"],
    rubric=dict(crit="Assessment dimension", weight="Weight (%)", weight_suffix="%",
                top="Strong (4)", mid="Competent (3)"),
)

CONFIG["quad-bot"] = dict(
    file="DS_Inventek_Stage_2_Master_Curriculum_QUAD_BOT_40_Sessions.xlsx",
    unit="Class", group_word="Season", plan_title="Season-by-season class plan",
    detail=dict(
        num="Class", group="Season", title="Session / Topic", chapter="Chapter",
        question="Opening Question",
        session=[("Detailed Topics", "Topics")],
        doing=[("Hands-on Activity / Experiment", "Hands-on"),
               ("Class Challenge (Core / Stretch)", "Challenge"),
               ("Home Task", "At home")],
        outcome=[("Learning Outcome", None)],
    ),
    detail_excluded=["Class Hours", "QUAD BOT Integration & Exit Evidence (implementation guidance)"],
    outcomes=dict(key="Season", range="Classes", title="Theme",
                  fields=[("Knowledge Outcomes", "Students learn"), ("Practical Skills", "Students can"),
                          ("QUAD BOT Milestone", "Quad Bot milestone"), ("Showdown", "Showdown")]),
    outcomes_excluded=["Evidence of Mastery (same text every season)"],
    showdowns=dict(num="Showdown", when="Season", title="Challenge Title",
                   fields=[("Practical Challenge", "The challenge"), ("Skills Assessed", "Skills assessed"),
                           ("Practical Scoring (80)", "Practical scoring (80)"),
                           ("Theory Assessment (20)", "Theory check (20)")]),
    showdowns_excluded=["90-Minute Schedule", "Equipment / Setup", "Instructor Notes",
                        "Theory questions (exam questions)"],
    rubric=dict(crit="Assessment Area", weight="Weight / Points", weight_suffix=" pts",
                top="Advanced", mid="Proficient"),
)

CONFIG["competitor"] = dict(
    file="DS_Inventek_Stage_3_Master_Curriculum_COMPETITOR_40_Classes.xlsx",
    unit="Class", group_word="Season", plan_title="Season-by-season class plan",
    detail=dict(
        num="Class", group="Season", title="Session / Topic", chapter="Chapter",
        question="Opening question / hook",
        session=[("Detailed topics", "Topics")],
        doing=[("Hands-on activity / experiment", "Hands-on"),
               ("Class challenge (CORE / STRETCH)", "Challenge"),
               ("Project / robot", "Project"), ("Kit used", "Kit"),
               ("Home task", "At home")],
        outcome=[("Learning outcome", None)],
    ),
    detail_excluded=["Hours", "Home hours", "Engineering notes / Stage 2 & Balance Bot boundary"],
    outcomes=dict(key="Season", range="Classes", title=None,
                  fields=[("Core competencies", "Students learn"), ("Expected student evidence", "Students produce"),
                          ("Showdown / culminating outcome", "Showdown")]),
    outcomes_excluded=["Stage 2 prerequisite", "Balance Bot relationship", "Exit gate"],
    showdowns=dict(num=None, when="Class", title="Showdown",
                   fields=[("Mission / prompt", "The mission"), ("Core practical task", "Core task"),
                           ("Stretch task", "Stretch task"), ("Theory focus", "Theory focus"),
                           ("Practical evidence", "Evidence")]),
    showdowns_excluded=["Scoring (internal sheet reference)", "Safety / setup", "Duration",
                        "Theory questions (exam questions)"],
    rubric=dict(crit="Assessment dimension", weight="Marks / evidence", weight_suffix="",
                top="Excellent", mid="Competent"),
)

CONFIG["balance-bot"] = dict(
    file="DS_Inventek_Specialist_Pathway_A_BALANCE_BOT_SBR_STM32_56_Weeks_Master.xlsx",
    unit="Week", group_word="Phase", plan_title="Phase-by-phase weekly plan",
    detail=dict(
        num="Week", group="Phase", title="Session / Topic", chapter="Module",
        showdown_col="Phase Showdown",
        session=[("Detailed theory topics (source-aligned)", "Theory"),
                 ("Embedded programming concepts", "Programming")],
        doing=[("Hands-on experiment / activity", "Hands-on"),
               ("Corresponding project / deliverable", "Project"),
               ("Hardware / components", "Hardware")],
        outcome=[("Learning outcome", None)],
    ),
    detail_excluded=["Hours", "Relationship to Stage 1\u20133", "Instructor / engineering notes",
                     "Assessment split"],
    outcomes=dict(key="Phase", range="Weeks", title="Primary outcome",
                  fields=[("Student can demonstrate", "Students can"), ("Project evidence", "Projects")]),
    outcomes_excluded=["Stage relationship", "Gate / review"],
    showdowns=dict(first="Gate", num=None, when="Week", title="Name",
                   fields=[("Theory focus (20 marks)", "Theory focus (20)"),
                           ("Practical challenge (80 marks)", "Practical challenge (80)"),
                           ("Acceptance evidence", "Evidence")]),
    showdowns_excluded=["Prerequisite", "Safety controls"],
    rubric=dict(crit="Criterion", weight="Weight", weight_suffix=" pts", top="Advanced", mid="Proficient"),
    kit=[
        "Yahboom SBR-STM32 self-balancing robot with its STM32F103RCT6 control board",
        "MPU6050 6-axis motion sensor (IMU)",
        "DC motors, motor driver and wheel encoders",
        "Battery with voltage monitoring and regulated power rails",
        "OLED display, buttons and buzzer, with Bluetooth and 2.4G receiver where the kit bundle includes them",
        "Software: STM32CubeIDE or Keil MDK-ARM (VS Code optional)",
        "Optional extensions: tracking sensors, K210 vision module and T-mini Plus lidar",
    ],
    kit_note="Optional extension modules are used in the advanced preview weeks only.",
)

CONFIG["crazyflie-drone"] = dict(
    file="DS_Inventek_Specialist_Pathway_B_CRAZYFLIE_MATLAB_SIMULINK_HYBRID_56_Weeks_Master.xlsx",
    unit="Week", group_word="Phase", plan_title="Phase-by-phase weekly plan",
    detail=dict(
        num="Week", group="Phase", title="Session / Topic",
        session=[("Detailed technical topics", "Topics")],
        doing=[("Hands-on activity / experiment", "Hands-on"),
               ("Hardware / software", "Tools"),
               ("Home learning", "At home")],
        outcome=[("Student deliverable / acceptance evidence", None)],
    ),
    detail_excluded=["Hours", "Module (same as phase)", "Stage 1\u20133 overlap control"],
    outcomes=dict(key="Phase", range="Weeks", title=None,
                  fields=[("Learning outcome", "Students learn"), ("Required evidence", "Students produce"),
                          ("Showdown / exit gate", "Showdown")]),
    outcomes_excluded=["Prerequisite / overlap boundary", "Capstone contribution"],
    showdowns=dict(num="Showdown", when="Week", title="Name",
                   fields=[("Theory focus (20 marks)", "Theory focus (20)"),
                           ("Practical challenge (80 marks)", "Practical challenge (80)"),
                           ("Acceptance evidence", "Evidence")]),
    showdowns_excluded=["Prerequisite", "Safety controls"],
    rubric=dict(crit="Assessment dimension", weight="Weight", weight_suffix=" pts",
                top="Excellent (4)", mid="Competent (3)"),
    kit=[
        "Bitcraze Crazyflie 2.1+ micro-drone (29 g): STM32F405 main processor, nRF51822 radio processor, "
        "BMI088 motion sensor and BMP388 pressure sensor",
        "Crazyradio 2.0 USB radio for computer control, flight logging and multi-drone work",
        "Flow Deck V2 (optical-flow and height sensing) and Multi-ranger Deck (obstacle sensing)",
        "Optional advanced decks: Loco Positioning or Lighthouse indoor positioning, AI Deck and a prototyping deck",
        "Software: Crazyflie Client, Python cflib, MATLAB and Simulink",
        "Shared in class: flight cage or propeller guards, batteries and an approved charger",
    ],
    kit_note="Simulator and props-off bench tests come first. Real flights happen only indoors, with adult supervision.",
)

CONFIG["dogzilla"] = dict(
    file="DS_Inventek_Specialist_Pathway_C_DOGZILLA_Lite_56_Weeks_Master.xlsx",
    unit="Week", group_word="Phase", plan_title="Phase-by-phase weekly plan",
    detail=dict(
        num="Week", group="Phase", title="Session / Topic",
        showdown_col="Showdown / assessment",
        session=[("Detailed technical topics", "Topics")],
        doing=[("Hands-on activity / experiment", "Hands-on"),
               ("Hardware / software", "Tools"),
               ("Home learning", "At home")],
        outcome=[("Student deliverable / acceptance evidence", None)],
    ),
    detail_excluded=["Hours", "Module (same as phase)", "Stage 1\u20133 overlap control"],
    outcomes=dict(key="Phase", range="Weeks", title=None,
                  fields=[("Core competencies", "Students learn"), ("Expected student evidence", "Students produce"),
                          ("Showdown / culminating outcome", "Showdown")]),
    outcomes_excluded=["Stage 1\u20133 prerequisite / overlap control", "Exit gate"],
    showdowns=dict(num="Showdown", when="Week", title="Phase",
                   fields=[("Practical challenge", "Practical challenge (80)"), ("Required evidence", "Evidence")]),
    showdowns_excluded=["Theory (20) / Practical (80) (generic text)", "Safety / pass condition"],
    rubric=dict(crit="Assessment dimension", weight="Weight", weight_suffix=" pts",
                top="Level 4 \u2013 Advanced", mid="Level 3 \u2013 Competent"),
    kit=[
        "Yahboom DOGZILLA-Lite robot (Raspberry Pi CM5): 12-joint quadruped plus a 3-joint arm, driven by bus servos",
        "On-board camera, display, audio, IMU and battery",
        "Laptop with Python, JupyterLab, the vendor SDK, OpenCV and NumPy",
        "Shared in class: vision targets and a measured arena, light objects for pick-and-place, "
        "a soft test mat and barriers",
    ],
    kit_note="Language-model features need an internet connection and use an instructor-managed online service.",
)

CONFIG["mechdog"] = dict(
    file="DS_Inventek_Specialist_Pathway_D_MechDog_56_Weeks_Master.xlsx",
    unit="Week", group_word="Phase", plan_title="Phase-by-phase weekly plan",
    detail=dict(
        num="Week", group="Phase", group_name="Phase Name", title="Topic",
        showdown_type=("Session Type", "Showdown"),
        session=[("Technical Learning Outcomes", "What students learn")],
        doing=[("Practical Activity / Deliverable", "Hands-on"),
               ("Tools / Components", "Tools"),
               ("Home Learning", "At home")],
        outcome=[],
    ),
    detail_excluded=["Session Type (shown as Showdown marker)", "Python Track Evidence (same text every week)",
                     "Arduino Track Evidence (same text every week)", "Assessment / Evidence (internal sign-off)",
                     "Overlap Boundary"],
    outcomes=dict(key="Phase", name="Phase Name", range="Weeks", title=None,
                  fields=[("Phase Outcome", "Phase outcome")]),
    outcomes_excluded=["Knowledge / Skills (duplicates weekly topics)", "Evidence of Competence (same text every phase)",
                       "Showdown Week", "Boundary vs Existing Pathways"],
    showdowns=dict(num="Showdown", when="Week", title="Assessment Theme",
                   fields=[("Practical Challenge", "Practical challenge (80)")]),
    showdowns_excluded=["Theory/Practical/Total marks (shown in intro)", "Required Evidence (internal sign-off)"],
    rubric=dict(crit="Assessment Dimension", weight="Weight (of 80 practical)", weight_suffix=" of 80",
                top="Level 4 \u2013 Strong", mid="Level 3 \u2013 Competent"),
    kit=[
        "Hiwonder MechDog Advanced: ESP32 controller, eight servo joints, ultrasonic sensor and IMU",
        "ESP32-S3 vision module for colour recognition, target tracking and line following",
        "WonderEcho voice module, MP3/TF audio, dot-matrix display, touch, light and card-reader modules",
        "Charger and USB cable",
        "Software: Hiwonder Python Editor, and the Arduino IDE with the ESP32 package",
        "Shared in class: challenge arena, markers and measuring tools",
    ],
)


# --------------------------------------------------------------------------- excel helpers
def sheet_by_prefix(wb, prefix: str):
    for ws in wb.worksheets:
        if ws.title.startswith(prefix):
            return ws
    raise KeyError(prefix)


def read_table(ws, first_header: str):
    """Return (headers, rows-as-dicts) for a sheet whose header row starts with first_header."""
    rows = list(ws.iter_rows(values_only=True))
    hi = None
    for i, r in enumerate(rows[:8]):
        if r and clean(r[0]) == first_header:
            hi = i
            break
    if hi is None:
        raise ValueError(f"{ws.title}: header '{first_header}' not found")
    headers = [clean(h) for h in rows[hi]]
    out = []
    for r in rows[hi + 1:]:
        if not r or all(c in (None, "") for c in r):
            continue
        d = {}
        for h, v in zip(headers, r):
            if h:
                d[h] = v
        out.append(d)
    return headers, out


def group_key(s: str) -> tuple[str, int | None]:
    """'S1 – SPARK' -> ('S', 1); 'Phase 3 – X' -> ('P', 3); 'P10' -> ('P', 10)."""
    s = clean(s)
    m = re.match(r"^(S|P|Phase\s*)(\d+)", s, flags=re.I)
    if not m:
        return (s, None)
    letter = "S" if m.group(1).upper().startswith("S") else "P"
    return (letter, int(m.group(2)))


def pretty_group(raw: str, word: str, name: str | None = None) -> tuple[str, str]:
    """Return ('Season 1', 'Spark') style label parts."""
    raw = clean(raw)
    m = re.match(r"^(?:S|P|Phase\s*)(\d+)\s*[\u2013\-:]?\s*(.*)$", raw, flags=re.I)
    if m:
        n, rest = m.group(1), (name or m.group(2)).strip()
    else:
        n, rest = "", name or raw
    if rest.isupper():
        rest = " ".join(w if w in ("&",) else w.capitalize() for w in rest.split())
    return (f"{word} {n}".strip(), rest)


# --------------------------------------------------------------------------- data extraction
def extract(course_id: str, cfg: dict) -> dict:
    wb = openpyxl.load_workbook(COURSE_DIR / cfg["file"], data_only=True)
    dc = cfg["detail"]
    _, rows = read_table(sheet_by_prefix(wb, "02"), dc["num"])
    problems: list[str] = []

    # sessions
    sessions = []
    for r in rows:
        try:
            n = int(float(r[dc["num"]]))
        except (TypeError, ValueError):
            continue
        sessions.append(r | {"_n": n})
    nums = [s["_n"] for s in sessions]
    missing = sorted(set(range(1, max(nums) + 1)) - set(nums))
    dups = sorted(n for n, c in Counter(nums).items() if c > 1)
    if missing:
        problems.append(f"Missing {cfg['unit'].lower()} numbers: {missing}")
    if dups:
        problems.append(f"Duplicate {cfg['unit'].lower()} numbers: {dups}")

    # boilerplate detection: a column with the same text in >70% of rows adds nothing per row
    boiler = set()
    for col, _ in dc["session"] + dc["doing"] + dc["outcome"]:
        vals = [clean(s.get(col)) for s in sessions if clean(s.get(col))]
        if vals:
            top, cnt = Counter(vals).most_common(1)[0]
            if cnt / len(sessions) > 0.7:
                boiler.add(col)
                problems.append(f"Column '{col}' has the same text in {cnt}/{len(sessions)} rows; "
                                f"shown once in the intro instead of every row")
    boiler_text = {col: Counter(clean(s.get(col)) for s in sessions).most_common(1)[0][0] for col in boiler}

    # showdown plans (sheet 06)
    sc = cfg["showdowns"]
    first = sc.get("first") or sc["num"] or sc["when"]
    _, sd_rows = read_table(sheet_by_prefix(wb, "06"), first)
    showdowns = []
    for r in sd_rows:
        title = clean(r.get(sc["title"]))
        if not title:
            continue
        showdowns.append(r)
    sd_weeks = set()
    for r in showdowns:
        w = clean(r.get(sc["when"]))
        m = re.search(r"(\d+)\s*$", w)
        if m:
            sd_weeks.add(int(m.group(1)))

    # mark showdown sessions
    for s in sessions:
        title = clean(s.get(dc["title"]))
        flag = "showdown" in title.lower()
        if dc.get("showdown_col"):
            v = clean(s.get(dc["showdown_col"]))
            if v and "showdown" in v.lower():
                flag = True
                s["_sd_label"] = re.sub(r"\bP\d+\s*\u2013\s*", "", v)
        if dc.get("showdown_type"):
            col, val = dc["showdown_type"]
            if clean(s.get(col)).lower() == val.lower():
                flag = True
        if cfg["unit"] == "Week" and s["_n"] in sd_weeks:
            flag = True
        s["_sd"] = flag

    flagged = {s["_n"] for s in sessions if s["_sd"]}
    if cfg["unit"] == "Week" and sd_weeks and flagged != sd_weeks:
        problems.append(f"Showdown weeks differ between weekly plan {sorted(flagged)} and "
                        f"Showdown sheet {sorted(sd_weeks)}")

    # groups
    groups: "OrderedDict[str, dict]" = OrderedDict()
    for s in sessions:
        raw = clean(s.get(dc["group"]))
        name = clean(s.get(dc["group_name"])) if dc.get("group_name") else None
        key = raw + ("|" + name if name else "")
        if key not in groups:
            groups[key] = dict(raw=raw, name=name, sessions=[])
        groups[key]["sessions"].append(s)
    labels = [pretty_group(g["raw"], cfg["group_word"], g["name"])[0] for g in groups.values()]
    for lab, c in Counter(labels).items():
        if c > 1:
            names = [pretty_group(g["raw"], cfg["group_word"], g["name"])[1]
                     for g in groups.values() if pretty_group(g["raw"], cfg["group_word"], g["name"])[0] == lab]
            problems.append(f"Two different phases are both numbered '{lab}': {names}")

    # outcomes (sheet 03)
    oc = cfg["outcomes"]
    _, o_rows = read_table(sheet_by_prefix(wb, "03"), oc["key"])
    raws = {g["raw"] for g in groups.values()}
    used_outcomes = {i for i, o in enumerate(o_rows) if clean(o.get(oc["key"])) in raws}
    for g in groups.values():
        match = None
        for i, o in enumerate(o_rows):
            if clean(o.get(oc["key"])) == g["raw"]:
                match = i
                break
        if match is None:
            gk = group_key(g["raw"])
            for i, o in enumerate(o_rows):
                if i not in used_outcomes and group_key(clean(o.get(oc["key"]))) == gk:
                    match = i
                    break
        if match is None:
            problems.append(f"No outcomes row for '{g['raw']}' in the outcomes sheet")
            g["outcome"] = None
        else:
            used_outcomes.add(match)
            g["outcome"] = o_rows[match]
        # session span check vs outcomes range
        lo, hi = g["sessions"][0]["_n"], g["sessions"][-1]["_n"]
        g["span"] = f"{lo}\u2013{hi}" if lo != hi else f"{lo}"
        if g["outcome"] is not None:
            rng = range_text(re.sub(r"^(Classes|Sessions|Weeks)\s+", "", clean(g["outcome"].get(oc["range"]))))
            if rng and rng.replace(" ", "") != g["span"]:
                problems.append(f"'{g['raw']}': outcomes sheet says {plural(cfg['unit'])} {rng}, "
                                f"weekly/session plan has {g['span']}")

    # rubric (sheet 05)
    rc = cfg["rubric"]
    _, r_rows = read_table(sheet_by_prefix(wb, "05"), rc["crit"])
    rubric = []
    for r in r_rows:
        crit, top, mid = clean(r.get(rc["crit"])), clean(r.get(rc["top"])), clean(r.get(rc["mid"]))
        if not crit or not top or not mid or mid == "\u2014":
            continue
        rubric.append(dict(crit=crit, weight=clean(r.get(rc["weight"])), top=top, mid=mid))

    return dict(sessions=sessions, groups=groups, showdowns=showdowns, rubric=rubric,
                problems=problems, boiler=boiler, boiler_text=boiler_text, wb_sheets=[ws.title for ws in wb.worksheets])


# --------------------------------------------------------------------------- logo
def load_logo() -> tuple[ImageReader, float]:
    """Crop the logo's empty margin and turn the off-white background to pure white."""
    im = Image.open(LOGO).convert("RGB")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if r > 232 and g > 232 and b > 232:
                px[x, y] = (255, 255, 255)
    gray = im.convert("L").point(lambda v: 255 if v < 245 else 0)
    bbox = gray.getbbox() or (0, 0, w, h)
    pad = 12
    bbox = (max(bbox[0] - pad, 0), max(bbox[1] - pad, 0), min(bbox[2] + pad, w), min(bbox[3] + pad, h))
    im = im.crop(bbox)
    buf = io.BytesIO()
    im.save(buf, "PNG")
    buf.seek(0)
    return ImageReader(buf), im.size[0] / im.size[1]


# --------------------------------------------------------------------------- page decoration
class NumberedCanvas(rl_canvas.Canvas):
    """Two-pass canvas so the footer can say 'Page X of Y'."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved = []

    def showPage(self):
        self._saved.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self._saved)
        for state in self._saved:
            self.__dict__.update(state)
            if self._pageNumber > 1:
                self.setFont(F_REG, 7.6)
                self.setFillColor(MUTED)
                self.drawRightString(PAGE_W - MARGIN_X, 10 * mm, f"Page {self._pageNumber} of {total}")
            super().showPage()
        super().save()


def make_doc(path: Path, course: dict, logo: ImageReader, logo_ratio: float) -> BaseDocTemplate:
    short = course["shortName"]

    def cover(c, doc):
        c.saveState()
        # top accents
        c.setFillColor(ORANGE)
        c.rect(0, PAGE_H - 7 * mm, PAGE_W, 7 * mm, stroke=0, fill=1)
        c.setFillColor(CYAN)
        c.rect(0, PAGE_H - 8.2 * mm, PAGE_W * 0.32, 1.2 * mm, stroke=0, fill=1)
        # logo
        lw = 62 * mm
        c.drawImage(logo, MARGIN_X, PAGE_H - 22 * mm - lw / logo_ratio, width=lw, height=lw / logo_ratio)
        # bottom navy band with contact details
        band = 30 * mm
        c.setFillColor(NAVY)
        c.rect(0, 0, PAGE_W, band, stroke=0, fill=1)
        c.setFillColor(ORANGE)
        c.rect(0, band, PAGE_W, 1.6 * mm, stroke=0, fill=1)
        c.setFillColor(colors.white)
        c.setFont(F_BOLD, 10.5)
        c.drawString(MARGIN_X, band - 11 * mm, TAGLINE)
        c.setFont(F_REG, 9)
        c.drawString(MARGIN_X, band - 17.5 * mm, f"{WEBSITE}   \u00b7   {PHONE}   \u00b7   {EMAIL}")
        c.setFillColor(colors.HexColor("#AEB8CF"))
        c.setFont(F_REG, 8.5)
        c.drawString(MARGIN_X, band - 23.5 * mm, LOCATION)
        c.restoreState()

    def inner(c, doc):
        c.saveState()
        # header
        lh = 9 * mm
        c.drawImage(logo, MARGIN_X, PAGE_H - 7 * mm - lh, width=lh * logo_ratio, height=lh)
        c.setFont(F_SEMI, 8)
        c.setFillColor(NAVY)
        c.drawRightString(PAGE_W - MARGIN_X, PAGE_H - 11.2 * mm, TAGLINE)
        c.setFont(F_REG, 7.6)
        c.setFillColor(MUTED)
        c.drawRightString(PAGE_W - MARGIN_X, PAGE_H - 14.8 * mm, f"{short} \u00b7 Curriculum Guide")
        c.setStrokeColor(ORANGE)
        c.setLineWidth(1.1)
        c.line(MARGIN_X, PAGE_H - 18 * mm, PAGE_W - MARGIN_X, PAGE_H - 18 * mm)
        # footer
        c.setStrokeColor(RULE)
        c.setLineWidth(0.6)
        c.line(MARGIN_X, 14 * mm, PAGE_W - MARGIN_X, 14 * mm)
        c.setFont(F_REG, 7.6)
        c.setFillColor(MUTED)
        c.drawString(MARGIN_X, 10 * mm, f"{WEBSITE}  \u00b7  {PHONE}  \u00b7  {EMAIL}")
        c.restoreState()

    doc = BaseDocTemplate(
        str(path), pagesize=A4, title=f"{course['name']} \u2013 Curriculum Guide",
        author="DS Inventek", subject="Curriculum Guide", creator="DS Inventek",
        leftMargin=MARGIN_X, rightMargin=MARGIN_X, topMargin=MARGIN_TOP, bottomMargin=MARGIN_BOTTOM,
    )
    cover_frame = Frame(MARGIN_X, 36 * mm, CONTENT_W, PAGE_H - 36 * mm - 80 * mm, id="cover",
                        leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    inner_frame = Frame(MARGIN_X, MARGIN_BOTTOM, CONTENT_W, PAGE_H - MARGIN_TOP - MARGIN_BOTTOM, id="inner",
                        leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    doc.addPageTemplates([
        PageTemplate(id="cover", frames=[cover_frame], onPage=cover),
        PageTemplate(id="inner", frames=[inner_frame], onPage=inner),
    ])
    return doc


# --------------------------------------------------------------------------- building blocks
def section_title(kicker: str, title: str) -> list:
    return [P(escape(kicker.upper()), "kicker"), P(escape(title), "h1"),
            Table([[""]], colWidths=[26 * mm], rowHeights=[1.6 * mm],
                  style=TableStyle([("BACKGROUND", (0, 0), (-1, -1), ORANGE)]), hAlign="LEFT"),
            Spacer(1, 6)]


def label_value_table(pairs: list[tuple[str, str]], label_w=34 * mm, bg=SOFT, lstyle="label", vstyle="val"):
    data = [[P(escape(l), lstyle), P(v, vstyle)] for l, v in pairs if v]
    if not data:
        return None
    t = Table(data, colWidths=[label_w, CONTENT_W - label_w])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 3.2), ("BOTTOMPADDING", (0, 0), (-1, -1), 3.2),
        ("LINEBELOW", (0, 0), (-1, -2), 0.4, colors.white),
    ]))
    return t


def bullets(items: list[str], style="bullet") -> list:
    return [Paragraph(html(i), ST[style], bulletText="\u25aa") for i in items]


def labelled(label: str | None, text: str, color="#0B1530") -> str:
    if not text:
        return ""
    if label:
        text = re.sub(rf"^{re.escape(label)}\s*:\s*", "", text, flags=re.I)
        if label.lower().startswith("project"):
            text = re.sub(r"(^|;\s*)(Major )?Project:\s*", r"\1", text)
        return f'<font name="{F_SEMI}" color="{color}">{escape(label)}:</font> {text}'
    return text


# --------------------------------------------------------------------------- PDF content
def build_pdf(course_id: str, cfg: dict, course: dict, data: dict, logo, logo_ratio) -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out = OUT_DIR / f"{course_id}.pdf"
    doc = make_doc(out, course, logo, logo_ratio)
    story: list = []
    unit, gword = cfg["unit"], cfg["group_word"]
    n_units = len(data["sessions"])
    n_sd = len(data["showdowns"])

    # ---------------- cover
    story.append(Spacer(1, 18 * mm))
    story.append(P("CURRICULUM GUIDE", S("ck", fontName=F_SEMI, fontSize=11, leading=14, textColor=ORANGE)))
    story.append(Spacer(1, 4))
    story.append(P(escape(course["name"]), S("ct", fontName=F_BOLD, fontSize=27, leading=33, textColor=NAVY)))
    story.append(Spacer(1, 8))
    story.append(Table([[""]], colWidths=[40 * mm], rowHeights=[2 * mm], hAlign="LEFT",
                       style=TableStyle([("BACKGROUND", (0, 0), (-1, -1), ORANGE)])))
    story.append(Spacer(1, 10))
    story.append(P(html(course.get("desc", "")), S("cd", fontSize=11.5, leading=17, textColor=INK)))
    story.append(Spacer(1, 12))
    chips = [("Level", course.get("level", "")), ("Duration", course.get("duration", "")),
             ("Structure", f"{n_units - n_sd} {plural(unit)} + {n_sd} Showdowns" if unit != "Week"
              else f"{len(data['groups'])} phases \u00b7 {n_sd} Showdowns")]
    row1 = [P(escape(l.upper()), S("cl", fontName=F_SEMI, fontSize=7.5, leading=9.5, textColor=MUTED)) for l, _ in chips]
    row2 = [P(escape(v), S("cv", fontName=F_BOLD, fontSize=12, leading=15, textColor=NAVY)) for _, v in chips]
    ct = Table([row1, row2], colWidths=[CONTENT_W / 3] * 3)
    ct.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), SOFT),
        ("LINEBEFORE", (1, 0), (-1, -1), 0.8, colors.white),
        ("LINEABOVE", (0, 0), (-1, 0), 1.6, ORANGE),
        ("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, 0), 7),
        ("BOTTOMPADDING", (0, -1), (-1, -1), 8),
    ]))
    story.append(ct)
    story.append(NextPageTemplate("inner"))
    story.append(PageBreak())

    # ---------------- overview
    story += section_title("Course overview", "About this course")
    story.append(P(html(course.get("longDesc", "")), "lead"))
    story.append(Spacer(1, 6))
    story.append(P("At a glance", "h2"))
    facts = [("Course", escape(course["name"])), ("Level", escape(course.get("level", ""))),
             ("Duration", escape(course.get("duration", "")))]
    facts += [(f["label"], html(f["value"])) for f in course.get("facts", [])]
    story.append(label_value_table(facts, label_w=38 * mm, lstyle="factl", vstyle="factv"))

    kit = course.get("kit") or cfg.get("kit") or []
    kit_note = course.get("kitNote") or cfg.get("kit_note")
    if kit:
        block = [P("What\u2019s in the kit", "h2")] + bullets(kit)
        if kit_note:
            block.append(Spacer(1, 2))
            block.append(P(html(kit_note), "small"))
        story.append(KeepTogether(block))

    if course.get("modules"):
        block = [P("Course structure" if gword == "Season" else "What the pathway covers", "h2")]
        block += bullets(course["modules"])
        story.append(KeepTogether(block))

    # course map table
    story.append(CondPageBreak(70 * mm))
    story.append(P(f"{gword} map", "h2"))
    oc = cfg["outcomes"]
    head = [P(escape(gword), "cellhead"), P(plural(unit).capitalize(), "cellhead"), P("Focus", "cellhead")]
    rows = [head]
    for g in data["groups"].values():
        lab, name = pretty_group(g["raw"], gword, g["name"])
        focus = ""
        if g["outcome"] is not None and oc.get("title"):
            focus = html(g["outcome"].get(oc["title"]))
        if not focus and g["outcome"] is not None and oc["fields"]:
            focus = html(g["outcome"].get(oc["fields"][0][0]))
            if len(focus) > 220:
                focus = focus[:217].rsplit(" ", 1)[0] + "\u2026"
        rows.append([P(f"<b>{escape(lab)}</b><br/>{escape(name)}", "cell"), P(g["span"], "cell"), P(focus, "cell")])
    mt = Table(rows, colWidths=[52 * mm, 20 * mm, CONTENT_W - 72 * mm], repeatRows=1)
    mt.setStyle(table_style(len(rows)))
    story.append(mt)

    # ---------------- plan
    story.append(PageBreak())
    story += section_title(f"{unit}-by-{unit.lower()} plan", cfg["plan_title"])
    intro = (f"The full plan below lists all {n_units} {plural(unit)} in order, grouped by {gword.lower()}. "
             f"Rows shaded in orange are Showdowns, where students are assessed with a 20-mark theory quiz "
             f"and an 80-mark practical challenge.")
    story.append(P(intro, "body"))
    for col in sorted(data["boiler"]):
        story.append(P(labelled(f"Every {unit.lower()}", html(data["boiler_text"][col])), "small"))
    story.append(Spacer(1, 10))

    dc = cfg["detail"]
    for g in data["groups"].values():
        lab, name = pretty_group(g["raw"], gword, g["name"])
        head_block = [
            P(escape(f"{lab.upper()}  \u00b7  {plural(unit).upper()} {g['span']}"), "kicker"),
            P(escape(name), S("gh", fontName=F_BOLD, fontSize=14, leading=18, textColor=NAVY, spaceAfter=4)),
        ]
        o = g["outcome"]
        if o is not None:
            pairs = []
            if oc.get("title") and clean(o.get(oc["title"])) and clean(o.get(oc["title"])) != name:
                pairs.append(("Focus", html(o.get(oc["title"]))))
            for col, label in oc["fields"]:
                v = html(o.get(col))
                if label.lower().startswith("project"):
                    v = re.sub(r"(^|;\s*)(Major )?Project:\s*", r"\1", v)
                pairs.append((label, v))
            t = label_value_table(pairs)
            if t:
                head_block.append(t)
        head_block.append(Spacer(1, 5))
        story.append(CondPageBreak(75 * mm))
        story.append(KeepTogether(head_block))

        header = [P("#", "cellhead"), P(unit, "cellhead"), P("What students do", "cellhead"),
                  P("Outcome" if dc["outcome"] else "Notes", "cellhead")]
        trs = [header]
        sd_rows = []
        for s in g["sessions"]:
            # session cell
            parts = []
            title = html(s.get(dc["title"]))
            parts.append(f'<font name="{F_BOLD}" color="#0B1530" size="9">{title}</font>')
            if s.get("_sd") and s.get("_sd_label") and s["_sd_label"].lower() not in title.lower():
                parts.append(f'<font name="{F_SEMI}" color="#C2410C">{html(s["_sd_label"])}</font>')
            elif s.get("_sd") and "showdown" not in title.lower():
                parts.append(f'<font name="{F_SEMI}" color="#C2410C">Showdown {unit.lower()}</font>')
            if dc.get("chapter") and clean(s.get(dc["chapter"])) and clean(s.get(dc["chapter"])) != "Showdown":
                chap = re.sub(r"^Ch\s+(\d+)$", r"Chapter \1", clean(s.get(dc["chapter"])))
                parts.append(f'<font color="#5B6475">{escape(chap)}</font>')
            if dc.get("question") and clean(s.get(dc["question"])):
                parts.append(f'<i>\u201c{html(s.get(dc["question"]))}\u201d</i>')
            for col, label in dc["session"]:
                if col in data["boiler"]:
                    continue
                parts.append(labelled(label, html(s.get(col))))
            doing = [labelled(label, html(s.get(col))) for col, label in dc["doing"]
                     if col not in data["boiler"]
                     and not (col in OMIT_VALUES and re.search(OMIT_VALUES[col], clean(s.get(col)), re.I))]
            outc = [labelled(label, html(s.get(col))) for col, label in dc["outcome"] if col not in data["boiler"]]
            trs.append([
                P(str(s["_n"]), "cellnum"),
                P("<br/>".join(p for p in parts if p), "cell"),
                P("<br/>".join(p for p in doing if p), "cell"),
                P("<br/>".join(p for p in outc if p), "cell"),
            ])
            if s.get("_sd"):
                sd_rows.append(len(trs) - 1)
        if not dc["outcome"]:
            # MechDog: no separate outcome column -> merge into 3 columns
            trs = [[r[0], r[1], r[2]] for r in trs]
            widths = [10 * mm, 82 * mm, CONTENT_W - 92 * mm]
        else:
            widths = [10 * mm, 66 * mm, 60 * mm, CONTENT_W - 136 * mm]
        t = Table(trs, colWidths=widths, repeatRows=1)
        ts = table_style(len(trs))
        for i in sd_rows:
            ts.add("BACKGROUND", (0, i), (-1, i), SHOWDOWN_BG)
            ts.add("LINEBEFORE", (0, i), (0, i), 2.2, ORANGE)
        t.setStyle(ts)
        story.append(t)
        story.append(Spacer(1, 10))

    # ---------------- showdowns
    story.append(PageBreak())
    story += section_title("Assessment", "The Showdowns")
    story.append(P(
        f"Every {gword.lower()} ends with a Showdown: a 20-mark theory quiz plus an 80-mark practical "
        f"challenge (100 marks in total). This course has {n_sd} Showdowns.", "body"))
    sc = cfg["showdowns"]
    for i, r in enumerate(data["showdowns"], 1):
        title = clean(r.get(sc["title"]))
        when = clean(r.get(sc["when"]))
        if sc["title"] == "Phase":
            title = " \u00b7 ".join(pretty_group(title, "Phase"))
        if not re.match(r"^showdown", title, flags=re.I):
            title = f"Showdown {i}: {title}"
        title = re.sub(r"^(Showdown \d+)\s*[\u2013\-]\s*", r"\1: ", title)
        when_lbl = when if re.search(r"[A-Za-z]", when) else f"{unit} {when}"
        card = [P(f'{escape(title)} <font name="{F_REG}" size="8.5" color="#5B6475">\u00b7 {escape(when_lbl)}</font>',
                  "card_t"), Spacer(1, 3)]
        t = label_value_table([(label, html(r.get(col))) for col, label in sc["fields"]], label_w=36 * mm)
        if t:
            t.setStyle(TableStyle([("LINEBEFORE", (0, 0), (0, -1), 2.2, ORANGE)]))
            card.append(t)
        card.append(Spacer(1, 9))
        story.append(KeepTogether(card))

    # ---------------- rubric
    if data["rubric"]:
        story.append(CondPageBreak(90 * mm))
        story.append(P("How work is marked", "h2"))
        story.append(P("Practical work is marked against these criteria. Students see the same rubric, "
                       "so they know what strong work looks like.", "body"))
        rc = cfg["rubric"]
        head = [P("Criterion", "cellhead"), P("What strong work looks like", "cellhead"),
                P("What competent work looks like", "cellhead")]
        rows = [head]
        for r in data["rubric"]:
            w = r["weight"]
            if w and re.fullmatch(r"\d+(\.\d+)?", w):
                w = f"{num_text(float(w))}{rc['weight_suffix']}"
            crit = f"<b>{escape(r['crit'])}</b>" + (f'<br/><font color="#5B6475">{escape(w)}</font>' if w else "")
            rows.append([P(crit, "cell"), P(html(r["top"]), "cell"), P(html(r["mid"]), "cell")])
        rt = Table(rows, colWidths=[50 * mm, (CONTENT_W - 50 * mm) / 2, (CONTENT_W - 50 * mm) / 2], repeatRows=1)
        rt.setStyle(table_style(len(rows)))
        story.append(rt)

    # ---------------- closing
    story.append(Spacer(1, 14))
    close = [
        [P("Talk to us", S("tt", fontName=F_BOLD, fontSize=13, leading=17, textColor=colors.white))],
        [P(f"To enrol, book a trial class or bring {escape(course['shortName'])} to your school, contact "
           f"DS Inventek, {LOCATION}.", S("tb", fontSize=9.8, leading=14, textColor=colors.white))],
        [P(f'<font name="{F_SEMI}">{WEBSITE}</font>   \u00b7   {PHONE}   \u00b7   {EMAIL}',
           S("tc", fontSize=9.8, leading=14, textColor=colors.HexColor("#FFD2BC")))],
    ]
    ctab = Table(close, colWidths=[CONTENT_W])
    ctab.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), NAVY),
        ("LINEABOVE", (0, 0), (-1, 0), 2.4, ORANGE),
        ("LEFTPADDING", (0, 0), (-1, -1), 12), ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, 0), 10), ("BOTTOMPADDING", (0, -1), (-1, -1), 11),
    ]))
    story.append(KeepTogether([ctab]))

    doc.build(story, canvasmaker=NumberedCanvas)
    return out


def table_style(nrows: int) -> TableStyle:
    return TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
        ("LINEBELOW", (0, 1), (-1, -1), 0.5, RULE),
        ("LINEBELOW", (0, 0), (-1, 0), 1.2, ORANGE),
    ])


# --------------------------------------------------------------------------- main
def main() -> None:
    content = json.loads(CONTENT_JSON.read_text(encoding="utf-8"))
    courses = {c["id"]: c for c in content["courses"]["list"]}
    logo, ratio = load_logo()
    for cid, cfg in CONFIG.items():
        course = courses[cid]
        data = extract(cid, cfg)
        out = build_pdf(cid, cfg, course, data, logo, ratio)
        try:
            import pypdfium2 as pdfium
            pages = len(pdfium.PdfDocument(str(out)))
        except Exception:
            pages = "?"
        print(f"{cid}: {out.name}  pages={pages}  {plural(cfg['unit'])}={len(data['sessions'])}  "
              f"showdowns={len(data['showdowns'])}")
        for p in data["problems"]:
            print(f"    data note: {p}")


if __name__ == "__main__":
    main()
