package com.neowell.app;

import android.Manifest;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.SystemClock;
import android.util.Base64;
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
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;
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
    private static final String MODEL_URL =
        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
    private static final String MODEL_NAME = "pose_landmarker_lite.task";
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
    private long lastTsMs = 0L;

    private File modelFile() {
        File dir = new File(getContext().getFilesDir(), "models");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, MODEL_NAME);
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", true);
        r.put("modelReady", modelFile().length() > 1024 * 1024);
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
        exec.execute(() -> {
            try {
                File f = modelFile();
                if (f.length() < 1024 * 1024) {
                    File tmp = new File(f.getParentFile(), MODEL_NAME + ".part");
                    HttpURLConnection conn = (HttpURLConnection) new URL(MODEL_URL).openConnection();
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(30000);
                    conn.connect();
                    if (conn.getResponseCode() != 200) throw new IllegalStateException("HTTP " + conn.getResponseCode());
                    try (InputStream in = conn.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                        byte[] buf = new byte[16384];
                        int n;
                        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                    } finally {
                        conn.disconnect();
                    }
                    if (!tmp.renameTo(f)) throw new IllegalStateException("model rename failed");
                }
                if (landmarker == null) {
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
                }
                JSObject r = new JSObject();
                r.put("ready", true);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("pose model init failed: " + e.getMessage());
            }
        });
    }

    @PluginMethod
    public void analyzeFrame(PluginCall call) {
        String b64 = call.getString("base64");
        if (b64 == null || b64.isEmpty()) {
            call.resolve(new JSObject());
            return;
        }
        exec.execute(() -> {
            Bitmap bmp = null;
            try {
                PoseLandmarker pl = landmarker;
                if (pl == null) {
                    call.resolve(new JSObject());
                    return;
                }
                byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
                bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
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
            } catch (Exception e) {
                call.resolve(new JSObject());
            } finally {
                if (bmp != null && !bmp.isRecycled()) bmp.recycle();
            }
        });
    }

    @PluginMethod
    public void release(PluginCall call) {
        exec.execute(() -> {
            try {
                if (landmarker != null) {
                    landmarker.close();
                    landmarker = null;
                    lastTsMs = 0L;
                }
            } catch (Exception ignored) {}
            call.resolve();
        });
    }
}
