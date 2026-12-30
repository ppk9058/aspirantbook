import json, os, re, sys

SRC_DIR = "/tmp/pyq-source-66th/pyq-source"
OUT_JSON = "/home/antigravity/solved-papers-json/66th-bpsc-prelims-solved.json"
os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)

SKIP_DESTS = {
    "fonttbl", "colortbl", "expandedcolortbl", "stylesheet",
    "listtable", "listoverridetable", "info", "header", "footer",
    "headerl", "headerr", "footerl", "footerr", "mmathPr",
    "rsidtbl", "generator", "xmlnstbl", "latentstyles", "defchp",
    "defpap", "themedata", "colorschememapping", "datastore",
    "pgptbl", "revtbl", "filetbl",
}

def rtf_to_text(rtf: str) -> str:
    out = []
    stack = []
    skip = False
    uc = 1
    skip_chars = 0
    i = 0
    n = len(rtf)
    pending_row = []
    pending_cell = []
    in_table = False

    def emit(ch: str):
        nonlocal skip_chars
        if skip:
            return
        if skip_chars > 0:
            skip_chars -= 1
            return
        if in_table:
            pending_cell.append(ch)
        else:
            out.append(ch)

    while i < n:
        c = rtf[i]
        if c == "{":
            stack.append((skip, uc))
            i += 1
            if i + 1 < n and rtf[i] == "\\" and rtf[i + 1] == "*":
                skip = True
                i += 2
            continue
        if c == "}":
            if stack:
                skip, uc = stack.pop()
            i += 1
            continue
        if c == "\\":
            i += 1
            if i >= n:
                break
            ch = rtf[i]
            if ch in "\\{}":
                emit(ch)
                i += 1
                continue
            if ch == "'":
                hx = rtf[i + 1 : i + 3]
                if len(hx) == 2 and all(x in "0123456789abcdefABCDEF" for x in hx):
                    emit(bytes([int(hx, 16)]).decode("cp1252", errors="replace"))
                    i += 3
                else:
                    i += 1
                continue
            if ch in "\r\n":
                emit("\n")
                i += 1
                continue
            if ch == "~":
                emit("\u00a0")
                i += 1
                continue
            if ch == "-":
                i += 1
                continue
            if ch == "_":
                emit("-")
                i += 1
                continue
            m = re.match(r"([a-zA-Z]+)(-?\d+)? ?", rtf[i:])
            if m:
                word, param = m.group(1), m.group(2)
                i += m.end()
                if word in SKIP_DESTS:
                    skip = True
                    continue
                if skip:
                    continue
                if word == "uc" and param is not None:
                    uc = int(param)
                elif word == "u" and param is not None:
                    val = int(param)
                    if val < 0:
                        val += 65536
                    if 0 <= val <= 0x10FFFF:
                        emit(chr(val))
                    skip_chars = uc
                elif word in ("par", "line"):
                    if in_table:
                        pending_cell.append(" ")
                    else:
                        out.append("\n")
                elif word == "tab":
                    emit("\t")
                elif word == "emdash":
                    emit("—")
                elif word == "endash":
                    emit("–")
                elif word == "bullet":
                    emit("•")
                elif word == "lquote":
                    emit("‘")
                elif word == "rquote":
                    emit("’")
                elif word == "ldblquote":
                    emit("“")
                elif word == "rdblquote":
                    emit("”")
                elif word in ("trowd", "intbl"):
                    in_table = True
                elif word == "cell":
                    cell_txt = re.sub(r"\s+", " ", "".join(pending_cell)).strip()
                    pending_row.append(cell_txt)
                    pending_cell = []
                elif word == "row":
                    if pending_row:
                        out.append("\n| " + " | ".join(pending_row) + " |\n")
                    pending_row = []
                    pending_cell = []
                    in_table = False
                elif word == "pard":
                    if pending_row and not in_table:
                        out.append("\n| " + " | ".join(pending_row) + " |\n")
                        pending_row = []
                continue
            i += 1
            continue
        if c in "\r\n":
            i += 1
            continue
        emit(c)
        i += 1

    text = "".join(out)
    # Normalize Unicode line separator (U+2028) and paragraph separator (U+2029) from Cocoa RTF
    text = text.replace("\u2028", "\n").replace("\u2029", "\n")
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()

def parse_explanation_blocks(lines):
    blocks = []
    cur = {"paragraphs": [], "bullets": [], "tables": []}
    table_rows = []
    broken_tables = 0

    def flush_table():
        nonlocal table_rows, broken_tables
        if not table_rows:
            return
        headers = table_rows[0]
        body = table_rows[1:]
        if len(headers) == 0 or not body:
            broken_tables += 1
            for r in table_rows:
                cur["paragraphs"].append(" | ".join(r))
        else:
            col_n = len(headers)
            norm_rows = []
            for r in body:
                if len(r) != col_n:
                    broken_tables += 1
                # pad/keep faithfully without deleting cells
                if len(r) < col_n:
                    r = r + [""] * (col_n - len(r))
                elif len(r) > col_n:
                    r = r[: col_n - 1] + [" | ".join(r[col_n - 1 :])]
                norm_rows.append([{"en": c if c else "—"} for c in r])
            cur["tables"].append({
                "headers": [{"en": h if h else "—"} for h in headers],
                "rows": norm_rows,
            })
        table_rows = []

    def flush_block():
        nonlocal cur
        flush_table()
        b = {}
        if cur.get("heading"):
            b["heading"] = {"en": cur["heading"]}
        if cur["paragraphs"]:
            b["paragraphs"] = [{"en": p} for p in cur["paragraphs"] if p.strip()]
        if cur["bullets"]:
            b["bullets"] = [{"en": x} for x in cur["bullets"] if x.strip()]
        if cur["tables"]:
            b["tables"] = cur["tables"]
        if any(k in b for k in ("paragraphs", "bullets", "tables")):
            blocks.append(b)
        cur = {"paragraphs": [], "bullets": [], "tables": []}

    for raw in lines:
        s = raw.strip()
        if not s:
            continue
        if s.startswith("|") and s.endswith("|"):
            cells = [c.strip() for c in s[1:-1].split("|")]
            if all(re.fullmatch(r"[-:\s]+", c or "") for c in cells):
                continue
            table_rows.append(cells)
            continue
        if table_rows:
            flush_table()
        if s.startswith("•") or s.startswith("- "):
            item = re.sub(r"^(?:•|-)\s*", "", s).strip()
            if item:
                cur["bullets"].append(item)
            continue
        # Detect short section headings
        if (
            len(s) <= 80
            and not s.endswith(".")
            and (
                re.match(r"^(?:Explanation|Option analysis|360° coverage|Connected facts|Related facts|BPSC exam intelligence|Exam trap|Recall cue|Quick Recall|Likely BPSC|Use and limitations|What is|How to|Current institutional|\d+\.\s+(?:Conceptual|Option-wise|BPSC Exam|Quick Recall))", s, re.I)
            )
        ):
            flush_block()
            cur["heading"] = s
            continue
        cur["paragraphs"].append(s)

    flush_block()
    return blocks, broken_tables

def parse_options_and_rest(body_lines):
    stem_lines = []
    options = []
    ans_display = None
    ans_letter = None
    rest_lines = []
    mode = "stem"
    for line in body_lines:
        s = line.strip()
        if not s:
            if mode == "rest":
                rest_lines.append("")
            continue
        if mode == "stem":
            if re.match(r"^1\.\s*Original Question\s*$", s, re.I):
                continue
            m_opt = re.match(r"^\(([A-E])\)\s*(.+)$", s)
            if m_opt:
                mode = "opts"
                options.append({"letter": m_opt.group(1), "text": {"en": m_opt.group(2).strip()}})
                continue
            stem_lines.append(s)
        elif mode == "opts":
            m_opt = re.match(r"^\(([A-E])\)\s*(.+)$", s)
            if m_opt and m_opt.group(1) not in {o["letter"] for o in options}:
                options.append({"letter": m_opt.group(1), "text": {"en": m_opt.group(2).strip()}})
                continue
            m_ans = re.match(r"^(?:(?:Correct|Historically\s+correct|Supplied)\s+)?(?:answer|key)(?:\s+(?:key|keyed\s+in\s+the\s+supplied\s+key|according\s+to\s+the\s+supplied\s+key|by\s+scheme\s+objective))?\s*:\s*(.+)$", s, re.I)
            if m_ans:
                ans_display = m_ans.group(1).strip()
                ml = re.search(r"\(([A-E])\)|\b([A-E])\b", ans_display)
                if ml:
                    ans_letter = ml.group(1) or ml.group(2)
                mode = "rest"
                continue
            # Continuation of last option?
            if options and not s.startswith("|") and not re.match(r"^(?:Explanation|2\.)", s, re.I):
                options[-1]["text"]["en"] = options[-1]["text"]["en"] + " " + s
            else:
                mode = "rest"
                rest_lines.append(s)
        else:
            m_ans = re.match(r"^(?:(?:Correct|Historically\s+correct|Supplied)\s+)?(?:answer|key)(?:\s+(?:key|keyed\s+in\s+the\s+supplied\s+key|according\s+to\s+the\s+supplied\s+key|by\s+scheme\s+objective))?\s*:\s*(.+)$", s, re.I)
            if m_ans and ans_letter is None:
                ans_display = m_ans.group(1).strip()
                ml = re.search(r"\(([A-E])\)|\b([A-E])\b", ans_display)
                if ml:
                    ans_letter = ml.group(1) or ml.group(2)
                continue
            rest_lines.append(s)
    return stem_lines, options, ans_letter, ans_display, rest_lines

def parse_file_questions(filepath, fmt):
    rtf = open(filepath, "r", encoding="latin1", errors="replace").read()
    txt = rtf_to_text(rtf)
    questions = []
    broken_tables_total = 0

    if fmt == "q1_30":
        # Split on "\nQuestion <N>\n"
        parts = re.split(r"(?:^|\n)Question\s+(\d+)\s*\n", txt)
        for idx in range(1, len(parts), 2):
            num = int(parts[idx])
            block = parts[idx + 1]
            # Drop trailing master summary if any
            block = re.split(r"\n(?:Final rapid-revision matrix|Master Revision|Consolidated answer review|Consolidated Answer Key)\b", block, maxsplit=1, flags=re.I)[0]
            lines = block.splitlines()
            stem_lines, options, ans_letter, ans_display, rest_lines = parse_options_and_rest(lines)
            q_text = "\n".join(stem_lines).strip()
            expl, bt = parse_explanation_blocks(rest_lines)
            broken_tables_total += bt
            title = q_text.splitlines()[0][:90].strip() if q_text else f"Question {num}"
            questions.append((num, title, q_text, options, ans_letter, ans_display, expl))
    elif fmt == "q115_150":
        parts = re.split(r"(?:^|\n)Q(\d+)\.\s*([^\n]+)\n", txt)
        for idx in range(1, len(parts), 3):
            num = int(parts[idx])
            title = parts[idx + 1].strip()
            block = parts[idx + 2]
            # Stop before any trailing master section
            block = re.split(r"\n(?:Master Revision|Consolidated answer review|Consolidated Answer Key|Final Revision|Quick Revision Table|High-yield revision sheet)\b", block, maxsplit=1, flags=re.I)[0]
            lines = block.splitlines()
            # Remove leading "Question:" prefix
            if lines and re.match(r"^Question\s*:\s*", lines[0], re.I):
                lines[0] = re.sub(r"^Question\s*:\s*", "", lines[0], flags=re.I)
            stem_lines, options, ans_letter, ans_display, rest_lines = parse_options_and_rest(lines)
            q_text = "\n".join(stem_lines).strip()
            expl, bt = parse_explanation_blocks(rest_lines)
            broken_tables_total += bt
            questions.append((num, title, q_text, options, ans_letter, ans_display, expl))
    else:
        parts = re.split(r"(?:^|\n)Q(\d+)\.\s*", txt)
        for idx in range(1, len(parts), 2):
            num = int(parts[idx])
            block = parts[idx + 1]
            block = re.split(r"\n(?:Master Revision|Consolidated Answer Key|Summary Answer Key)\b", block, maxsplit=1)[0]
            lines = block.splitlines()
            stem_lines, options, ans_letter, ans_display, rest_lines = parse_options_and_rest(lines)
            q_text = "\n".join(stem_lines).strip()
            expl, bt = parse_explanation_blocks(rest_lines)
            broken_tables_total += bt
            title = q_text.splitlines()[0][:90].strip() if q_text else f"Question {num}"
            questions.append((num, title, q_text, options, ans_letter, ans_display, expl))

    return txt, questions, broken_tables_total


LATEX_TARGETS = {112, 113, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150}
LATEX_REPLACEMENTS = [
    # Q112
    (r"\[ \text{Revenue Deficit} = \text{Revenue Expenditure} - \text{Revenue Receipts} \]",
     "Revenue Deficit = Revenue Expenditure − Revenue Receipts"),
    # Q113
    (r"\[ \text{Trade Balance} = \text{Exports} - \text{Imports} \]",
     "Trade Balance = Exports − Imports"),
    # Q141
    (r"\(n(n+1)^2\)", "n(n+1)²"),
    (r"\(n=1\)", "n = 1"),
    # Q142
    (r"\(^{2n}C_3 : {}^nC_2 = 44:3\)", "²ⁿC₃ : ⁿC₂ = 44 : 3"),
    (r"\[ \frac{{}^{2n}C_3}{{}^nC_2}=\frac{44}{3} \]", "(²ⁿC₃) / (ⁿC₂) = 44 / 3"),
    (r"\[ {}^{2n}C_3=\frac{(2n)(2n-1)(2n-2)}{6} \]", "²ⁿC₃ = (2n)(2n−1)(2n−2) / 6"),
    (r"\[ {}^nC_2=\frac{n(n-1)}{2} \]", "ⁿC₂ = n(n−1) / 2"),
    (r"\[ \frac{{}^{2n}C_3}{{}^nC_2} =\frac{4(2n-1)}{3} \]", "(²ⁿC₃) / (ⁿC₂) = 4(2n−1) / 3"),
    (r"\[ \frac{4(2n-1)}{3}=\frac{44}{3} \]", "4(2n−1) / 3 = 44 / 3"),
    (r"\[ 4(2n-1)=44 \]", "4(2n−1) = 44"),
    (r"\[ 2n-1=11 \Rightarrow 2n=12 \Rightarrow \boxed{n=6} \]", "2n−1 = 11 ⇒ 2n = 12 ⇒ n = 6"),
    (r"\(n(n-1)\)", "n(n−1)"),
    # Q143
    (r"\(n2\)", "n²"),
    (r"\(m2\)", "m²"),
    (r"\(n^2\)", "n²"),
    (r"\(m^2\)", "m²"),
    (r"\[ \text{Combined average} =\frac{mn(m+n)}{m+n} =\boxed{mn} \]",
     "Combined average = mn(m + n) / (m + n) = mn"),
    (r"\(m \times n^2 = mn^2\)", "m × n² = mn²"),
    (r"\(n \times m^2 = nm^2\)", "n × m² = nm²"),
    (r"\(mn^2+nm^2=mn(m+n)\)", "mn² + nm² = mn(m + n)"),
    (r"\(m+n\)", "m + n"),
    (r"\(m\)", "m"),
    (r"\(n\)", "n"),
    # Q144
    (r"\[ \text{Football only}=|F|-|F\cap B|-|F\cap H|+|B\cap H\cap F| \]",
     "Football only = |F| − |F ∩ B| − |F ∩ H| + |B ∩ H ∩ F|"),
    (r"\[ =29-12-15+8=\boxed{10} \]", "= 29 − 12 − 15 + 8 = 10"),
    # Q145
    (r"\[ \frac1{25}+\frac1{20}=\frac{4+5}{100}=\frac9{100} \]",
     "1/25 + 1/20 = (4 + 5)/100 = 9/100"),
    (r"\[ 5\times\frac9{100}=\frac9{20} \]", "5 × 9/100 = 9/20"),
    (r"\[ 1-\frac9{20}=\frac{11}{20} \]", "1 − 9/20 = 11/20"),
    (r"\[ \frac{11/20}{1/20}=\boxed{11\text{ days}} \]", "(11/20) / (1/20) = 11 days"),
    (r"\(1/20\)", "1/20"),
    (r"\(11/20\)", "11/20"),
    (r"\(1/25\)", "1/25"),
    # Q146
    (r"\[ \text{Speed}=\frac{360^\circ}{12\times60} =0.5^\circ \text{ per minute} \]",
     "Speed = 360° / (12 × 60) = 0.5° per minute"),
    (r"\[ 310\times0.5^\circ=\boxed{155^\circ} \]", "310 × 0.5° = 155°"),
    # Q147
    (r"\(163^2=26569\)", "163² = 26569"),
    (r"\(176^2=30976\)", "176² = 30976"),
    (r"\(169^2=28561\)", "169² = 28561"),
    (r"\(379^2=143641\)", "379² = 143641"),
    # Q148
    (r"\[ 217x+131y=913 \quad (1) \]", "217x + 131y = 913   (1)"),
    (r"\[ 131x+217y=827 \quad (2) \]", "131x + 217y = 827   (2)"),
    (r"\[ 348x+348y=1740 \]", "348x + 348y = 1740"),
    (r"\[ x+y=5 \quad (3) \]", "x + y = 5   (3)"),
    (r"\[ 86x-86y=86 \]", "86x − 86y = 86"),
    (r"\[ x-y=1 \quad (4) \]", "x − y = 1   (4)"),
    (r"\[ 2x=6 \Rightarrow x=3 \]", "2x = 6 ⇒ x = 3"),
    (r"\(y=5-3=2\)", "y = 5 − 3 = 2"),
    (r"\[ \boxed{x=3,\ y=2} \]", "x = 3, y = 2"),
    # Q149
    (r"\[ \frac{(598+479)^2-(598-479)^2}{598\times479} = ? \]",
     "[(598 + 479)² − (598 − 479)²] / (598 × 479) = ?"),
    (r"\[ (a+b)^2-(a-b)^2=4ab \]", "(a + b)² − (a − b)² = 4ab"),
    (r"\(a=598\)", "a = 598"),
    (r"\(b=479\)", "b = 479"),
    (r"\[ \frac{(598+479)^2-(598-479)^2}{598\times479} =\frac{4\times598\times479}{598\times479} =\boxed{4} \]",
     "[(598 + 479)² − (598 − 479)²] / (598 × 479) = (4 × 598 × 479) / (598 × 479) = 4"),
    (r"\((a+b)^2-(a-b)^2\)", "(a + b)² − (a − b)²"),
    (r"\(4ab\)", "4ab"),
    (r"\(8ab\)", "8ab"),
    # Q150
    (r"\[ P_2=P_0\left(1+\frac r{100}\right)^2 \]", "P₂ = P₀(1 + r/100)²"),
    (r"\[ =176400(1.05)^2 \]", "= 176400(1.05)²"),
    (r"\[ =176400\times1.1025 =\boxed{194481} \]", "= 176400 × 1.1025 = 194481"),
    (r"\({}^nC_r=\frac{n!}{r!(n-r)!}\)", "ⁿCᵣ = n! / (r!(n − r)!)"),
    (r"\(\frac{n_1a_1+n_2a_2}{n_1+n_2}\)", "(n₁a₁ + n₂a₂) / (n₁ + n₂)"),
    (r"\(0.5^\circ\)", "0.5°"),
    (r"\(P=P_0(1+r/100)^t\)", "P = P₀(1 + r/100)ᵗ"),
    (r"\(176400\times1.05=185220\)", "176400 × 1.05 = 185220"),
    (r"\(185220\times1.05=194481\)", "185220 × 1.05 = 194481"),
    (r"\(n=6\)", "n = 6"),
    (r"\(mn\)", "mn"),
    (r"\(x=3,y=2\)", "x = 3, y = 2"),
]

def apply_latex_unicode(q_obj):
    if q_obj["number"] not in LATEX_TARGETS:
        return []
    changes = []
    def conv(text):
        out = text
        for src, dst in LATEX_REPLACEMENTS:
            if src in out:
                out = out.replace(src, dst)
                changes.append((q_obj["number"], src, dst))
        return out
    q_obj["question"]["en"] = conv(q_obj["question"]["en"])
    for o in q_obj.get("options", []):
        o["text"]["en"] = conv(o["text"]["en"])
    for b in q_obj.get("explanation", []):
        if "heading" in b:
            b["heading"]["en"] = conv(b["heading"]["en"])
        for p in b.get("paragraphs", []):
            p["en"] = conv(p["en"])
        for bl in b.get("bullets", []):
            bl["en"] = conv(bl["en"])
        for t in b.get("tables", []):
            t["headers"] = [{"en": conv(h["en"])} for h in t["headers"]]
            t["rows"] = [[{"en": conv(c["en"])} for c in r] for r in t["rows"]]
    return changes


SUPPLIED_KEY_REWRITES = {
    75: [
        (
            "(B) Singhbhum: Correct according to the supplied key; the wider uprising covered a broader Chotanagpur region.",
            "(B) Singhbhum: Expected answer for this question; note that the wider uprising covered the broader Chotanagpur region.",
        ),
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
    ],
    83: [
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
        (
            "Recall cue: For this paper, retain the supplied key: USA (D); attach a dataset-definition warning.",
            "Recall cue: Answer for this paper is USA (D); note that rankings vary depending on the dataset definition and year.",
        ),
    ],
    88: [
        (
            "(A) Leh: Correct according to the supplied key and the administrative geography used in the paper.",
            "(A) Leh: Correct as per the administrative geography referenced in this question.",
        ),
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
    ],
    89: [
        (
            "The supplied key identifies Maharashtra. The number of wildlife sanctuaries is a changing administrative count: new sanctuaries may be notified, boundaries altered and categories updated. It must not be confused with the number of national parks or the total area under protected-area status.",
            "The expected answer is Maharashtra. Note that this is time-sensitive: the number of wildlife sanctuaries changes as new sanctuaries are notified, boundaries are altered, and categories are updated. Do not confuse it with the number of national parks or total protected area.",
        ),
        (
            "(C) Maharashtra: Correct according to the supplied key for this paper.",
            "(C) Maharashtra: Expected answer for this 2020 paper (time-sensitive count).",
        ),
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
    ],
    91: [
        (
            "(D) Eastern Pir Panjal: Correct according to the supplied key.",
            "(D) Eastern Pir Panjal: Correct.",
        ),
    ],
    93: [
        (
            "The supplied key identifies Karnataka. Solar-energy rankings change as large solar parks and grid-connected projects are commissioned. Rajasthan is also one of India’s leading solar-power States because of its high solar irradiance, large available land areas and major solar parks. For this 66th BPSC question, retain Karnataka as the keyed answer; do not treat the ranking as timeless.",
            "The answer for this 2020 paper is Karnataka. Note that solar-energy rankings are time-sensitive and change as large solar parks and grid-connected projects are commissioned—Rajasthan is also a leading solar-power State due to high solar irradiance, available land, and major solar parks.",
        ),
        (
            "(B) Karnataka: Correct according to the supplied key for the paper.",
            "(B) Karnataka: Expected answer for this 2020 paper (time-sensitive ranking).",
        ),
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
        (
            "Recall cue: 66th BPSC supplied key → Karnataka (B); current rankings require a year-specific check.",
            "Recall cue: 66th BPSC (2020) answer → Karnataka (B); always check the latest year for current rankings.",
        ),
    ],
    95: [
        (
            "Barauni is associated with an oil refinery; Banjari in Rohtas is associated with cement; and the fertilizer-industry match in the question refers to the relevant Bihar industrial location. The wagon and engineering association is not correctly matched with Bhagalpur in the supplied key.",
            "Barauni is associated with an oil refinery; Banjari in Rohtas is associated with cement; and the fertilizer-industry match refers to the relevant Bihar industrial location. The wagon and engineering association is not correctly matched with Bhagalpur.",
        ),
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
        (
            "Recall cue: Incorrect pair in the supplied key → Wagon and engineering—Bhagalpur (D).",
            "Recall cue: Incorrect pair → Wagon and engineering—Bhagalpur (D).",
        ),
    ],
    97: [
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
    ],
    98: [
        (
            "(B) Munda—Jamui: Correct answer to the “not correctly matched” question according to the supplied key.",
            "(B) Munda—Jamui: Correct answer (this is the pair that is not correctly matched).",
        ),
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
    ],
    99: [
        # #21 user override
        (
            "The supplied key marks E, meaning none of the four numerical options matches the reference figure used by the question. Forest statistics require care because “recorded forest area”, “forest cover” and “forest plus tree cover” are different measures.",
            "The expected answer is (E): none of the four figures matches the reference figure. Recorded forest area, forest cover, and forest plus tree cover are different measures.",
        ),
    ],
    115: [
        ("(E): Incorrect under the supplied key.", "(E): Incorrect."),
    ],
    119: [
        (
            "The question is time-sensitive because “top 100 global banks” depends on the ranking publisher and the metric used—assets, market capitalisation, brand value or another measure. The supplied key identifies State Bank of India (SBI).",
            "Note: this question is time-sensitive because “top 100 global banks” depends on the ranking publisher, year, and metric (assets, market capitalisation, brand value, etc.). The expected answer for this 2020 paper is State Bank of India (SBI).",
        ),
    ],
    121: [
        # #24 user override
        (
            "Answer-key interpretation: The key marks E, apparently because more than one of the listed statements is intended to be correct. At minimum, (A) expresses the online/paperless objective. (C) may describe an expected governance outcome. The exact scope of (D), especially the phrase “including local bodies”, should be checked against the original Bihar CFMS documentation before treating it as a precise system feature. Therefore, retain the supplied key E for this PYQ, but remember the core concept rather than memorising an over-broad statement.",
            "This question is open to dispute. The expected answer is (E), as more than one statement appears intended to be correct. (A) reflects the online/paperless objective; the wording of (D), especially 'including local bodies', may be over-broad.",
        ),
    ],
    122: [
        (
            "For this Bihar question, the supplied key points to maize and wheat production/productivity.",
            "For this Bihar question, the expected answer points to maize and wheat production/productivity.",
        ),
    ],
    123: [
        # #26 user override
        (
            "Answer-key discrepancy: The supplied key gives E, but option (C) directly states the scheme’s standard objective. Unless the original question intended another statement to be correct as well, C is the substantively correct answer. Treat the supplied E as a likely keying error and verify against the official answer key if this is being used for scoring.",
            "Disputed answer: the source key gives (E), but (C) directly states the scheme's standard objective, so (C) is shown here.",
        ),
    ],
    125: [
        (
            "The question is asking for Bihar’s per-capita NSDP relative to the national per-capita benchmark in 2018–19. The supplied key is approximately 33%.",
            "The question asks for Bihar’s per-capita NSDP relative to the national per-capita benchmark in 2018–19 (time-bound economic survey figure). The expected answer is approximately 33%.",
        ),
    ],
    128: [
        # #28 user override
        (
            "Answer-key discrepancy: The supplied key says E, but the quotation is conventionally associated with the Government of India Act, 1935. On the wording provided, D is the correct historical answer.",
            "Disputed answer: the source key gives (E), but this quotation is conventionally associated with the Government of India Act, 1935, so (D) is shown here.",
        ),
    ],
    134: [
        (
            "Answer-key discrepancy: The supplied key B is correct because only option B is correct. Note that option A is a classic first-versus-second trap.",
            "Option (B) is correct because only (B) matches accurately. Note that option (A) is a classic first-versus-second trap.",
        ),
    ],
}


def apply_supplied_key_rewrites(q_obj):
    pairs = SUPPLIED_KEY_REWRITES.get(q_obj["number"])
    if not pairs:
        return 0
    applied = 0
    def rw(text):
        nonlocal applied
        out = text
        for src, dst in pairs:
            if src in out:
                out = out.replace(src, dst)
                applied += 1
        return out
    for b in q_obj.get("explanation", []):
        if "heading" in b:
            b["heading"]["en"] = rw(b["heading"]["en"])
        for p in b.get("paragraphs", []):
            p["en"] = rw(p["en"])
        for bl in b.get("bullets", []):
            bl["en"] = rw(bl["en"])
        for t in b.get("tables", []):
            t["headers"] = [{"en": rw(h["en"])} for h in t["headers"]]
            t["rows"] = [[{"en": rw(c["en"])} for c in r] for r in t["rows"]]
    return applied


FILE_SPECS = [
    ("66th q1-30.rtf", "q1_30"),
    ("66th bpsc q31-60.rtf", "q_dot"),
    ("66th 61-80.rtf", "q_dot"),
    ("66th 81-115.rtf", "q_dot"),
    ("66th 115-150.rtf", "q115_150"),
]

def main():
    merged = {}
    duplicates = []
    broken_tables = 0
    all_raw_texts = []
    image_refs = []

    for fname, fmt in FILE_SPECS:
        fp = os.path.join(SRC_DIR, fname)
        raw_txt, qs, bt = parse_file_questions(fp, fmt)
        broken_tables += bt
        all_raw_texts.append((fname, raw_txt))
        # Check image references in text
        for m in re.finditer(r"(!\[[^\]]*\]\([^)]+\)|<img\b[^>]*>|\b[\w\-]+\.(?:png|jpe?g|gif|webp|svg)\b)", raw_txt, re.I):
            image_refs.append((fname, m.group(0)))

        for (num, title, q_text, options, ans_letter, ans_display, expl) in qs:
            if num in merged:
                duplicates.append((num, fname))
                # Keep 66th 81-115.rtf copy of Q115 (deduplicate 66th 115-150.rtf copy)
                continue
            merged[num] = {
                "number": num,
                "sectionCode": "GS",
                "title": {"en": title},
                "question": {"en": q_text},
                "options": options,
                "correctAnswers": [ans_letter] if ans_letter in {"A", "B", "C", "D", "E"} else [],
                **({"correctAnswerDisplay": {"en": ans_display}} if ans_display else {}),
                "isDeleted": False,
                "isMultipleCorrect": False,
                "explanation": expl,
                "optionNotes": [],
            }

    nums_sorted = sorted(merged.keys())
    questions_out = [merged[n] for n in nums_sorted]
    latex_changes = []
    supplied_key_rewrites = 0
    for q_obj in questions_out:
        latex_changes.extend(apply_latex_unicode(q_obj))
        supplied_key_rewrites += apply_supplied_key_rewrites(q_obj)
    print(f"SUPPLIED-KEY REWRITES APPLIED: {supplied_key_rewrites}")

    doc = {
        "schemaVersion": 1,
        "meta": {
            "slug": "66th-bpsc-prelims-solved",
            "exam": "bpsc",
            "examName": {"en": "BPSC"},
            "stage": "PRELIMS",
            "year": 2020,
            "examDate": "2020-12-27",
            "setCode": "Series A",
            "title": {"en": "66th BPSC Prelims — Complete Solved Question Paper (150 Questions)"},
            "shortTitle": {"en": "66th BPSC Prelims (Series A)"},
            "subtitle": {"en": "Booklet Series A — 13/FF/CC/PT-2020 · Exam Date: 27 December 2020"},
            "languages": ["en"],
            "sourceType": "OFFICIAL",
            "answerKeyStatus": "UNOFFICIAL",
            "contentVersion": 1,
            "status": "DRAFT",
        },
        "sections": [
            {"code": "GS", "title": {"en": "General Studies"}, "start": 1, "end": 150, "count": len(questions_out)}
        ],
        "passages": [],
        "questions": questions_out,
    }

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=2)

    missing_nums = [n for n in range(1, 151) if n not in merged]
    missing_opts = [(q["number"], len(q["options"])) for q in questions_out if len(q["options"]) != 5]
    missing_ans = [q["number"] for q in questions_out if not q["correctAnswers"]]
    missing_expl = [q["number"] for q in questions_out if not q["explanation"]]
    empty_stem = [q["number"] for q in questions_out if not q["question"]["en"].strip()]
    list_match_mentions = [q["number"] for q in questions_out if re.search(r"List[\s\-]*I\b|Match\s+List", q["question"]["en"], re.I)]
    table_count = sum(len(b.get("tables", [])) for q in questions_out for b in q["explanation"])

    print(f"SAVED: {OUT_JSON}")
    print(f"TOTAL QUESTIONS: {len(questions_out)} (expected 150)")
    print(f"MISSING NUMBERS: {missing_nums}")
    print(f"DUPLICATES DEDUPED: {duplicates}")
    print(f"EMPTY STEMS: {empty_stem}")
    print(f"OPTIONS != 5: {missing_opts}")
    print(f"MISSING ANSWERS: {missing_ans}")
    print(f"MISSING EXPLANATIONS: {missing_expl}")
    print(f"TOTAL TABLES: {table_count} | BROKEN TABLES DETECTED: {broken_tables}")
    print(f"MATCH-THE-LIST MENTIONS IN STEMS: {list_match_mentions}")
    print(f"IMAGE REFERENCES FOUND: {image_refs}")
    print(f"LATEX EXPRESSIONS CONVERTED: {len(latex_changes)}")
    for qn, src, dst in latex_changes:
        print(f"  Q{qn}: {src}  -->  {dst}")

if __name__ == "__main__":
    main()
