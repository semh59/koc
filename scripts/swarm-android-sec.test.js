"use strict";
const { ok, finish } = require("./ok");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const rd = f => fs.readFileSync(path.join(root, f), "utf8");

function stripComments(s) {
  return s.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
}

// 1. HealthPlugin: Activity lifecycle NPE protection, null date element guard, OutcomeReceiver safety, PII-free logging.
{
  const hp = rd("assets/android/HealthPlugin.java");
  const manageBody = hp.slice(hp.indexOf("public void manage("), hp.indexOf("private static LocalDate[] days("));
  ok(
    "android-sec health: manage() guards getActivity() null/finishing/destroyed and falls back to Context with NEW_TASK",
    /Activity a = getActivity\(\);/.test(manageBody) &&
      /a != null && !a\.isFinishing\(\) && !a\.isDestroyed\(\)/.test(manageBody) &&
      /i\.addFlags\(Intent\.FLAG_ACTIVITY_NEW_TASK\)/.test(manageBody) &&
      /getContext\(\)\.startActivity\(i\)/.test(manageBody) &&
      !/getActivity\(\)\.startActivity/.test(manageBody)
  );
  ok(
    "android-sec health: days() rejects null array elements before LocalDate.parse and logs PII-free exception class",
    /if \(in\.isNull\(k\)\) return null;\s*days\[k\] = LocalDate\.parse\(in\.getString\(k\)\);/.test(hp) &&
      /Log\.w\(TAG, "health days parse rejected: " \+ e\.getClass\(\)\.getSimpleName\(\)\)/.test(hp)
  );
  ok(
    "android-sec health: aggregate() guards synchronous dispatch and OutcomeReceiver.onResult exceptions via j.fail()",
    /try \{\s*sink\.accept\(res\);\s*j\.tick\(\);\s*\} catch \(RuntimeException e\) \{\s*Log\.w\(TAG,[^;]+;\s*j\.fail\(\);\s*\}/.test(hp) &&
      /catch \(RuntimeException e\) \{\s*Log\.w\(TAG, "health aggregate dispatch failed: " \+ e\.getClass\(\)\.getSimpleName\(\)\);\s*j\.fail\(\);\s*\}/.test(hp)
  );
  ok(
    "android-sec health: handleOnDestroy calls io.shutdown() and super.handleOnDestroy(), and Android 14 types remain isolated inside Hc",
    /protected void handleOnDestroy\(\) \{\s*io\.shutdown\(\);\s*super\.handleOnDestroy\(\);\s*\}/.test(hp) &&
      !/HealthConnect|AggregateRecords|OutcomeReceiver|StepsRecord|SleepSessionRecord|HeartRateRecord|TimeInstantRangeFilter/.test(
        hp.slice(0, hp.indexOf("private static final class Hc {")).split(/\r?\n/).filter(l => !l.startsWith("import ")).join(" ")
      )
  );
}

// 2. WindowFlags, AppLockPlugin, BillingPlugin: Activity finishing/destroyed and window null guards + lifecycle cleanup.
{
  const wf = rd("assets/android/WindowFlags.java");
  ok(
    "android-sec window-flags: checks isFinishing/isDestroyed and null getWindow() both before and inside runOnUiThread",
    /if \(a\.isFinishing\(\) \|\| a\.isDestroyed\(\)\) \{\s*call\.reject\("no activity"\);\s*return;\s*\}/.test(wf) &&
      /Window w = \(a\.isFinishing\(\) \|\| a\.isDestroyed\(\)\) \? null : a\.getWindow\(\);\s*if \(w == null\) \{\s*call\.reject\("no activity"\);\s*return;\s*\}/.test(wf)
  );

  const al = rd("assets/android/AppLockPlugin.java");
  ok(
    "android-sec applock: checks isFinishing/isDestroyed before and on UI thread, cancels pending signal on destroy, and logs prompt failures without PII",
    /if \(a == null \|\| a\.isFinishing\(\) \|\| a\.isDestroyed\(\)\)/.test(al) &&
      /private void prompt\(Activity a[\s\S]*?if \(a\.isFinishing\(\) \|\| a\.isDestroyed\(\)\)/.test(al) &&
      /protected void handleOnDestroy\(\) \{[\s\S]*?pending\.cancel\(\)[\s\S]*?super\.handleOnDestroy\(\);/.test(al) &&
      /Log\.w\(TAG, "biometric prompt failed: " \+ e\.getClass\(\)\.getSimpleName\(\)\)/.test(al)
  );

  const bp = rd("assets/android/BillingPlugin.java");
  ok(
    "android-sec billing: purchase() and UI-thread launchBillingFlow guard against finishing/destroyed Activity and log launch failures without PII",
    /if \(act == null \|\| act\.isFinishing\(\) \|\| act\.isDestroyed\(\)\)/.test(bp) &&
      /if \(destroyed \|\| act\.isFinishing\(\) \|\| act\.isDestroyed\(\) \|\| client == null \|\| !client\.isReady\(\)\)/.test(bp) &&
      /Log\.w\(TAG, "billing launch failed: " \+ e\.getClass\(\)\.getSimpleName\(\)\)/.test(bp)
  );
}

// 3. BackupFolderPlugin: main-thread SAF query avoidance, ActivityResult null guard, strict path-traversal whitelist, zero-log privacy contract.
{
  const bf = rd("assets/android/BackupFolderPlugin.java");
  const statusBody = bf.slice(bf.indexOf("public void status("), bf.indexOf("public void pick("));
  const pickedBody = bf.slice(bf.indexOf("private void picked("), bf.indexOf("private void release("));
  ok(
    "android-sec backup-folder: status() runs SAF ContentResolver query on background executor (getBridge().execute)",
    /getBridge\(\)\.execute\(\(\) -> \{[\s\S]*?folderName\(t\)[\s\S]*?call\.resolve\(r\);/.test(statusBody)
  );
  ok(
    "android-sec backup-folder: picked() guards null ActivityResult and keeps zero Log./getMessage calls",
    /if \(res == null\) \{\s*call\.reject\("canceled"\);\s*return;\s*\}/.test(pickedBody) &&
      !/\b(Log\.|printStackTrace|System\.out|getMessage)\b/.test(bf)
  );
  ok(
    "android-sec backup-folder: strict NAME_RE prevents path traversal on write/remove and Cursor/Stream resources use try-with-resources",
    /NAME_RE = "neowell-oto-\\\\d\{4\}-\\\\d\{2\}-\\\\d\{2\}\\\\\.json"/.test(bf) &&
      /!name\.matches\(NAME_RE\)/.test(bf) &&
      (bf.match(/try \(Cursor /g) || []).length === 2 &&
      /try \(OutputStream /.test(bf) &&
      /try \(InputStream /.test(bf)
  );
}

// 4. OcrPlugin & PosePlugin: Base64 DoS size bounds, downsampled decode, OutOfMemoryError + leak-safe cleanup, ExecutorService/native handle lifecycle.
{
  const ocr = rd("assets/android/OcrPlugin.java");
  ok(
    "android-sec ocr: enforces MAX_BASE64_CHARS bound, wraps process() in try/catch, and recycles Bitmap + closes TextRecognizer in finally/failure/catch",
    /MAX_BASE64_CHARS = 32 \* 1024 \* 1024/.test(ocr) &&
      /if \(b64\.length\(\) > MAX_BASE64_CHARS\)/.test(ocr) &&
      /finally \{\s*rec\.close\(\);\s*if \(!bm\.isRecycled\(\)\) bm\.recycle\(\);\s*\}/.test(ocr) &&
      /catch \(Exception \| OutOfMemoryError e\) \{\s*Log\.w\(TAG, "ocr process failed: "/.test(ocr)
  );

  const pose = rd("assets/android/PosePlugin.java");
  ok(
    "android-sec pose: enforces MAX_FRAME_BASE64_CHARS and MAX_FRAME_SIDE downsampling, catches OutOfMemoryError, and shuts down ExecutorService + PoseLandmarker on destroy",
    /MAX_FRAME_BASE64_CHARS = 8 \* 1024 \* 1024/.test(pose) &&
      /MAX_FRAME_SIDE = 1280/.test(pose) &&
      /b64\.length\(\) > MAX_FRAME_BASE64_CHARS/.test(pose) &&
      /opts\.inJustDecodeBounds = true/.test(pose) &&
      /opts\.inSampleSize = sample/.test(pose) &&
      /catch \(Exception \| OutOfMemoryError e\)/.test(pose) &&
      /protected void handleOnDestroy\(\) \{[\s\S]*?destroyed = true;[\s\S]*?exec\.shutdown\(\);[\s\S]*?super\.handleOnDestroy\(\);/.test(pose)
  );
}

// 5. KeyVaultPlugin, StepCounterPlugin, StepStore, SpeechPlugin, BroadcastReceivers: NPE/bounds/leak hardening & PendingIntent immutability.
{
  const kv = rd("assets/android/KeyVaultPlugin.java");
  ok(
    "android-sec keyvault: decrypt rejects truncated payloads <= IV_BYTES and error rejects/logs never expose exception messages or key material",
    /if \(in\.length <= IV_BYTES\) \{\s*call\.reject\("decrypt: invalid payload"\);\s*return;\s*\}/.test(kv) &&
      !/e\.getMessage\(\)/.test(kv) &&
      (kv.match(/Log\.w\(TAG,/g) || []).length >= 4
  );

  const sc = rd("assets/android/StepCounterPlugin.java");
  const ss = rd("assets/android/StepStore.java");
  const sp = rd("assets/android/SpeechPlugin.java");
  ok(
    "android-sec step-sensor: StepCounterPlugin unregisters live listener on destroy and StepStore guards null SensorManager/SensorEvent",
    /protected void handleOnDestroy\(\) \{\s*started = false;\s*StepStore\.live\(getContext\(\), false\);\s*super\.handleOnDestroy\(\);\s*\}/.test(sc) &&
      /sm != null && sm\.getDefaultSensor/.test(ss) &&
      /if \(sm == null\) return;/.test(ss) &&
      /e != null && e\.values != null && e\.values\.length > 0/.test(ss)
  );
  ok(
    "android-sec speech: speak/stop guard null tts reference and handleOnDestroy clears mainHandler queue and calls super",
    /if \(ready && text != null && !text\.isEmpty\(\) && tts != null\)/.test(sp) &&
      /if \(tts != null\) \{\s*if \(ready\) tts\.stop\(\);\s*\}/.test(sp) &&
      /mainHandler\.removeCallbacksAndMessages\(null\)/.test(sp) &&
      /super\.handleOnDestroy\(\);/.test(sp)
  );

  for (const rcv of ["MedWakeReceiver.java", "MotionReceiver.java", "StepSnapshotReceiver.java"]) {
    const src = rd(`assets/android/${rcv}`);
    ok(
      `android-sec receiver: ${rcv} guards against null Intent in onReceive`,
      /public void onReceive\([^)]*\)\s*\{\s*if \((i|in) == null\) return;/.test(src)
    );
  }

  // Every PendingIntent across all 31 Java files must specify FLAG_IMMUTABLE or explicit SDK>=31 FLAG_MUTABLE.
  const javaFiles = fs.readdirSync(path.join(root, "assets", "android")).filter(f => f.endsWith(".java")).sort();
  const badPi = [];
  for (const f of javaFiles) {
    const src = stripComments(rd(`assets/android/${f}`));
    for (const m of src.matchAll(/PendingIntent\.get(?:Activity|Broadcast|Service|ForegroundService)\s*\(([^;]+)\)/g)) {
      const expr = m[1];
      // Helper flags variable in NeoWidget or MedWakeReceiver pi() helper is verified in file context.
      const hasFlag =
        /FLAG_IMMUTABLE|FLAG_MUTABLE/.test(expr) ||
        (/\bflags\b/.test(expr) && /int\s+flags\s*=[^;]*FLAG_IMMUTABLE/.test(src)) ||
        (/\bfl\b/.test(expr) && /int\s+fl\s*=[^;]*FLAG_MUTABLE/.test(src));
      if (!hasFlag) badPi.push({ file: f, expr: expr.trim() });
    }
  }
  ok("android-sec pending-intent: every PendingIntent specifies FLAG_IMMUTABLE (or explicit API 31+ FLAG_MUTABLE where OS requires)", badPi.length === 0, badPi);
}

// 6. R8 / ProGuard reflection contracts: @PermissionCallback, @ActivityCallback, and CapacitorJS / ML Kit plugin packages are kept.
{
  const pg = rd("assets/android/proguard-rules.pro");
  ok(
    "android-sec proguard: preserves @PermissionCallback and @ActivityCallback methods on Plugin subclasses under R8 shrinking",
    /@com\.getcapacitor\.annotation\.PermissionCallback <methods>;/.test(pg) &&
      /@com\.getcapacitor\.annotation\.ActivityCallback <methods>;/.test(pg)
  );
  ok(
    "android-sec proguard: keeps com.capacitorjs.plugins.** and io.capawesome.capacitorjs.plugins.** for reflection-loaded plugins",
    /-keep class com\.capacitorjs\.plugins\.\*\* \{ \*; \}/.test(pg) &&
      /-keep class io\.capawesome\.capacitorjs\.plugins\.\*\* \{ \*; \}/.test(pg)
  );

  // Cross-check every @PermissionCallback and @ActivityCallback method referenced by name in Java exists in the same class.
  const javaFiles = fs.readdirSync(path.join(root, "assets", "android")).filter(f => f.endsWith(".java")).sort();
  const missingCallbacks = [];
  for (const f of javaFiles) {
    const src = rd(`assets/android/${f}`);
    for (const m of src.matchAll(/(?:requestPermissionForAlias|startActivityForResult)\s*\([^,]+,[^,]+,\s*"([A-Za-z0-9_]+)"\s*\)/g)) {
      const cbName = m[1];
      const cbRe = new RegExp(`@(?:PermissionCallback|ActivityCallback)[\\s\\S]{0,120}\\bvoid\\s+${cbName}\\s*\\(`);
      if (!cbRe.test(src)) missingCallbacks.push({ file: f, callback: cbName });
    }
  }
  ok("android-sec reflection: every named PermissionCallback and ActivityCallback string target matches an annotated method", missingCallbacks.length === 0, missingCallbacks);
}

finish();
