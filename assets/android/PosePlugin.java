package com.neowell.app;

import android.Manifest;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.SystemClock;
import android.util.Base64;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.mediapipe.framework.image.BitmapImageBuilder;
import com.google.mediapipe.tasks.components.containers.Landmark;
import com.google.mediapipe.tasks.components.containers.NormalizedLandmark;
import com.google.mediapipe.tasks.core.BaseOptions;
import com.google.mediapipe.tasks.vision.core.RunningMode;
import com.google.mediapipe.tasks.vision.poselandmarker.PoseLandmarker;
import com.google.mediapipe.tasks.vision.poselandmarker.PoseLandmarkerResult;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Optional on-device pose landmark detector using MediaPipe PoseLandmarker (16 KB aligned tasks-vision).
 * - RunningMode.VIDEO with monotonic timestamps for fast temporal tracking (zero per-frame re-detection jitter).
 * - Returns 19 normalized 2D landmarks (overlay & framing) AND 19 3D metric worldLandmarks (camera-angle invariant angles).
 * - Downloads the official ~5.5 MB pose_landmarker_lite.task once into app-private filesDir/models/ ONLY when the user opts in.
 * - Zero video storage, zero cloud upload; frames are decoded in RAM, analyzed locally, and recycled immediately.
 */
@CapacitorPlugin(
    name = "Pose",
    permissions = {
        @Permission(strings = { Manifest.permission.CAMERA }, alias = "camera")
    }
)
public class PosePlugin extends Plugin {
    private static final String TAG = "NW-POSE";
    private static final String MODEL_HOST = "storage.googleapis.com";
    private static final String MODEL_URL =
        "https://" + MODEL_HOST + "/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
    private static final String MODEL_NAME = "pose_landmarker_lite.task";
    private static final long MIN_MODEL_BYTES = 1024L * 1024L;
    private static final long MAX_MODEL_BYTES = 100L * 1024L * 1024L;
    private static final int MAX_REDIRECTS = 3;
    // Verified official MediaPipe pose_landmarker_lite.task (float16/1) downloaded from storage.googleapis.com:
    // size=5777746 bytes, md5(x-goog-hash)=BKdd33yBGsehpFIyZt19iA==, entries=pose_detector.tflite + pose_landmarks_detector.tflite.
    private static final String EXPECTED_MODEL_SHA256 = "59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a";
    private static final String[] KEYS = {
        "no", "lear", "rear",
        "ls", "rs", "le", "re", "lw", "rw",
        "lh", "rh", "lk", "rk", "la", "ra",
        "lhl", "rhl", "lt", "rt"
    };
    private static final int[] IDXS = {
        0, 7, 8,
        11, 12, 13, 14, 15, 16,
        23, 24, 25, 26, 27, 28,
        29, 30, 31, 32
    };

    private final ExecutorService exec = Executors.newSingleThreadExecutor();
    private volatile PoseLandmarker landmarker;
    private volatile boolean destroyed;
    private long lastTsMs = 0L;
    /** Maximum Base64 frame payload (~8 MB encoded -> ~6 MB image bytes) to prevent heap exhaustion on camera stream. */
    private static final int MAX_FRAME_BASE64_CHARS = 8 * 1024 * 1024;
    /** Maximum long side when decoding a video frame for pose landmarking. */
    private static final int MAX_FRAME_SIDE = 1280;

    @Override
    public void load() {
        destroyed = false;
    }

    private File modelFile() {
        File dir = new File(getContext().getFilesDir(), "models");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, MODEL_NAME);
    }

    private static boolean isModelSizeValid(long bytes) {
        return bytes >= MIN_MODEL_BYTES && bytes <= MAX_MODEL_BYTES;
    }

    private static boolean isValidModelUrl(URL url) {
        return url != null
            && "https".equalsIgnoreCase(url.getProtocol())
            && MODEL_HOST.equalsIgnoreCase(url.getHost());
    }

    private static HttpURLConnection openHttpsConnection(String urlStr) throws Exception {
        URL current = new URL(urlStr);
        for (int hops = 0; hops <= MAX_REDIRECTS; hops++) {
            if (!isValidModelUrl(current)) {
                throw new SecurityException("disallowed model URL");
            }
            HttpURLConnection conn = (HttpURLConnection) current.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.connect();
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_OK) return conn;
            if (code == HttpURLConnection.HTTP_MOVED_PERM
                || code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == HttpURLConnection.HTTP_SEE_OTHER
                || code == 307
                || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.isEmpty() || hops == MAX_REDIRECTS) {
                    throw new SecurityException("invalid model redirect");
                }
                current = new URL(current, loc);
                continue;
            }
            conn.disconnect();
            throw new IllegalStateException("HTTP " + code);
        }
        throw new SecurityException("too many model redirects");
    }

    private static String toHex(byte[] digest) {
        StringBuilder sb = new StringBuilder(digest.length * 2);
        for (byte b : digest) sb.append(String.format(Locale.US, "%02x", b & 0xff));
        return sb.toString();
    }

    private static String sha256File(File file) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(file)) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
        }
        return toHex(md.digest());
    }

    private static boolean verifySha256(String actualHex) {
        String expected = EXPECTED_MODEL_SHA256 == null ? "" : EXPECTED_MODEL_SHA256.trim().toLowerCase(Locale.US);
        if (expected.isEmpty()) {
            Log.w(TAG, "model SHA-256 pin not configured; pin EXPECTED_MODEL_SHA256 before release");
            return true;
        }
        if (expected.length() != 64 || !expected.matches("[0-9a-f]{64}")) {
            return false;
        }
        byte[] a = actualHex.toLowerCase(Locale.US).getBytes(StandardCharsets.UTF_8);
        byte[] b = expected.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(a, b);
    }

    private static void deleteQuietly(File f) {
        if (f != null && f.exists() && !f.delete()) {
            Log.w(TAG, "could not delete model file: " + f.getName());
        }
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", true);
        r.put("modelReady", isModelSizeValid(modelFile().length()));
        r.put("cameraGranted", getPermissionState("camera") == PermissionState.GRANTED);
        call.resolve(r);
    }

    @PluginMethod
    public void ensurePermission(PluginCall call) {
        if (getPermissionState("camera") == PermissionState.GRANTED) {
            JSObject r = new JSObject();
            r.put("granted", true);
            call.resolve(r);
            return;
        }
        requestPermissionForAlias("camera", call, "cameraPermCb");
    }

    @PermissionCallback
    private void cameraPermCb(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", getPermissionState("camera") == PermissionState.GRANTED);
        call.resolve(r);
    }

    @PluginMethod
    public void ensureModel(PluginCall call) {
        if (destroyed || exec.isShutdown()) {
            call.reject("pose plugin destroyed");
            return;
        }
        exec.execute(() -> {
            if (destroyed) {
                call.reject("pose plugin destroyed");
                return;
            }
            File f = modelFile();
            File tmp = new File(f.getParentFile(), MODEL_NAME + ".part");
            try {
                if (f.exists()) {
                    if (!isModelSizeValid(f.length())) {
                        deleteQuietly(f);
                        throw new IllegalStateException("existing model size out of bounds");
                    }
                    if (!verifySha256(sha256File(f))) {
                        deleteQuietly(f);
                        throw new SecurityException("existing model sha256 mismatch");
                    }
                }
                if (!f.exists()) {
                    deleteQuietly(tmp);
                    HttpURLConnection conn = openHttpsConnection(MODEL_URL);
                    long total = 0L;
                    MessageDigest md = MessageDigest.getInstance("SHA-256");
                    try {
                        long contentLen = conn.getContentLengthLong();
                        if (contentLen >= 0 && !isModelSizeValid(contentLen)) {
                            throw new IllegalStateException("model content-length out of bounds");
                        }
                        try (InputStream in = conn.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                            byte[] buf = new byte[16384];
                            int n;
                            while ((n = in.read(buf)) > 0) {
                                total += n;
                                if (total > MAX_MODEL_BYTES) {
                                    throw new IllegalStateException("model exceeds max size");
                                }
                                md.update(buf, 0, n);
                                out.write(buf, 0, n);
                            }
                            out.getFD().sync();
                        }
                    } finally {
                        conn.disconnect();
                    }
                    if (!isModelSizeValid(total)) {
                        deleteQuietly(tmp);
                        throw new IllegalStateException("downloaded model size out of bounds");
                    }
                    if (!verifySha256(toHex(md.digest()))) {
                        deleteQuietly(tmp);
                        deleteQuietly(f);
                        throw new SecurityException("model sha256 mismatch");
                    }
                    if (!tmp.renameTo(f)) {
                        deleteQuietly(tmp);
                        throw new IllegalStateException("model rename failed");
                    }
                }
                if (landmarker == null && !destroyed) {
                    BaseOptions base = BaseOptions.builder().setModelAssetPath(f.getAbsolutePath()).build();
                    PoseLandmarker.PoseLandmarkerOptions opts = PoseLandmarker.PoseLandmarkerOptions.builder()
                        .setBaseOptions(base)
                        .setRunningMode(RunningMode.VIDEO)
                        .setNumPoses(1)
                        .setMinPoseDetectionConfidence(0.5f)
                        .setMinPosePresenceConfidence(0.5f)
                        .setMinTrackingConfidence(0.5f)
                        .build();
                    landmarker = PoseLandmarker.createFromOptions(getContext(), opts);
                    lastTsMs = 0L;
                    if (destroyed && landmarker != null) {
                        landmarker.close();
                        landmarker = null;
                    }
                }
                JSObject r = new JSObject();
                r.put("ready", !destroyed && landmarker != null);
                call.resolve(r);
            } catch (Exception e) {
                Log.w(TAG, "pose model init failed: " + e.getClass().getSimpleName());
                deleteQuietly(tmp);
                call.reject("pose model init failed: " + e.getMessage());
            }
        });
    }

    @PluginMethod
    public void analyzeFrame(PluginCall call) {
        String b64 = call.getString("base64");
        if (b64 == null || b64.isEmpty() || b64.length() > MAX_FRAME_BASE64_CHARS || destroyed || exec.isShutdown()) {
            call.resolve(new JSObject());
            return;
        }
        exec.execute(() -> {
            Bitmap bmp = null;
            try {
                PoseLandmarker pl = landmarker;
                if (destroyed || pl == null) {
                    call.resolve(new JSObject());
                    return;
                }
                byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
                BitmapFactory.Options opts = new BitmapFactory.Options();
                opts.inJustDecodeBounds = true;
                BitmapFactory.decodeByteArray(bytes, 0, bytes.length, opts);
                int side = Math.max(opts.outWidth, opts.outHeight), sample = 1;
                while (side / sample > MAX_FRAME_SIDE) sample *= 2;
                opts.inJustDecodeBounds = false;
                opts.inSampleSize = sample;
                bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.length, opts);
                if (bmp == null) {
                    call.resolve(new JSObject());
                    return;
                }
                long now = SystemClock.uptimeMillis();
                if (now <= lastTsMs) now = lastTsMs + 1;
                lastTsMs = now;

                PoseLandmarkerResult res = pl.detectForVideo(new BitmapImageBuilder(bmp).build(), now);
                JSObject out = new JSObject();
                List<List<NormalizedLandmark>> poses = res != null ? res.landmarks() : null;
                if (poses != null && !poses.isEmpty()) {
                    List<NormalizedLandmark> pts = poses.get(0);
                    JSObject lm = new JSObject();
                    for (int i = 0; i < KEYS.length; i++) {
                        int idx = IDXS[i];
                        if (idx < pts.size()) {
                            NormalizedLandmark p = pts.get(idx);
                            JSObject j = new JSObject();
                            j.put("x", p.x());
                            j.put("y", p.y());
                            j.put("v", p.visibility().orElse(1.0f));
                            lm.put(KEYS[i], j);
                        }
                    }
                    out.put("landmarks", lm);
                }
                List<List<Landmark>> wPoses = res != null ? res.worldLandmarks() : null;
                if (wPoses != null && !wPoses.isEmpty()) {
                    List<Landmark> wPts = wPoses.get(0);
                    JSObject wlm = new JSObject();
                    for (int i = 0; i < KEYS.length; i++) {
                        int idx = IDXS[i];
                        if (idx < wPts.size()) {
                            Landmark p = wPts.get(idx);
                            JSObject j = new JSObject();
                            j.put("x", p.x());
                            j.put("y", p.y());
                            j.put("z", p.z());
                            j.put("v", p.visibility().orElse(1.0f));
                            wlm.put(KEYS[i], j);
                        }
                    }
                    out.put("worldLandmarks", wlm);
                }
                call.resolve(out);
            } catch (Exception | OutOfMemoryError e) {
                Log.w(TAG, "pose frame analysis failed: " + e.getClass().getSimpleName());
                call.resolve(new JSObject());
            } finally {
                if (bmp != null && !bmp.isRecycled()) bmp.recycle();
            }
        });
    }

    private void closeLandmarker() {
        try {
            if (landmarker != null) {
                landmarker.close();
                landmarker = null;
                lastTsMs = 0L;
            }
        } catch (Exception e) {
            Log.w(TAG, "pose landmarker release failed: " + e.getClass().getSimpleName());
        }
    }

    @PluginMethod
    public void release(PluginCall call) {
        if (exec.isShutdown()) {
            try {
                if (landmarker != null) {
                    landmarker.close();
                    landmarker = null;
                    lastTsMs = 0L;
                }
            } catch (Exception e) {
                Log.w(TAG, "pose landmarker release failed: " + e.getClass().getSimpleName());
            }
            call.resolve();
            return;
        }
        exec.execute(() -> {
            try {
                if (landmarker != null) {
                    landmarker.close();
                    landmarker = null;
                    lastTsMs = 0L;
                }
            } catch (Exception e) {
                Log.w(TAG, "pose landmarker release failed: " + e.getClass().getSimpleName());
            }
            call.resolve();
        });
    }

    @Override
    protected void handleOnDestroy() {
        destroyed = true;
        if (!exec.isShutdown()) {
            exec.execute(this::closeLandmarker);
            exec.shutdown();
        } else {
            closeLandmarker();
        }
        super.handleOnDestroy();
    }
}
