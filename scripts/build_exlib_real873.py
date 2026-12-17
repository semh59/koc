"""Imports all remaining real, distinct public-domain exercises from free-exercise-db (Unlicense, pinned commit)
into www/modules/gym/ex-real873.js with real primary/secondary muscles, equipment, level, category, and form steps.
Zero artificial variations, zero padding.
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

def load_ds():
    if os.path.exists(CACHE_FILE):
        return json.loads(open(CACHE_FILE, "rb").read())
    b = urllib.request.urlopen(RAW, timeout=30).read()
    open(CACHE_FILE, "wb").write(b)
    return json.loads(b)

def guess_tp(name, reg, cat):
    s = name.lower()
    if cat == "stretching": return "stretch"
    if "squat" in s: return "squat"
    if "deadlift" in s or "rdl" in s or "good morning" in s or "swing" in s or "clean" in s or "snatch" in s: return "hinge"
    if "lunge" in s or "split" in s or "step-up" in s or "step up" in s: return "lunge"
    if "bench" in s or "floor press" in s or ("chest" in s and "press" in s): return "bench"
    if "push-up" in s or "pushup" in s or "push up" in s or "dip" in s: return "pushup"
    if "fly" in s or "crossover" in s or "pec" in s: return "fly"
    if "pull-up" in s or "pullup" in s or "chin-up" in s or "pulldown" in s: return "pullup"
    if "row" in s or "pull" in s: return "row"
    if "shoulder press" in s or "overhead" in s or "military" in s or "arnold" in s: return "ohp"
    if "raise" in s or "shrug" in s: return "raise"
    if "curl" in s: return "curl"
    if "tricep" in s or "pushdown" in s or "skull" in s or "kickback" in s or "extension" in s and reg == "Triseps": return "tricep"
    if "calf" in s: return "calf"
    if "plank" in s or "bridge" in s or "thrust" in s: return "glute" if reg == "Kalça" else "plank"
    if "crunch" in s or "sit-up" in s or "situp" in s or "twist" in s or "rollout" in s: return "crunch"
    return {"Göğüs": "bench", "Sırt": "row", "Omuz": "ohp", "Biseps": "curl", "Triseps": "tricep",
            "Ön bacak": "squat", "Arka bacak": "hinge", "Kalça": "glute", "Baldır": "calf", "Karın": "crunch"}.get(reg, "squat")

def slug(name):
    s = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    return "fd_" + s[:28]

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
        if en.lower() in existing_en:
            continue
        pm = e.get("primaryMuscles") or []
        reg = MUSCLE_TR.get(pm[0], "Tüm vücut") if pm else "Tüm vücut"
        sec = []
        for m in (e.get("secondaryMuscles") or []):
            r2 = MUSCLE_TR.get(m)
            if r2 and r2 != reg and r2 not in sec:
                sec.append(r2)
        eq = e.get("equipment")
        cat = e.get("category") or "strength"
        kind = "t" if cat == "stretching" else "c" if cat == "cardio" else "b" if cat == "plyometrics" or eq in (None, "body only", "foam roll") else "w"
        eqtr = "Ağırlıksız" if eq in (None, "body only", "foam roll") else "Salon" if eq in EQ_GYM else "Ev tipi"
        sid = slug(en)
        idx = 2
        while sid in seen_id:
            sid = f"{slug(en)[:25]}_{idx}"
            idx += 1
        seen_id.add(sid)
        steps = [s.strip() for s in (e.get("instructions") or []) if s.strip()][:3]
        item = {
            "id": sid,
            "n": en,
            "r": reg,
            "g": REGION_G[reg],
            "k": kind,
            "q": eqtr,
            "l": LEVEL_TR.get(e.get("level"), "Orta"),
            "c": CAT_CODE.get(cat, "g"),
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
        '   Zero artificial variations or padding; includes real primary & secondary muscles and step-by-step form instructions. */\n'
        'const EX_REAL873=(()=>{\n'
        f'  const ITEMS={json.dumps(out, ensure_ascii=False, separators=(",", ":"))};\n'
        '  if(typeof EXDB!=="undefined"){\n'
        '    const seen=new Set(EXDB.map(e=>e.id));\n'
        '    for(const it of ITEMS){\n'
        '      if(seen.has(it.id))continue;\n'
        '      seen.add(it.id);EXDB.push(it);\n'
        '      if(typeof EX_GLOBAL!=="undefined"&&EX_GLOBAL.EN)EX_GLOBAL.EN[it.id]=it.n;\n'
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
