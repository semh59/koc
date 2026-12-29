package com.neowell.app;

import android.app.Activity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewInfo;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;
import com.google.android.gms.tasks.Task;

/**
 * Google Play In-App Review API (2.0.2) bridge.
 * Triggers Google Play's native rate/review bottom sheet at positive milestones without leaving the app.
 */
@CapacitorPlugin(name = "Review")
public class ReviewPlugin extends Plugin {
    @PluginMethod
    public void request(PluginCall call) {
        Activity act = getActivity();
        if (act == null || act.isFinishing() || act.isDestroyed()) {
            JSObject out = new JSObject();
            out.put("ok", false);
            call.resolve(out);
            return;
        }
        try {
            ReviewManager mgr = ReviewManagerFactory.create(act);
            Task<ReviewInfo> req = mgr.requestReviewFlow();
            req.addOnCompleteListener(task -> {
                if (!task.isSuccessful() || task.getResult() == null || act.isFinishing() || act.isDestroyed()) {
                    JSObject out = new JSObject();
                    out.put("ok", false);
                    call.resolve(out);
                    return;
                }
                mgr.launchReviewFlow(act, task.getResult()).addOnCompleteListener(done -> {
                    JSObject out = new JSObject();
                    out.put("ok", true);
                    call.resolve(out);
                });
            });
        } catch (RuntimeException e) {
            JSObject out = new JSObject();
            out.put("ok", false);
            call.resolve(out);
        }
    }
}
