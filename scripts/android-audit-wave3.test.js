const { ok, finish } = require("./ok");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const rd = f => fs.readFileSync(path.join(root, f), "utf8");

// 1. PosePlugin: real verified SHA-256 pin for pose_landmarker_lite.task (float16/1).
{
  const pose = rd("assets/android/PosePlugin.java");
  const expected = "59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a";
  const m = pose.match(/EXPECTED_MODEL_SHA256\s*=\s*"([^"]*)"/);
  ok("wave3 pose: EXPECTED_MODEL_SHA256 is pinned to the verified 64-hex SHA-256",
    !!m && /^[0-9a-f]{64}$/.test(m[1]) && m[1] === expected);
  ok("wave3 pose: verification uses constant-time comparison and HTTPS host pinning",
    /MessageDigest\.isEqual\(a, b\)/.test(pose) && /MODEL_HOST\s*=\s*"storage\.googleapis\.com"/.test(pose));
}

// 2. BillingPlugin: Play Console RSA signature verification (SHA1withRSA), fail-closed when configured.
{
  const bp = rd("assets/android/BillingPlugin.java");
  ok("wave3 billing: documents BuildConfig.PLAY_LICENSE_KEY CI secret without hardcoding a fake key",
    /BuildConfig\.PLAY_LICENSE_KEY/.test(bp) &&
    /getField\("PLAY_LICENSE_KEY"\)/.test(bp) &&
    !/MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A/.test(bp));
  ok("wave3 billing: verifyPurchaseSignature uses SHA1withRSA, X509EncodedKeySpec, and Base64 decoding",
    /SIGNATURE_ALGORITHM\s*=\s*"SHA1withRSA"/.test(bp) &&
    /KEY_FACTORY_ALGORITHM\s*=\s*"RSA"/.test(bp) &&
    /new X509EncodedKeySpec\(keyBytes\)/.test(bp) &&
    /Signature\.getInstance\(SIGNATURE_ALGORITHM\)/.test(bp) &&
    /sig\.verify\(sigBytes\)/.test(bp));
  ok("wave3 billing: fails closed when key is set and receipt/signature/key is missing or invalid",
    /if \(originalJson == null \|\| originalJson\.isEmpty\(\) \|\| signature == null \|\| signature\.isEmpty\(\)\)\s*\{\s*Log\.w\(TAG,[^;]+;\s*return false;\s*\}/.test(bp) &&
    /catch \(IllegalArgumentException \| GeneralSecurityException e\)\s*\{\s*Log\.w\(TAG,[^;]+;\s*return false;\s*\}/.test(bp));
  ok("wave3 billing: warns once when PLAY_LICENSE_KEY is empty and is wired into isValidPurchase",
    /warnedMissingKey/.test(bp) &&
    /return verifyPurchaseSignature\(p\.getOriginalJson\(\), p\.getSignature\(\)\);/.test(bp));
  ok("wave3 billing: logs never leak originalJson, signature, or base64Key",
    ![...bp.matchAll(/Log\.[a-z]+\(([^;]*)\);/g)].some(([, args]) => {
      const codeOnly = args.replace(/"(?:\\.|[^"\\])*"/g, '""');
      return /\b(originalJson|signature|base64Key|keyBytes|sigBytes|getMessage)\b/.test(codeOnly);
    }));
}

// 3. Localization: 7/7 nw_strings.xml parity, escaping, lock-screen privacy, and Java resource wiring.
{
  const dirs = ["values", "values-en", "values-de", "values-es", "values-fr", "values-pt", "values-ar"];
  const parse = d => {
    const xml = rd(`assets/android/res/${d}/nw_strings.xml`);
    return [...xml.matchAll(/<string name="([^"]+)">([^<]*)<\/string>/g)].map(m => [m[1], m[2]]);
  };
  const baseEntries = parse("values");
  const baseKeys = baseEntries.map(([k]) => k).sort();
  const required = [
    "nw_lock_title", "nw_lock_text",
    "nw_alarm_test", "nw_alarm_snoozed_open", "nw_alarm_none", "nw_alarm_title",
    "nw_alarm_taken", "nw_alarm_skip", "nw_alarm_take_all", "nw_alarm_take_all_time",
    "nw_alarm_snooze_10", "nw_alarm_open_app", "nw_alarm_close",
    "nw_med_snooze_body", "nw_med_tap_to_view", "nw_med_ch_alarm", "nw_med_ch_alarm_desc",
    "nw_motion_ch_name", "nw_motion_fg_text",
    "nw_motion_err_perm", "nw_motion_err_unavailable", "nw_motion_err_init"
  ];
  ok("wave3 i18n: all 7 nw_strings.xml files have identical non-empty keys including all wave3 entries",
    required.every(k => baseKeys.includes(k)) &&
    dirs.every(d => {
      const entries = parse(d);
      const keys = entries.map(([k]) => k).sort();
      return keys.length === baseKeys.length &&
        keys.join(",") === baseKeys.join(",") &&
        entries.every(([, v]) => v.trim().length > 0);
    }));
  ok("wave3 i18n: nw_alarm_take_all_time preserves %1$s placeholder in all 7 locales",
    dirs.every(d => {
      const map = Object.fromEntries(parse(d));
      return map.nw_alarm_take_all_time && map.nw_alarm_take_all_time.includes("%1$s");
    }));
  const medWords = /ilaç|medication|medikament|médicament|medicamento|دواء/i;
  ok("wave3 i18n: generic lock-screen strings name no medication in any of the 7 locales",
    dirs.every(d => {
      const map = Object.fromEntries(parse(d));
      return !medWords.test(map.nw_lock_title) && !medWords.test(map.nw_lock_text);
    }));
  ok("wave3 i18n: no unescaped apostrophes or bare ampersands in any nw_strings.xml",
    dirs.every(d => parse(d).every(([, v]) => !/(?<!\\)'/.test(v) && !/&(?!(amp|lt|gt|quot|apos);)/.test(v))));

  const aa = rd("assets/android/AlarmActivity.java");
  const lt = rd("assets/android/LockText.java");
  const mw = rd("assets/android/MedWakeReceiver.java");
  const mg = rd("assets/android/MotionGpsService.java");
  const mp = rd("assets/android/MotionPlugin.java");

  ok("wave3 i18n: LockText stays pure Java with TITLE/TEXT/channel contracts and fallback helpers",
    !/import\s+android\./.test(lt) &&
    /TITLE = "NeoWell: hatırlatma"/.test(lt) &&
    /TEXT = "Açmak için dokun"/.test(lt) &&
    /static String channel\(String id, boolean detail\)/.test(lt) &&
    /static String title\(String localized\)/.test(lt) &&
    /static String text\(String localized\)/.test(lt));

  const stripComments = s => s.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  ok("wave3 i18n: AlarmActivity removes hardcoded Turkish UI strings",
    !/(Test alarmı|Ertelediğin ilaç için uygulamayı aç|Bekleyen ilaç yok|İlaç zamanı|"Aldım"|"Atla"|Hepsini aldım|10 dk sonra hatırlat|Uygulamayı aç|"Kapat")/.test(stripComments(aa)));

  ok("wave3 i18n: MedWakeReceiver uses localized lock/alarm/channel strings",
    /LockText\.title\(c\.getString\(R\.string\.nw_lock_title\)\)/.test(mw) &&
    /LockText\.text\(c\.getString\(R\.string\.nw_lock_text\)\)/.test(mw) &&
    /R\.string\.nw_med_snooze_body/.test(mw) &&
    /R\.string\.nw_med_tap_to_view/.test(mw) &&
    /R\.string\.nw_med_ch_alarm/.test(mw) &&
    /R\.string\.nw_med_ch_alarm_desc/.test(mw));

  ok("wave3 i18n: MotionGpsService and MotionPlugin remove hardcoded Turkish strings",
    /R\.string\.nw_motion_ch_name/.test(mg) &&
    /R\.string\.nw_motion_fg_text/.test(mg) &&
    !/Hareket ölçümü|Yürüyüşte adım uzunluğu/.test(mg) &&
    /R\.string\.nw_motion_err_perm/.test(mp) &&
    /R\.string\.nw_motion_err_unavailable/.test(mp) &&
    /R\.string\.nw_motion_err_init/.test(mp) &&
    !/"izin yok"|etkinlik tanıma/i.test(mp));

  const refs = [...(aa + mw + mg + mp).matchAll(/R\.string\.(nw_[a-z0-9_]+)/g)].map(m => m[1]);
  const missing = [...new Set(refs.filter(r => !baseKeys.includes(r)))];
  ok("wave3 i18n: every R.string.nw_* reference resolves in nw_strings.xml", missing.length === 0, missing);
}

finish();
