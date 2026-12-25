const { ok, finish } = require("./ok");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const rd = f => fs.readFileSync(path.join(root, f), "utf8");

const EXPECTED_BUILD_CONFIG_LINE =
  'buildConfigField "String", "PLAY_LICENSE_KEY", "\\"" + (System.getenv("PLAY_LICENSE_KEY") ?: "").replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\""';
const EXPECTED_KEEP_RULE =
  "-keepclassmembers class com.neowell.app.BuildConfig { public static final java.lang.String PLAY_LICENSE_KEY; }";

// 1. PLAY_LICENSE_KEY wiring across patch-android.js, apk.yml, and proguard-rules.pro (no fake key).
{
  const wf = rd(".github/workflows/apk.yml");
  const proguard = rd("assets/android/proguard-rules.pro");
  const buildStep = wf.slice(wf.indexOf("- name: Build APK and AAB"), wf.indexOf("- name: Collect the files"));

  ok("wave4 ci: apk.yml passes PLAY_LICENSE_KEY secret to Gradle build step without hardcoding a key",
    /env:[\s\S]*?PLAY_LICENSE_KEY:\s*\$\{\{\s*secrets\.PLAY_LICENSE_KEY\s*\}\}/.test(buildStep) &&
    !/MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A/.test(wf));

  ok("wave4 proguard: keeps BuildConfig.PLAY_LICENSE_KEY for R8 reflection",
    proguard.includes(EXPECTED_KEEP_RULE));
}

// 2. patch-android.js dry-run: PLAY_LICENSE_KEY + buildFeatures { buildConfig true } idempotency and edge cases.
{
  const runPatchDry = (gradleTemplate, envExtra = {}) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nw-wave4-patch-"));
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
      fs.writeFileSync(path.join(tmp, "android/app/build.gradle"), gradleTemplate);

      const env = { ...process.env, ...envExtra };
      const r1 = spawnSync(process.execPath, [path.join(tmp, "scripts/patch-android.js")], { cwd: tmp, env, encoding: "utf8" });
      const g1 = fs.readFileSync(path.join(tmp, "android/app/build.gradle"), "utf8");
      const r2 = spawnSync(process.execPath, [path.join(tmp, "scripts/patch-android.js")], { cwd: tmp, env, encoding: "utf8" });
      const g2 = fs.readFileSync(path.join(tmp, "android/app/build.gradle"), "utf8");
      const pg = fs.readFileSync(path.join(tmp, "android/app/proguard-rules.pro"), "utf8");
      return { r1, r2, g1, g2, pg };
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  };

  const baseGradle =
    `android {\n    defaultConfig {\n        applicationId "com.neowell.app"\n        versionCode 1\n        versionName "1.0"\n    }\n    buildTypes {\n        release {\n            minifyEnabled false\n            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'\n        }\n    }\n}\ndependencies {\n}\n`;

  const resBase = runPatchDry(baseGradle, { PLAY_LICENSE_KEY: "DUMMY_TEST_ONLY_VALUE" });
  const defaultCfgIdx = resBase.g1.indexOf("defaultConfig {");
  let depth = 0, defaultCfgEnd = defaultCfgIdx;
  for (let i = resBase.g1.indexOf("{", defaultCfgIdx); i < resBase.g1.length; i++) {
    if (resBase.g1[i] === "{") depth++;
    else if (resBase.g1[i] === "}" && --depth === 0) { defaultCfgEnd = i; break; }
  }
  const defaultCfgBody = resBase.g1.slice(defaultCfgIdx, defaultCfgEnd + 1);

  ok("wave4 patch dry-run: exits 0 on both runs and output is strictly idempotent",
    resBase.r1.status === 0 && resBase.r2.status === 0 && resBase.g1 === resBase.g2);
  ok("wave4 patch dry-run: injects exact escaped PLAY_LICENSE_KEY buildConfigField inside defaultConfig without writing secret value",
    (resBase.g1.match(/buildConfigField "String", "PLAY_LICENSE_KEY"/g) || []).length === 1 &&
    defaultCfgBody.includes(EXPECTED_BUILD_CONFIG_LINE) &&
    !resBase.g1.includes("DUMMY_TEST_ONLY_VALUE"));
  ok("wave4 patch dry-run: adds buildFeatures { buildConfig true } once and copies BuildConfig keep rule",
    (resBase.g1.match(/buildFeatures\s*\{/g) || []).length === 1 &&
    (resBase.g1.match(/buildConfig\s+true/g) || []).length === 1 &&
    resBase.pg.includes(EXPECTED_KEEP_RULE));

  const existingFeaturesGradle = baseGradle.replace("buildTypes {", "buildFeatures {\n        viewBinding true\n    }\n    buildTypes {");
  const resExisting = runPatchDry(existingFeaturesGradle);
  ok("wave4 patch dry-run: reuses existing buildFeatures block instead of duplicating it",
    resExisting.r1.status === 0 && resExisting.r2.status === 0 && resExisting.g1 === resExisting.g2 &&
    (resExisting.g1.match(/buildFeatures\s*\{/g) || []).length === 1 &&
    (resExisting.g1.match(/buildConfig\s+true/g) || []).length === 1 &&
    resExisting.g1.includes("viewBinding true"));

  const disabledBuildConfigGradle = baseGradle.replace("buildTypes {", "buildFeatures {\n        buildConfig false\n    }\n    buildTypes {");
  const resDisabled = runPatchDry(disabledBuildConfigGradle);
  ok("wave4 patch dry-run: enables buildConfig true when template sets buildConfig false",
    resDisabled.r1.status === 0 && resDisabled.r2.status === 0 && resDisabled.g1 === resDisabled.g2 &&
    !/buildConfig\s+false/.test(resDisabled.g1) &&
    (resDisabled.g1.match(/buildConfig\s+true/g) || []).length === 1);
}

// 3. Empty catch cleanup in PosePlugin.java and BillingPlugin.java (no PII/token/receipt leaks).
{
  const pose = rd("assets/android/PosePlugin.java");
  const billing = rd("assets/android/BillingPlugin.java");
  const releaseMethod = pose.slice(pose.indexOf("public void release("));
  const parseTrialMethod = billing.slice(billing.indexOf("private static int parseTrialDays("), billing.indexOf("@PluginMethod\r\n    public void products(") > 0 ? billing.indexOf("@PluginMethod\r\n    public void products(") : billing.indexOf("@PluginMethod\n    public void products("));

  ok("wave4 pose: no empty catch blocks and release() logs warning without PII",
    !/catch\s*\([^)]*\)\s*\{\s*\}/.test(pose) &&
    /catch\s*\(Exception e\)\s*\{\s*Log\.w\(TAG,/.test(releaseMethod) &&
    !/\b(b64|bytes|bmp|getMessage)\b/.test(releaseMethod.slice(releaseMethod.indexOf("Log.w"))));

  ok("wave4 billing: no empty catch blocks and parseTrialDays() logs warning without leaking sensitive values",
    !/catch\s*\([^)]*\)\s*\{\s*\}/.test(billing) &&
    /catch\s*\(NumberFormatException e\)\s*\{\s*Log\.w\(TAG,/.test(parseTrialMethod) &&
    !/\b(iso|originalJson|signature|base64Key|token|getMessage)\b/.test(parseTrialMethod.slice(parseTrialMethod.indexOf("Log.w"))));
}

finish();
