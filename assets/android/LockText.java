package com.neowell.app;

/** Lock-screen detail: with it off (the default) the alarm channels are the private twins (id + "p") and the title and text are generic. */
final class LockText {
    static final String TITLE = "NeoWell: hatırlatma", TEXT = "Açmak için dokun";

    private LockText() {}

    static String channel(String id, boolean detail) {
        return detail ? id : id + "p";
    }

    /** Returns the localized generic lock-screen title, falling back to the default Turkish string. */
    static String title(String localized) {
        return localized != null && !localized.trim().isEmpty() ? localized : TITLE;
    }

    /** Returns the localized generic lock-screen body text, falling back to the default Turkish string. */
    static String text(String localized) {
        return localized != null && !localized.trim().isEmpty() ? localized : TEXT;
    }
}
