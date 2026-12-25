const { ok, finish } = require("./ok");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const javaDir = path.join(root, "assets", "android");
const readJava = f => fs.readFileSync(path.join(javaDir, f), "utf8");

/** Strip comments and string/char literals when checking whether a catch body has real code. */
function stripComments(s) {
  return s.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
}

/** Find catch blocks whose body contains no executable statements (empty or comment-only). */
function findEmptyCatches(src) {
  const hits = [];
  const re = /\bcatch\s*\([^)]*\)\s*\{/g;
  let m;
  while ((m = re.exec(src))) {
    const start = m.index + m[0].length;
    let depth = 1;
    let i = start;
    while (i < src.length && depth > 0) {
      const ch = src[i];
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
      i++;
    }
    const body = src.slice(start, i - 1);
    if (stripComments(body).trim() === "") {
      const line = src.slice(0, m.index).split(/\r?\n/).length;
      hits.push({ line, header: m[0] });
    }
  }
  return hits;
}

// Explicitly documented exceptions that must NOT add android.util.Log:
// - BackupFolderPlugin.java (4): privacy contract enforced by scripts/android.test.js (no Log./printStackTrace/System.out/getMessage; folder URI must never enter logs).
// - QuickLogPlugin.java (2): security contract enforced by scripts/android.test.js (strictly 1 Log. call in the file so rejected forged intents are never logged).
// - QuickMath.java (0 empty catches): pure Java class compiled without Android SDK by QuickMathTest; catch uses explicit `continue;` instead of Log.w.
const LOG_FREE_EXCEPTIONS = {
  "BackupFolderPlugin.java": 4,
  "QuickLogPlugin.java": 2,
};

const UPDATED_LOGGED_CLASSES = [
  { file: "AlarmActivity.java", tag: "NW-ALARM", minLogs: 1 },
  { file: "KeyVaultPlugin.java", tag: "NW-KEYVAULT", minLogs: 1 },
  { file: "MedWakeReceiver.java", tag: "NW-MEDWAKE", minLogs: 3 },
  { file: "MotionGpsService.java", tag: "NW-GPS", minLogs: 3 },
  { file: "MotionPlugin.java", tag: "NW-MOTION", minLogs: 2 },
  { file: "MotionStore.java", tag: "NW-MOTION-STORE", minLogs: 1 },
];

const files = fs.readdirSync(javaDir).filter(f => f.endsWith(".java")).sort();
const unexpected = [];
for (const file of files) {
  const hits = findEmptyCatches(readJava(file));
  if (Object.prototype.hasOwnProperty.call(LOG_FREE_EXCEPTIONS, file)) {
    ok(
      `wave6 exception: ${file} preserves exact log-free privacy/security contract (${LOG_FREE_EXCEPTIONS[file]} documented catches)`,
      hits.length === LOG_FREE_EXCEPTIONS[file],
      hits
    );
  } else if (hits.length > 0) {
    unexpected.push({ file, hits });
  }
}

ok(
  "wave6 zero-catch: zero empty or comment-only catch blocks across assets/android/*.java outside documented log-free exceptions",
  unexpected.length === 0,
  unexpected
);

// Verify documented exception invariants remain intact.
{
  const bf = readJava("BackupFolderPlugin.java");
  ok(
    "wave6 privacy: BackupFolderPlugin has no Log., printStackTrace, System.out, or getMessage",
    !/\b(Log\.|printStackTrace|System\.out|getMessage)\b/.test(bf)
  );
  const ql = readJava("QuickLogPlugin.java");
  ok(
    "wave6 security: QuickLogPlugin retains strictly 1 Log. call",
    (ql.match(/Log\./g) || []).length === 1
  );
  const qm = readJava("QuickMath.java");
  ok(
    "wave6 pure-java: QuickMath has no android.* imports and handles NumberFormatException with continue",
    !/import\s+android\./.test(qm) &&
      /catch\s*\(NumberFormatException e\)\s*\{[\s\S]*?\bcontinue;/.test(qm)
  );
}

// Verify all 6 updated classes import android.util.Log, define TAG, and emit PII-free Log.w messages.
for (const { file, tag, minLogs } of UPDATED_LOGGED_CLASSES) {
  const src = readJava(file);
  const logCalls = [...src.matchAll(/Log\.w\(([^;]*)\);/g)].map(m => m[1]);
  const badLog = logCalls.some(args => {
    const codeOnly = args.replace(/"(?:\\.|[^"\\])*"/g, '""');
    return /\b(getMessage|getLocalizedMessage|printStackTrace|key|alias|token|secret|uri|tree|data|name|text|body|doses|pending|obj)\b/i.test(codeOnly) ||
      !/\.getClass\(\)\.getSimpleName\(\)/.test(codeOnly);
  });
  ok(
    `wave6 logging: ${file} imports android.util.Log, defines TAG="${tag}", and has >=${minLogs} PII-free Log.w call(s)`,
    /import\s+android\.util\.Log;/.test(src) &&
      src.includes(`private static final String TAG = "${tag}";`) &&
      logCalls.length >= minLogs &&
      !badLog,
    { count: logCalls.length, logCalls }
  );
}

finish();
