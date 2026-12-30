package com.neowell.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.Log;
import androidx.annotation.NonNull;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Zero-login Google Play Billing v8 (8.3.0) bridge.
 * Entitlements are verified and restored directly through the device's Google Play account
 * with no NeoWell account, login, or backend server.
 */
@CapacitorPlugin(name = "PlayBilling")
public class BillingPlugin extends Plugin implements PurchasesUpdatedListener {
    private static final String SKU_LIFETIME = "neowell_plus_lifetime";
    private static final String SKU_YEARLY = "neowell_plus_yearly";
    private static final String SKU_MONTHLY = "neowell_plus_monthly";
    private static final List<String> INAPP_SKUS = Arrays.asList(SKU_LIFETIME);
    private static final List<String> SUBS_SKUS = Arrays.asList(SKU_YEARLY, SKU_MONTHLY);
    private static final String PREFS = "nw_billing";
    private static final String KEY_PENDING_ACK = "pending_ack";
    private static final String TAG = "NW-BILLING";
    private static final String KEY_FACTORY_ALGORITHM = "RSA";
    private static final String SIGNATURE_ALGORITHM = "SHA1withRSA";
    private static volatile boolean warnedMissingKey;

    private BillingClient client;
    private PluginCall pendingPurchase;
    private final Object purchaseLock = new Object();
    private volatile boolean destroyed;
    private final Map<String, ProductDetails> cache = new HashMap<>();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @Override
    public void load() {
        destroyed = false;
    }

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static boolean isAllowedSku(String sku, String type) {
        if (sku == null || sku.isEmpty()) return false;
        if (BillingClient.ProductType.INAPP.equals(type)) return INAPP_SKUS.contains(sku);
        if (BillingClient.ProductType.SUBS.equals(type)) return SUBS_SKUS.contains(sku);
        return INAPP_SKUS.contains(sku) || SUBS_SKUS.contains(sku);
    }

    /**
     * Reads the Play Console Base64 RSA licensing public key from BuildConfig.PLAY_LICENSE_KEY.
     * CI/release setup: add a GitHub Actions secret named PLAY_LICENSE_KEY and inject it as
     * buildConfigField "String", "PLAY_LICENSE_KEY", "\"...\"" in scripts/patch-android.js
     * (and keep com.neowell.app.BuildConfig.PLAY_LICENSE_KEY in proguard-rules.pro for R8 reflection).
     * Never hardcode or commit a fabricated public key.
     * Reflection is used here so compilation succeeds while scripts/patch-android.js does not yet declare the field.
     */
    private String readPlayLicenseKey() {
        try {
            Class<?> bc = Class.forName(getContext().getPackageName() + ".BuildConfig");
            Object val = bc.getField("PLAY_LICENSE_KEY").get(null);
            return val instanceof String ? ((String) val).trim() : "";
        } catch (ReflectiveOperationException e) {
            return "";
        }
    }

    /**
     * Verifies a Google Play purchase receipt with SHA1withRSA against BuildConfig.PLAY_LICENSE_KEY.
     * Fail-closed when a key is configured: missing/invalid receipt, signature, or key returns false.
     * When PLAY_LICENSE_KEY is empty, logs a warning once and continues with allowlist/package/ack protections.
     */
    private boolean verifyPurchaseSignature(String originalJson, String signature) {
        String base64Key = readPlayLicenseKey();
        if (base64Key.isEmpty()) {
            if (!warnedMissingKey) {
                warnedMissingKey = true;
                Log.w(TAG, "PLAY_LICENSE_KEY is not configured; skipping RSA signature verification (add GitHub secret PLAY_LICENSE_KEY before release)");
            }
            return true;
        }
        if (originalJson == null || originalJson.isEmpty() || signature == null || signature.isEmpty()) {
            Log.w(TAG, "purchase signature verification rejected: missing receipt or signature");
            return false;
        }
        try {
            byte[] keyBytes = Base64.decode(base64Key, Base64.DEFAULT);
            PublicKey publicKey = KeyFactory.getInstance(KEY_FACTORY_ALGORITHM)
                .generatePublic(new X509EncodedKeySpec(keyBytes));
            byte[] sigBytes = Base64.decode(signature, Base64.DEFAULT);
            Signature sig = Signature.getInstance(SIGNATURE_ALGORITHM);
            sig.initVerify(publicKey);
            sig.update(originalJson.getBytes(StandardCharsets.UTF_8));
            boolean valid = sig.verify(sigBytes);
            if (!valid) Log.w(TAG, "purchase signature verification failed");
            return valid;
        } catch (IllegalArgumentException | GeneralSecurityException e) {
            Log.w(TAG, "purchase signature verification rejected: invalid key or signature");
            return false;
        }
    }

    private boolean isValidPurchase(Purchase p, String expectedType) {
        if (p == null || p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) return false;
        String pkg = getContext().getPackageName();
        if (pkg == null || !pkg.equals(p.getPackageName())) return false;
        List<String> products = p.getProducts();
        if (products == null || products.isEmpty()) return false;
        for (String s : products) {
            if (!isAllowedSku(s, expectedType)) return false;
        }
        return verifyPurchaseSignature(p.getOriginalJson(), p.getSignature());
    }

    private boolean isAllowedPendingPurchase(Purchase p) {
        if (p == null || p.getPurchaseState() != Purchase.PurchaseState.PENDING) return false;
        String pkg = getContext().getPackageName();
        if (pkg == null || !pkg.equals(p.getPackageName())) return false;
        List<String> products = p.getProducts();
        if (products == null || products.isEmpty()) return false;
        for (String s : products) {
            if (!isAllowedSku(s, null)) return false;
        }
        return true;
    }

    private synchronized void queuePendingAck(String token) {
        if (token == null || token.isEmpty()) return;
        SharedPreferences sp = prefs();
        Set<String> set = new HashSet<>(sp.getStringSet(KEY_PENDING_ACK, new HashSet<>()));
        if (set.add(token)) sp.edit().putStringSet(KEY_PENDING_ACK, set).apply();
    }

    private synchronized void removePendingAck(String token) {
        if (token == null || token.isEmpty()) return;
        SharedPreferences sp = prefs();
        Set<String> set = new HashSet<>(sp.getStringSet(KEY_PENDING_ACK, new HashSet<>()));
        if (set.remove(token)) sp.edit().putStringSet(KEY_PENDING_ACK, set).apply();
    }

    private void flushPendingAcks() {
        if (destroyed || client == null || !client.isReady()) return;
        Set<String> pending;
        synchronized (this) {
            pending = new HashSet<>(prefs().getStringSet(KEY_PENDING_ACK, new HashSet<>()));
        }
        for (String token : pending) acknowledgeToken(token, 0);
    }

    private synchronized void ensureClient(Runnable onReady, Runnable onFail) {
        if (destroyed) {
            onFail.run();
            return;
        }
        if (client != null && client.isReady()) {
            flushPendingAcks();
            onReady.run();
            return;
        }
        try {
            if (client == null) {
                client = BillingClient.newBuilder(getContext())
                    .setListener(this)
                    .enableAutoServiceReconnection()
                    .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                    .build();
            }
            client.startConnection(new BillingClientStateListener() {
                @Override
                public void onBillingSetupFinished(@NonNull BillingResult res) {
                    if (destroyed) return;
                    if (res.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                        flushPendingAcks();
                        onReady.run();
                    } else {
                        onFail.run();
                    }
                }
                @Override
                public void onBillingServiceDisconnected() {
                    // Reconnected automatically on the next call.
                }
            });
        } catch (RuntimeException e) {
            onFail.run();
        }
    }

    @PluginMethod
    public void status(PluginCall call) {
        queryActive(call);
    }

    @PluginMethod
    public void restore(PluginCall call) {
        queryActive(call);
    }

    private void queryActive(PluginCall call) {
        ensureClient(() -> {
            final JSObject out = new JSObject();
            out.put("available", true);
            out.put("active", false);
            out.put("sku", "");
            queryType(BillingClient.ProductType.INAPP, (ok1, sku1) -> {
                if (sku1 != null) {
                    out.put("active", true);
                    out.put("sku", sku1);
                    call.resolve(out);
                    return;
                }
                queryType(BillingClient.ProductType.SUBS, (ok2, sku2) -> {
                    if (sku2 != null) {
                        out.put("active", true);
                        out.put("sku", sku2);
                    } else if (!ok1 || !ok2) {
                        out.put("available", false);
                    }
                    call.resolve(out);
                });
            });
        }, () -> {
            JSObject out = new JSObject();
            out.put("available", false);
            out.put("active", false);
            out.put("sku", "");
            call.resolve(out);
        });
    }

    private interface SkuCallback { void done(boolean ok, String sku); }

    private void queryType(String type, SkuCallback cb) {
        QueryPurchasesParams params = QueryPurchasesParams.newBuilder().setProductType(type).build();
        client.queryPurchasesAsync(params, (res, list) -> {
            if (res.getResponseCode() != BillingClient.BillingResponseCode.OK || list == null) {
                cb.done(false, null);
                return;
            }
            String found = null;
            for (Purchase p : list) {
                if (isValidPurchase(p, type)) {
                    acknowledge(p, 0);
                    if (found == null && !p.getProducts().isEmpty()) found = p.getProducts().get(0);
                }
            }
            cb.done(true, found);
        });
    }

    private void acknowledge(Purchase p, int attempt) {
        String token = p.getPurchaseToken();
        if (p.isAcknowledged()) {
            removePendingAck(token);
            return;
        }
        queuePendingAck(token);
        acknowledgeToken(token, attempt);
    }

    private void acknowledgeToken(String token, int attempt) {
        if (destroyed || token == null || token.isEmpty() || client == null || !client.isReady()) return;
        AcknowledgePurchaseParams ack = AcknowledgePurchaseParams.newBuilder()
            .setPurchaseToken(token).build();
        client.acknowledgePurchase(ack, res -> {
            int code = res.getResponseCode();
            if (code == BillingClient.BillingResponseCode.OK || code == BillingClient.BillingResponseCode.ITEM_NOT_OWNED) {
                removePendingAck(token);
            } else if (!destroyed && attempt < 3) {
                mainHandler.postDelayed(() -> acknowledgeToken(token, attempt + 1), 1500L << attempt);
            }
        });
    }

    private static ProductDetails.SubscriptionOfferDetails pickOffer(ProductDetails d) {
        List<ProductDetails.SubscriptionOfferDetails> offers = d.getSubscriptionOfferDetails();
        if (offers == null || offers.isEmpty()) return null;
        for (ProductDetails.SubscriptionOfferDetails o : offers) {
            List<ProductDetails.PricingPhase> ph = o.getPricingPhases().getPricingPhaseList();
            if (ph.size() > 1 && ph.get(0).getPriceAmountMicros() == 0L) return o;
        }
        return offers.get(0);
    }

    private static int parseTrialDays(String iso) {
        if (iso == null || iso.length() < 3 || iso.charAt(0) != 'P') return 0;
        try {
            int n = Integer.parseInt(iso.substring(1, iso.length() - 1));
            char u = iso.charAt(iso.length() - 1);
            if (u == 'D') return n;
            if (u == 'W') return n * 7;
            if (u == 'M') return n * 30;
        } catch (NumberFormatException e) {
            Log.w(TAG, "invalid billing trial period format");
        }
        return 0;
    }

    @PluginMethod
    public void products(PluginCall call) {
        ensureClient(() -> {
            JSArray items = new JSArray();
            fetchDetails(INAPP_SKUS, BillingClient.ProductType.INAPP, items, () ->
                fetchDetails(SUBS_SKUS, BillingClient.ProductType.SUBS, items, () -> {
                    JSObject out = new JSObject();
                    out.put("available", true);
                    out.put("items", items);
                    call.resolve(out);
                })
            );
        }, () -> {
            JSObject out = new JSObject();
            out.put("available", false);
            out.put("items", new JSArray());
            call.resolve(out);
        });
    }

    private void fetchDetails(List<String> skus, String type, JSArray out, Runnable next) {
        List<QueryProductDetailsParams.Product> prods = new ArrayList<>();
        for (String s : skus) {
            prods.add(QueryProductDetailsParams.Product.newBuilder()
                .setProductId(s).setProductType(type).build());
        }
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder().setProductList(prods).build();
        client.queryProductDetailsAsync(params, (res, result) -> {
            List<ProductDetails> list = result != null ? result.getProductDetailsList() : null;
            if (res.getResponseCode() == BillingClient.BillingResponseCode.OK && list != null) {
                for (ProductDetails d : list) {
                    cache.put(d.getProductId(), d);
                    JSObject o = new JSObject();
                    o.put("sku", d.getProductId());
                    o.put("type", type);
                    o.put("title", d.getName());
                    String price = "";
                    long micros = 0L;
                    String currency = "";
                    int trialDays = 0;
                    if (BillingClient.ProductType.INAPP.equals(type) && d.getOneTimePurchaseOfferDetails() != null) {
                        ProductDetails.OneTimePurchaseOfferDetails otp = d.getOneTimePurchaseOfferDetails();
                        price = otp.getFormattedPrice();
                        micros = otp.getPriceAmountMicros();
                        currency = otp.getPriceCurrencyCode();
                    } else {
                        ProductDetails.SubscriptionOfferDetails offer = pickOffer(d);
                        if (offer != null) {
                            List<ProductDetails.PricingPhase> phases = offer.getPricingPhases().getPricingPhaseList();
                            if (!phases.isEmpty()) {
                                ProductDetails.PricingPhase base = phases.get(phases.size() - 1);
                                price = base.getFormattedPrice();
                                micros = base.getPriceAmountMicros();
                                currency = base.getPriceCurrencyCode();
                                if (phases.size() > 1 && phases.get(0).getPriceAmountMicros() == 0L) {
                                    trialDays = parseTrialDays(phases.get(0).getBillingPeriod());
                                }
                            }
                        }
                    }
                    o.put("price", price);
                    if (micros > 0L) o.put("priceMicros", micros);
                    if (!currency.isEmpty()) o.put("currency", currency);
                    if (trialDays > 0) o.put("trialDays", trialDays);
                    out.put(o);
                }
            }
            next.run();
        });
    }

    private void finishPending(PluginCall call, JSObject out) {
        synchronized (purchaseLock) {
            if (pendingPurchase == call) pendingPurchase = null;
        }
        call.resolve(out);
    }

    @PluginMethod
    public void purchase(PluginCall call) {
        String sku = call.getString("sku", "");
        String type = call.getString("type", BillingClient.ProductType.INAPP);
        if (!isAllowedSku(sku, type)) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("reason", "invalid_sku");
            call.resolve(out);
            return;
        }
        Activity act = getActivity();
        if (act == null || act.isFinishing() || act.isDestroyed()) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("reason", "unavailable");
            call.resolve(out);
            return;
        }
        synchronized (purchaseLock) {
            if (pendingPurchase != null) {
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("reason", "busy");
                call.resolve(out);
                return;
            }
            pendingPurchase = call;
        }
        ensureClient(() -> {
            ProductDetails details = cache.get(sku);
            if (details != null) {
                launch(act, details, type, call);
                return;
            }
            List<QueryProductDetailsParams.Product> prods = new ArrayList<>();
            prods.add(QueryProductDetailsParams.Product.newBuilder().setProductId(sku).setProductType(type).build());
            client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(prods).build(), (res, result) -> {
                List<ProductDetails> list = result != null ? result.getProductDetailsList() : null;
                if (res.getResponseCode() == BillingClient.BillingResponseCode.OK && list != null && !list.isEmpty()) {
                    ProductDetails d = list.get(0);
                    cache.put(d.getProductId(), d);
                    launch(act, d, type, call);
                } else {
                    JSObject out = new JSObject();
                    out.put("ok", false);
                    out.put("reason", "not_found");
                    finishPending(call, out);
                }
            });
        }, () -> {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("reason", "unavailable");
            finishPending(call, out);
        });
    }

    private void launch(Activity act, ProductDetails d, String type, PluginCall call) {
        BillingFlowParams.ProductDetailsParams.Builder pb = BillingFlowParams.ProductDetailsParams.newBuilder()
            .setProductDetails(d);
        if (BillingClient.ProductType.SUBS.equals(type)) {
            ProductDetails.SubscriptionOfferDetails offer = pickOffer(d);
            if (offer == null) {
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("reason", "no_offer");
                finishPending(call, out);
                return;
            }
            pb.setOfferToken(offer.getOfferToken());
        }
        BillingFlowParams flow = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(Arrays.asList(pb.build())).build();
        act.runOnUiThread(() -> {
            if (destroyed || act.isFinishing() || act.isDestroyed() || client == null || !client.isReady()) {
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("reason", "unavailable");
                finishPending(call, out);
                return;
            }
            try {
                BillingResult r = client.launchBillingFlow(act, flow);
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    JSObject out = new JSObject();
                    out.put("ok", false);
                    out.put("cancelled", r.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED);
                    finishPending(call, out);
                }
            } catch (RuntimeException e) {
                Log.w(TAG, "billing launch failed: " + e.getClass().getSimpleName());
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("reason", "unavailable");
                finishPending(call, out);
            }
        });
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult res, List<Purchase> list) {
        PluginCall c;
        synchronized (purchaseLock) {
            c = pendingPurchase;
            pendingPurchase = null;
        }
        if (res.getResponseCode() == BillingClient.BillingResponseCode.OK && list != null) {
            String bought = "";
            boolean pending = false;
            String pendingSku = "";
            for (Purchase p : list) {
                if (isValidPurchase(p, null)) {
                    acknowledge(p, 0);
                    if (bought.isEmpty() && !p.getProducts().isEmpty()) bought = p.getProducts().get(0);
                } else if (isAllowedPendingPurchase(p)) {
                    pending = true;
                    if (pendingSku.isEmpty() && !p.getProducts().isEmpty()) pendingSku = p.getProducts().get(0);
                }
            }
            if (c != null) {
                JSObject out = new JSObject();
                out.put("ok", !bought.isEmpty());
                out.put("sku", !bought.isEmpty() ? bought : pendingSku);
                if (bought.isEmpty() && pending) out.put("pending", true);
                c.resolve(out);
            }
            return;
        }
        if (c != null) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("cancelled", res.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED);
            c.resolve(out);
        }
    }

    @PluginMethod
    public void openSubscriptions(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/account/subscriptions?package=" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (RuntimeException e) {
            call.resolve();
        }
    }

    @Override
    protected void handleOnDestroy() {
        destroyed = true;
        mainHandler.removeCallbacksAndMessages(null);
        PluginCall c;
        synchronized (purchaseLock) {
            c = pendingPurchase;
            pendingPurchase = null;
        }
        if (c != null) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("reason", "destroyed");
            c.resolve(out);
        }
        if (client != null) {
            client.endConnection();
            client = null;
        }
        super.handleOnDestroy();
    }
}
