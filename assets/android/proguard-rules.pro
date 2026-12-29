# NeoWell R8 / ProGuard rules (Capacitor 8 + Play Billing 8 + ML Kit + Health Connect + AndroidX)

# Capacitor plugins and methods are invoked via reflection
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * { *; }
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.PluginMethod <methods>;
    @com.getcapacitor.annotation.PermissionCallback <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
}
-keep public class com.neowell.app.MainActivity { *; }
-keep public class com.neowell.app.AlarmActivity { *; }
-keep public class com.neowell.app.NeoWidget { *; }
-keep public class com.neowell.app.WaterReceiver { *; }
-keep public class com.neowell.app.MedWakeReceiver { *; }
-keep public class com.neowell.app.MotionReceiver { *; }
-keep public class com.neowell.app.MotionGpsService { *; }
-keep public class com.neowell.app.StepSnapshotReceiver { *; }

# Keep Capacitor bridge, annotations, and standard CapacitorJS / ML Kit plugin packages
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep class io.capawesome.capacitorjs.plugins.** { *; }
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# Keep BuildConfig.PLAY_LICENSE_KEY read via reflection in BillingPlugin
-keepclassmembers class com.neowell.app.BuildConfig { public static final java.lang.String PLAY_LICENSE_KEY; }

# Google Play Billing Library v8
-keep class com.android.billingclient.api.** { *; }

# Google Play In-App Review
-keep class com.google.android.play.core.review.** { *; }

# ML Kit dynamic Play Services (OCR & Barcode) & MediaPipe Tasks Vision
-keep class com.google.mlkit.vision.** { *; }
-keep class com.google.mediapipe.** { *; }

# Suppress harmless warnings for optional platform classes
-dontwarn com.google.android.gms.**
-dontwarn com.google.mlkit.**
-dontwarn com.google.mediapipe.**
-dontwarn androidx.webkit.**
