"use strict";
/* Play Store assets: NODE_PATH=... node store/generate.js (made-up data; www/ is served locally). */
const path = require("path"), fs = require("fs"), http = require("http");
const { chromium } = require("@playwright/test");
const { NOW, day, state, entry } = require("../e2e/fixtures");

const root = path.join(__dirname, "..");
const out = __dirname;
const www = path.join(root, "www");
const PORT = 4199;
const logoSvgRaw = fs.readFileSync(path.join(www, "logo.svg"), "utf8");
const logoData = "data:image/svg+xml;base64," + Buffer.from(logoSvgRaw).toString("base64");
// Full-bleed square SVG for Play Store 512x512 icon (Google Play applies its own rounded mask).
const iconSvg = logoSvgRaw.replace('rx="22"', 'rx="0"');

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".json": "application/json"
};

const server = () => new Promise(res => {
  const s = http.createServer((q, r) => {
    const p = path.join(www, decodeURIComponent(q.url.split("?")[0]));
    if (!p.startsWith(www)) { r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, b) => {
      if (e) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream", "Cache-Control": "no-store" });
      r.end(b);
    });
  }).listen(PORT, "127.0.0.1", () => res(s));
});

async function icon(b) {
  // Opaque full-bleed #0F5C55 square at exact 512x512, zero semi-transparent edge pixels.
  const pg = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  await pg.setContent(`<!doctype html><html><body style="margin:0;padding:0;width:512px;height:512px;overflow:hidden;background:#0F5C55">${iconSvg.replace("<svg ", '<svg width="512" height="512" style="display:block" ')}</body></html>`);
  await pg.screenshot({ path: path.join(out, "icon-512.png"), omitBackground: false });
  await pg.close();
}

async function banner(b, todayPng) {
  const pg = await b.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
  const shotSrc = "data:image/png;base64," + todayPng.toString("base64");
  await pg.setContent(`<!doctype html><html><head><style>
    *{box-sizing:border-box}
    body{margin:0;width:1024px;height:500px;background:radial-gradient(circle at 80% 35%,#15756b 0%,#0f5c55 48%,#093d38 100%);color:#fff;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:space-between;padding:0 64px;overflow:hidden;position:relative}
    .left{display:flex;flex-direction:column;gap:14px;max-width:560px;z-index:2}
    .brand{display:flex;align-items:center;gap:20px}
    .brand img{width:84px;height:84px;border-radius:20px;box-shadow:0 10px 28px rgba(0,0,0,.35)}
    h1{margin:0;font-size:74px;font-weight:800;letter-spacing:-2px;line-height:1}
    p{margin:6px 0 0;font-size:29px;color:#d6f3eb;line-height:1.32;font-weight:500}
    .pills{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px}
    .pill{font-size:15px;font-weight:600;color:#e8faf5;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.22);padding:7px 14px;border-radius:999px}
    .phone{width:258px;height:520px;background:#072724;border-radius:36px;padding:9px;box-shadow:0 24px 60px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.18);transform:translateY(42px) rotate(-3deg);flex:none}
    .phone img{width:100%;height:100%;border-radius:28px;object-fit:cover;object-position:top;display:block}
  </style></head><body>
    <div class="left">
      <div class="brand"><img src="${logoData}" alt=""><h1>NeoWell</h1></div>
      <p>Yemek, hareket ve ilaçların<br>tek sakin ekranda.</p>
      <div class="pills"><span class="pill">Hesapsız &amp; reklamsız</span><span class="pill">879 egzersiz · 3D</span><span class="pill">949+ besin</span></div>
    </div>
    <div class="phone"><img src="${shotSrc}" alt=""></div>
  </body></html>`);
  await pg.screenshot({ path: path.join(out, "feature-1024x500.png"), omitBackground: false });
  await pg.close();
}

const S = (o, rest) => state({ stepsOn: true, stepGoal: 8000, medOn: true, modAsked: true, lastBackup: day(-1), kcal: 2250, goalKg: 78, heightCm: 175, age: 40, act: 0, ...o }, rest);
// Smooth 30-day weight series (~0.37 kg/week, within safe ETA cap) so the trend chart displays a concrete ETA range.
const weights = [...Array(30)].map((_, i) => entry("weight", +(85.2 - i * 0.055 + (i % 4 === 1 ? 0.05 : i % 4 === 3 ? -0.05 : 0)).toFixed(1), "", { d: -(29 - i) }));
const meals = [
  entry("food", 320, "Menemen", { time: "08:30", x: { meal: "breakfast", p: 18, c: 22, f: 18 } }),
  entry("food", 180, "Ayran ve simit", { time: "09:20", x: { meal: "breakfast", p: 6, c: 28, f: 5 } }),
  entry("water", 300, "", { time: "09:15" }),
  entry("water", 250, "", { time: "09:45" }),
  entry("water", 250, "", { time: "10:00" }),
  entry("exercise", 35, "Yürüyüş", { time: "07:30", x: { km: 3.1 } })
];
const past = (n, name, tpl, ex) => ({ id: n, day: day(-n), t0: NOW.getTime() - n * 864e5, t1: NOW.getTime() - n * 864e5 + 48 * 60e3, name, tpl, ex });
const templates = [
  { id: 1, name: "Üst vücut A", ex: ["bench", "row", "ohp", "curl"] },
  { id: 2, name: "Alt vücut", ex: ["squat", "rdl", "calf"] }
];
const meds = [
  { id: 1, n: "Vitamin D", d: "1000 IU", t: ["09:00"], on: true },
  { id: 2, n: "Omega 3", d: "1 kapsül", t: ["13:00"], on: true },
  { id: 3, n: "Magnezyum", d: "250 mg", t: ["21:30"], on: true }
];
const medLog = [...Array(30)].flatMap((_, i) => meds.map(m => ({ id: i * 3 + m.id, m: m.id, day: day(-i), slot: m.t[0], st: "t", at: m.t[0] })).filter(x => i > 0 || x.m === 1));

async function formatKcalThousands(page) {
  await page.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeValue && /\b\d{4,}\s*(?:\/\s*\d+\s*)?kcal\b/.test(n.nodeValue)) {
        n.nodeValue = n.nodeValue.replace(/\b(\d+)(\d{3})(?=(?:\s*\/\s*\d+)?\s*kcal\b)/g, "$1.$2");
      }
    }
  });
}

const SHOTS = [
  {
    name: "screen-1-today",
    badge: "Hesapsız & reklamsız",
    title: "Sağlığın tek sakin ekranda",
    sub: "Kalori, su, spor, adım ve günlük hatırlatmalar.",
    vp: { width: 390, height: 760 },
    seed: S({}, { entries: [...meals, ...weights], meds, medLog }),
    native: { steps: 6240 },
    act: async a => {
      await formatKcalThousands(a.page);
    }
  },
  {
    name: "screen-2-food",
    badge: "7 günlük plan",
    title: "Haftalık menü ve liste",
    sub: "Kalori hedefine uygun öğünler ve alışveriş listesi.",
    vp: { width: 390, height: 900 },
    seed: S({}, { entries: [...meals, ...weights] }),
    act: async a => {
      await a.page.evaluate(() => {
        menuPlan("");
        const pl = document.querySelector("#sheet .plist");
        const rows = pl ? [...pl.querySelectorAll(".prow")] : [];
        if (pl && rows.length >= 4) {
          const top = pl.getBoundingClientRect().top;
          const fit = rows[3].getBoundingClientRect().bottom - top;
          pl.style.maxHeight = Math.ceil(fit + 4) + "px";
          pl.style.overflow = "hidden";
        }
      });
      await a.page.waitForSelector("#sheet.on");
      await formatKcalThousands(a.page);
    }
  },
  {
    name: "screen-3-gym",
    badge: "879 egzersiz · 3D",
    title: "3D hareket ve kas rehberi",
    sub: "Çalışan kasları gör, formunu ve setlerini takip et.",
    vp: { width: 390, height: 844 },
    seed: S({}, {
      entries: weights,
      workouts: [
        past(2, "Alt vücut", 2, [
          { id: "squat", sets: [{ kg: 80, reps: 8, done: true }, { kg: 85, reps: 6, done: true }] },
          { id: "rdl", sets: [{ kg: 70, reps: 10, done: true }, { kg: 70, reps: 10, done: true }] }
        ]),
        past(4, "Üst vücut", 1, [
          { id: "row", sets: [{ kg: 55, reps: 10, done: true }, { kg: 55, reps: 10, done: true }] },
          { id: "ohp", sets: [{ kg: 35, reps: 10, done: true }, { kg: 35, reps: 9, done: true }] }
        ])
      ],
      templates,
      gid: 3
    }),
    act: async a => {
      await a.tab("gym");
      await a.page.evaluate(() => exSheet("bench"));
      await a.page.waitForSelector("#sheet.on #ex3d img");
      // Wait for movement frames to decode, then snap cleanly to frame 0 (Başlangıç) via the real slider handler.
      await a.page.evaluate(async () => {
        const imgs = [...document.querySelectorAll("#ex3d .ex3d-mv img")];
        await Promise.all(imgs.map(img => img.complete ? (img.decode ? img.decode().catch(() => {}) : null) : new Promise(r => { img.onload = img.onerror = r; })));
        const rng = document.querySelector("#ex3d .ex3d-rng");
        if (rng) {
          rng.value = "0";
          rng.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
    }
  },
  {
    name: "screen-4-trend",
    badge: "30 günlük analiz",
    title: "Gidişatını net olarak gör",
    sub: "Günlük tartıları yumuşatan kilo trendi ve hedefler.",
    vp: { width: 390, height: 844 },
    seed: S({}, { entries: [...meals, ...weights] }),
    act: async a => {
      await a.tab("trend");
      await a.page.evaluate(() => {
        const kp = document.querySelector(".stats.kp");
        if (kp && kp.children.length % 2 === 1) {
          kp.lastElementChild.style.gridColumn = "1 / -1";
        }
      });
    }
  },
  {
    name: "screen-5-meds",
    badge: "Akıllı hatırlatıcı",
    title: "İlaçların hep zamanında",
    sub: "Tek dokunuşla kayıt, stok takibi ve uyum özeti.",
    vp: { width: 390, height: 844 },
    seed: S({}, { entries: weights, meds, medLog }),
    native: {},
    act: async a => {
      await a.go("meds");
    }
  },
  {
    name: "screen-6-add-food",
    badge: "949+ besin",
    title: "Saniyeler içinde yemek ekle",
    sub: "Türk mutfağı araması, sesli giriş ve hazır porsiyonlar.",
    vp: { width: 390, height: 860 },
    seed: S({}, { entries: [...meals, ...weights] }),
    act: async a => {
      await a.page.click('.act[data-act="food"]');
      await a.page.fill("#fq", "menemen");
      await a.page.locator("#flist [data-food]").first().waitFor();
      await a.page.evaluate(() => document.activeElement?.blur());
    }
  }
];

async function captureApp(b, cfg) {
  const ctx = await b.newContext({
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: cfg.vp,
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: "tr-TR",
    timezoneId: "Europe/Istanbul",
    reducedMotion: "reduce",
    serviceWorkers: "block"
  });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort("internetdisconnected"));
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console.error: " + m.text()); });
  const a = {
    page,
    async tab(n) { await page.locator(`nav button[data-tab="${n}"]`).click(); },
    async go(t) { await page.evaluate(t => { const x = document.createElement("button"); x.dataset.tab = t; document.body.append(x); x.click(); x.remove(); }, t); }
  };
  await page.clock.install({ time: NOW });
  await page.addInitScript(s => { localStorage.setItem("nw_state", JSON.stringify(s)); }, cfg.seed);
  if (cfg.native) await page.addInitScript(([c]) => {
    const P = {};
    if (c.steps != null) P.StepCounter = { isAvailable: async () => ({ available: true }), requestAccess: async () => ({ granted: true }), start: async () => ({}), read: async () => ({ steps: c.steps, snapAt: Date.now(), history: {} }) };
    P.App = { addListener: () => ({ remove() {} }), exitApp() {} };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: P };
  }, [cfg.native]);
  await page.goto("/index.html");
  await page.locator("#view:not(:empty)").waitFor();
  await cfg.act(a);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

  const check = await page.evaluate(() => {
    const txt = document.body.innerText;
    const tabs = [...document.querySelectorAll("nav button")].map(el => el.innerText.trim());
    return {
      tabs,
      hasKoc: /koç/i.test(txt),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
    };
  });
  if (check.hasKoc) throw new Error(`${cfg.name}: unexpected 'Koç' text found`);
  if (check.tabs.length !== 4) throw new Error(`${cfg.name}: expected 4 tabs, got ${check.tabs.join(", ")}`);
  if (check.overflow) throw new Error(`${cfg.name}: horizontal overflow detected`);
  if (errs.length) throw new Error(`${cfg.name}: ${errs.join("; ")}`);

  const buf = await page.screenshot();
  await ctx.close();
  return buf;
}

async function frameShot(b, cfg, appPng) {
  const aspect = cfg.vp.height / cfg.vp.width;
  const maxInnerH = 1480;
  const maxInnerW = 760;
  let innerW = maxInnerW;
  let innerH = Math.round(innerW * aspect);
  if (innerH > maxInnerH) {
    innerH = maxInnerH;
    innerW = Math.round(innerH / aspect);
  }
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const src = "data:image/png;base64," + appPng.toString("base64");
  await pg.setContent(`<!doctype html><html><head><style>
    *{box-sizing:border-box}
    body{margin:0;width:1080px;height:1920px;background:radial-gradient(circle at 50% 0%,#15756b 0%,#0f5c55 42%,#093d38 100%);color:#fff;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:74px 64px 52px;overflow:hidden}
    .badge{display:inline-flex;align-items:center;gap:10px;background:rgba(143,227,207,.16);border:1px solid rgba(143,227,207,.38);color:#c8f4e8;font-size:24px;font-weight:700;padding:9px 22px;border-radius:999px;letter-spacing:.2px;margin-bottom:20px}
    .badge img{width:24px;height:24px;border-radius:6px;display:block}
    h1{margin:0;font-size:62px;font-weight:800;line-height:1.08;letter-spacing:-1.4px;text-align:center;color:#fff}
    p{margin:16px 0 0;font-size:28px;font-weight:500;line-height:1.32;text-align:center;color:#cceee5;max-width:900px}
    .stage{flex:1;display:flex;align-items:center;justify-content:center;width:100%;margin-top:36px}
    .bezel{padding:16px;border-radius:52px;background:#0a2c29;border:2px solid rgba(255,255,255,.18);box-shadow:0 36px 80px rgba(0,0,0,.48),0 8px 24px rgba(0,0,0,.32)}
    .screen{width:${innerW}px;height:${innerH}px;border-radius:38px;overflow:hidden;background:#f2f4f3}
    .screen img{width:100%;height:100%;display:block;object-fit:cover;object-position:top}
  </style></head><body>
    <div class="badge"><img src="${logoData}" alt=""><span>${cfg.badge}</span></div>
    <h1>${cfg.title}</h1>
    <p>${cfg.sub}</p>
    <div class="stage"><div class="bezel"><div class="screen"><img src="${src}" alt=""></div></div></div>
  </body></html>`);
  await pg.screenshot({ path: path.join(out, cfg.name + ".png"), omitBackground: false });
  await pg.close();
}

(async () => {
  const s = await server();
  const b = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? "chrome" });
  try {
    await icon(b);
    let todayBuf = null;
    for (const cfg of SHOTS) {
      const buf = await captureApp(b, cfg);
      if (cfg.name === "screen-1-today") todayBuf = buf;
      await frameShot(b, cfg, buf);
      console.log(`Generated ${cfg.name}.png (${cfg.vp.width}x${cfg.vp.height} -> 1080x1920)`);
    }
    await banner(b, todayBuf);
    console.log("Generated icon-512.png and feature-1024x500.png");
  } finally {
    await b.close();
    s.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
