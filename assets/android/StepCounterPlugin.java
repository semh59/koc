package com.neowell.app;

import android.Manifest;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.Map;

/** Reads the phone's step sensor (no Google account or Health Connect needed). */
@CapacitorPlugin(
    name = "StepCounter",
    permissions = { @Permission(strings = { Manifest.permission.ACTIVITY_RECOGNITION }, alias = "activity") }
)
public class StepCounterPlugin extends Plugin {
    /** JS calls start only while step counting is on; otherwise the sensor is not listened to live. */
    private volatile boolean started;

    private boolean granted() {
        return Build.VERSION.SDK_INT < 29 || getPermissionState("activity") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", StepStore.available(getContext()));
        r.put("granted", granted());
        call.resolve(r);
    }

    @PluginMethod
    public void requestAccess(PluginCall call) {
        if (granted()) {
            resolveGranted(call);
        } else {
            requestPermissionForAlias("activity", call, "permResult");
        }
    }

    @PermissionCallback
    private void permResult(PluginCall call) {
        resolveGranted(call);
    }

    private void resolveGranted(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", granted());
        call.resolve(r);
    }

    @PluginMethod
    public void start(PluginCall call) {
        StepSnapshotReceiver.schedule(getContext());
        started = true;
        if (granted()) StepStore.live(getContext(), true);
        call.resolve();
    }

    @Override
    protected void handleOnResume() {
        if (started && granted()) StepStore.live(getContext(), true);
    }

    @Override
    protected void handleOnPause() {
        StepStore.live(getContext(), false);
    }

    @Override
    protected void handleOnDestroy() {
        started = false;
        StepStore.live(getContext(), false);
        super.handleOnDestroy();
    }

    @PluginMethod
    public void read(final PluginCall call) {
        if (!granted()) {
            call.reject("no permission");
            return;
        }
        StepStore.read(getContext(), false, (steps, history, hours, historyHours) -> {
            JSObject r = new JSObject(), h = new JSObject(), hh = new JSObject();
            for (Map.Entry<String, Long> e : history.entrySet()) h.put(e.getKey(), e.getValue());
            JSArray ha = new JSArray();
            for (int n : hours) ha.put(n);
            for (Map.Entry<String, int[]> e : historyHours.entrySet()) {
                JSArray a = new JSArray();
                for (int n : e.getValue()) a.put(n);
                hh.put(e.getKey(), a);
            }
            if (steps != null) r.put("steps", steps);
            r.put("history", h);
            r.put("hours", ha);
            r.put("historyHours", hh);
            r.put("snapAt", StepStore.snapAt(getContext()));
            call.resolve(r);
        });
    }
}
