const { ok, finish } = require("./ok");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const rd = f => fs.readFileSync(path.join(root, f), "utf8");

// 1. PosePlugin: HTTPS enforcement, redirect limit, size bounds, SHA-256 verification infrastructure, cleanup & atomic rename.
{
  const pose = rd("assets/android/PosePlugin.java");
  ok("wave1b pose: defines MIN_MODEL_BYTES and MAX_MODEL_BYTES upper bound", /MIN_MODEL_BYTES\s*=\s*1024L\s*\*\s*1024L/.test(pose) && /MAX_MODEL_BYTES\s*=\s*100L\s*\*\s*1024L\s*\*\s*1024L/.test(pose));
  ok("wave1b pose: enforces HTTPS and pinned host with redirect disabled/bounded", /setInstanceFollowRedirects\(false\)/.test(pose) && /"https"\.equalsIgnoreCase\(url\.getProtocol\(\)\)/.test(pose) && /MODEL_HOST\.equalsIgnoreCase\(url\.getHost\(\)\)/.test(pose) && /MAX_REDIRECTS/.test(pose));
  ok("wave1b pose: checks Content-Length and streaming byte limit, deletes temp file on violation", /getContentLengthLong\(\)/.test(pose) && /total > MAX_MODEL_BYTES/.test(pose) && /deleteQuietly\(tmp\)/.test(pose));
  ok("wave1b pose: SHA-256 verification infrastructure uses constant-time compare and pinned 64-hex hash", /EXPECTED_MODEL_SHA256\s*=\s*"59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a"/.test(pose) && /MessageDigest\.getInstance\("SHA-256"\)/.test(pose) && /MessageDigest\.isEqual\(a, b\)/.test(pose) && /deleteQuietly\(f\)/.test(pose));
  ok("wave1b pose: temp download flushed and renamed atomically to target", /out\.getFD\(\)\.sync\(\)/.test(pose) && /tmp\.renameTo\(f\)/.test(pose));
}

// 2. SpeechPlugin: EXTRA_PREFER_OFFLINE and safe destroy ordering.
{
  const sp = rd("assets/android/SpeechPlugin.java");
  ok("wave1b speech: prefers offline speech recognition", /putExtra\(RecognizerIntent\.EXTRA_PREFER_OFFLINE,\s*true\)/.test(sp));
  ok("wave1b speech: marks ready=false before tts.shutdown and declares tts volatile", /private volatile TextToSpeech tts;/.test(sp) && /ready = false;[\s\S]*tts\.shutdown\(\)/.test(sp));
}

// 3. MedWakeReceiver: explicit modern PARTIAL_WAKE_LOCK path without invalid PARTIAL+ACQUIRE_CAUSES_WAKEUP mix.
{
  const mw = rd("assets/android/MedWakeReceiver.java");
  const aa = rd("assets/android/AlarmActivity.java");
  ok("wave1b medwake: never combines PARTIAL_WAKE_LOCK with ACQUIRE_CAUSES_WAKEUP", !/PARTIAL_WAKE_LOCK\s*\|\s*ACQUIRE_CAUSES_WAKEUP/.test(mw) && !/ACQUIRE_CAUSES_WAKEUP\s*\|\s*PARTIAL_WAKE_LOCK/.test(mw));
  ok("wave1b medwake: uses PARTIAL_WAKE_LOCK on API 27+ when fullScreenIntent is active", /canUseFullScreenIntent\(\)/.test(mw) && /useLegacyWake/.test(mw) && /PowerManager\.PARTIAL_WAKE_LOCK/.test(mw));
  ok("wave1b alarmactivity: sets modern showWhenLocked and turnScreenOn", /setShowWhenLocked\(true\)/.test(aa) && /setTurnScreenOn\(true\)/.test(aa));
}

// 4. StepStore: historyHours excludes hh_d and hh_b meta keys.
{
  const ss = rd("assets/android/StepStore.java");
  const hh = ss.slice(ss.indexOf("historyHours(Context c)"));
  ok("wave1b steps: historyHours filters out hh_d, hh_b and non-date meta keys", /!"hh_d"\.equals\(k\)/.test(hh) && /!"hh_b"\.equals\(k\)/.test(hh) && /hh_\\\\d\{4\}-\\\\d\{2\}-\\\\d\{2\}/.test(hh));
}

// 5. BillingPlugin: package + SKU allowlist, pendingPurchase race guard, persistent ack queue, handler cleanup.
{
  const bp = rd("assets/android/BillingPlugin.java");
  ok("wave1b billing: validates package name and SKU/type allowlist", /isAllowedSku\(sku, type\)/.test(bp) && /pkg\.equals\(p\.getPackageName\(\)\)/.test(bp) && /isValidPurchase\(p, type\)/.test(bp) && /isValidPurchase\(p, null\)/.test(bp) && /isAllowedPendingPurchase\(p\)/.test(bp));
  ok("wave1b billing: guards pendingPurchase against overwrite races", /synchronized \(purchaseLock\)/.test(bp) && /"busy"/.test(bp) && /finishPending\(call, out\)/.test(bp));
  ok("wave1b billing: persists unacknowledged purchase tokens in SharedPreferences and flushes on ready", /KEY_PENDING_ACK\s*=\s*"pending_ack"/.test(bp) && /getSharedPreferences\(PREFS, Context\.MODE_PRIVATE\)/.test(bp) && /queuePendingAck\(token\)/.test(bp) && /removePendingAck\(token\)/.test(bp) && /flushPendingAcks\(\)/.test(bp));
  ok("wave1b billing: clears mainHandler callbacks and pendingPurchase on destroy", /destroyed = true;/.test(bp) && /mainHandler\.removeCallbacksAndMessages\(null\)/.test(bp));
}

// 6. Widget localization & 7/7 nw_strings.xml key parity.
{
  const wl = rd("assets/android/res/layout/nw_widget.xml");
  const nw = rd("assets/android/NeoWidget.java");
  ok("wave1b widget: XML uses localized string resources for food and weight buttons", /android:id="@\+id\/nw_food"[\s\S]*?android:text="@string\/nw_sc_food"/.test(wl) && /android:id="@\+id\/nw_weight"[\s\S]*?android:text="@string\/nw_sc_weight"/.test(wl) && !/android:text="Yemek"|android:text="Kilo"/.test(wl));
  ok("wave1b widget: NeoWidget pushes localized food and weight labels on refresh", /setTextViewText\(R\.id\.nw_food, c\.getString\(R\.string\.nw_sc_food\)\)/.test(nw) && /setTextViewText\(R\.id\.nw_weight, c\.getString\(R\.string\.nw_sc_weight\)\)/.test(nw));
  const dirs = ["values", "values-en", "values-de", "values-es", "values-fr", "values-pt", "values-ar"];
  const keys = d => [...rd(`assets/android/res/${d}/nw_strings.xml`).matchAll(/<string name="([^"]+)">([^<]*)<\/string>/g)];
  const base = keys("values").map(m => m[1]).sort().join(",");
  ok("wave1b widget: all 7 nw_strings.xml files share identical non-empty keys including nw_sc_food and nw_sc_weight",
    base.includes("nw_sc_food") && base.includes("nw_sc_weight") &&
    dirs.every(d => {
      const ks = keys(d);
      return ks.map(m => m[1]).sort().join(",") === base && ks.every(m => m[2].trim().length > 0);
    }));
}

// 7. patch-android.js: manifest WAKE_LOCK + RecognitionService, single buildTypes release block, no dual ML Kit text-recognition.
{
  const patch = rd("scripts/patch-android.js");
  ok("wave1b patch: adds explicit WAKE_LOCK permission and RecognitionService query", /"WAKE_LOCK"/.test(patch) && /android\.speech\.RecognitionService/.test(patch));
  ok("wave1b patch: consolidates buildTypes release block and drops embedded mlkit:text-recognition", /existingBuildTypes/.test(patch) && /com\\\.google\\\.mlkit:text-recognition/.test(patch));

  // Dry-run patch-android.js in an isolated temp workspace copy to verify output idempotency.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nw-patch-test-"));
  try {
    fs.mkdirSync(path.join(tmp, "scripts"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "android/app/src/main/res/values"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "android/app/src/main/java/com/neowell/app"), { recursive: true });
    fs.cpSync(path.join(root, "assets"), path.join(tmp, "assets"), { recursive: true });
    fs.copyFileSync(path.join(root, "scripts/patch-android.js"), path.join(tmp, "scripts/patch-android.js"));
    fs.writeFileSync(path.join(tmp, "android/app/src/main/AndroidManifest.xml"),
      `<?xml version="1.0" encoding="utf-8"?>\n<manifest xmlns:android="http://schemas.android.com/apk/res/android">\n    <application android:allowBackup="true">\n        <activity android:name=".MainActivity"></activity>\n    </application>\n</manifest>\n`);
    fs.writeFileSync(path.join(tmp, "android/app/src/main/res/values/styles.xml"),
      `<resources><style name="AppTheme.NoActionBarLaunch"><item name="android:background">@drawable/splash</item></style></resources>\n`);
    fs.writeFileSync(path.join(tmp, "android/app/build.gradle"),
      `android {\n    defaultConfig {\n        applicationId "com.neowell.app"\n        versionCode 1\n        versionName "1.0"\n    }\n    buildTypes {\n        release {\n            minifyEnabled false\n            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'\n        }\n    }\n}\ndependencies {\n    implementation "com.google.mlkit:text-recognition:16.0.1"\n}\n`);
    const run1 = spawnSync(process.execPath, [path.join(tmp, "scripts/patch-android.js")], { cwd: tmp, encoding: "utf8" });
    const run2 = spawnSync(process.execPath, [path.join(tmp, "scripts/patch-android.js")], { cwd: tmp, encoding: "utf8" });
    const manifest = fs.readFileSync(path.join(tmp, "android/app/src/main/AndroidManifest.xml"), "utf8");
    const gradle = fs.readFileSync(path.join(tmp, "android/app/build.gradle"), "utf8");
    ok("wave1b patch dry-run: exits 0 on first and second run (idempotent)", run1.status === 0 && run2.status === 0);
    ok("wave1b patch dry-run: manifest contains WAKE_LOCK, TTS_SERVICE and RecognitionService once each",
      (manifest.match(/android\.permission\.WAKE_LOCK/g) || []).length === 1 &&
      (manifest.match(/android\.intent\.action\.TTS_SERVICE/g) || []).length === 1 &&
      (manifest.match(/android\.speech\.RecognitionService/g) || []).length === 1);
    ok("wave1b patch dry-run: gradle has exactly one buildTypes block and only Play Services ML Kit text recognition",
      (gradle.match(/buildTypes\s*\{/g) || []).length === 1 &&
      (gradle.match(/play-services-mlkit-text-recognition:19\.0\.2/g) || []).length === 1 &&
      !/com\.google\.mlkit:text-recognition/.test(gradle));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

finish();
