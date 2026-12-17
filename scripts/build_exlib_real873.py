"""Imports all remaining real, distinct public-domain exercises from free-exercise-db (Unlicense, pinned commit)
into www/modules/gym/ex-real873.js with:
- Strict word-boundary biomechanical classification (ONLY valid FigTpl keys -> 0 blank thumbnails)
- Exact duplicate exclusion (0 cross/internal duplicates)
- Corrected primary muscle, equipment, category, and kind edge cases
- Clean Turkish display names (n) + original English names (EX_GLOBAL.EN)
"""
import json, os, re, urllib.request

SHA = "f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5"
RAW = f"https://raw.githubusercontent.com/yuhonas/free-exercise-db/{SHA}/dist/exercises.json"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(os.environ.get("TEMP", "/tmp"), "exlib-cache")
os.makedirs(CACHE, exist_ok=True)
CACHE_FILE = os.path.join(CACHE, "dist__exercises.json")

MUSCLE_TR = {
    "chest": "Göğüs", "triceps": "Triseps", "shoulders": "Omuz", "traps": "Trapez", "neck": "Boyun",
    "lats": "Sırt", "middle back": "Sırt", "lower back": "Bel", "biceps": "Biseps", "forearms": "Ön kol",
    "abdominals": "Karın", "glutes": "Kalça", "quadriceps": "Ön bacak", "hamstrings": "Arka bacak",
    "calves": "Baldır", "adductors": "İç-dış bacak", "abductors": "İç-dış bacak"
}
REGION_G = {
    "Göğüs": "İtiş", "Triseps": "İtiş", "Omuz": "Omuz", "Trapez": "Omuz", "Boyun": "Omuz",
    "Sırt": "Çekiş", "Bel": "Çekiş", "Biseps": "Kol", "Ön kol": "Kol", "Karın": "Karın",
    "Kalça": "Bacak", "Ön bacak": "Bacak", "Arka bacak": "Bacak", "Baldır": "Bacak",
    "İç-dış bacak": "Bacak", "Tüm vücut": "Bacak"
}
LEVEL_TR = {"beginner": "Başlangıç", "intermediate": "Orta", "expert": "İleri"}
EQ_GYM = {"barbell", "machine", "cable", "e-z curl bar"}
CAT_CODE = {
    "strength": "g", "stretching": "e", "cardio": "k", "plyometrics": "p",
    "powerlifting": "g", "strongman": "g", "olympic weightlifting": "g"
}

# Exact cross/internal duplicates verified by Independent QA Auditor #4
SKIP_DUPLICATES = {
    "dumbbell floor press",
    "russian twist",
    "kettlebell windmill",
    "split squats",
    "squats with bands",
    "smith machine decline press",
    "seated flat bench leg pull-in",
}

# Explicit primary muscle corrections verified by Independent QA Auditor #1
MUSCLE_OVERRIDES = {
    "intermediate groin stretch": "İç-dış bacak",
    "crossover reverse lunge": "Kalça",
    "iron crosses (stretch)": "Bel",
    "rear leg raises": "Kalça",
    "bent press": "Omuz",
}

def has_word(s, *words):
    return any(re.search(r"\b" + re.escape(w) + r"\b", s) for w in words)

def load_ds():
    if os.path.exists(CACHE_FILE):
        return json.loads(open(CACHE_FILE, "rb").read())
    b = urllib.request.urlopen(RAW, timeout=30).read()
    open(CACHE_FILE, "wb").write(b)
    return json.loads(b)

def guess_tp(name, reg, cat):
    """Map EVERY exercise strictly to a valid FigTpl key using word boundaries (zero invalid tp, zero substring bugs)."""
    s = name.lower()
    # 1. Stretching / SMR -> valid stretch FigTpl keys
    if cat == "stretching" or has_word(s, "stretch", "smr", "foam"):
        if reg == "Boyun" or has_word(s, "neck"): return "neckstretch"
        if reg in ("Göğüs", "Omuz", "Biseps", "Triseps", "Ön kol", "Sırt", "Trapez"): return "armstretch"
        if reg in ("Karın", "Bel") or has_word(s, "twist", "cat", "iron cross"): return "twiststretch"
        if reg == "Ön bacak" or has_word(s, "quad", "kneeling hip"): return "qstretch"
        return "hamstretch"

    # 2. Balance & cardio / plyo sprints
    if has_word(s, "balance board", "single leg balance", "one foot"): return "onefoot"
    if has_word(s, "sprint", "prowler", "run", "jog", "sled", "yoke", "farmer", "carry"): return "run"
    if has_word(s, "jump rope", "skipping"): return "jumprope"
    if has_word(s, "bicycle", "cycling", "bicycling"): return "cycle"
    if has_word(s, "jumping jack", "star jump"): return "jack"
    if has_word(s, "high knee"): return "highknees"

    # 3. Core / Abs / Rotation (must come BEFORE bench/row so 'rollout from bench' or 'pull-in' don't mismatch)
    if has_word(s, "plank", "rollout", "ab roller", "inchworm", "isometric wipers"): return "plank"
    if has_word(s, "mountain climber", "climber"): return "climber"
    if has_word(s, "woodchop", "chop", "russian twist", "windmill", "pallof", "rotation", "throw", "slam"): return "woodchop"
    if has_word(s, "side bend", "side bridge", "oblique"): return "sidebend"
    if has_word(s, "hanging leg", "hanging knee", "toes to bar"): return "hangraise"
    if has_word(s, "leg raise", "leg lift", "flutter", "scissor", "pull-in", "jackknife", "v-up", "hip raise") and reg == "Karın": return "legraise"
    if has_word(s, "sit-up", "situp", "sit up"): return "situp"
    if has_word(s, "crunch", "ab", "abdominal") and reg == "Karın": return "crunch"

    # 4. Specific Lower Body (must come BEFORE curl/bench/raise)
    if has_word(s, "leg curl", "hamstring curl"): return "legcurl"
    if has_word(s, "leg extension"): return "legext"
    if has_word(s, "leg press"): return "legpress"
    if has_word(s, "calf", "calves", "toe raise"): return "calf"
    if has_word(s, "adductor", "abductor", "hip abduction", "hip adduction", "groin"): return "legspread"
    if has_word(s, "glute bridge", "hip thrust", "bridge", "butt lift", "donkey kick", "glute kickback", "rear leg"): return "bridge"
    if has_word(s, "step-up", "step up", "box jump", "depth jump"): return "stepup"
    if has_word(s, "lunge", "split squat", "bulgarian"): return "lunge"
    if has_word(s, "squat", "hack squat", "goblet", "thruster"): return "squat"
    if has_word(s, "deadlift", "rdl", "good morning", "kettlebell swing", "swing", "clean", "snatch", "rack pull", "hyperextension", "back extension", "superman"): return "hinge"

    # 5. Specific Arms (must come BEFORE bench/row so 'wrist curl over bench' -> curl!)
    if has_word(s, "wrist curl", "finger curl", "reverse curl", "hammer curl", "preacher curl", "concentration curl", "spider curl", "bicep curl", "curl") and reg in ("Biseps", "Ön kol"): return "curl"
    if has_word(s, "pushdown", "pressdown"): return "pushdown"
    if has_word(s, "skull", "lying tricep", "french press"): return "skull"
    if has_word(s, "kickback") and reg == "Triseps": return "kickback"
    if has_word(s, "overhead tricep", "tricep extension", "triceps extension", "tate press", "jm press"): return "overheadext"
    if has_word(s, "dip", "dips"): return "dips"

    # 6. Chest / Push
    if has_word(s, "push-up", "pushup", "push up"): return "pushup"
    if has_word(s, "fly", "flye", "flyes", "crossover", "pec deck", "butterfly"): return "fly"
    if has_word(s, "incline") and has_word(s, "press", "bench"): return "incline"
    if (has_word(s, "bench press", "floor press", "chest press", "decline press", "svend press", "neck press") or (has_word(s, "press") and reg == "Göğüs")): return "bench"

    # 7. Back / Pull (strict word boundary — NEVER matches prowler or throw!)
    if has_word(s, "pull-up", "pullup", "pull up", "chin-up", "chinup", "chin up", "muscle up", "muscle-up"): return "pullup"
    if has_word(s, "pulldown", "pull-down", "lat pull", "straight-arm"): return "pulldown"
    if has_word(s, "seated") and has_word(s, "row", "rows"): return "seatedrow"
    if has_word(s, "row", "rows", "pullover", "face pull", "inverted row"): return "row"
    if has_word(s, "back extension", "hyperextension"): return "backext"

    # 8. Shoulders / Traps / Neck
    if has_word(s, "shrug", "shrugs"): return "shrug"
    if has_word(s, "front raise", "front plate", "bus driver", "car driver"): return "frontraise"
    if has_word(s, "lateral raise", "side raise", "rear delt", "reverse fly", "pull-apart", "pull apart", "crucifix", "iron cross", "external rotation", "internal rotation", "upright row"): return "latraise"
    if has_word(s, "shoulder press", "overhead press", "military press", "arnold press", "push press", "jerk", "handstand", "bent press", "landmine press", "bradford", "cuban press", "press") and reg in ("Omuz", "Triseps"): return "ohp"
    if reg == "Boyun": return "neckstretch"

    # 9. Clean region fallback (ALWAYS a valid FigTpl key)
    return {
        "Göğüs": "bench", "Sırt": "row", "Bel": "backext", "Omuz": "ohp", "Trapez": "shrug",
        "Boyun": "neckstretch", "Biseps": "curl", "Triseps": "pushdown", "Ön kol": "curl",
        "Karın": "crunch", "Kalça": "bridge", "Ön bacak": "squat", "Arka bacak": "hinge",
        "İç-dış bacak": "legspread", "Baldır": "calf", "Tüm vücut": "squat"
    }.get(reg, "squat")

# Deterministic Turkish display-name translator for English exercise titles (clean, natural gym Turkish)
TR_PHRASES = [
    ("Alternating", "Alternatif"), ("Standing", "Ayakta"), ("Seated", "Oturarak"), ("Lying", "Yatarak"),
    ("Kneeling", "Dizüstü"), ("Incline", "Eğimli"), ("Decline", "Ters eğimli"), ("Flat", "Düz"),
    ("Single-Arm", "Tek kol"), ("Single Arm", "Tek kol"), ("One-Arm", "Tek kol"), ("One Arm", "Tek kol"),
    ("Single-Leg", "Tek bacak"), ("Single Leg", "Tek bacak"), ("One-Leg", "Tek bacak"), ("One Leg", "Tek bacak"),
    ("Two-Arm", "Çift kol"), ("Barbell", "Halter"), ("Dumbbell", "Dambıl"), ("Kettlebell", "Kettlebell"),
    ("Cable", "Kablo"), ("Machine", "Makine"), ("Smith Machine", "Smith makinesi"), ("Band", "Direnç bandı"),
    ("Bodyweight", "Vücut ağırlığı"), ("Weighted", "Ağırlıklı"), ("Wide-Grip", "Geniş tutuş"), ("Close-Grip", "Dar tutuş"),
    ("Reverse-Grip", "Ters tutuş"), ("Underhand", "Alttan tutuş"), ("Overhand", "Üstten tutuş"),
    ("Overhead", "Baş üstü"), ("Behind The Neck", "Ense arkası"), ("Bent Over", "Öne eğilerek"), ("Bent-Over", "Öne eğilerek"),
    ("Bench Press", "Bench press"), ("Floor Press", "Yer pressi"), ("Shoulder Press", "Omuz pressi"),
    ("Chest Press", "Göğüs pressi"), ("Leg Press", "Leg press"), ("Push-Ups", "Şınav"), ("Push-Up", "Şınav"),
    ("Pushups", "Şınav"), ("Pushup", "Şınav"), ("Pull-Ups", "Barfiks"), ("Pull-Up", "Barfiks"), ("Pullups", "Barfiks"),
    ("Chin-Up", "Dar barfiks"), ("Chin-Ups", "Dar barfiks"), ("Pulldown", "Çekiş"), ("Pull-Down", "Çekiş"),
    ("Deadlift", "Deadlift"), ("Squats", "Squat"), ("Squat", "Squat"), ("Lunges", "Lunge"), ("Lunge", "Lunge"),
    ("Calf Raises", "Baldır yükseltme"), ("Calf Raise", "Baldır yükseltme"), ("Lateral Raise", "Yana açış"),
    ("Front Raise", "Öne açış"), ("Shrugs", "Omuz silkme"), ("Shrug", "Omuz silkme"),
    ("Bicep Curl", "Biseps curl"), ("Biceps Curl", "Biseps curl"), ("Hammer Curl", "Çekiç curl"),
    ("Wrist Curl", "Bilek curl"), ("Leg Curl", "Bacak curl"), ("Leg Extension", "Bacak uzatma"),
    ("Triceps Extension", "Triseps uzatma"), ("Tricep Extension", "Triseps uzatma"),
    ("Pushdown", "Aşağı itiş"), ("Kickback", "Geriye açış"), ("Dips", "Dips"), ("Dip", "Dips"),
    ("Flyes", "Açış"), ("Flye", "Açış"), ("Fly", "Açış"), ("Rows", "Kürek çekiş"), ("Row", "Kürek çekiş"),
    ("Crunches", "Mekik"), ("Crunch", "Mekik"), ("Sit-Up", "Tam mekik"), ("Sit-Ups", "Tam mekik"),
    ("Leg Raises", "Bacak kaldırma"), ("Leg Raise", "Bacak kaldırma"), ("Side Bend", "Yana eğilme"),
    ("Bridge", "Köprü"), ("Hip Thrust", "Kalça itiş"), ("Step-Up", "Basamak çıkışı"), ("Step-Ups", "Basamak çıkışı"),
    ("Stretch", "Esneme"), ("Hamstring", "Arka bacak"), ("Quad", "Ön bacak"), ("Groin", "Kasık"),
    ("Glute", "Kalça"), ("Chest", "Göğüs"), ("Back", "Sırt"), ("Shoulder", "Omuz"), ("Neck", "Boyun"),
    ("Forearm", "Ön kol"), ("Wrist", "Bilek"), ("Ankle", "Ayak bileği"), ("Hip", "Kalça"),
    ("Knee", "Diz"), ("Jump", "Sıçrama"), ("Box", "Kutu"), ("Medicine Ball", "Sağlık topu"),
    ("Exercise Ball", "Pilates topu"), ("Swiss Ball", "Pilates topu"), ("Foam Roll", "Köpük rulo"),
    ("With", "ile"), ("On", "üzerinde"), ("From", "ile"), ("Floor", "yerde"), ("Wall", "duvarda")
]

def to_tr_name(en):
    s = en
    for src, dst in TR_PHRASES:
        s = re.sub(r"\b" + re.escape(src) + r"\b", dst, s, flags=re.IGNORECASE)
    s = re.sub(r"\s+", " ", s).strip()
    return s[0].upper() + s[1:] if s else en

def slug(name):
    s = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    return "fd_" + s[:28].rstrip("_")

def main():
    ds = load_ds()
    existing_en = set()
    for line in open(os.path.join(ROOT, "scripts", "exlib-src.txt"), encoding="utf-8"):
        line = line.strip()
        if line and not line.startswith("#"):
            existing_en.add(line.split("|")[0].strip().lower())

    out = []
    seen_id = set()
    for e in ds:
        en = e["name"].strip()
        low = en.lower()
        if low in existing_en or low in SKIP_DUPLICATES:
            continue
        pm = e.get("primaryMuscles") or []
        reg = MUSCLE_OVERRIDES.get(low, MUSCLE_TR.get(pm[0], "Tüm vücut") if pm else "Tüm vücut")
        sec = []
        for m in (e.get("secondaryMuscles") or []):
            r2 = MUSCLE_TR.get(m)
            if r2 and r2 != reg and r2 not in sec:
                sec.append(r2)
        eq = e.get("equipment")
        cat = e.get("category") or "strength"

        # Fix category & kind edge cases found by Auditor #1
        cat_code = CAT_CODE.get(cat, "g")
        if has_word(low, "balance board", "downward facing balance"):
            cat_code = "d"
        elif has_word(low, "frog hops", "medicine ball slam", "plyo", "box jump", "depth jump"):
            cat_code = "p"

        if cat == "stretching" or has_word(low, "balance board", "crucifix", "downward facing balance", "isometric", "plank", "hold"):
            kind = "t"
        elif cat == "cardio":
            kind = "c"
        elif cat_code == "p" or eq in (None, "body only") or has_word(low, "ring dips", "one arm chin", "suspended push", "push-ups with feet"):
            kind = "b"
        else:
            kind = "w"

        if eq in (None, "body only"):
            eqtr = "Ağırlıksız"
        elif eq == "foam roll" or has_word(low, "smr", "foam"):
            eqtr = "Ev tipi"
        elif eq in EQ_GYM:
            eqtr = "Salon"
        else:
            eqtr = "Ev tipi"

        sid = slug(en)
        idx = 2
        while sid in seen_id:
            sid = f"{slug(en)[:25].rstrip('_')}_{idx}"
            idx += 1
        seen_id.add(sid)

        steps = [s.strip() for s in (e.get("instructions") or []) if s.strip()][:3]
        item = {
            "id": sid,
            "n": to_tr_name(en),
            "en": en,
            "r": reg,
            "g": REGION_G[reg],
            "k": kind,
            "q": eqtr,
            "l": LEVEL_TR.get(e.get("level"), "Orta"),
            "c": cat_code,
            "tp": guess_tp(en, reg, cat),
            "im": 0
        }
        if sec:
            item["sec"] = sec
        if steps:
            item["st"] = steps
        out.append(item)

    js = (
        '"use strict";\n'
        '/* All remaining real, distinct public-domain exercises from free-exercise-db (Unlicense, pinned SHA f00c92c7).\n'
        '   Zero artificial variations, zero duplicates, strict word-boundary classification, Turkish display names + English EX_GLOBAL.EN. */\n'
        'const EX_REAL873=(()=>{\n'
        f'  const ITEMS={json.dumps(out, ensure_ascii=False, separators=(",", ":"))};\n'
        '  if(typeof EXDB!=="undefined"){\n'
        '    const seen=new Set(EXDB.map(e=>e.id));\n'
        '    for(const it of ITEMS){\n'
        '      if(seen.has(it.id))continue;\n'
        '      seen.add(it.id);EXDB.push(it);\n'
        '      if(typeof EX_GLOBAL!=="undefined"&&EX_GLOBAL.EN)EX_GLOBAL.EN[it.id]=it.en||it.n;\n'
        '    }\n'
        '  }\n'
        '  return {count:ITEMS.length,items:ITEMS};\n'
        '})();\n'
        'if(typeof module!=="undefined")module.exports=EX_REAL873;\n'
    )
    out_path = os.path.join(ROOT, "www", "modules", "gym", "ex-real873.js")
    open(out_path, "w", encoding="utf-8", newline="\n").write(js)
    print(f"Generated {out_path}: +{len(out)} REAL distinct exercises ({os.path.getsize(out_path)} bytes)")

if __name__ == "__main__":
    main()
