package com.neowell.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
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
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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

    private BillingClient client;
    private PluginCall pendingPurchase;
    private final Map<String, ProductDetails> cache = new HashMap<>();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    private synchronized void ensureClient(Runnable onReady, Runnable onFail) {
        if (client != null && client.isReady()) {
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
                    if (res.getResponseCode() == BillingClient.BillingResponseCode.OK) onReady.run();
                    else onFail.run();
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
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    acknowledge(p, 0);
                    if (found == null && !p.getProducts().isEmpty()) found = p.getProducts().get(0);
                }
            }
            cb.done(true, found);
        });
    }

    private void acknowledge(Purchase p, int attempt) {
        if (p.isAcknowledged() || client == null || !client.isReady()) return;
        AcknowledgePurchaseParams ack = AcknowledgePurchaseParams.newBuilder()
            .setPurchaseToken(p.getPurchaseToken()).build();
        client.acknowledgePurchase(ack, res -> {
            if (res.getResponseCode() != BillingClient.BillingResponseCode.OK && attempt < 3) {
                mainHandler.postDelayed(() -> acknowledge(p, attempt + 1), 1500L << attempt);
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
        } catch (NumberFormatException ignored) {}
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

    @PluginMethod
    public void purchase(PluginCall call) {
        String sku = call.getString("sku", "");
        String type = call.getString("type", BillingClient.ProductType.INAPP);
        Activity act = getActivity();
        if (sku.isEmpty() || act == null) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("reason", "unavailable");
            call.resolve(out);
            return;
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
                    call.resolve(out);
                }
            });
        }, () -> {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("reason", "unavailable");
            call.resolve(out);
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
                call.resolve(out);
                return;
            }
            pb.setOfferToken(offer.getOfferToken());
        }
        BillingFlowParams flow = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(Arrays.asList(pb.build())).build();
        pendingPurchase = call;
        act.runOnUiThread(() -> {
            BillingResult r = client.launchBillingFlow(act, flow);
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK && pendingPurchase != null) {
                PluginCall c = pendingPurchase;
                pendingPurchase = null;
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("cancelled", r.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED);
                c.resolve(out);
            }
        });
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult res, List<Purchase> list) {
        PluginCall c = pendingPurchase;
        pendingPurchase = null;
        if (res.getResponseCode() == BillingClient.BillingResponseCode.OK && list != null) {
            String bought = "";
            boolean pending = false;
            String pendingSku = "";
            for (Purchase p : list) {
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    acknowledge(p, 0);
                    if (bought.isEmpty() && !p.getProducts().isEmpty()) bought = p.getProducts().get(0);
                } else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) {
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
        if (client != null) {
            client.endConnection();
            client = null;
        }
        super.handleOnDestroy();
    }
}
